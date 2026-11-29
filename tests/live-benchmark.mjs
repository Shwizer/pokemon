import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { applyLiveProfile } from "../apps/web/app/profile-confirmations.ts";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { runUnifiedBatch } from "../apps/web/app/research/unified/batch.ts";
import { accumulateBatch, batchRange, checkpointMatches, leagueResults, makeCheckpoint, runLeagueBatch,
  scheduleLeague } from "../apps/web/app/research/unified/live-bench.ts";
import { DEFAULT_PAIR_GAMES, eligibleProfiles, liveBattleOptions, liveDataHash, prepareLineups } from "../apps/web/app/research/unified/live-model.ts";
import { automaticTeams, optimizeLiveTeams, optimizerBudget } from "../apps/web/app/research/unified/live-optimizer.ts";
import { schedule } from "../apps/web/app/research/unified/scheduler.ts";
import { buff } from "../apps/web/app/research/unified/unit.ts";

const data=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
data.profiles=data.profiles.map(applyLiveProfile);
const roster=eligibleProfiles(data.profiles);
const teams=automaticTeams(roster);
const lineups=prepareLineups(teams,roster);
const [a,b]=lineups.map(team=>team.profiles);

test("live roster excludes unimplemented forms and covers each eligible member once, borrowing only if necessary",()=>{
  assert.equal(data.profiles.filter(p=>!p.archiveOnly).length,91);
  assert.equal(roster.length,18);
  assert.equal(teams.length,6);
  assert.equal(lineups.flatMap(team=>team.borrowed).length,0);
  assert.equal(new Set(lineups.flatMap(team=>team.ids)).size,18);
  const oldRoster=roster.filter(profile=>profile.id!=="source-25-08");
  assert.equal(prepareLineups(automaticTeams(oldRoster),oldRoster).flatMap(team=>team.borrowed).length,1);
  assert.throws(()=>prepareLineups([{...teams[0],members:[...teams[0].members.slice(0,2),"source-25-46"]},...teams.slice(1)],roster));
  assert.equal(DEFAULT_PAIR_GAMES,1000);
  assert.equal(scheduleLeague(teams.length,{seed:0,gamesPerPair:DEFAULT_PAIR_GAMES}).games,15000);
  assert.equal(scheduleLeague(31,{seed:0,gamesPerPair:DEFAULT_PAIR_GAMES}).games,465000);
});

test("opening preference applies to equal-speed cross-side readiness and keeps RNG choices within a side",()=>{
  const actor=(id,side,speed,gauge=0)=>({id,side,gauge,stats:{normalized:()=>speed}});
  assert.equal(schedule([actor("a",0,105),actor("b",1,110)],()=>0,"seeded",0).actor.id,"b");
  assert.equal(schedule([actor("a",0,100),actor("b",1,100)],()=>0,"seeded",1).actor.id,"b");
  const tied=schedule([actor("a",0,100),actor("b",1,100),actor("c",1,100)],()=>.99,"seeded",1);
  assert.equal(tied.actor.id,"c");
  assert.equal(tied.openingTie,true);
  // Equal readiness from earlier gauge changes is not an opening Speed tie.
  assert.equal(schedule([actor("a",0,100,5000),actor("b",1,200)],()=>0,"seeded",1).openingTie,false);
});

test("500 mirrored seeds give symmetrical opening priority for identical teams",()=>{
  const first=[0,0];
  const observed=new Set();
  for (let seed=1000;seed<1500;seed++) for (const swapped of [0,1]) {
    const battle=new Battle([a,a],liveBattleOptions(seed,false));
    assert.ok(battle.step());
    assert.equal(battle.firstActor.side,0);
    assert.equal(battle.openingTie,true);
    observed.add(battle.firstActor.id);
    first[swapped]++;
  }
  assert.deepEqual(first,[500,500]);
  assert.ok(observed.size>=1);
});

test("effective Speed buffs and special queued turns continue to take priority",()=>{
  const changed=new Battle([a,a],liveBattleOptions(8,false));
  const buffed=changed.units.find(unit=>unit.side===1);
  buff(buffed,buffed,{key:"speed-test",rule:"test",values:{speed:20}});
  changed.step();
  assert.equal(changed.firstActor,buffed);
  assert.equal(changed.openingTie,false);
  const queued=new Battle([a,a],liveBattleOptions(8,false));
  const privileged=queued.units.find(unit=>unit.side===1);
  queued.queue.push(privileged);
  queued.step();
  assert.equal(queued.firstActor,privileged);
  assert.equal(queued.openingTie,false);
});

test("Detailed and Benchmark run identical combat and RNG across lineups and mirror directions",()=>{
  for (const {profiles:opponent} of lineups) for (const side of [0,1]) for (const seed of [0,5,1000]) {
    const squads=side?[opponent,a]:[a,opponent];
    const detailed=new Battle(squads,liveBattleOptions(seed,true,side));
    const fast=new Battle(squads,liveBattleOptions(seed,false,side));
    const left=detailed.run(),right=fast.run();
    for (const key of ["winner","timeout","endReason","actions","firstWipe"]) assert.equal(left[key],right[key],key);
    assert.deepEqual(detailed.units.map(unit=>detailed.state(unit)),fast.units.map(unit=>fast.state(unit)));
    assert.equal(detailed.firstActor.key,fast.firstActor.key);
    assert.equal(detailed.openingTie,fast.openingTie);
    assert.ok(left.events.length>0);
    assert.deepEqual([right.events,right.ledger,right.casts,right.incidental],[[],[],[],[]]);
    assert.ok(fast.units.every(unit=>!unit.received.length));
  }
  const result=runUnifiedBatch(roster,data.version,{left:a.map(p=>p.id).reverse(),right:b.map(p=>p.id).reverse(),
    mode:"diagnostic",count:1,seed:10,strategy:"balanced",scale:7/15,openingSide:0},()=>{},true);
  const expected=new Battle([a,b],liveBattleOptions(10,false)).run();
  assert.equal(result.example.winner,expected.winner);
  assert.equal(result.actionsMean,expected.actions);
});

