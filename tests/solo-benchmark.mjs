import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {applyLiveProfile} from "../apps/web/app/profile-confirmations.ts";
import {prepareLineups,soloTeams} from "../apps/web/app/research/league/live-model.ts";
import {accumulateBatch,checkpointMatches,leagueResults,makeCheckpoint,runLeagueBatch,scheduleLeague} from "../apps/web/app/research/league/live-bench.ts";
import {automaticTeams} from "../apps/web/app/research/league/live-optimizer.ts";
import {leagueRoster,runLeagueGame} from "../apps/web/app/research/game/league.ts";

const data=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const profiles=data.profiles.map(applyLiveProfile);
// Giải 1v1 chạy trong lõi game: roster là mọi hồ sơ chạy được trong lõi game.
const roster=leagueRoster(profiles);
const teams=soloTeams(roster),lineups=prepareLineups(teams,roster,"solo");
test("solo roster and 3v3 remain separate; one profile per participant",()=>{
  assert.equal(roster.length,91);
  assert.equal(new Set(teams.flatMap(t=>t.members)).size,roster.length);
  assert.equal(scheduleLeague(91,{mode:"solo",gamesPerPair:1000,seed:1000}).games,4095000);
  assert.throws(()=>prepareLineups(teams,roster,"dex"));
  assert.throws(()=>prepareLineups(automaticTeams(roster),roster,"solo"));
  assert.throws(()=>prepareLineups([...teams.slice(0,-1),{...teams.at(-1),members:teams[0].members}],roster,"solo"));
  const [a,b]=lineups.map(t=>t.profiles);
  assert.deepEqual([a.length,b.length],[1,1]);
  assert.ok(["left","right"].includes(runLeagueGame(a,b,1).winner));
});
test("game core: mirrored identical Pokemon are a Speed tie, the game scheduler always opens with the attacker, so swapping sides balances 500/500",()=>{
  const a=lineups[0].profiles;const first=[0,0],wins=[0,0];
  for(let seed=1000;seed<1500;seed++)for(let swapped=0;swapped<2;swapped++){
    const duel=runLeagueGame(a,a,seed);
    assert.equal(duel.tie,true);
    assert.equal(duel.first,0);
    first[swapped]++;
    wins[duel.winner==="left"?swapped:1-swapped]++;
  }
  assert.deepEqual(first,[500,500]);
  assert.deepEqual(wins,[500,500]);
});
test("full reference roster smoke league, exact accounting and separate checkpoint",()=>{
  const options={mode:"solo",gamesPerPair:2,seed:1000};
  const schedule=scheduleLeague(teams.length,options);
  let checkpoint=makeCheckpoint("solo-test","hash",teams,options);
  assert.equal(checkpoint.id,"benchmark-solo");
  assert.ok(checkpointMatches(checkpoint,"hash",teams,"solo"));
  assert.ok(!checkpointMatches(checkpoint,"hash",teams,"dex"));
  for(let i=schedule.batches-1;i>=0;i--){
    const batch=runLeagueBatch(schedule,lineups,i);
    checkpoint=accumulateBatch(checkpoint,batch,0);
    assert.equal(accumulateBatch(checkpoint,batch,0),checkpoint);
  }
  const result=leagueResults(checkpoint);
  assert.equal(checkpoint.completed,8190);
  assert.equal(result.matches.length,4095);
  assert.ok(result.standings.every(row=>row.played===180));
  assert.ok(result.standings.every(row=>row.draws===0));
  assert.equal(result.standings.reduce((s,row)=>s+row.wins,0),result.standings.reduce((s,row)=>s+row.losses,0));
});
