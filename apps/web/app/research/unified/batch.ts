import type { Event, Profile, RunRequest, RunResult, SimulationSummary } from "../../data";
import { Battle } from "./battle.ts";
import { UNIFIED_VERSION, type Policy } from "./config.ts";
import { requireDiagnostic } from "./gate.ts";
import { EXPERIMENTAL_VERSION, RESEARCH_RELEASE, isReleaseProfile, historicalProfile, mechanicProfiles, profileId, type ProfileId } from "./profiles.ts";
import { supportedIds } from "./skills.ts";
import { LIVE_ENGINE, LIVE_LIMITS, LIVE_PROFILE, liveBattleOptions, eligibility } from "./live-model.ts";

export const diagnosticNotes=[
  "Diagnostic 3v3 · coverage còn thiếu, kết quả chỉ phục vụ kiểm tra cơ chế.",
  "Mốc hồi quy F₀ = 150, r = 25%, k = 7/15. Mọi hệ số đầu tư mặc định bằng 1.",
  "Chuyển đổi chụp Current Battle Stats một lần; bản sao Smashing Blade toàn đội mặc định tắt.",
  "Hành động liên tục dùng xác suất mô hình 40%; thời hạn buff Cosmic Power tạm dùng 2 hiệp.",
];
export function diagnosticTeams(profiles:Profile[], request:RunRequest,live=false) {
  requireDiagnostic(request.mode==="diagnostic");
  const byId=new Map(profiles.map(p=>[p.id,p]));
  const lookup=(ids:string[])=>{
    if (ids.length!==3||new Set(ids).size!==3) throw new Error("Diagnostic cần ba Pokémon khác nhau mỗi đội.");
    return ids.map(id=>{
      const profile=byId.get(id);
      if (!profile||(live?eligibility(profile):!supportedIds.includes(id)||profile.archiveOnly)) {
        throw new Error("Hồ sơ chưa được hỗ trợ trong mô phỏng 3v3.");
      }
      return profile;
    });
  };
  return [lookup(request.left),lookup(request.right)] as const;
}

export function wilson(success:number,total:number,z=1.959963984540054) {
  const p=success/total, denominator=1+z*z/total;
  const center=(p+z*z/(2*total))/denominator;
  const radius=z*Math.sqrt(p*(1-p)/total+z*z/(4*total*total))/denominator;
  return [Math.max(0,center-radius),Math.min(1,center+radius)];
}
export function runUnifiedBatch(profiles:Profile[],version:string,request:RunRequest,progress:(completed:number)=>void,live=false):RunResult {
  const checked=diagnosticTeams(profiles,request,live);
  const sort=(team:Profile[])=>[...team].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  const teams=live?[sort(checked[0]),sort(checked[1])] as const:checked;
  if (!Number.isInteger(request.count)||request.count<1||request.count>1000||
    !Number.isInteger(request.seed)||request.seed<0||request.seed+request.count-1>0xffffffff) {
    throw new Error("Dùng 1–1000 trận và seed hợp lệ trong phạm vi 32 bit.");
  }
  const actorKeys=new Set(teams.flatMap((team,side)=>team.map(p=>side+":"+p.id)));
  for (const key of [...Object.keys(request.builds??{}),...Object.keys(request.variants??{}),...Object.keys(request.gear??{})]) {
    if (!actorKeys.has(key)) throw new Error("Đầu tư, nhánh và đạo cụ chỉ áp dụng cho Pokémon đang chọn.");
  }
  const selected=live?LIVE_PROFILE:profileId(request.profile??historicalProfile);
  const compare=live||request.compareProfile===undefined?undefined:profileId(request.compareProfile);
  if (compare===selected) throw new Error("Chọn hai hồ sơ khác nhau để đối chiếu.");
  const first=runProfile(teams,version,request,selected,progress,0,live);
  const base={...first.summary,...(request.profile?{profile:selected}:{})};
  if (!compare) return base;
  const second=runProfile(teams,version,request,compare,progress,request.count);
  return {...base,comparison:{profile:compare,summary:second.summary,
    changedWinners:second.winners.filter((winner,i)=>winner!==first.winners[i]).length}};
}

