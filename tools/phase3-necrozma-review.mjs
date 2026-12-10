import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { liveBattleOptions } from "../apps/web/app/research/unified/live-model.ts";
import { byId, digest, reportDir } from "./phase3-parity.mjs";
import { normalDamageSpec } from "./phase3-damage-spec.mjs";

// Lưu trữ: kiểm toán này đo công thức nghiên cứu F₀/K của engine ≤ v4.1. Engine game-2024-09-14 đã thay công thức đó,
// nên công cụ chỉ chạy đúng tại commit cfb9d11 (trước khi thay engine). Mã được giữ nguyên để đối chiếu.
throw new Error("phase3-necrozma-review.mjs là kiểm toán lưu trữ của công thức F₀/K (engine ≤ v4.1). Chạy tại commit cfb9d11: git worktree add ../pokemon-v41 cfb9d11 && cd ../pokemon-v41 && node tools/phase3-necrozma-review.mjs --check");

const setup=JSON.parse(readFileSync(new URL("../reports/combat-phase2/benchmark-dex.json",import.meta.url)));
const roster=new Map(setup.teams.map(team=>[team.id,team.members.slice().sort().map(id=>byId.get(id))]));
const teamId=setup.teams.find(team=>team.members.includes("mega-necrozma")).id;
const skillIds={
  "mega-necrozma":["mega-necrozma-2","mega-necrozma-3","mega-necrozma-4","mega-necrozma-5"],
  "necrozma-sun":["necrozma-sun-2","necrozma-sun-3","necrozma-sun-4","necrozma-sun-5"],
  "necrozma-moon":["necrozma-moon-2","necrozma-moon-3","necrozma-moon-4","necrozma-moon-5"],
};
const groups={
  a:{meaning:"Eliminated before any actionable turn",count:0},
  b:{meaning:"Independently legal restrictions leave no cast (rage, cooldown or lock)",count:0},
  c:{meaning:"Expected legal/source skill absent, or an eligible cast blocked",count:0},
  d:{meaning:"Control or another cause outside an eligibility failure",count:0},
};
const close=(x,y)=>Math.abs(x-y)<=1e-10*Math.max(1,Math.abs(y));
const owns=(key,side)=>String(key).startsWith(side+":");
const view=unit=>({key:unit.key,turn:unit.turn,current:unit.stats.current,scale:unit.stats.scale,
  modifiers:unit.stats.activeModifiers(),hp:unit.hp,types:unit.types,traits:unit.traits??[],
  states:unit.statuses,resonant:unit.resonant});
const componentAudit={compared:0,mismatchedResults:0,mismatchedInputsOrLayers:0,byLayer:{},examples:[],maximumAbsoluteError:0};
class AuditBattle extends Battle {
  constructor(teams,seed,side) {
    super(teams,liveBattleOptions(seed,true));
    this.necSide=side;
    this.auditSeed=seed;
    this.decisions=[];
    assert.equal(this.config.randomMode,"paired");
    assert.equal(this.config.resonantPenalty,"single");
    assert.equal(this.config.critResistMode,"subtract");
    assert.equal(this.config.crit,"random");
    assert.equal(this.config.rounding,"fractional");
    assert.equal(this.config.f0,150);
    assert.equal(this.config.r,.25);
    assert.ok(close(this.config.damageK??7/15,7/15));
    assert.equal(this.config.gear,undefined);
  }
  select(unit) {
    const choice=super.select(unit);
    if (unit.side!==this.necSide) return choice;
    const understood=skillIds[unit.id];
    assert.ok(understood,`Unexpected Necrozma roster member ${unit.id}`);
    const declared=unit.skills.map(skill=>skill.id);
    const missing=understood.filter(id=>!declared.includes(id));
    const blocked={};
    const hasRageSource=this.units.some(ally=>ally.side===unit.side&&ally!==unit&&ally.alive&&ally.id==="source-25-24");
    for (const skill of unit.skills) {
      const reasons=[];
      if ((unit.cooldowns.get(skill.id)??0)>unit.turn) reasons.push("cooldown");
      if (unit.statuses.has("skill-lock:"+skill.id)||skill.ult&&unit.statuses.has("ult-lock")) reasons.push("skill-lock");
      if (skill.ult&&unit.rage<100&&!hasRageSource) reasons.push("rage");
      if (reasons.length) blocked[skill.id]=reasons;
    }
    this.decisions.push({actor:unit.key,action:this.actions,rage:unit.rage,declared,missing,blocked,
      eligible:declared.filter(id=>!blocked[id]),chosen:choice?.skill.id??null});
    return choice;
  }
  hit(a,t,incoming,part,skill,direct,wakesOnHit) {
    const event=this.events.at(-1);
    if (skill&&part.kind==="normal"&&event?.event==="damage-calculation"&&event.actor===a.key&&event.target===t.key&&event.skill===skill.id) {
      const independent=normalDamageSpec({a:view(a),t:view(t),skill,part,seed:this.auditSeed,phase:event.phase,
        position:event.componentIndex-1,resonanceSources:this.units.filter(unit=>unit.side===a.side&&unit.resonant).length,
        linkedCrit:skill.effect==="volt-flame"&&this.units.some(unit=>unit.side===a.side&&unit.id==="white-kyurem")?2:0,
        multiplier:event.skillMultiplier,ice:skill.effect==="zero"&&a.glut.length>=3?2.5:1});
      componentAudit.compared++;
      const delta=Math.abs(independent.result-incoming);
      componentAudit.maximumAbsoluteError=Math.max(componentAudit.maximumAbsoluteError,delta);
      const difference=Object.keys(independent).filter(layer=>!close(independent[layer],event[layer]));
      const resultMismatch=!close(independent.result,incoming);
      if (resultMismatch) componentAudit.mismatchedResults++;
      const layerMismatch=difference.filter(layer=>layer!=="result");
      if (layerMismatch.length) componentAudit.mismatchedInputsOrLayers++;
      for (const layer of difference) componentAudit.byLayer[layer]=(componentAudit.byLayer[layer]??0)+1;
      if ((resultMismatch||difference.length)&&componentAudit.examples.length<15) {
        componentAudit.examples.push({seed:this.auditSeed,actor:a.key,target:t.key,skill:skill.id,position:event.componentIndex,
          differences:Object.fromEntries(difference.map(layer=>[layer,{trace:event[layer],calculated:independent[layer]}])),
          incoming,calculated:independent.result});
      }
    }
    return super.hit(a,t,incoming,part,skill,direct,wakesOnHit);
  }
}

