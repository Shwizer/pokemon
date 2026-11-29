import type { Profile } from "../../data";
import { teamProblem } from "../team-constraints.ts";
import { Battle } from "./battle.ts";
import { generator, type Policy } from "./config.ts";
import { teamIds } from "./opening.ts";
import { isReleaseProfile, type ReleaseProfile } from "./profiles.ts";
import { supportedIds } from "./skills.ts";

export type TeamIds=readonly string[];
export type PolicyPair=readonly [Policy,Policy];
export type Anchor=keyof typeof teamIds;
export const anchorIds=Object.keys(teamIds) as Anchor[];
export const researchPolicies=["aggressive","tactical","contextual","random"] as const;
export const MAX_SWEEP_GAMES=12000;
export const searchWarnings=[
  "Nghiên cứu 3v3 với 17 dạng đã hỗ trợ. Các kết quả phụ thuộc hồ sơ, đối thủ và AI đã chọn.",
  "Mỗi Pokémon dùng bộ kỹ năng và Pro hiện có trong engine ở mức đầu tư mặc định. Không gán thêm trang bị hoặc Cộng hưởng.",
  "Các đội thiếu cơ chế chưa thể xếp hạng sức mạnh thực chiến. Chỉ số thắng tính cả hòa trong mẫu số.",
];
export function teamKey(ids:TeamIds) {return [...ids].sort().join("+");}

export function supportedRoster(catalog:Profile[]) {
  const roster=catalog.filter(p=>supportedIds.includes(p.id)&&!p.archiveOnly)
    .sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  if (roster.length!==supportedIds.length||new Set(roster.map(p=>p.id)).size!==supportedIds.length) {
    throw new Error("Catalog thiếu hồ sơ hoặc có dạng bị lặp trong roster nghiên cứu.");
  }
  return roster;
}
export function researchTeam(ids:TeamIds, byId:ReadonlyMap<string,Profile>) {
  if (ids.length!==3||new Set(ids).size!==3) throw new Error("Đội cần ba dạng Pokémon khác nhau.");
  const team=ids.map(id=>{
    const p=byId.get(id);
    if (!p||p.archiveOnly||!supportedIds.includes(p.id)||Object.values(p.stats).some(value=>value===null)) {
      throw new Error(`Dạng ${id} chưa có dữ liệu cho chiến đấu nghiên cứu.`);
    }
    return p;
  });
  const problem=teamProblem(team);
  if (problem) throw new Error(problem);
  return team;
}

export function researchTeams(roster:Profile[],locked:TeamIds=[]) {
  if (locked.length>3||new Set(locked).size!==locked.length||locked.some(id=>!roster.some(p=>p.id===id))) {
    throw new Error("Danh sách thành viên giữ cố định không hợp lệ.");
  }
  const teams:TeamIds[]=[];
  for (let a=0;a<roster.length-2;a++) for (let b=a+1;b<roster.length-1;b++) for (let c=b+1;c<roster.length;c++) {
    const team=[roster[a],roster[b],roster[c]];
    const ids=team.map(p=>p.id);
    if (locked.every(id=>ids.includes(id))&&!teamProblem(team)) teams.push(ids);
  }
  return teams;
}

const canonical=new Map(anchorIds.map(id=>[teamKey(teamIds[id]),teamIds[id] as TeamIds]));
export function lineup(ids:TeamIds) {return canonical.get(teamKey(ids))??[...ids].sort();}

export function sampleInterval(values:number[],lower=0,upper=1) {
  if (values.length<2) return [lower,upper];
  const avg=mean(values);
  const variance=values.reduce((sum,value)=>sum+(value-avg)**2,0)/(values.length-1);
  if (variance===0&&(avg===lower||avg===upper)) {
    const bound=(upper-lower)*(1-.025**(1/values.length));
    return avg===lower?[lower,lower+bound]:[upper-bound,upper];
  }
  const radius=variance===0?(upper-lower)*Math.sqrt(Math.log(40)/(2*values.length)):1.96*Math.sqrt(variance/values.length);
  return [Math.max(lower,avg-radius),Math.min(upper,avg+radius)];
}
function mean(values:number[]) {return values.reduce((a,b)=>a+b,0)/values.length;}

export function measureTeam(team:Profile[],opponents:Profile[][],profile:ReleaseProfile,policies:readonly PolicyPair[],seeds:readonly number[]) {
  const byOpponent=opponents.map(()=>0);
  const byPolicy=policies.map(()=>0);
  const bySide=[0,0];
  let draws=0, short=0, wipes=0, actions=0, timeouts=0;
  const trialsPerSeed=opponents.length*policies.length*2;
  const blocks=seeds.map(seed=>{
    let wins=0;
    for (const [p,policy] of policies.entries()) for (const [opponentIndex,opponent] of opponents.entries()) {
      for (const side of [0,1]) {
        const battle=side===0
          ?new Battle([team,opponent],{seed,policies:policy,profile})
          :new Battle([opponent,team],{seed,policies:[policy[1],policy[0]],profile});
        const outcome=battle.run();
        const won=Number(outcome.winner===(side===0?"left":"right"));
        wins+=won;
        byPolicy[p]+=won;
        byOpponent[opponentIndex]+=won;
        bySide[side]+=won;
        draws+=Number(outcome.winner==="draw");
        short+=Number(outcome.actions<=3);
        wipes+=Number(outcome.firstWipe);
        actions+=outcome.actions;
        timeouts+=Number(outcome.timeout);
      }
    }
    return wins/trialsPerSeed;
  });
  const wins=bySide[0]+bySide[1];
  return {wins,rate:wins/(trialsPerSeed*seeds.length),confidence:sampleInterval(blocks),blocks,
    byOpponent:byOpponent.map(wins=>wins/(seeds.length*policies.length*2)),
    byPolicy:byPolicy.map(wins=>wins/(seeds.length*opponents.length*2)),
    bySide:bySide.map(wins=>wins/(seeds.length*policies.length*opponents.length)),
    draws,short,wipes,actions,timeouts};
}

