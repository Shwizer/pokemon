import type { Profile } from "../../data";
import { analyzeProfiles } from "./experimental.ts";
import { teamIds } from "./opening.ts";
import { releaseProfiles, type ReleaseProfile } from "./profiles.ts";
import { anchorIds, lineup, measureTeam, pairedDelta, researchTeam, researchTeams, sampleInterval, supportedRoster, teamKey,
  type PolicyPair, type TeamIds } from "./team-search.ts";

const probePolicies:readonly PolicyPair[]=[["tactical","tactical"],["contextual","aggressive"],["random","tactical"]];
const synergyPlans=[
  {name:"Necrozma",core:"mega-necrozma",a:"necrozma-sun",b:"necrozma-moon",altA:"miraidon",altB:"koraidon"},
  {name:"Galar",core:"eternatus",a:"zacian",b:"zamazenta",altA:"miraidon",altB:"koraidon"},
  {name:"Paldea",core:"archaludon",a:"miraidon",b:"koraidon",altA:"zacian",altB:"zamazenta"},
];

function substitutions(roster:Profile[]) {
  return anchorIds.flatMap(anchor=>teamIds[anchor].flatMap(out=>roster.filter(p=>!(teamIds[anchor] as TeamIds).includes(p.id))
    .map(p=>({anchor,out,in:p.id,base:teamKey(teamIds[anchor]),candidate:teamKey(teamIds[anchor].map(id=>id===out?p.id:id))}))));
}
type Measured=ReturnType<typeof measureTeam>;
type OutputRow=Omit<Measured,"blocks">&{team:string; rank:number; rankByPolicy:number[]};
function rankRows(rows:Map<string,Measured>) {
  const positions=probePolicies.map((_,i)=>new Map([...rows].map(([team,row])=>[team,
    1+[...rows.values()].filter(other=>other.byPolicy[i]>row.byPolicy[i]).length])));
  const sorted=[...rows].sort((a,b)=>b[1].wins-a[1].wins||a[0].localeCompare(b[0],"en"));
  return sorted.map(([team,{blocks:_,...rest}],i):OutputRow=>{
    const first=sorted.findIndex(([,other])=>other.wins===rest.wins);
    return {team,rank:Math.min(first,i)+1,rankByPolicy:positions.map(byTeam=>byTeam.get(team)!),...rest};
  });
}
function synergyLineups(row:typeof synergyPlans[number]) {
  const original=teamIds[row.name.toLowerCase() as "necrozma"|"galar"|"paldea"];
  return [[row.a,row.b],[row.a,row.altB],[row.altA,row.b],[row.altA,row.altB]].map(([a,b])=>
    original.map(id=>id===row.a?a:id===row.b?b:id));
}
function synergyKeys(row:typeof synergyPlans[number]) {return synergyLineups(row).map(teamKey);}
function span(items:number[]) {return [Math.min(...items),Math.max(...items)];}
function rankingRanges(table:{profile:ReleaseProfile;rows:OutputRow[]}[]) {
  return table[0].rows.map(({team})=>{
    const scores=table.map(group=>group.rows.find(r=>r.team===team)!);
    return {team,rank:span(scores.map(s=>s.rank)),rate:span(scores.map(s=>s.rate)),aiRank:span(scores.flatMap(s=>s.rankByPolicy))};
  });
}
export type StudyOptions={screenSeeds:number[];confirmSeeds:number[];fixedSeeds:number[];finalistsPerProfile:number};
export const studyDefaults:StudyOptions={
  screenSeeds:Array.from({length:12},(_,i)=>i),
  confirmSeeds:Array.from({length:96},(_,i)=>i+128),
  fixedSeeds:Array.from({length:64},(_,i)=>i),
  finalistsPerProfile:5,
};
export function buildReleaseStudy(catalog:Profile[],options:StudyOptions=studyDefaults,onPhase?:(message:string)=>void) {
  const roster=supportedRoster(catalog);
  const byId=new Map(roster.map(p=>[p.id,p]));
  const all=researchTeams(roster);
  const index=new Map(all.map(ids=>[teamKey(ids),lineup(ids)]));
  const anchors=anchorIds.map(id=>researchTeam(teamIds[id],byId));
  const replacements=substitutions(roster).filter(row=>index.has(row.candidate));
  const interactions=synergyPlans.filter(plan=>synergyKeys(plan).every(key=>index.has(key)));
  const anchorKeys=anchorIds.map(id=>teamKey(teamIds[id]));
  const sampled=[...new Set([...anchorKeys,...replacements.map(row=>row.candidate),...interactions.flatMap(synergyKeys)])];
  const {screenSeeds,confirmSeeds,fixedSeeds,finalistsPerProfile}=options;
  const teams=new Map(sampled.map(key=>[key,researchTeam(index.get(key)!,byId)]));
  let games=0, timeout=0;
  const evaluate=(phase:string,keys:string[],seeds:number[])=>releaseProfiles.map(profile=>{
    onPhase?.(`${phase} ${profile} · ${keys.length} đội × ${seeds.length} seed`);
    const scores=new Map(keys.map(key=>{
      const row=measureTeam(teams.get(key)!,anchors,profile,probePolicies,seeds);
      games+=anchors.length*probePolicies.length*2*seeds.length;
      timeout+=row.timeouts;
      return [key,row] as const;
    }));
    return {profile,scores,rows:rankRows(scores)};
  });
  const screen=evaluate("Sàng lọc",sampled,screenSeeds);
  const finalists=new Set(anchorKeys);
  for (const table of screen) {
    const top=table.rows.slice(0,finalistsPerProfile);
    top.forEach(row=>finalists.add(row.team));
    // Retain the next close challenger for each profile if its uncertainty overlaps the cutoff.
    const challenger=table.rows[finalistsPerProfile],cutoff=top.at(-1);
    if (challenger&&cutoff&&challenger.confidence[1]>=cutoff.confidence[0]) finalists.add(challenger.team);
  }
  const confirmation=evaluate("Kiểm tra lại",[...finalists],confirmSeeds);
  onPhase?.("Sáu đội cố định · chéo 9 cặp AI");
  const fixed=analyzeProfiles(catalog,fixedSeeds,[...releaseProfiles],"reference-v41");
  timeout+=fixed.profiles.reduce((n,p)=>n+p.timeouts,0);
  const toRows=(tables:typeof screen)=>tables.map(({profile,rows})=>({profile,rows}));
  // A roster's screening score uses canonical ordering. Paired substitutions instead
  // keep both retained actors in their original slots, even when a canonical lineup differs.
  const controlCache=new Map(screen.map(({profile})=>[profile,new Map<string,Measured>()]));
  const control=(profile:ReleaseProfile,ids:TeamIds)=>{
    const key=teamKey(ids), existing=teams.get(key)!;
    const order=ids.join("+");
    const group=screen.find(table=>table.profile===profile)!;
    if (existing.map(p=>p.id).join("+")===order) return group.scores.get(key)!;
    const cache=controlCache.get(profile)!;
    let score=cache.get(order);
    if (!score) {
      score=measureTeam(researchTeam(ids,byId),anchors,profile,probePolicies,screenSeeds);
      games+=anchors.length*probePolicies.length*2*screenSeeds.length;
      timeout+=score.timeouts;
      cache.set(order,score);
    }
    return score;
  };
  onPhase?.("Đối chứng giữ nguyên vị trí · thay một thành viên và hiệp đồng");
  const controlled=replacements.map(row=>{
    const original=teamIds[row.anchor];
    const changed=original.map(id=>id===row.out?row.in:id);
    return {...row,estimates:releaseProfiles.map(profile=>{
      const a=control(profile,original), b=control(profile,changed);
      return {profile,...pairedDelta(a.blocks,b.blocks),byOpponent:b.byOpponent.map((rate,i)=>rate-a.byOpponent[i])};
    })};
  });
  const synergy=interactions.map(plan=>{
    const keys=synergyKeys(plan);
    return {...plan,keys,estimates:releaseProfiles.map(profile=>{
      const [ab,a0,b0,none]=synergyLineups(plan).map(ids=>control(profile,ids).blocks);
      const diffs=ab.map((value,i)=>value-a0[i]-b0[i]+none[i]);
      return {profile,estimate:diffs.reduce((a,b)=>a+b,0)/diffs.length,confidence:sampleInterval(diffs,-2,2)};
    })};
  });
  const fixedGames=fixed.gamesPerProfile*fixed.profiles.length;
  return {schema:1,official:false as const,version:"4.1.0",roster:roster.map(p=>p.id),legalTeams:all.length,
    anchors:anchorIds,policies:probePolicies,games:games+fixedGames,mixedGames:games,fixedGames,timeout,
    screen:{seeds:screenSeeds,count:sampled.length,profiles:toRows(screen),ranges:rankingRanges(screen)},
    confirmation:{seeds:confirmSeeds,count:finalists.size,profiles:toRows(confirmation),ranges:rankingRanges(confirmation)},
    fixed:{seeds:fixed.seeds,games:fixed.gamesPerProfile,profiles:fixed.profiles.map(({skills:_,pokemon:__,...row})=>row),
      ranges:fixed.ranges,comparisons:fixed.comparisons},
    controlled,synergy,teams:Object.fromEntries(teams.keys().map(key=>[key,index.get(key)!]))};
}
export type ReleaseStudy=ReturnType<typeof buildReleaseStudy>;