function classify(result,side,decisions) {
  const scheduled=result.events.filter(row=>row.event==="scheduled"&&owns(row.actor,side));
  if (decisions.some(row=>row.missing.length||row.eligible.length&&!row.chosen||row.chosen&&!row.eligible.includes(row.chosen))) return "c";
  const skips=result.events.filter(row=>row.event==="skipped"&&owns(row.actor,side));
  if (result.winner===(side===0?"right":"left")&&(!scheduled.length||
      scheduled.every(row=>skips.some(skip=>skip.reason==="ko"&&skip.action===row.action&&skip.actor===row.actor)))) return "a";
  if (decisions.length&&decisions.every(row=>row.declared.length&&!row.eligible.length)) return "b";
  return "d";
}

const samples={a:[],b:[],c:[],d:[]};
let games=0,noCast=0,firstWipes=0,selectedTurns=0,incorrectlyBlocked=0;
for (const [index,match] of setup.matches.entries()) {
  if (![match.a,match.b].includes(teamId)) continue;
  for (let trial=0;trial<setup.options.gamesPerPair;trial++) {
    const left=trial%2?match.b:match.a,right=trial%2?match.a:match.b;
    const side=Number(right===teamId);
    const seed=setup.options.seed+index*(setup.options.gamesPerPair/2)+Math.floor(trial/2);
    const battle=new AuditBattle([roster.get(left),roster.get(right)],seed,side);
    const result=battle.run();
    games++;
    firstWipes+=Number(result.firstWipe);
    selectedTurns+=battle.decisions.length;
    incorrectlyBlocked+=battle.decisions.filter(row=>row.missing.length||row.eligible.length&&!row.chosen||
      row.chosen&&!row.eligible.includes(row.chosen)).length;
    if (result.casts.some(cast=>cast.side===side)) continue;
    noCast++;
    const reason=classify(result,side,battle.decisions);
    groups[reason].count++;
    const pair=match.a+" vs "+match.b;
    const sampleSet=samples[reason];
    const pairCount=sampleSet.filter(row=>row.pair===pair).length;
    const duplicate=sampleSet.findIndex((row,i)=>sampleSet.findIndex(other=>other.pair===row.pair)!==i);
    if (sampleSet.length<3||!pairCount&&duplicate!==-1) {
      const sample={pair,seed,side,reason,decisions:battle.decisions,...result,digest:digest(result)};
      if (sampleSet.length===3) sampleSet.splice(duplicate,1);
      sampleSet.push(sample);
    }
  }
}
assert.equal(games,5000);
assert.equal(noCast,4000);
assert.equal(componentAudit.compared,17525);
const report={games,noCast,firstWipes,selectedTurns,incorrectlyBlocked,
  setup:{profile:setup.profile,ai:setup.ai,seed:setup.options.seed,gear:"none",f0:150,r:.25,k:"7/15"},
  groups:Object.fromEntries(Object.entries(groups).map(([key,row])=>[key,{...row,
    proportionOfNoCast:row.count/noCast,proportionOfAllGames:row.count/games,samples:samples[key].map(({pair,seed,side,digest})=>({pair,seed,side,digest}))}])),
  damage:{...componentAudit,protocol:"G9/G10 and reference config from live inputs before impact. Resolved component declaration and cast-specific skillMultiplier are upstream inputs; arithmetic, type chart, crit RNG and modifiers are re-derived. No gear. Normal components only.",relativeTolerance:1e-10}};
for (const [file,value] of [["necrozma-review.json",report],["necrozma-no-cast-samples.json",samples]]) {
  const url=new URL(file,reportDir);
  if (process.argv.includes("--check")) assert.deepEqual(JSON.parse(JSON.stringify(value)),JSON.parse(readFileSync(url)));
  else writeFileSync(url,JSON.stringify(value,null,file==="necrozma-review.json"?2:undefined)+"\n");
}
console.log(JSON.stringify(report,null,2));
if (incorrectlyBlocked||componentAudit.mismatchedInputsOrLayers||componentAudit.mismatchedResults) process.exitCode=1;
