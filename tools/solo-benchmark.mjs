// Run the same live round robin on Node without producing a precomputed web ranking.
import {readFileSync} from "node:fs";
import {applyLiveProfile} from "../apps/web/app/profile-confirmations.ts";
import {soloTeams,prepareLineups,DEFAULT_PAIR_GAMES,DEFAULT_SEED} from "../apps/web/app/research/unified/live-model.ts";
import {LEAGUE_ENGINE,leagueRoster} from "../apps/web/app/research/game/league.ts";
import {scheduleLeague,runLeagueBatch,makeCheckpoint,accumulateBatch,leagueResults} from "../apps/web/app/research/unified/live-bench.ts";
const data=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const profiles=data.profiles.map(applyLiveProfile);
// Giải 1v1 chạy trong lõi game: mọi hồ sơ chạy được trong lõi game.
const roster=leagueRoster(profiles);
const teams=soloTeams(roster),lineups=prepareLineups(teams,roster,"solo");
const options={mode:"solo",gamesPerPair:Number(process.argv[2]??DEFAULT_PAIR_GAMES),seed:DEFAULT_SEED};
const schedule=scheduleLeague(teams.length,options);
let checkpoint=makeCheckpoint("solo-cli","local-cli",teams,options);
const start=performance.now();
for(let i=0;i<schedule.batches;i++)checkpoint=accumulateBatch(checkpoint,runLeagueBatch(schedule,lineups,i),performance.now()-start);
const result=leagueResults(checkpoint);
if(!result)throw Error("Incomplete solo league");
const names=new Map(teams.map(t=>[t.id,t.name]));
console.log(JSON.stringify({engine:LEAGUE_ENGINE,roster:roster.length,games:checkpoint.completed,options,elapsedMs:Math.round(performance.now()-start),standings:result.standings.map(r=>({...r,name:names.get(r.id)}))},null,2));