test("pair slices are disjoint, score arithmetic balances, and recovery is idempotent in any completion order",async()=>{
  const hash=await liveDataHash(data);
  const options={seed:1000,gamesPerPair:102};
  const schedule=scheduleLeague(teams.length,options);
  assert.equal(schedule.pairs.length,15);
  assert.equal(new Set(schedule.pairs.map(pair=>pair.join("/"))).size,15);
  assert.throws(()=>scheduleLeague(teams.length,{...options,gamesPerPair:101}));
  const batches=Array.from({length:schedule.batches},(_,i)=>runLeagueBatch(schedule,lineups,i));
  for (const [i] of schedule.pairs.entries()) {
    const offset=i*schedule.batchesPerPair;
    assert.deepEqual(batchRange(schedule,offset),{pair:i,start:0,end:100});
    assert.deepEqual(batchRange(schedule,offset+1),{pair:i,start:100,end:102});
  }
  const fresh=makeCheckpoint("local",hash,teams,options);
  const complete=batches.reduce((state,batch)=>accumulateBatch(state,batch,1),fresh);
  let recovered=JSON.parse(JSON.stringify(accumulateBatch(fresh,batches[0],1)));
  assert.equal(leagueResults(recovered),undefined);
  assert.equal(accumulateBatch(recovered,batches[0],99),recovered);
  for (const batch of [...batches].reverse()) recovered=accumulateBatch(recovered,batch,1);
  assert.deepEqual(leagueResults(complete),leagueResults(recovered));
  const results=leagueResults(complete);
  assert.equal(complete.completed,schedule.games);
  assert.equal(results.standings.reduce((sum,row)=>sum+row.played,0),2*complete.completed);
  assert.equal(results.standings.reduce((sum,row)=>sum+row.wins-row.losses,0),0);
  assert.equal(results.standings.reduce((sum,row)=>sum+row.draws,0),
    2*results.matches.reduce((sum,row)=>sum+row.draws,0));
  for (const row of results.standings) {
    assert.equal(row.points,3*row.wins+row.draws);
    assert.equal(row.winRate,row.wins/row.played);
    assert.equal(row.played,options.gamesPerPair*(teams.length-1));
    assert.equal(row.rank,1+results.standings.filter(other=>other.points>row.points).length);
  }
  assert.ok(checkpointMatches(fresh,hash,teams));
  assert.ok(!checkpointMatches(fresh,hash,[{...teams[0],name:"Đội mới"},...teams.slice(1)]));
  const changed={...data,profiles:data.profiles.map((profile,i)=>i?profile:{...profile,name:"Đổi tên"})};
  assert.ok(!checkpointMatches(fresh,await liveDataHash(changed),teams));
});

test("bounded optimizer preserves locks and returns a valid proposal from measured games",()=>{
  const locked=teams.map((team,i)=>i===0?{...team,locked:true}:i===1?{...team,lockedMembers:[team.members[0]]}:team);
  const result=optimizeLiveTeams(locked,roster);
  assert.deepEqual(result.teams[0],locked[0]);
  assert.ok(result.teams[1].members.includes(locked[1].lockedMembers[0]));
  assert.ok(result.games>0&&result.games<=optimizerBudget.games);
  assert.ok(result.screened>0&&result.confirmed>0);
  assert.ok(result.after[0]>=result.before[0]);
  assert.equal(prepareLineups(result.teams,roster).length,6);
});

test("custom leagues accept only selected legal builds and invalidate incompatible checkpoints",async()=>{
  const [first]=teams;
  const [member]=first.members;
  const build={...first,id:"equipped",name:"Build đối chứng",gear:{[member]:{item:"ITEM-01",amplifier:"AMP-09"}}};
  const selection=[first,build];
  assert.throws(()=>prepareLineups(selection,roster,"dex"),/toàn bộ roster/);
  assert.throws(()=>prepareLineups([first,{...build,gear:{}}],roster,"custom"),/cùng build/);
  assert.throws(()=>prepareLineups([first,{...build,gear:{[member]:{item:"ITEM-39"}}}],roster,"custom"),/không hợp lệ/);
  const custom=prepareLineups(selection,roster,"custom");
  assert.equal(custom.length,2);
  assert.deepEqual(custom.map(team=>team.borrowed),[[],[]]);
  const hash=await liveDataHash(data);
  const options={seed:20,gamesPerPair:20,mode:"custom"};
  const initial=makeCheckpoint("custom",hash,selection,options);
  assert.ok(checkpointMatches(initial,hash,selection,"custom"));
  assert.ok(!checkpointMatches(initial,hash,selection));
  assert.ok(!checkpointMatches(initial,hash,[first,{...build,gear:{[member]:{item:"ITEM-08"}}}],"custom"));
  const schedule=scheduleLeague(2,options);
  assert.equal(schedule.games,20);
  const fast=runLeagueBatch(schedule,custom,0);
  assert.deepEqual(fast,runLeagueBatch(schedule,custom,0,true));
  const reversed=runLeagueBatch(schedule,[...custom].reverse(),0);
  assert.deepEqual([fast.totals.aWins,fast.totals.bWins,fast.totals.draws],
    [reversed.totals.bWins,reversed.totals.aWins,reversed.totals.draws]);
  assert.equal(leagueResults(accumulateBatch(initial,fast,12)).standings.length,2);
});
