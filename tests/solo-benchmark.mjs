import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import {applyLiveProfile} from "../apps/web/app/profile-confirmations.ts";
import {Battle} from "../apps/web/app/research/unified/battle.ts";
import {eligibleProfiles,liveBattleOptions,prepareLineups,soloTeams} from "../apps/web/app/research/unified/live-model.ts";
import {accumulateBatch,checkpointMatches,leagueResults,makeCheckpoint,runLeagueBatch,scheduleLeague} from "../apps/web/app/research/unified/live-bench.ts";
import {automaticTeams} from "../apps/web/app/research/unified/live-optimizer.ts";

const data=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const roster=eligibleProfiles(data.profiles.map(applyLiveProfile));
const teams=soloTeams(roster),lineups=prepareLineups(teams,roster,"solo");
test("solo roster and 3v3 remain separate; one profile per participant",()=>{
  assert.equal(roster.length,18);
  assert.equal(new Set(teams.flatMap(t=>t.members)).size,roster.length);
  assert.equal(scheduleLeague(18,{mode:"solo",gamesPerPair:1000,seed:1000}).games,153000);
  assert.equal(scheduleLeague(91,{mode:"solo",gamesPerPair:1000,seed:1000}).games,4095000);
  assert.throws(()=>prepareLineups(teams,roster,"dex"));
  assert.throws(()=>prepareLineups(automaticTeams(roster),roster,"solo"));
  assert.throws(()=>prepareLineups([...teams.slice(0,-1),{...teams.at(-1),members:teams[0].members}],roster,"solo"));
  const [a,b]=lineups.map(t=>t.profiles);
  assert.throws(()=>new Battle([a,b],liveBattleOptions(1,false)));
  const solo=new Battle([a,b],{...liveBattleOptions(1,false),format:"solo"});
  assert.equal(solo.units.length,2);
  assert.equal(solo.units.filter(u=>u.side===0).length,1);
});
test("solo mirrored identical Pokemon balance ties 500/500 and detailed/fast agree",()=>{
  const a=lineups[0].profiles;let first=[0,0];
  for(let seed=1000;seed<1500;seed++)for(let swapped=0;swapped<2;swapped++){
    const duel=new Battle([a,a],{...liveBattleOptions(seed,false),format:"solo"});
    assert.ok(duel.step());
    assert.equal(duel.openingTie,true);
    first[duel.firstActor.side===0?swapped:1-swapped]++;
  }
  assert.deepEqual(first,[500,500]);
  for(const opponent of lineups.slice(1))for(const seed of [1,1000]){
    const sides=[a,opponent.profiles];
    const detailed=new Battle(sides,{...liveBattleOptions(seed,true),format:"solo"});
    const fast=new Battle(sides,{...liveBattleOptions(seed,false),format:"solo"});
    const x=detailed.run(),y=fast.run();
    for(const key of ["winner","timeout","endReason","actions","firstWipe"])assert.equal(x[key],y[key]);
    assert.deepEqual(detailed.units.map(u=>detailed.state(u)),fast.units.map(u=>fast.state(u)));
  }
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
  assert.equal(checkpoint.completed,306);
  assert.equal(result.matches.length,153);
  assert.ok(result.standings.every(row=>row.played===34));
  assert.equal(result.standings.reduce((s,row)=>s+row.wins,0),result.standings.reduce((s,row)=>s+row.losses,0));
});
