import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { parseArgs } from "node:util";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { wilson } from "../apps/web/app/research/unified/batch.ts";
import { defaults, UNIFIED_VERSION } from "../apps/web/app/research/unified/config.ts";
import { gameRules } from "../apps/web/app/research/unified/research-model.ts";
import { requireDiagnostic } from "../apps/web/app/research/unified/gate.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";
import { skillKit } from "../apps/web/app/research/unified/skills.ts";

const { values }=parseArgs({options:{diagnostic:{type:"boolean"},regression:{type:"boolean"},n:{type:"string",default:"1"},
  out:{type:"string"}}});
requireDiagnostic(Boolean(values.diagnostic));
const n=Number(values.n);
if (n!==1&&n!==100) throw new Error("Dùng --n 1 hoặc --n 100.");
if (Boolean(values.regression)!==(n===100)) {
  throw new Error("Dùng --diagnostic --regression --n 100 riêng cho hồi quy 27.000 trận.");
}
const output=resolve(values.out??`reports/combat-v3.6/${values.regression?"regression":"smoke"}`);
mkdirSync(output,{recursive:true});
const catalogBytes=readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url));
const catalog=JSON.parse(catalogBytes);
const profileMap=new Map(catalog.profiles.map(profile=>[profile.id,profile]));
const teams=Object.fromEntries(Object.entries(teamIds).map(([key,ids])=>[key,ids.map(id=>profileMap.get(id))]));
const policies=["aggressive","tactical","random"];
const games=[], paired=[], skillMetrics=new Map(), hitMetrics=new Map();
const anomalous=new Map();
function metrics(){return {casts:0,targets:0,components:0,hpLoss:0,absorbed:0,kos:0,fullHpKos:0,blocked:0};}
function castMetrics(skill,targets,game) {
  const d=skill.aoe?game.aoe:game.single;
  d.casts++;
  const key=[skill.actor,skill.skill,skill.aoe?"aoe":"single"].join("|");
  let saved=skillMetrics.get(key);
  if (!saved) {
    saved={actor:skill.actor,skill:skill.skill,scope:skill.aoe?"aoe":"single",...metrics()};
    skillMetrics.set(key,saved);
  }
  saved.casts++;
  const firstPhase=new Map();
  for (const target of targets) {
    const original=firstPhase.get(target.target);
    if (!original) firstPhase.set(target.target,target);
    const fullHpKo=target.ko&&(original??target).hpBefore>=(original??target).maxHp-1e-9;
    const loss=target.components.reduce((total,c)=>total+c.loss,0);
    const absorbed=target.components.reduce((total,c)=>total+c.absorbed,0);
    for (const row of [d,saved]) {
      row.targets+=Number(!original);
      row.components+=target.components.length;
      row.hpLoss+=loss;
      row.absorbed+=absorbed;
      row.kos+=Number(target.ko);
      row.fullHpKos+=Number(fullHpKo);
      row.blocked+=Number(target.blocked);
    }
    const targetKey=key+"|"+target.target+"|"+target.phase;
    let t=hitMetrics.get(targetKey);
    if (!t) {
      t={actor:skill.actor,skill:skill.skill,scope:saved.scope,target:target.target,phase:target.phase,casts:0,parts:0,loss:0,fraction:0,
        ko:0,fullHpKo:0,finalCastParts:0,receivedCastsBeforeKo:0};
      hitMetrics.set(targetKey,t);
    }
    t.casts++;
    t.parts+=target.components.length;
    t.loss+=loss;
    t.fraction+=loss/target.maxHp;
    if (target.ko) {
      t.ko++;
      t.fullHpKo+=Number(fullHpKo);
      t.finalCastParts+=target.components.length;
      t.receivedCastsBeforeKo+=target.castsBeforeKo;
    }
  }
}
function game(left,right,ai0,ai1,seed) {
  const battle=new Battle([teams[left],teams[right]],{seed,policies:[ai0,ai1]});
  const result=battle.run();
  const row={left,right,ai0,ai1,seed,winner:result.winner,actions:result.actions,timeout:Number(result.timeout),
    short:Number(result.actions<=3),firstWipe:Number(result.firstWipe),endReason:result.endReason,castCount:result.casts.length,incidentalHpLoss:0,
    aoe:metrics(),single:metrics()};
  row.incidentalHpLoss=result.incidental.reduce((sum,c)=>sum+c.loss,0);
  for (const record of result.casts.filter(c=>c.offensive)) castMetrics(record,record.targets,row);
  if (row.short&&!values.regression) {
    const last=result.casts.filter(c=>c.targets.some(t=>t.ko)).at(-1);
    const signature=[row.firstWipe?"first-wipe":"short",left,right,last?.skill??"no-finishing-skill"].join("_");
    if (!anomalous.has(signature)) anomalous.set(signature,{left,right,ai0,ai1,seed});
  }
  games.push(row);
  return row;
}
function pairedInterval(positive,negative,denominator) {
  const z=2.241402727604947;
  const signPlus=wilson(positive,denominator,z), signMinus=wilson(negative,denominator,z);
  return [Math.max(-1,signPlus[0]-signMinus[1]),Math.min(1,signPlus[1]-signMinus[0])];
}
const names=Object.keys(teams);
for (let i=0;i<names.length;i++) for (const b of names.slice(i+1)) for (const aAI of policies) for (const bAI of policies) {
  const a=names[i];
  let positive=0,negative=0,firstWins=0,reverseWins=0,timeouts=0;
  for (let seed=0;seed<n;seed++) {
    const first=game(a,b,aAI,bAI,seed);
    const reverse=game(b,a,bAI,aAI,seed);
    const one=Number(first.winner==="left"),two=Number(reverse.winner==="right");
    firstWins+=one;
    reverseWins+=two;
    positive+=Number(one>two);
    negative+=Number(one<two);
    timeouts+=first.timeout+reverse.timeout;
  }
  const [low,high]=pairedInterval(positive,negative,n);
  paired.push({a,b,aAI,bAI,n,firstWins,reverseWins,positive,negative,gap:(positive-negative)/n,ciLow:low,ciHigh:high,timeouts});
}

