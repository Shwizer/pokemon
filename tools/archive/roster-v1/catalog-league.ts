import { rankTeams, type BenchmarkMatch } from "../../../apps/web/app/team-ranking.ts";
import { catalogLeagueSettings, catalogRosterKey, type CatalogRoster } from "./catalog-league-config.ts";
import { catalogTeamPlan } from "./catalog-teams.ts";
import { MAX_ACTIONS, simulate } from "./engine.ts";
import { buildRosterModel, ROSTER_MODEL_VERSION } from "./roster-model.ts";

export function runCatalogLeague(catalog:CatalogRoster, onProgress?:(games:number)=>void) {
  const plan=catalogTeamPlan(catalog);
  if (plan.teams.length<2) throw new Error("Cần ít nhất hai đội 3v3 để chạy vòng tròn.");
  const profiles=catalog.profiles.filter(profile=>!profile.archiveOnly)
    .map(profile=>({...profile,types:plan.typing[profile.id].types}));
  const byId=new Map(profiles.map(profile=>[profile.id,profile]));
  const {model}=buildRosterModel(profiles);
  const teams=plan.teams.map((team,index)=>({
    id:String(index+1), ids:team.ids, borrowed:team.borrowed,
    members:team.ids.map(id=>byId.get(id)!),
  }));
  const {seed,seedsPerPair}=catalogLeagueSettings;
  const gamesPerPair=2*seedsPerPair;
  const matches:BenchmarkMatch[]=[];
  let games=0, timeouts=0;
  for (const [i,a] of teams.entries()) {
    for (const b of teams.slice(i+1)) {
      const match:BenchmarkMatch={a:a.id,b:b.id,aWins:0,bWins:0,draws:0,meanActions:0};
      let actions=0;
      for (let offset=0;offset<seedsPerPair;offset++) for (const swapped of [false,true]) {
        const [left,right]=swapped?[b.members,a.members]:[a.members,b.members];
        const result=simulate(left,right,catalogLeagueSettings,seed+offset,false,model);
        actions+=result.actions;
        if (result.winner==="draw") {
          match.draws++;
          if (result.actions===MAX_ACTIONS) timeouts++;
        } else if (result.winner===(swapped?"right":"left")) match.aWins++;
        else match.bWins++;
      }
      match.meanActions=actions/gamesPerPair;
      matches.push(match);
      games+=gamesPerPair;
    }
    if (i<teams.length-1) onProgress?.(games);
  }
  const lineups=new Map(teams.map(({id,ids,borrowed})=>[id,{ids,borrowed}]));
  return {
    official:false as const, rosterKey:catalogRosterKey(catalog), modelVersion:ROSTER_MODEL_VERSION,
    ...catalogLeagueSettings, rosterSize:plan.rosterSize, unknownTypes:plan.unknownTypes,
    games, gamesPerPair, pairs:matches.length, timeouts,
    standings:rankTeams(matches).map(row=>({...row,...lineups.get(row.id)!})),
    matches,
  };
}

export type CatalogLeague = ReturnType<typeof runCatalogLeague>;
