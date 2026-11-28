import type { Profile } from "../../data";
import { Battle } from "./battle.ts";
import type { Policy } from "./config";
import { teamIds } from "./opening.ts";
import { experimentalProfiles, isReleaseProfile, referenceProfile, type ProfileId } from "./profiles.ts";

type Team = keyof typeof teamIds;
const teams = Object.keys(teamIds) as Team[];
const policies:Policy[] = ["aggressive","tactical","random"];

export function experimentalTeams(catalog:Profile[]) {
  const byId = new Map(catalog.map(profile=>[profile.id,profile]));
  return Object.fromEntries(teams.map(team=>[team,teamIds[team].map(id=>{
    const profile = byId.get(id);
    if (!profile) throw new Error(`Thiếu hồ sơ ${id} trong catalog.`);
    return profile;
  })])) as Record<Team,Profile[]>;
}

export function experiments(seeds:number[]) {
  if (seeds.length<2||new Set(seeds).size!==seeds.length||seeds.some(seed=>!Number.isInteger(seed)||seed<0||seed>0xffffffff)) {
    throw new Error("Need two or more unique unsigned 32-bit seeds.");
  }
  return teams.flatMap((a,i)=>teams.slice(i+1).flatMap(b=>policies.flatMap(aAI=>policies.flatMap(bAI=>
    seeds.flatMap(seed=>[
      {left:a,right:b,policies:[aAI,bAI] as const,seed},
      {left:b,right:a,policies:[bAI,aAI] as const,seed},
    ]),
  ))));
}
type Scenario = ReturnType<typeof experiments>[number];
type Score = {games:number; wins:number; draws:number};
type SeedScores=Map<number,Score>;
const empty = ():Score=>({games:0,wins:0,draws:0});
function score(bank:SeedScores,seed:number,win:boolean,draw:boolean) {
  const entry = bank.get(seed)??empty();
  entry.games++;
  entry.wins+=Number(win);
  entry.draws+=Number(draw);
  bank.set(seed,entry);
}
function mean(values:number[]) {
  return values.reduce((sum,value)=>sum+value,0)/values.length;
}

