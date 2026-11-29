import type { Profile } from "../../data";
import { Battle } from "./battle.ts";
import { teamIds } from "./opening.ts";
import { teamSynergies } from "./team-synergy.ts";
import { liveBattleOptions, prepareLineups, type LiveTeam } from "./live-model.ts";

const references=Object.entries(teamIds);
const names:Record<string,string>={paldea:"Tam Long Paldea",zygarde:"Song Thần Zygarde",unova:"Tam Long Unova",
  galar:"Vương Giả Galar",arceus:"Arceus",necrozma:"Necrozma"};
const synergy=(ids:readonly string[])=>teamSynergies(ids).reduce((sum,link)=>sum+(link.kind==="core"?2:1),0);
const SEED=0xe4d17000;
const PASSES=2;
const MAX_SWAPS=16;
const SEEDS=2;

export function automaticTeams(roster:readonly Profile[]) {
  if (roster.length<4) return [];
  const available=new Set(roster.map(p=>p.id).sort());
  const teams:LiveTeam[]=[];
  const add=(members:string[],name?:string)=>{
    const number=teams.length+1;
    teams.push({id:`team-${number}`,name:name??`Đội ${number}`,members,locked:false,lockedMembers:[]});
    members.forEach(id=>available.delete(id));
  };
  for (const [id,members] of references) {
    if (members.every(member=>available.has(member))) add([...members],names[id]);
  }
  while (available.size>=3) add([...available].slice(0,3));
  if (available.size) {
    const remaining=[...available];
    const used=roster.map(p=>p.id).sort().filter(id=>!available.has(id));
    const loans=3-remaining.length;
    const lineups=loans===1 ? used.map(id=>[...remaining,id])
      :used.flatMap((id,i)=>used.slice(i+1).map(other=>[...remaining,id,other]));
    lineups.sort((a,b)=>synergy(b)-synergy(a));
    const completed=lineups[0];
    const preset=references.find(([,ids])=>ids.every(id=>completed.includes(id)));
    add(completed,preset?names[preset[0]]:undefined);
  }
  prepareLineups(teams,roster);
  return teams;
}

export function optimizeLiveTeams(teams:LiveTeam[],roster:Profile[]) {
  let current=teams;
  const locks=new Set(teams.flatMap(team=>team.locked?team.members:team.lockedMembers));
  const byId=new Map(roster.map(profile=>[profile.id,profile]));
  const fixed=references.filter(([,ids])=>ids.every(id=>byId.has(id)))
    .map(([,ids])=>[...ids].sort().map(id=>byId.get(id)!));
  const initial=prepareLineups(teams,roster);
  const opponents=fixed.length>=2?fixed:initial.map(team=>team.profiles);
  const cache=new Map<string,number>();
  let games=0;

  function measure(ids:string[]) {
    const sorted=[...ids].sort();
    const key=JSON.stringify(sorted);
    const known=cache.get(key);
    if (known!==undefined) return known;
    const allies=sorted.map(id=>byId.get(id)!);
    let points=0;
    for (const [i,foes] of opponents.entries()) for (let seed=0;seed<SEEDS;seed++) {
      for (const swapped of [false,true]) {
        const battle=new Battle(swapped?[foes,allies]:[allies,foes],liveBattleOptions(SEED+i*SEEDS+seed,false));
        const {winner}=battle.run();
        points+=winner==="draw"?1:Number(winner===(swapped?"right":"left"))*3;
        games++;
      }
    }
    cache.set(key,points);
    return points;
  }
  function quality(lineups:LiveTeam[]) {
    const points=lineups.map(team=>measure(team.members));
    return [Math.min(...points),points.reduce((sum,point)=>sum+point,0),
      lineups.reduce((sum,team)=>sum+synergy(team.members),0)];
  }
  function improves(a:number[],b:number[]) {
    const difference=a.findIndex((value,i)=>value!==b[i]);
    return difference>=0&&a[difference]>b[difference];
  }
  const before=quality(current);
  let best=before;
  let swaps=0;
  for (let pass=0;pass<PASSES;pass++) {
    const candidates:{teams:LiveTeam[];links:number}[]=[];
    for (const [i,a] of current.entries()) for (const [j,b] of current.entries()) {
      if (j<=i||a.locked||b.locked) continue;
      for (const x of a.members) for (const y of b.members) {
        if (x===y||locks.has(x)||locks.has(y)||a.members.includes(y)||b.members.includes(x)) continue;
        const first=a.members.map(id=>id===x?y:id), second=b.members.map(id=>id===y?x:id);
        const teams=current.map((team,pos)=>pos===i?{...team,members:first}:pos===j?{...team,members:second}:team);
        try {prepareLineups(teams,roster);} catch {continue;}
        candidates.push({teams,links:synergy(first)+synergy(second)-synergy(a.members)-synergy(b.members)});
      }
    }
    candidates.sort((a,b)=>b.links-a.links);
    let next=current;
    for (const {teams} of candidates.slice(0,MAX_SWAPS)) {
      const score=quality(teams);
      if (improves(score,best)) {next=teams;best=score;}
    }
    if (next===current) break;
    current=next;
    swaps++;
  }
  return {teams:current,before,after:best,swaps,games};
}
