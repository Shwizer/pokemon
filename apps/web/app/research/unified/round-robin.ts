import type { Profile } from "../../data";
import { Battle } from "./battle.ts";
import type { Policy } from "./config";
import { isReleaseProfile, RESEARCH_RELEASE, type ReleaseProfile } from "./profiles.ts";
import { lineup, researchPolicies, researchTeam, researchTeams, supportedRoster, teamKey } from "./team-search.ts";

export const roundRobinScoring={win:3,draw:1,loss:0} as const;
export const defaultLeague={profile:"reference-v41",policy:"tactical",seed:0} as const;
type Details={profile:ReleaseProfile;policy:Policy;seed:number};
type Standing={ids:string[];wins:number;draws:number;losses:number};

export function standings(rows:Standing[]) {
  const sorted=rows.map(row=>({...row,
    games:row.wins+row.draws+row.losses,
    points:row.wins*roundRobinScoring.win+row.draws*roundRobinScoring.draw}))
    .sort((a,b)=>b.points-a.points||teamKey(a.ids).localeCompare(teamKey(b.ids),"en"));
  let rank=1;
  return sorted.map((row,i)=>{
    if (i>0&&row.points!==sorted[i-1].points) rank=i+1;
    return {...row,rank};
  });
}

export function assignRankedTeams<Row extends {ids:readonly string[]}>(ranked:readonly Row[]) {
  const remaining=new Set(ranked.flatMap(row=>row.ids));
  const teamByPokemon=new Map<string,number>();
  const assigned:{team:Row;order:number;borrowed:{id:string;from:number}[]}[]=[];
  while (remaining.size) {
    let team:Row|undefined;
    let newMembers=0;
    for (const row of ranked) {
      const uncovered=row.ids.filter(id=>remaining.has(id)).length;
      if (uncovered<=newMembers) continue;
      team=row;
      newMembers=uncovered;
      if (newMembers===Math.min(3,remaining.size)) break;
    }
    if (!team) break;
    const order=assigned.length+1;
    const borrowed=team.ids.flatMap(id=>{
      const from=teamByPokemon.get(id);
      return from===undefined?[]:[{id,from}];
    });
    assigned.push({team,order,borrowed});
    for (const id of team.ids) {
      if (remaining.delete(id)) teamByPokemon.set(id,order);
    }
  }
  return assigned;
}

export function playRoundRobin(teams:Profile[][],settings:Details,progress?:(games:number,total:number)=>void) {
  const {profile,policy,seed}=settings;
  if (teams.length<2||new Set(teams.map(team=>teamKey(team.map(p=>p.id)))).size!==teams.length||
      !isReleaseProfile(profile)||!researchPolicies.includes(policy)||!Number.isInteger(seed)||seed<0||seed>0xffffffff) {
    throw new Error("Danh sách đội, hồ sơ, AI hoặc seed không hợp lệ.");
  }
  const rows=teams.map(team=>({ids:team.map(p=>p.id),wins:0,draws:0,losses:0}));
  const pairs=teams.length*(teams.length-1)/2;
  const total=pairs*2;
  const options={profile,seed,policies:[policy,policy] as const};
  let played=0,timeouts=0;
  for (let i=0;i<teams.length-1;i++) {
    for (let j=i+1;j<teams.length;j++) {
      for (const [left,right] of [[i,j],[j,i]]) {
        const result=new Battle([teams[left],teams[right]],options).run();
        timeouts+=Number(result.timeout);
        if (result.winner==="draw") {
          rows[left].draws++;
          rows[right].draws++;
        } else {
          const [winner,loser]=result.winner==="left"?[left,right]:[right,left];
          rows[winner].wins++;
          rows[loser].losses++;
        }
        played++;
      }
    }
    progress?.(played,total);
  }
  return {schema:1,official:false as const,engine:RESEARCH_RELEASE,...settings,scoring:roundRobinScoring,
    pairs,games:played,gamesPerTeam:(teams.length-1)*2,timeouts,standings:standings(rows)};
}

export function allTeamLeague(catalog:Profile[],settings:Details=defaultLeague,progress?:(games:number,total:number)=>void) {
  const roster=supportedRoster(catalog);
  const byId=new Map(roster.map(p=>[p.id,p]));
  const teams=researchTeams(roster).map(ids=>researchTeam(lineup(ids),byId));
  return {...playRoundRobin(teams,settings,progress),rosterSize:roster.length};
}
export type RoundRobin=ReturnType<typeof allTeamLeague>;
