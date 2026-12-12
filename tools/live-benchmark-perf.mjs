import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { parseArgs } from "node:util";
import { applyLiveProfile } from "../apps/web/app/profile-confirmations.ts";
import { BATCH_GAMES, runLeagueBatch, scheduleLeague } from "../apps/web/app/research/unified/live-bench.ts";
import { prepareLineups } from "../apps/web/app/research/unified/live-model.ts";
import { leagueRoster } from "../apps/web/app/research/game/league.ts";
import { automaticTeams } from "../apps/web/app/research/unified/live-optimizer.ts";

if (!isMainThread) {
  const {roster,teams,detailed}=workerData;
  const lineups=prepareLineups(teams,roster);
  const schedule=scheduleLeague(teams.length,{seed:1000,gamesPerPair:10000});
  const pairs=schedule.pairs.length;
  parentPort.postMessage({ready:true});
  parentPort.on("message",index=>{
    const offset=index%schedule.batches;
    const cycle=Math.floor(index/schedule.batches);
    const batch=(offset%pairs)*schedule.batchesPerPair+Math.floor(offset/pairs);
    const options={...schedule.options,seed:schedule.options.seed+cycle*2**20};
    const start=performance.now();
    const {totals}=runLeagueBatch({...schedule,options},lineups,batch);
    parentPort.postMessage({totals,compute:performance.now()-start});
  });
} else {
  const {values}=parseArgs({options:{
    counts:{type:"string",default:"1000,10000,100000"},
    workers:{type:"string",default:"4"},
    "benchmark-only":{type:"boolean"},
    "multi-only":{type:"boolean"},
  }});
  const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
  const roster=leagueRoster(catalog.profiles.map(applyLiveProfile)); // Benchmark chạy trong lõi game
  const teams=automaticTeams(roster);
  const workers=Number(values.workers);
  const n=values.counts.split(",").map(Number);
  assert.ok(n.every(count=>Number.isInteger(count)&&count>0&&count%BATCH_GAMES===0));
  assert.ok(Number.isInteger(workers)&&workers>=2&&workers<=8);

  async function measure(games,count,detailed) {
    const begin=performance.now();
    const batches=games/BATCH_GAMES;
    const totals={};
    const pool=[];
    let cursor=0,handled=0,compute=0,ready=0;
    let startup=0;
    try {
      await new Promise((resolve,reject)=>{
        for (let i=0;i<count;i++) {
          const worker=new Worker(new URL(import.meta.url),{workerData:{roster,teams,detailed}});
          pool.push(worker);
          worker.on("error",reject);
          worker.on("message",message=>{
            if (message.ready) {
              if (++ready===count) startup=performance.now()-begin;
            } else {
              for (const [key,value] of Object.entries(message.totals)) totals[key]=(totals[key]??0)+value;
              compute+=message.compute;
              handled++;
            }
            if (handled===batches) resolve();
            else if (cursor<batches) worker.postMessage(cursor++);
          });
        }
      });
    } finally {await Promise.all(pool.map(worker=>worker.terminate()));}
    const ms=performance.now()-begin;
    console.log(JSON.stringify({games,workers:count,mode:detailed?"repeat":"benchmark",
      ms:Math.round(ms),gamesPerSecond:Math.round(1000*games/ms),startupMs:Math.round(startup),
      workerComputeMs:Math.round(compute),maxRssMiB:Math.round(process.resourceUsage().maxRSS/1024),totals}));
    return totals;
  }
  for (const games of n) {
    if (values["multi-only"]) {await measure(games,workers,false);continue;}
    const single=await measure(games,1,false);
    const multi=await measure(games,workers,false);
    assert.deepEqual(multi,single);
    if (!values["benchmark-only"]) assert.deepEqual(await measure(games,1,true),single);
  }
}