const hash=(bytes)=>createHash("sha256").update(bytes).digest("hex");
const engineDir=new URL("../apps/web/app/research/unified/",import.meta.url);
const engineFiles=readdirSync(engineDir).filter(name=>name.endsWith(".ts")).sort();
const engineSources=Object.fromEntries(engineFiles.map(file=>[file,hash(readFileSync(new URL(file,engineDir)))]));
const gameByPolicy=new Map(games.map(g=>[[g.left,g.right,g.ai0,g.ai1,g.seed].join("|"),g]));
const policyComparison=[];
for (const left of names) for (const right of names.filter(name=>name!==left)) for (const opponent of ["aggressive","tactical"]) {
  let positive=0,negative=0;
  for (let seed=0;seed<n;seed++) {
    const a=Number(gameByPolicy.get([left,right,"aggressive",opponent,seed].join("|")).winner==="left");
    const b=Number(gameByPolicy.get([left,right,"tactical",opponent,seed].join("|")).winner==="left");
    positive+=Number(a>b);
    negative+=Number(a<b);
  }
  const [ciLow,ciHigh]=pairedInterval(positive,negative,n);
  policyComparison.push({left,right,opponent,n,positive,negative,gap:(positive-negative)/n,ciLow,ciHigh});
}
const coverageBytes=readFileSync(new URL("../reports/combat-v3.6/coverage.json",import.meta.url));
const metadata={
  mode:values.regression?"diagnostic-regression":"diagnostic-smoke",version:UNIFIED_VERSION,config:defaults,rules:gameRules.version,
  firstSeed:0,lastSeed:n-1,samplesPerPairPolicySide:n,
  catalog:{version:catalog.version,sha256:hash(catalogBytes),sources:catalog.documents},engineSources,
  coverageSha256:hash(coverageBytes),coverage:JSON.parse(coverageBytes).summary,
  builds:Object.fromEntries(Object.entries(teams).map(([team,profiles])=>[team,profiles.map(p=>({id:p.id,
    activeSkills:skillKit(p).map(s=>s.id),
    breakthrough:p.id==="source-25-15"?["Afterglow 1","Aeroblast 2","Safeguard nền","Flamethrower 1","Sacred Fire 2"]:
      p.id==="zygarde"?["Thousand Arrows 1","Thousand Waves 1","Glare 2","Core Enforcer 1"]:[]}))])),
  total:{games:games.length,timeout:games.reduce((n,g)=>n+g.timeout,0),short:games.reduce((n,g)=>n+g.short,0),
    firstWipe:games.reduce((n,g)=>n+g.firstWipe,0),representativeAnomalies:anomalous.size,
    aoe:metrics(),single:metrics()},
  endReasons:Object.fromEntries([...new Set(games.map(row=>row.endReason))].sort().map(reason=>[reason,games.filter(row=>row.endReason===reason).length])),
  warnings:[],
};
for (const row of games) for (const scope of ["aoe","single"]) for (const k of Object.keys(row[scope])) metadata.total[scope][k]+=row[scope][k];
for (const scope of ["aoe","single"]) {
  for (const metric of Object.keys(metadata.total[scope])) {
    const sum=[...skillMetrics.values()].filter(v=>v.scope===scope).reduce((s,v)=>s+v[metric],0);
    if (Math.abs(sum-metadata.total[scope][metric])>Math.max(1,Math.abs(sum))*1e-10) {
      throw new Error(`Tổng bộ đếm không khớp ${scope}.${metric}`);
    }
  }
}
if (metadata.total.timeout/games.length>=.01) metadata.warnings.push("Tỷ lệ timeout tổng từ 1%.");
if (metadata.total.short/games.length>.05) metadata.warnings.push("Tỷ lệ trận ≤3 hành động vượt 5%; cần điều tra.");
metadata.timeoutGroups=paired.filter(v=>v.timeouts/(2*n)>=.05);
metadata.aiSideChecks=paired.filter(v=>v.aAI!=="random"&&v.bAI!=="random"&&(v.ciLow>0||v.ciHigh<0));
function csv(rows) {
  if (!rows.length) return "";
  const keys=Object.keys(rows[0]);
  const value=(v)=>typeof v==="string"?'"'+v.replaceAll('"','""')+'"':String(v??"");
  return keys.join(",")+"\n"+rows.map(row=>keys.map(key=>value(row[key])).join(",")).join("\n")+"\n";
}
const flatten=({aoe,single,...row})=>({...row,...Object.fromEntries([["aoe",aoe],["single",single]].flatMap(([scope,obj])=>
  Object.entries(obj).map(([name,value])=>[scope+"_"+name,value])))});
