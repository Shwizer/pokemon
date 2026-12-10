import assert from "node:assert/strict";
import { readFileSync, writeFileSync, createWriteStream } from "node:fs";
import { once } from "node:events";
import { createGzip } from "node:zlib";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { liveBattleOptions } from "../apps/web/app/research/unified/live-model.ts";
import { combatBaseline } from "../apps/web/app/research/unified/unit.ts";
import { byId, digest, reportDir, startingCommit } from "./phase3-parity.mjs";

const setup=JSON.parse(readFileSync(new URL("../reports/combat-phase2/benchmark-dex.json",import.meta.url)));
const roster=new Map(setup.teams.map(team=>[team.id,team.members.slice().sort().map(id=>byId.get(id))]));
const necrozmaTeam=setup.teams.find(team=>team.members.includes("mega-necrozma")).id;
const traceAt=process.argv.indexOf("--traces");
const gzip=traceAt===-1?undefined:createGzip();
const stream=gzip?.pipe(createWriteStream(process.argv[traceAt+1],{flags:"wx"}));
const totals={wins:0,draws:0,losses:0,actions:0,noNecrozmaCast:0,firstWipes:0,dusk:0,dawn:0,
  hitChecks:0,initialStatChecks:0,resonanceChecks:0,koMultiplierEvidence:{},mitigation:{guard:0,shield:0,immune:0,heavy:0,revive:0},
  lossEvidence:{statOrTempo:0,elementOrStab:0,specificMechanic:0,suspectedHandler:0}};