export type SearchRequest={
  mode:"optimize"|"sweep"|"compare"; locked:string[]; opponents:Anchor[];
  profiles:ReleaseProfile[]; policies:PolicyPair[]; seed:number; seedCount:number; limit:number;
  compared?:[string[],string[]];
};

export function planTeamSearch(catalog:Profile[],request:SearchRequest) {
  const {mode,locked,opponents,profiles,policies,seed,seedCount,limit,compared}=request;
  if (!["optimize","sweep","compare"].includes(mode)||!Array.isArray(locked)||mode!=="optimize"&&locked.length||
    !opponents.length||new Set(opponents).size!==opponents.length||opponents.some(id=>!Object.hasOwn(teamIds,id))||
    !profiles.length||profiles.length>3||new Set(profiles).size!==profiles.length||profiles.some(id=>!isReleaseProfile(id))||
    !policies.length||policies.length>4||new Set(policies.map(row=>row.join("/"))).size!==policies.length||
    policies.some(pair=>pair.length!==2||pair.some(policy=>!researchPolicies.includes(policy)))||
    !Number.isInteger(seedCount)||seedCount<2||seedCount>64||!Number.isInteger(seed)||seed<0||seed+seedCount-1>0xffffffff||
    !Number.isInteger(limit)||limit<1||limit>680) throw new Error("Phạm vi thử nghiệm không hợp lệ.");
  const roster=supportedRoster(catalog);
  const byId=new Map(roster.map(p=>[p.id,p]));
  const options=mode==="compare"?compared:researchTeams(roster,locked);
  if (!options?.length||mode==="compare"&&(options.length!==2||teamKey(options[0])===teamKey(options[1]))) {
    throw new Error("Cần đủ hai đội khác nhau hoặc một tổ hợp hợp lệ.");
  }
  const gamesPerTeam=opponents.length*profiles.length*policies.length*seedCount*2;
  const requested=mode==="compare"?2:Math.min(limit,options.length);
  const maxTeams=Math.floor(MAX_SWEEP_GAMES/gamesPerTeam);
  if (requested>maxTeams) {
    throw new Error(`Thiết lập cần ${requested*gamesPerTeam} trận, vượt giới hạn ${MAX_SWEEP_GAMES}. Giảm số đội xuống ${maxTeams} hoặc giảm số seed/hồ sơ.`);
  }
  const candidates=[...options];
  if (requested<candidates.length) {
    const random=generator(seed^0x842a31fd);
    for (let i=candidates.length-1;i>0;i--) {
      const j=Math.floor(random()*(i+1));
      [candidates[i],candidates[j]]=[candidates[j],candidates[i]];
    }
  }
  const selected=candidates.slice(0,requested).map(ids=>researchTeam(lineup(ids),byId));
  return {selected,opponents:opponents.map(id=>researchTeam(teamIds[id],byId)),qualified:candidates.length,
    gamesPerTeam,games:requested*gamesPerTeam,rosterSize:roster.length,seeds:Array.from({length:seedCount},(_,i)=>seed+i)};
}

export function searchTeams(catalog:Profile[],request:SearchRequest,progress:(completed:number)=>void) {
  const plan=planTeamSearch(catalog,request);
  let completed=0,lastUpdate=0;
  const results=request.profiles.map(profile=>{
    const scores=plan.selected.map(team=>{
      const ids=team.map(p=>p.id);
      const measure=measureTeam(team,plan.opponents,profile,request.policies,plan.seeds);
      completed+=plan.gamesPerTeam/request.profiles.length;
      if (completed===plan.games||completed-lastUpdate>=48) {progress(completed);lastUpdate=completed;}
      return {ids,key:teamKey(ids),resonant:team.filter(p=>p.resonant).length,...measure};
    });
    const delta=request.mode==="compare"?pairedDelta(scores[0].blocks,scores[1].blocks):null;
    const ranked=scores.slice().sort((a,b)=>b.rate-a.rate||a.key.localeCompare(b.key,"en"));
    let rank=1;
    return {profile,delta,ranked:ranked.map((row,i)=>{
      if (i>0&&ranked[i-1].rate!==row.rate) rank=i+1;
      return {...row,rank};
    })};
  });
  return {mode:request.mode,qualified:plan.qualified,games:plan.games,candidates:plan.selected.length,
    compared:request.mode==="compare"?request.compared:undefined,rosterSize:plan.rosterSize,seeds:plan.seeds,opponents:request.opponents,policies:request.policies,results,warnings:searchWarnings};
}

export function pairedDelta(baseline:number[],alternate:number[]) {
  const blocks=baseline.map((rate,i)=>alternate[i]-rate);
  return {estimate:mean(blocks),confidence:sampleInterval(blocks,-1,1)};
}
export type SearchResult=ReturnType<typeof searchTeams>;
