import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { gzipSync } from "node:zlib";
import { analyzeProfiles, experimentalTeams } from "../apps/web/app/research/unified/experimental.ts";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { experimentalProfiles, EXPERIMENTAL_VERSION } from "../apps/web/app/research/unified/profiles.ts";

const {values}=parseArgs({options:{check:{type:"boolean"},seeds:{type:"string",default:"32"}}});
const size=Number(values.seeds);
if (!Number.isInteger(size)||size<2||size>1000) throw new Error("Choose 2–1000 seed blocks.");
const catalog=readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url));
const data=JSON.parse(catalog);
const body=analyzeProfiles(data.profiles,Array.from({length:size},(_,i)=>i));
const report={engine:EXPERIMENTAL_VERSION,catalogSha256:createHash("sha256").update(catalog).digest("hex"),...body};
const output=new URL("../apps/web/public/catalog/experimental-ranking-v4.json",import.meta.url);
function publish(path,content) {
  if (values.check) {
    if (!readFileSync(path).equals(Buffer.from(content))) throw new Error(`Artifact differs: ${path.pathname}`);
  } else writeFileSync(path,content);
}
publish(output,JSON.stringify(report)+"\n");
const rosters=experimentalTeams(data.profiles);
const traces=experimentalProfiles.flatMap(profile=>["arceus","paldea"].map(right=>{
  const input={left:"galar",right,profile,seed:0,policies:["aggressive","aggressive"]};
  const battle=new Battle([rosters.galar,rosters[right]],{...input,trace:true});
  const result=battle.run();
  const scheduled=result.events.filter(event=>event.event==="scheduled").slice(0,6);
  return {input,winner:result.winner,actions:result.actions,firstWipe:result.firstWipe,
    opening:scheduled.map(event=>event.actor),events:result.events,ledger:result.ledger};
}));
const tracePath=new URL("../reports/combat-v4.0/opening-comparison.ndjson.gz",import.meta.url);
publish(tracePath,gzipSync(traces.map(trace=>JSON.stringify(trace)).join("\n")+"\n",{level:9}));
console.log(`${report.profiles.length} profiles × ${report.gamesPerProfile} games = ${report.profiles.length*report.gamesPerProfile} games (${size} seed blocks).`);
