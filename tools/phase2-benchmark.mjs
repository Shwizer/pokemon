import { readFileSync } from "node:fs";
import { performance } from "node:perf_hooks";
import { applyLiveProfile } from "../apps/web/app/profile-confirmations.ts";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { accumulateBatch, leagueResults, makeCheckpoint, runLeagueBatch, scheduleLeague } from "../apps/web/app/research/league/live-bench.ts";
import { DEFAULT_PAIR_GAMES, DEFAULT_SEED, liveDataHash, prepareLineups } from "../apps/web/app/research/league/live-model.ts";
import { LIVE_AI, LIVE_ENGINE, LIVE_PROFILE, eligibleProfiles, liveBattleOptions } from "../apps/web/app/research/unified/live-model.ts";
import { automaticTeams, optimizeLiveTeams, optimizerBudget } from "../apps/web/app/research/league/live-optimizer.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";

const data=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
data.equipmentSha256=readFileSync(new URL("../apps/web/public/catalog/equipment.sha256",import.meta.url),"utf8").trim();
data.profiles=data.profiles.map(applyLiveProfile);
const roster=eligibleProfiles(data.profiles);
const fixed=process.argv.includes("--fixed");
const start=performance.now();
const optimized=fixed?undefined:optimizeLiveTeams(automaticTeams(roster),roster);
const optimizationMs=Math.round(performance.now()-start);
const teams=optimized?.teams??Object.entries(teamIds).map(([id,members])=>({id,name:id,members:[...members],locked:true,lockedMembers:[]}));
const mode=fixed?"custom":"dex";
const lineups=prepareLineups(teams,roster,mode);
const options={seed:DEFAULT_SEED,gamesPerPair:DEFAULT_PAIR_GAMES,mode};
const schedule=scheduleLeague(teams.length,options);
const hash=await liveDataHash(data);
let checkpoint=makeCheckpoint("phase2",hash,teams,options);
const began=performance.now();
for (let index=0;index<schedule.batches;index++) {
  checkpoint=accumulateBatch(checkpoint,runLeagueBatch(schedule,lineups,index),performance.now()-began);
}
const {matches,standings}=leagueResults(checkpoint);
const sample=new Battle([lineups[0].profiles,lineups[1].profiles],liveBattleOptions(options.seed,true)).run();
const firstAttack=sample.events.find(event=>event.event==="damage-calculation");
const opening=sample.events.filter(event=>event.event==="scheduled").slice(0,3);
console.log(JSON.stringify({ engine:LIVE_ENGINE,profile:LIVE_PROFILE,ai:LIVE_AI,dataHash:hash,options,
  coverage:{roster:roster.length,current:data.profiles.filter(p=>!p.archiveOnly).length},teams,
  optimizer:optimized?{...optimized,teams:undefined,budget:optimizerBudget,ms:optimizationMs}:null,
  games:checkpoint.completed,ms:Math.round(checkpoint.activeMs),gamesPerSecond:Math.round(checkpoint.completed*1000/checkpoint.activeMs),
  maxRssMiB:Math.round(process.resourceUsage().maxRSS/1024),standings,matches,
  trace:{teams:teams.slice(0,2).map(team=>team.id),seed:options.seed,winner:sample.winner,actions:sample.actions,
    opening:opening.map(({action,actor,extra})=>({action,actor,extra})),firstAttack},
},null,2));
