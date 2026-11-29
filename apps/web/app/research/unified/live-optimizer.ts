import type { Profile } from "../../data";
import { Battle } from "./battle.ts";
import { teamIds } from "./opening.ts";
import { teamSynergies, typedAssists } from "./team-synergy.ts";
import { gearForSides, liveBattleOptions, prepareLineups, teamBuildKey, type LiveTeam, type TournamentMode } from "./live-model.ts";
import { artifactSkill } from "./equipment.ts";
import { skillKit } from "./skills.ts";

const references=Object.entries(teamIds);
const names:Record<string,string>={paldea:"Tam Long Paldea",zygarde:"Song Thần Zygarde",unova:"Tam Long Unova",
  galar:"Vương Giả Galar",arceus:"Arceus",necrozma:"Necrozma"};
const synergy=(ids:readonly string[])=>teamSynergies(ids).reduce((sum,link)=>sum+(link.kind==="core"?2:1),0);
export const optimizerBudget={
  passes:4,scan:512,candidates:32,finalists:3,games:24000,screenSeeds:4,confirmSeeds:32,
  screenStart:0xe4d17000,confirmStart:0xf4d17000,
} as const;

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

function allocationKey(teams:LiveTeam[]) {
  return JSON.stringify(teams.map(teamBuildKey));
}

function switchMembers(a:LiveTeam,b:LiveTeam,remove:string[],incoming:string[]) {
  const gear={...a.gear};
  for (const id of remove) delete gear[id];
  for (const id of incoming) if (b.gear?.[id]) gear[id]=b.gear[id];
  return {...a,members:a.members.filter(id=>!remove.includes(id)).concat(incoming),gear};
}