const samples=[];
const evidence=[];
const sideOf=key=>Number(String(key).split(":")[0]);
const isNear=(actual,expected)=>Math.abs(actual-expected)<1e-8*Math.max(1,Math.abs(expected));
for (const [index,match] of setup.matches.entries()) {
  if (![match.a,match.b].includes(necrozmaTeam)) continue;
  const pair=match.a+" vs "+match.b;
  const tally={pair,losses:0,lossEvidence:{...totals.lossEvidence},sampleSeed:null,traceHashes:[]};
  for (let trial=0;trial<setup.options.gamesPerPair;trial++) {
    const flip=Boolean(trial%2),left=flip?match.b:match.a,right=flip?match.a:match.b;
    const necSide=Number(right===necrozmaTeam);
    const squad=[roster.get(left),roster.get(right)];
    const seed=setup.options.seed+index*(setup.options.gamesPerPair/2)+Math.floor(trial/2);
    const b=new Battle(squad,liveBattleOptions(seed,true));
    const result=b.run(),{winner,events,ledger,casts}=result;
    const loss=winner!=="draw"&&winner!==(necSide===0?"left":"right");
    totals[loss?"losses":winner==="draw"?"draws":"wins"]++;
    totals.actions+=result.actions;
    totals.firstWipes+=Number(result.firstWipe);
    totals.noNecrozmaCast+=Number(!casts.some(c=>c.side===necSide));
    let dominant="statOrTempo",weight=0,dominantFactors=[];
    const killed=new Map();
    for (const cast of casts.filter(row=>row.side!==necSide)) for (const target of cast.targets) {
      if (target.ko) killed.set(target.target,{cast,target});
    }
    let violation=false;
    for (const event of events) {
      if (event.event==="dusk") totals.dusk++;
      if (event.event==="status"&&event.key==="dawn") totals.dawn++;
      if (event.event==="initialization") for (const unit of event.units) {
        const [side,id]=unit.key.split(":");
        const base=combatBaseline(squad[Number(side)].find(profile=>profile.id===id)).stats;
        for (const key of ["hp","dam","crit","def","arm","speed"]) {
          totals.initialStatChecks++;
          if (!isNear(unit.initial[key],base[key]*(b.config.scale[key]??1)*(b.config.breakthrough[key]??1))) violation=true;
        }
      }
      if (event.event==="guardian") totals.mitigation.guard++;
      if (event.event==="revive") totals.mitigation.revive++;
      if (event.event==="damage") {
        totals.mitigation.shield+=Number(event.absorbed>0);
        totals.mitigation.heavy+=Number(event.afterHeavy<event.incoming);
        if (!isNear(event.loss,event.before-event.after)||event.after<0||event.absorbed>event.afterHeavy) violation=true;
      }
      if (event.event!=="damage-calculation") continue;
      if (event.component!=="normal") continue;
      totals.hitChecks++;
      // Công thức game-2024-09-14: max(Công − Thủ, Công/10) × P3 + P4, rồi các hệ số nhân và lấy phần nguyên.
      const {raw,attack,defense,basis,scale,flat,condition,type,adaptability,resonant,critical,
        multiplier,offenseBuffs,vulnerability,mitigation,elementalMitigation,strongest,typeBonus,float,result:damage}=event;
      const source=basis==="dam-def"||basis==="crit-arm"?Math.max(attack-defense,attack*.1):attack;
      const expected=raw*condition*type*adaptability*resonant*critical*multiplier*
        offenseBuffs*vulnerability*mitigation*elementalMitigation*strongest*typeBonus*float;
      if (!isNear(raw,source*scale+flat)||!isNear(Math.max(0,Math.floor(expected)),damage)) violation=true;
      const stab=1;
      const [side,id]=String(event.target).split(":");
      const target=squad[Number(side)].find(p=>p.id===id);
      if (target) {
        totals.resonanceChecks++;
        if (!isNear(resonant,target.resonant?1:1+event.resonanceSources*.5)) violation=true;
      }
      totals.mitigation.immune+=Number(type===0);
      if (sideOf(event.target)!==necSide||killed.get(id)?.cast.action!==event.action) continue;
      const typed=Math.max(1,type)*stab*adaptability;
      const mechanic=resonant*critical*multiplier*offenseBuffs*vulnerability*strongest*typeBonus;
      const threshold=killed.get(id).target.hpBefore;
      if (typed>1&&damage/typed<threshold&&typed>weight) {dominant="elementOrStab";weight=typed;}
      if (mechanic>1&&damage/mechanic<threshold&&mechanic>weight) {
        dominant="specificMechanic";
        weight=mechanic;
        dominantFactors=Object.entries({resonant,critical,multiplier,offenseBuffs,vulnerability,strongest,typeBonus})
          .filter(([,value])=>value>1).map(([key])=>key);
      }
    }
    if (loss) {
      if (violation) dominant="suspectedHandler";
      tally.losses++;
      tally.lossEvidence[dominant]++;
      totals.lossEvidence[dominant]++;
      if (dominant==="specificMechanic") for (const key of dominantFactors) {
        totals.koMultiplierEvidence[key]=(totals.koMultiplierEvidence[key]??0)+1;
      }
    }
    const row={pair,seed,side:necSide,winner,actions:result.actions,
      ...(loss?{group:dominant}:{}),events,ledger,casts,incidental:result.incidental};
    tally.traceHashes.push(digest(row));
    if (trial===0) {samples.push(row);tally.sampleSeed=seed;}
    if (gzip&&!gzip.write(JSON.stringify(row)+"\n")) await once(gzip,"drain");
  }
  tally.traceDigest=digest(tally.traceHashes);
  delete tally.traceHashes;
  evidence.push(tally);
}
if (gzip) {
  gzip.end();
  await once(stream,"finish");
}
assert.equal(totals.wins+totals.draws+totals.losses,5000);
const report={startingCommit,seed:setup.options.seed,engine:setup.engine,profile:setup.profile,ai:setup.ai,build:"none",
  classification:"Mutually exclusive trace evidence. Strongest logged type/STAB or non-type multiplier whose removal would put a normal component below the cast-start HP. Stat/tempo is the residual group. This is not a counterfactual replay or reliability estimate. A handler suspicion means an arithmetic/state invariant failed.",
  totals,pairs:evidence};
for (const [file,value,space] of [["necrozma-audit.json",report,2],["necrozma-samples.json",samples,undefined]]) {
  const url=new URL(file,reportDir);
  if (process.argv.includes("--check")) assert.deepEqual(JSON.parse(JSON.stringify(value)),JSON.parse(readFileSync(url,"utf8")));
  else writeFileSync(url,JSON.stringify(value,null,space)+"\n");
}
console.log(JSON.stringify(totals));