const meanHits=[...hitMetrics.values()].map(row=>({...row,meanLoss:row.loss/row.casts,meanHpFraction:row.fraction/row.casts,
  meanFinalCastParts:row.ko?row.finalCastParts/row.ko:null,meanReceivedCastsBeforeKo:row.ko?row.receivedCastsBeforeKo/row.ko:null}));

function trace(input,openingOnly=false) {
  const {left,right,seed,ai0,ai1}=input;
  const battle=new Battle([teams[left],teams[right]],{seed,policies:[ai0,ai1],trace:true});
  const outcome=battle.run();
  const schedule=outcome.events.filter(e=>e.event==="scheduled");
  const firstOther=schedule.findIndex(e=>!String(e.actor).startsWith("0:"));
  const actorsBefore=new Set(schedule.slice(0,firstOther<0?schedule.length:firstOther).map(e=>e.actor));
  return {input,scheduleFirstSix:schedule.slice(0,6).map(e=>e.actor),opponentScheduled:firstOther>=0,
    allLeftBeforeFirstRight:actorsBefore.size===3,actions:outcome.actions,timeout:outcome.timeout,
    events:openingOnly?outcome.events.filter(e=>e.action<=6):outcome.events,ledger:openingOnly?outcome.ledger.filter(e=>e.action<=6):outcome.ledger};
}
const openings=["arceus","paldea"].map(right=>trace({left:"galar",right,seed:0,ai0:"aggressive",ai1:"aggressive"},true));
writeFileSync(resolve(output,"summary.json"),JSON.stringify(metadata,null,2)+"\n");
const gameRows=csv(games.map(flatten));
if (values.regression) writeFileSync(resolve(output,"games.csv.gz"),gzipSync(gameRows,{level:9}));
else writeFileSync(resolve(output,"games.csv"),gameRows);
writeFileSync(resolve(output,"paired.csv"),csv(paired));
writeFileSync(resolve(output,"policy-comparison.csv"),csv(policyComparison));
writeFileSync(resolve(output,"skill-metrics.csv"),csv([...skillMetrics.values()]));
writeFileSync(resolve(output,"hit-to-kill.csv"),csv(meanHits));
writeFileSync(resolve(output,"opening-trace.json"),JSON.stringify(openings,null,2)+"\n");
if (!values.regression) writeFileSync(resolve(output,"short-traces.ndjson"),[...anomalous.values()].map(input=>JSON.stringify(trace(input))).join("\n")+(anomalous.size?"\n":""));
console.log(JSON.stringify(metadata.total));