export function optimizeLiveTeams(teams:LiveTeam[],roster:Profile[],mode:TournamentMode="dex") {
  const initial=prepareLineups(teams,roster,mode);
  const byId=new Map(roster.map(profile=>[profile.id,profile]));
  const fixed=references.filter(([,ids])=>ids.every(id=>byId.has(id)))
    .map(([,ids])=>({profiles:[...ids].sort().map(id=>byId.get(id)!),gear:{}}));
  const opponents=fixed.length>=2?fixed:initial.slice(0,8);
  const locks=new Set(teams.flatMap(team=>team.locked?team.members:team.lockedMembers));
  const memberLocked=(team:LiveTeam,id:string)=>mode==="dex"?locks.has(id):team.lockedMembers.includes(id);
  const exactSynergy=(team:LiveTeam)=>synergy(team.members)+typedAssists(team.members.map(id=>byId.get(id)!)).reduce((sum,link)=>sum+link.count,0);
  const kitElements=new Map(roster.map(p=>[p.id,
    skillKit(p,undefined,true,true).flatMap(skill=>skill.parts.filter(part=>part.kind==="normal").map(part=>part.element))]));
  const scoreCache={screen:new Map<string,number[]>(),confirm:new Map<string,number[]>()};
  const limits=optimizerBudget;
  let games=0;
  let screened=0;
  let confirmed=0;
  let swaps=0;

  function priority(teams:LiveTeam[]) {
    return teams.reduce((sum,team)=>{
      const coverage=new Set(team.members.flatMap(id=>{
        const elements=kitElements.get(id)??[];
        const extra=artifactSkill(team.gear?.[id]);
        return extra?[...elements,...extra.parts.map(part=>part.element)]:elements;
      }));
      return sum+10*exactSynergy(team)+coverage.size;
    },0);
  }

  function evaluate(allocation:LiveTeam[],stage:"screen"|"confirm") {
    const seeds=stage==="screen"?limits.screenSeeds:limits.confirmSeeds;
    const seedStart=stage==="screen"?limits.screenStart:limits.confirmStart;
    const cache=scoreCache[stage];
    const keys=allocation.map(teamBuildKey);
    const byKey=new Map(allocation.map((team,i)=>[keys[i],team]));
    const costs=[...byKey.keys()].filter(key=>!cache.has(key)).length*opponents.length*seeds*2;
    if (games+costs>limits.games) return;
    for (const [key,team] of byKey) {
      if (cache.has(key)) continue;
      const members=[...team.members].sort().map(id=>byId.get(id)!);
      const normalized=team.gear??{};
      const points=[];
      for (const [i,opponent] of opponents.entries()) {
        let subtotal=0;
        const gear=[gearForSides(normalized,opponent.gear),gearForSides(opponent.gear,normalized)];
        for (let seed=0;seed<seeds;seed++) for (const swapped of [0,1]) {
          const squads=swapped?[opponent.profiles,members]:[members,opponent.profiles];
          const battle=new Battle(squads as [Profile[],Profile[]],liveBattleOptions(seedStart+i*seeds+seed,false,0,gear[swapped]));
          const {winner}=battle.run();
          subtotal+=winner==="draw"?1:Number(winner===(swapped?"right":"left"))*3;
          games++;
        }
        points.push(subtotal);
      }
      cache.set(key,points);
    }
    const matchups=keys.map(key=>cache.get(key)!);
    const points=matchups.map(row=>row.reduce((sum,value)=>sum+value,0));
    const score=[points.reduce((sum,value)=>sum+value,0),allocation.reduce((sum,team)=>sum+exactSynergy(team),0)];
    return {score,points,matchups};
  }

  function retainsOrImprovesCore(origin:LiveTeam[],candidate:LiveTeam[],before:number[][],after:number[][]) {
    const whole=new Set(candidate.flatMap(team=>teamSynergies(team.members).filter(link=>link.kind==="core").map(link=>link.rules)));
    const affected=new Set<number>();
    for (const [index,team] of origin.entries()) {
      for (const link of teamSynergies(team.members).filter(link=>link.kind==="core"&&!whole.has(link.rules))) {
        affected.add(index);
        candidate.forEach((row,i)=>{
          if (row.members.some(id=>(link.ids as readonly string[]).includes(id))) affected.add(i);
        });
      }
    }
    for (const index of affected) {
      const changes=after[index].map((points,i)=>points-before[index][i]);
      if (changes.filter(value=>value>=6).length<2||changes.reduce((sum,value)=>sum+value,0)<opponents.length*2) return false;
    }
    return true;
  }

  function proposals(current:LiveTeam[],pass:number) {
    const candidateMap=new Map<string,{teams:LiveTeam[];prior:number}>();
    const currentKey=allocationKey(current);
    function add(candidate:LiveTeam[]) {
      const key=allocationKey(candidate);
      if (key===currentKey||candidateMap.has(key)) return;
      try {prepareLineups(candidate,roster,mode);} catch {return;}
      candidateMap.set(key,{teams:candidate,prior:priority(candidate)});
    }
    const mutable=current.map((_,i)=>i).filter(i=>!current[i].locked);
    if (pass===0&&mode==="dex"&&!locks.size&&current.every(team=>!Object.keys(team.gear??{}).length)) {
      add(automaticTeams(roster).map((team,i)=>({...current[i],members:team.members})));
    }
    if (pass===0) for (let start=0;start+2<mutable.length&&start<8;start++) {
      const group=mutable.slice(start,start+3);
      for (const slot of [0,1,2]) {
        const moving=group.map(index=>current[index].members[slot]);
        if (new Set(moving).size!==3||moving.some((id,i)=>memberLocked(current[group[i]],id))) continue;
        add(current.map((team,index)=>{
          const position=group.indexOf(index);
          const donor=(position+1)%3;
          return position<0?team:switchMembers(team,current[group[donor]],[moving[position]],[moving[donor]]);
        }));
      }
    }
    if (mode==="dex"&&mutable.includes(current.length-1)) {
      const last=current.at(-1)!;
      const loans=prepareLineups(current,roster).at(-1)!.borrowed;
      for (const {id} of loans) if (!locks.has(id)) for (const {id:replacement} of roster) {
        if (last.members.includes(replacement)||locks.has(replacement)) continue;
        add([...current.slice(0,-1),switchMembers(last,{...last,gear:{}},[id],[replacement])]);
      }
    }
    let inspected=0;
    const ordered=[...mutable.slice(pass),...mutable.slice(0,pass)];
    scan: for (const [position,i] of ordered.entries()) for (const j of ordered.slice(position+1)) {
      const a=current[i], b=current[j];
      for (const slots of [[0],[1],[2],[0,1],[0,2],[1,2]]) {
        const from=slots.map(p=>a.members[p]);
        for (const other of slots.length===1?[[0],[1],[2]]:[[0,1],[0,2],[1,2]]) {
          if (inspected++>=limits.scan) break scan;
          const to=other.map(p=>b.members[p]);
          if (from.some(id=>memberLocked(a,id)||to.includes(id))||to.some(id=>memberLocked(b,id))) continue;
          add(current.map((team,x)=>x===i?switchMembers(a,b,from,to):x===j?switchMembers(b,a,to,from):team));
        }
      }
    }
    // Keep a mix of supported synergies and candidates from other parts of the current split.
    const rows=[...candidateMap.values()];
    const byPrior=[...rows].sort((a,b)=>b.prior-a.prior).slice(0,limits.candidates*3/4);
    const nested=new Set(byPrior);
    const remaining=rows.filter(row=>!nested.has(row));
    const slots=limits.candidates-byPrior.length;
    for (let i=0;i<slots&&remaining.length;i++) {
      const at=Math.floor(i*remaining.length/slots);
      const candidate=remaining[at];
      if (!nested.has(candidate)) {byPrior.push(candidate);nested.add(candidate);}
    }
    return byPrior;
  }

  const before=evaluate(teams,"confirm");
  if (!before) throw new Error("Ngân sách tối ưu không đủ để đánh giá các đội đã chốt.");
  let current=teams;
  let best=before;
  for (let pass=0;pass<limits.passes;pass++) {
    const candidates=proposals(current,pass).flatMap(({teams:allocation})=>{
      const score=evaluate(allocation,"screen");
      if (!score) return [];
      screened++;
      return [{allocation,score:score.score}];
    }).sort((a,b)=>b.score[0]-a.score[0]||b.score[1]-a.score[1]);
    let next=current;
    const baseline=best;
    for (const {allocation} of candidates.slice(0,limits.finalists)) {
      const score=evaluate(allocation,"confirm");
      if (!score) break;
      confirmed++;
      // Require a measurable aggregate gain, or equal combat points and more sourced links.
      const improved=score.score[0]-best.score[0]>=opponents.length*2||score.score[0]===best.score[0]&&score.score[1]>best.score[1];
      if (improved&&retainsOrImprovesCore(current,allocation,baseline.matchups,score.matchups)) {
        next=allocation;
        best=score;
      }
    }
    if (next===current) break;
    current=next;
    swaps++;
  }
  return {teams:current,before:before.score,after:best.score,pointsBefore:before.points,pointsAfter:best.points,swaps,games,screened,confirmed};
}
