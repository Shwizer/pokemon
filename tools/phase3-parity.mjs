import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { applyLiveProfile } from "../apps/web/app/profile-confirmations.ts";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { LIVE_PROFILE, liveBattleOptions } from "../apps/web/app/research/unified/live-model.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";
import { historicalProfile } from "../apps/web/app/research/unified/profiles.ts";

export const startingCommit="1e9aa72ff514ce29738cc47449db1549d6cdac22";
export const reportDir=new URL("../reports/combat-phase3/",import.meta.url);
export const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
export const byId=new Map(catalog.profiles.map(applyLiveProfile).map(p=>[p.id,p]));
const teams={...teamIds,zygardeDeoxys:["zygarde","zygarde-flare","source-25-08"]};
const items={
  miraidon:{item:"ITEM-17",amplifier:"AMP-08"},koraidon:{item:"ITEM-16"},archaludon:{item:"ITEM-01",amplifier:"AMP-09"},
  zygarde:{item:"ITEM-25"}, "zygarde-flare":{item:"ITEM-20"},
  "black-kyurem":{item:"ITEM-12"},"white-kyurem":{item:"ITEM-13"},"unova-kyurem":{item:"ITEM-11"},
  zacian:{item:"ITEM-40"},zamazenta:{item:"ITEM-41"},eternatus:{item:"ITEM-39"},
  arceus:{item:"ITEM-08"},"source-25-15":{item:"ITEM-04"},"source-25-24":{item:"ITEM-01"},
  "mega-necrozma":{item:"ITEM-09",amplifier:"AMP-10"},"necrozma-sun":{item:"ITEM-01"},"necrozma-moon":{item:"ITEM-10"},
  "source-25-08":{item:"ITEM-09"},
};
export const digest=value=>createHash("sha256").update(JSON.stringify(value)).digest("hex");
export function runParity() {
  const rows=[];
  for (const profile of ["live","equipped","historical"]) {
    const names=Object.keys(teams).filter(key=>profile==="historical"?key!=="zygardeDeoxys":key!=="zygarde");
    for (const [i,name] of names.entries()) for (const other of names.slice(i+1)) for (const reverse of [0,1]) {
      const ids=(reverse?[other,name]:[name,other]).map(k=>[...teams[k]].sort());
      const lineups=ids.map(team=>team.map(id=>byId.get(id)));
      const gear=profile==="equipped"?Object.fromEntries(ids.flatMap((team,side)=>team.map(id=>[side+":"+id,items[id]]))):undefined;
      const variants=profile==="equipped"?Object.fromEntries(ids.flatMap((team,side)=>team.includes("zygarde")?[[side+":zygarde","zygarde-bt-3-1"]]:[])):undefined;
      for (const seed of [17,1000,1043,8231]) {
        const live=liveBattleOptions(seed,true,reverse,gear);
        const options=profile==="historical"?{profile:historicalProfile,seed,trace:true}
          :{...live,profile:LIVE_PROFILE,config:{...live.config,...(variants?{variants}:{})}};
        const detail=new Battle(lineups,options);
        const result=detail.run();
        const fast=new Battle(lineups,{...options,trace:false,benchmark:true});
        const reduced=fast.run();
        const fields=({winner,actions,timeout,endReason,firstWipe})=>[winner,actions,timeout,endReason,firstWipe];
        const state=match=>match.units.map(unit=>match.state(unit));
        assert.deepEqual(fields(reduced),fields(result));
        assert.deepEqual(state(fast),state(detail));
        rows.push([profile,name,other,reverse,seed,...fields(result),
          digest([result.events,result.ledger,result.casts,result.incidental,state(detail)])]);
      }
    }
  }
  const totals=rows.reduce((out,row)=>{
    const found=out[row[0]]??={games:0,actions:0,left:0,right:0,draw:0,timeouts:0,wipes:0};
    found.games++; found[row[5]]++; found.actions+=row[6]; found.timeouts+=Number(row[7]); found.wipes+=Number(row[9]);
    return out;
  },{});
  return {startingCommit,catalogHash:digest(catalog),totals,columns:["profile","teamA","teamB","reverse","seed","winner","actions",
    "timeout","endReason","firstWipe","detailedSHA256"],rows};
}
if (process.argv[1]?.endsWith("/phase3-parity.mjs")) {
  const path=new URL("phase2-baseline.json",reportDir);
  const result=runParity();
  if (process.argv.includes("--freeze")) {
    const { execFileSync }=await import("node:child_process");
    assert.equal(execFileSync("git",["rev-parse","HEAD"],{encoding:"utf8"}).trim(),startingCommit);
    writeFileSync(path,JSON.stringify({...result,rows:undefined},null,2).slice(0,-2)+',\n  "rows": [\n    '+
      result.rows.map(row=>JSON.stringify(row)).join(",\n    ")+"\n  ]\n}\n",{flag:"wx"});
  } else assert.deepEqual(result,JSON.parse(readFileSync(path,"utf8")));
  console.log(JSON.stringify(result.totals));
}
