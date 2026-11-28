import type { Event, Profile, RunRequest, RunResult } from "../../data";
import { Battle } from "./battle.ts";
import { UNIFIED_VERSION, type Policy } from "./config.ts";
import { requireDiagnostic } from "./gate.ts";
import { supportedIds } from "./skills.ts";

export const diagnosticNotes=[
  "Diagnostic 3v3 · coverage còn thiếu, kết quả chỉ phục vụ kiểm tra cơ chế.",
  "Mốc hồi quy F₀ = 150, r = 25%, k = 7/15. Mọi hệ số đầu tư mặc định bằng 1.",
  "Chuyển đổi chụp Current Battle Stats một lần; bản sao Smashing Blade toàn đội mặc định tắt.",
  "Hành động liên tục dùng xác suất mô hình 40%; thời hạn buff Cosmic Power tạm dùng 2 hiệp.",
];
export function diagnosticTeams(profiles:Profile[], request:RunRequest) {
  requireDiagnostic(request.mode==="diagnostic");
  const byId=new Map(profiles.map(p=>[p.id,p]));
  const lookup=(ids:string[])=>{
    if (ids.length!==3||new Set(ids).size!==3) throw new Error("Diagnostic cần ba Pokémon khác nhau mỗi đội.");
    return ids.map(id=>{
      const profile=byId.get(id);
      if (!profile||!supportedIds.includes(id)||profile.archiveOnly) throw new Error("Hồ sơ chưa được hỗ trợ trong diagnostic v3.5.");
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
export function runUnifiedBatch(profiles:Profile[],version:string,request:RunRequest,progress:(completed:number)=>void):RunResult {
  const teams=diagnosticTeams(profiles,request);
  if (!Number.isInteger(request.count)||request.count<1||request.count>1000||
    !Number.isInteger(request.seed)||request.seed<0||request.seed+request.count-1>0xffffffff) {
    throw new Error("Dùng 1–1000 trận và seed hợp lệ trong phạm vi 32 bit.");
  }
  const policy:Policy=request.strategy==="focus"?"aggressive":request.strategy==="defensive"?"random":"tactical";
  const counts={left:0,right:0,draw:0};
  const totals:RunResult["meanTotals"]={};
  for (const side of [0,1] as const) teams[side].forEach(profile=>{
    totals[`${side}:0:${profile.id}`]={damage:0,harvest:0,received:0,actions:0};
  });
  const format=(key:string)=>key.replace(":",":0:");
  const example:RunResult["example"]={winner:"draw",events:[]};
  let actions=0;
  for (let trial=0;trial<request.count;trial++) {
    const battle=new Battle(teams,{seed:request.seed+trial,policies:[policy,policy],trace:trial===0});
    const outcome=battle.run();
    actions+=outcome.actions;
    counts[outcome.winner]++;
    for (const u of battle.units) totals[format(u.key)].actions+=u.turn;
    for (const cast of outcome.casts) for (const t of cast.targets) for (const hit of t.components) {
      const source=totals[`${cast.side}:0:${cast.actor}`];
      source.damage+=hit.loss;
      if (hit.component==="harvest") source.harvest+=hit.loss;
      totals[`${1-cast.side}:0:${t.target}`].received+=hit.loss;
    }
    if (trial===0) {
      example.winner=outcome.winner;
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
    progress(trial+1);
  }
  for (const summary of Object.values(totals)) for (const stat of Object.keys(summary)) summary[stat]/=request.count;
  return {counts,actionsMean:actions/request.count,leftWinInterval:wilson(counts.left,request.count),
    assumptions:diagnosticNotes,example,dataVersion:version,engineVersion:UNIFIED_VERSION,meanTotals:totals};
}