/** Treat a seed's reused AI/side/opponent scenarios as one block. */
function sampling(values:number[],lower=0,upper=1) {
  const center=mean(values);
  const variance=values.reduce((sum,value)=>sum+(value-center)**2,0)/(values.length-1);
  if (values.every(value=>value===lower||value===upper)&&variance===0) {
    // Expected rate is at most the chance of any event in a seed block at the boundary.
    const bound=(upper-lower)*(1-.025**(1/values.length));
    return center===lower?[lower,lower+bound]:[upper-bound,upper];
  }
  const radius=variance===0?(upper-lower)*Math.sqrt(Math.log(40)/(2*values.length)):1.96*Math.sqrt(variance/values.length);
  return [Math.max(lower,center-radius),Math.min(upper,center+radius)];
}
function summarize(bank:SeedScores) {
  const blocks=[...bank.values()];
  const games=blocks.reduce((sum,entry)=>sum+entry.games,0);
  const wins=blocks.reduce((sum,entry)=>sum+entry.wins,0);
  const draws=blocks.reduce((sum,entry)=>sum+entry.draws,0);
  return {games,wins,draws,winRate:wins/games,sampling95:sampling(blocks.map(row=>row.wins/row.games))};
}
type Counter = {appearances:number; survived:number; casts:number; hpLoss:number};
function counter(table:Record<string,Counter>,id:string) {
  return table[id]??(table[id]={appearances:0,survived:0,casts:0,hpLoss:0});
}
function record(report:ReturnType<Battle["run"]>) {
  const detail = {hpLoss:0,absorbed:0,aoeCasts:0,singleCasts:0,aoeHpLoss:0,singleHpLoss:0,koTargets:0,
    castsReceivedAtKo:0,finalComponentsAtKo:0};
  for (const cast of report.casts) {
    if (!cast.offensive) continue;
    if (cast.aoe) detail.aoeCasts++;
    else detail.singleCasts++;
    for (const target of cast.targets) {
      const loss = target.components.reduce((sum,item)=>sum+item.loss,0);
      detail.hpLoss+=loss;
      detail.absorbed+=target.components.reduce((sum,item)=>sum+item.absorbed,0);
      if (cast.aoe) detail.aoeHpLoss+=loss;
      else detail.singleHpLoss+=loss;
      if (target.ko) {
        detail.koTargets++;
        detail.castsReceivedAtKo+=target.castsBeforeKo;
        detail.finalComponentsAtKo+=target.components.length;
      }
    }
  }
  return detail;
}
function measure(rosters:Record<Team,Profile[]>,scenarios:Scenario[],profile:ProfileId) {
  const byTeam = Object.fromEntries(teams.map(team=>[team,new Map()])) as Record<Team,SeedScores>;
  const matchup = new Map<string,SeedScores>();
  const policyMatches = new Map<string,SeedScores>();
  const sideMatches = new Map<string,SeedScores>();
  const openings:Record<string,{games:number;foeScheduled:number;foeAttacked:number;firstThree:number;allAttacked:number}> = {};
  const pokemon:Record<string,Counter> = {};
  const skills:Record<string,{casts:number; damage:number; targets:number; kos:number; aoeCasts:number;
    receivedCastsAtKo:number; finalComponentsAtKo:number; components:Record<string,number>}> = {};
  let actions=0, firstWipes=0, short=0, timeouts=0, incidentalHpLoss=0;
  const totals = {hpLoss:0,absorbed:0,aoeCasts:0,singleCasts:0,aoeHpLoss:0,singleHpLoss:0,koTargets:0,
    castsReceivedAtKo:0,finalComponentsAtKo:0};
  const outcomes = scenarios.map(scenario=>{
    const {left,right,seed,policies}=scenario;
    const opponent=left==="galar"?right:right==="galar"?left:"";
    const battle=new Battle([rosters[left],rosters[right]],{profile,seed,policies,collectOpening:Boolean(opponent)});
    const result=battle.run();
    const {winner}=result;
    if (opponent) {
      const side=left==="galar"?0:1;
      const bar=openings[opponent]??(openings[opponent]={games:0,foeScheduled:0,foeAttacked:0,firstThree:0,allAttacked:0});
      bar.games++;
      const schedule=battle.openingActors;
      const other=schedule.findIndex(actor=>actor.side!==side);
      if (other>=0) {
        bar.foeScheduled++;
        bar.firstThree+=Number(new Set(schedule.slice(0,other).map(actor=>actor.id)).size===3);
      } else if (battle.units.some(actor=>actor.side!==side&&actor.turn>0)) {
        bar.foeScheduled++;
        bar.firstThree+=Number(new Set(schedule.map(actor=>actor.id)).size===3);
      }
      const attacks=result.casts.filter(cast=>cast.offensive);
      const firstFoeAttack=attacks.findIndex(cast=>cast.side!==side);
      if (firstFoeAttack>=0) {
        bar.foeAttacked++;
        bar.allAttacked+=Number(new Set(attacks.slice(0,firstFoeAttack).map(cast=>cast.actor)).size===3);
      }
    }
    const wide=record(result);
    for (const metric of Object.keys(totals) as (keyof typeof totals)[]) totals[metric]+=wide[metric];
    actions+=result.actions;
    firstWipes+=Number(result.firstWipe);
    short+=Number(result.actions<=3);
    timeouts+=Number(result.timeout);
    incidentalHpLoss+=result.incidental.reduce((sum,item)=>sum+item.loss,0);
    for (const [index,team,other,side] of [[0,left,right,"left"],[1,right,left,"right"]] as const) {
      score(byTeam[team],seed,winner===side,winner==="draw");
      for (const [bank,key] of [[matchup,`${team}/${other}`],[policyMatches,`${team}/${other}/${policies[index]}/${policies[1-index]}`],[sideMatches,`${team}/${side}`]] as const) {
        let entry=bank.get(key);
        if (!entry) {entry=new Map();bank.set(key,entry);}
        score(entry,seed,winner===side,winner==="draw");
      }
    }
    for (const unit of battle.units) {
      const player=counter(pokemon,unit.id);
      player.appearances++;
      player.survived+=Number(unit.alive);
    }
    for (const cast of result.casts) {
      const player=counter(pokemon,cast.actor);
      const key=`${cast.actor}/${cast.skill}`;
      const usage=skills[key]??(skills[key]={casts:0,damage:0,targets:0,kos:0,aoeCasts:0,
        receivedCastsAtKo:0,finalComponentsAtKo:0,components:{}});
      player.casts++;
      usage.casts++;
      usage.aoeCasts+=Number(cast.aoe);
      usage.targets+=new Set(cast.targets.map(target=>target.target)).size;
      for (const target of cast.targets) {
        const loss=target.components.reduce((sum,part)=>sum+part.loss,0);
        usage.damage+=loss;
        if (target.ko) {
          usage.kos++;
          usage.receivedCastsAtKo+=target.castsBeforeKo;
          usage.finalComponentsAtKo+=target.components.length;
        }
        for (const component of target.components) {
          usage.components[component.component]=(usage.components[component.component]??0)+1;
        }
        player.hpLoss+=loss;
      }
    }
    return winner;
  });
  const results=teams.map(team=>({team,...summarize(byTeam[team])})).sort((a,b)=>b.wins-a.wins);
  const games=scenarios.length;
  return {
    outcomes,
    data:{profile,games,actions,actionsMean:actions/games,firstWipes,short,timeouts,incidentalHpLoss,...totals,
      ranked:results.map(row=>({...row,rank:1+results.filter(other=>other.wins>row.wins).length})),
      matchups:Object.fromEntries([...matchup].map(([key,bank])=>[key,summarize(bank)])),
      policyMatches:Object.fromEntries([...policyMatches].map(([key,bank])=>[key,summarize(bank)])),
      sideMatches:Object.fromEntries([...sideMatches].map(([key,bank])=>[key,summarize(bank)])),
      openings,pokemon,skills},
  };
}
function span(values:number[]) {return [Math.min(...values),Math.max(...values)];}
export function analyzeProfiles(catalog:Profile[],seeds:number[],ids:ProfileId[]=experimentalProfiles,baseline:ProfileId=referenceProfile) {
  const allowed=(id:ProfileId)=>isReleaseProfile(baseline)?isReleaseProfile(id):experimentalProfiles.includes(id);
  if (!ids.includes(baseline)||new Set(ids).size!==ids.length||ids.some(id=>!allowed(id))) {
    throw new Error("Experiment requires the paired reference and uniquely selected experimental profiles.");
  }
  const scenarios=experiments(seeds);
  const rosters=experimentalTeams(catalog);
  const results=ids.map(id=>measure(rosters,scenarios,id));
  const reference=results[ids.indexOf(baseline)];
  const ranges=teams.map(team=>{
    const rows=results.map(result=>result.data.ranked.find(row=>row.team===team)!);
    const matches=teams.filter(other=>other!==team).map(other=>({other,winRate:span(results.map(result=>result.data.matchups[`${team}/${other}`].winRate))}));
    return {team,rank:span(rows.map(row=>row.rank)),winRate:span(rows.map(row=>row.winRate)),matches};
  });
  const comparisons=results.filter(result=>result!==reference).map(result=>{
    const flips = new Map<number,number>();
    let changed=0;
    for (const [i,scenario] of scenarios.entries()) {
      const flip=Number(result.outcomes[i]!==reference.outcomes[i]);
      changed+=flip;
      flips.set(scenario.seed,(flips.get(scenario.seed)??0)+flip);
    }
    const {data}=result, original=reference.data;
    const matchups=Object.fromEntries(Object.entries(data.matchups).map(([key,row])=>[key,row.winRate-original.matchups[key].winRate]));
    const teamDeltas=Object.fromEntries(data.ranked.map(row=>[row.team,row.winRate-original.ranked.find(other=>other.team===row.team)!.winRate]));
    return {profile:data.profile,changed,flipRate:changed/scenarios.length,
      flipSampling95:sampling([...flips.values()].map(value=>value/(scenarios.length/seeds.length))),
      actionsDelta:data.actionsMean-original.actionsMean,firstWipeDelta:(data.firstWipes-original.firstWipes)/data.games,
      damagePerBattleDelta:(data.hpLoss-original.hpLoss)/data.games, teamDeltas, matchupDeltas:matchups};
  });
  return {version:1,seeds,policies,rosters:teamIds,gamesPerProfile:scenarios.length,
    completeCoverage:false as const, official:false as const,
    ranges, comparisons, profiles:results.map(({data})=>data)};
}
export type ExperimentalRanking=ReturnType<typeof analyzeProfiles>;