function policy(strategy:RunRequest["strategy"]):Policy {
  return strategy==="contextual"?"contextual":strategy==="focus"?"aggressive":strategy==="defensive"?"random":"tactical";
}
const modelLimits=[
  "Phạm vi 17 hồ sơ. Cơ chế chưa đủ bằng chứng có thể làm thay đổi kết quả, kể cả khi hai hồ sơ cho cùng kết quả.",
  "Chính xác/Né thông thường và bonus bạo kích cao chưa định lượng. Né đặc biệt vẫn được xử lý.",
  "Phép so sánh với Legacy v3.6 còn chịu khác biệt RNG. Khoảng Wilson chỉ phản ánh mẫu mô phỏng của cấu hình đang xem.",
];
export const traceSources=[
  {kind:"Công, thủ, F₀, k và làm tròn", rule:"G10.01, P2.01, GA7.01", doc:"mechanics", section:10, line:173},
  {kind:"Uy lực, hệ và ngoại lệ", rule:"G9", doc:"mechanics", section:2, line:28},
  {kind:"Bạo kích và Bền", rule:"G2, G8, N11", doc:"mechanics", section:2, line:21},
  {kind:"Cộng hưởng và chặn sát thương", rule:"G8, §3", doc:"mechanics", section:2, line:27},
  {kind:"50% Bền/Né mỗi nguồn, miễn Cộng hưởng cùng loại", rule:"Hồ sơ nền §3", doc:"base", section:3, line:90},
  {kind:"Đột phá và nhánh skill được chọn", rule:"Hồ sơ Đột phá v1.0", doc:"breakthrough", section:14, line:435},
] as const;
function runProfile(teams:ReturnType<typeof diagnosticTeams>,version:string,request:RunRequest,selected:ProfileId,
  progress:(completed:number)=>void,offset=0,live=false) {
  const policies=[policy(request.strategy),policy(request.rightStrategy??request.strategy)] as const;
  const winners:string[]=[];
  const counts={left:0,right:0,draw:0};
  const totals:RunResult["meanTotals"]={};
  for (const side of [0,1] as const) teams[side].forEach(profile=>{
    totals[`${side}:0:${profile.id}`]={damage:0,harvest:0,received:0,actions:0};
  });
  const format=(key:string)=>key.replace(":",":0:");
  const example:SimulationSummary["example"]={winner:"draw",events:[]};
  let actions=0;
  for (let trial=0;trial<request.count;trial++) {
    const battle=new Battle(teams,{...(live?{...liveBattleOptions(request.seed+trial,true,request.openingSide),trace:trial===0}
      :{profile:selected,seed:request.seed+trial,policies,trace:trial===0}),
      config:{...(live?{phase2:true,gear:request.gear}:{}),builds:request.builds,variants:request.variants,
        accuracy:request.calibration?.accuracy,highCritBonus:request.calibration?.highCritBonus}});
    const outcome=battle.run();
    actions+=outcome.actions;
    counts[outcome.winner]++;
    winners.push(outcome.winner);
    for (const u of battle.units) totals[format(u.key)].actions+=u.turn;
    for (const cast of outcome.casts) for (const t of cast.targets) for (const hit of t.components) {
      const source=totals[`${cast.side}:0:${cast.actor}`];
      source.damage+=hit.loss;
      if (hit.component==="harvest") source.harvest+=hit.loss;
      totals[`${1-cast.side}:0:${t.target}`].received+=hit.loss;
    }
    if (trial===0) {
      example.winner=outcome.winner;
      if (live||request.profile||request.compareProfile) {
        example.trace=outcome.events;
        example.ledger=outcome.ledger;
      }
      const casts=new Map(outcome.casts.map(c=>[c.action,c]));
      const names=new Map(battle.units.flatMap(u=>u.skills.map(s=>[s.id,s.name] as const)));
      for (const event of outcome.events.filter(e=>e.event==="scheduled")) {
        const cast=casts.get(event.action);
        const state=event.state as {rage:number};
        const targets=new Map<string,Event["targets"][number]>();
        for (const target of cast?.targets??[]) {
          const id=`${1-cast!.side}:0:${target.target}`;
          const entry=targets.get(id)??{id,hp:target.hpAfter,maxHp:target.maxHp,parts:[]};
          entry.hp=target.hpAfter;
          entry.parts.push(...target.components.map(c=>({kind:c.component,hpDamage:c.loss,absorbed:c.absorbed})));
          targets.set(id,entry);
        }
        const row:Event={turn:event.action,actor:format(String(event.actor)),rage:state.rage,
          move:cast?names.get(cast.skill)??cast.skill:null,state:cast?null:"stunned",targets:[...targets.values()]};
        example.events.push(row);
      }
    }
    progress(offset+trial+1);
  }
  for (const summary of Object.values(totals)) for (const stat of Object.keys(summary)) summary[stat]/=request.count;
  const metadata=mechanicProfiles[selected];
  const assumptions=live?[metadata.assumptions,...LIVE_LIMITS]:request.profile||request.compareProfile?
    [metadata.label+" · "+metadata.source,metadata.assumptions,...modelLimits,
      ...(request.calibration?["Đang dùng tham số Chính xác/Né hoặc bạo kích do người chạy nhập để đối chứng."]:[]),
      ...(Object.values(request.variants??{}).includes("zygarde-bt-3-1")?["Revelation Dance dùng 50% Nộ hiện có, áp lên địch còn sống sau khi trúng. Đột phá v1.0, §14."]:[])]:diagnosticNotes;
  const summary:SimulationSummary={counts,actionsMean:actions/request.count,leftWinInterval:wilson(counts.left,request.count),
    assumptions,example,dataVersion:version,engineVersion:live?LIVE_ENGINE:selected===historicalProfile?UNIFIED_VERSION:isReleaseProfile(selected)?RESEARCH_RELEASE:EXPERIMENTAL_VERSION,meanTotals:totals};
  return {summary,winners};
}
