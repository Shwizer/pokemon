import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";

const repo=fileURLToPath(new URL("../",import.meta.url));
const reports=join(repo,"reports");
const output=resolve(process.argv[2]??join(reports,"combat-v3.6"));
const v35Commit="c43b3f440fad3ea7c61bd85fb247dab384596659";
const tmp=mkdtempSync(join(tmpdir(),"pokeland-v36-audit-"));
const enginePath="apps/web/app/research/unified";
const typeChart="apps/web/app/research/type-chart.ts";
const catalogPath="apps/web/public/catalog/2.0.json";
const catalog=JSON.parse(readFileSync(join(repo,catalogPath)));
const profiles=new Map(catalog.profiles.map(p=>[p.id,p]));
const readJson=path=>JSON.parse(readFileSync(path,"utf8"));
const hash=bytes=>createHash("sha256").update(bytes).digest("hex");
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<=1e-8*Math.max(1,Math.abs(expected)),`${actual} ≠ ${expected}`);
const readGames=version=>{
  const base=join(reports,`combat-v${version}`,"smoke");
  const [header,...rows]=readFileSync(join(base,"games.csv"),"utf8").trim().split("\n");
  const fields=header.split(",");
  return {summary:readJson(join(base,"summary.json")),rows:rows.map(row=>Object.fromEntries(row.split(",")
    .map((value,index)=>[fields[index],value.replace(/^"|"$/g,"")])))};
};
function input(row) {
  return {left:row.left,right:row.right,ai0:row.ai0,ai1:row.ai1,seed:Number(row.seed)};
}
function squads(row) {return [row.left,row.right].map(team=>teamIds[team].map(id=>profiles.get(id)));}
function start(Engine,row,config,teams=squads(row),prepare) {
  const battle=new Engine(teams,{trace:true,seed:Number(row.seed),policies:[row.ai0,row.ai1],config});
  prepare?.(battle);
  return battle.run();
}
const key=row=>[row.left,row.right,row.ai0,row.ai1,row.seed].join("|");
function replay(result,row) {
  assert.equal(result.actions,Number(row.actions),key(row));
  assert.equal(result.winner,row.winner,key(row));
  assert.equal(Number(result.firstWipe),Number(row.firstWipe),key(row));
  assert.equal(Number(result.timeout),Number(row.timeout),key(row));
}
const rounded=n=>Math.round(n*1e7)/1e7;
function projection(e) {
  if (e.event==="scheduled") return [e.event,e.actor,Boolean(e.extra)];
  if (e.event==="cast") return [e.event,e.actor,e.skill,e.targets];
  if (e.event==="damage") return [e.event,e.source,e.target,e.skill??null,e.component,rounded(e.incoming),
    rounded(e.absorbed),rounded(e.loss),Boolean(e.ko)];
}
function divergence(a,b) {
  const left=a.map(projection).filter(Boolean);
  const right=b.map(projection).filter(Boolean);
  const index=Array.from({length:Math.max(left.length,right.length)},(_,i)=>i)
    .find(i=>JSON.stringify(left[i])!==JSON.stringify(right[i]));
  return index===undefined?null:{index,before:left[index]??null,after:right[index]??null};
}
function frame(result) {
  return {winner:result.winner,actions:result.actions,timeout:result.timeout,firstWipe:result.firstWipe,
    events:result.events.filter(e=>["scheduled","cast","damage","ko","status","status-dispelled","debuff-reflected","debuff-blocked","damage-calculation","ultimate-being","skipped","battle-end"].includes(e.event))};
}
function reasons(change) {
  if (!change) return [];
  const used=[change.before,change.after].flatMap(x=>x??[]).filter(x=>typeof x==="string");
  const outcomes=[];
  if (used.some(x=>x==="zamazenta-5")) outcomes.push("Steel Beam / hồ sơ nền dòng 288, mô hình GA7");
  if (used.some(x=>x.includes("kyurem"))) outcomes.push("Unova state or skill / nguồn U1–U7 và hồ sơ nền mục 5–7");
  if (used.some(x=>x.includes("necrozma"))) outcomes.push("Necrozma stats, conditions, ability, or move / N1–N15");
  if (used.some(x=>x==="arceus-5")) outcomes.push("Void, pay, marked target, or mitigation / AR6, AR8–AR11, G8");
  if (used.some(x=>["miraidon-4","miraidon-6","zacian-4","zacian-6"].includes(x))) outcomes.push("Buff chuẩn bị trước đòn / hồ sơ nền mục 8 và 11");
  return outcomes.length?outcomes:["Sai khác tại event đã nêu, có thể do nhiều thay đổi upstream hoặc nhánh RNG."];
}
// Counterfactuals exist only in the audit. They isolate differences identified in the
// preceding checkpoints and do not propose changes to a skill's source values.
function testShortMechanisms(V35,row) {
  const summary=result=>({actions:result.actions,winner:result.winner,short:result.actions<=3});
  if ([row.left,row.right].includes("necrozma")) {
    return {withoutFreezeImmunity:summary(start(V35,row,undefined,squads(row),battle=>{
      for (const unit of battle.units.filter(u=>teamIds.unova.includes(u.id))) unit.statuses.delete("freeze-immune");
    }))};
  }
  const run=(fusion,outrage)=>summary(start(V35,row,undefined,squads(row),battle=>{
    const component=battle.componentContext;
    battle.componentContext=function(actor,target,skill,...args) {
      const result=component.call(this,actor,target,skill,...args);
      if (fusion&&skill.effect==="fusion"||outrage&&skill.effect==="outrage-blade") return {...result,multiplier:1};
      return result;
    };
    if (outrage) for (const unit of battle.units) for (const skill of unit.skills) {
      if (skill.effect==="outrage-blade") delete skill.critChance;
    }
  }));
  return {withoutFusionModifiers:run(true,false),withoutOutrageRageAndCrit:run(false,true),
    withoutBoth:run(true,true)};
}
function validateWipe(result) {
  const events=result.events;
  const fee=events.find(e=>e.event==="rage-substitution");
  assert.ok(fee);
  assert.equal(fee.rageBefore,0);
  close(fee.amount,382.4);
  const payment=events.find(e=>e.event==="damage"&&e.target===fee.payer&&e.component==="true");
  const cast=events.find(e=>e.event==="cast"&&e.skill==="arceus-5");
  assert.ok(payment.eventId<cast.eventId&&fee.eventId<payment.eventId);
  close(payment.before,478);
  close(payment.after,95.6);
  const parts=events.filter(e=>e.event==="damage-calculation"&&e.skill==="arceus-5");
  assert.ok(parts.length>=3);
  for (const part of parts) {
    assert.equal(part.power,100);
    assert.equal(part.defense,0);
    close(part.k,7/15);
    close(part.attack,480.6);
    const independent=(7/15)*(part.effectivePower/100)*part.attack*
      part.type*part.stab*part.adaptability*part.resonant*part.critical*part.multiplier*
      part.offenseBuffs*part.vulnerability*part.mitigation*part.elementalMitigation*part.strongest*part.typeBonus;
    close(part.result,independent);
  }
  assert.ok(events.filter(e=>e.event==="ultimate-being").every(e=>String(e.actor).endsWith(":arceus")));
  const hitTargets=result.casts.find(c=>c.skill==="arceus-5").targets;
  assert.equal(new Set(hitTargets.map(t=>t.target)).size,3);
  assert.ok(hitTargets.every(t=>t.components.length<=2));
  return {parts:parts.length,explicitMarkedTargets:parts.some(a=>"ultimateBeing" in a)
    ?new Set(parts.filter(a=>a.ultimateBeing).map(a=>a.target)).size:null,
    kills:events.filter(e=>e.event==="ko").length,fee:fee.amount};
}
function writeGzip(name,rows) {
  const normalized=rows.map(row=>JSON.stringify(row)).join("\n")+"\n";
  writeFileSync(join(output,name),gzipSync(normalized,{level:9}));
}
const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
const endCounts=(rows,field)=>Object.fromEntries([...new Set(rows.map(r=>r[field]))].sort()
  .map(value=>[value,rows.filter(row=>row[field]===value).length]));
try {
  const prior34=readGames("3.4"), prior35=readGames("3.5"), candidate=readGames("3.6");
  const fixture=join(repo,"tests/fixtures/Combat_Engine_v3_4_Diagnostic.zip");
  assert.equal(hash(readFileSync(fixture)),"851f4997614bfba82e837b63dff5313693bbbbacea7573673621fa2db9fef91b");
  const path34=join(tmp,"v34"),path35=join(tmp,"v35");
  mkdirSync(path34);mkdirSync(path35);
  execFileSync("unzip",["-q",fixture,"-d",path34]);
  const archive=join(tmp,"v35.tar");
  execFileSync("git",["archive","--output",archive,v35Commit,enginePath,typeChart,catalogPath],{cwd:repo});
  execFileSync("tar",["-xf",archive,"-C",path35]);
  for (const [path,baseline] of [[path34,prior34],[path35,prior35],[repo,candidate]]) {
    assert.equal(hash(readFileSync(join(path,catalogPath))),baseline.summary.catalog.sha256);
    for (const [file,sha] of Object.entries(baseline.summary.engineSources)) {
      assert.equal(hash(readFileSync(join(path,enginePath,file))),sha,`${path} ${file}`);
    }
  }
  const load=path=>import(pathToFileURL(join(path,enginePath,"battle.ts")));
  const [{Battle:V34},{Battle:V35}]=await Promise.all([load(path34),load(path35)]);
  const by35=new Map(prior35.rows.map(row=>[key(row),row]));
  const by36=new Map(candidate.rows.map(row=>[key(row),row]));
  assert.equal(by35.size,270);
  assert.equal(by36.size,270);
  const cases=[], detailedHistory=[], detailedCandidate=[], wipes=[];
  for (const row of prior34.rows) {
    const old=start(V34,row), middle=start(V35,row), next=start(Battle,row);
    replay(old,row);replay(middle,by35.get(key(row)));replay(next,by36.get(key(row)));
    const historical=divergence(old.events,middle.events);
    const revised=divergence(middle.events,next.events);
    const shortChanged=(old.actions<=3)!==(middle.actions<=3);
    const entry={input:input(row),v34:{winner:old.winner,actions:old.actions,firstWipe:old.firstWipe},
      v35:{winner:middle.winner,actions:middle.actions,firstWipe:middle.firstWipe},
      v36:{winner:next.winner,actions:next.actions,firstWipe:next.firstWipe,endReason:next.endReason},
      historical,shortChanged,revised,
      causalProbes:shortChanged?testShortMechanisms(V35,row):undefined};
    cases.push(entry);
    if (historical) detailedHistory.push({input:entry.input,firstDifference:historical,mechanismRefs:reasons(historical),
      shortChanged,before:frame(old),after:frame(middle)});
    if (revised||old.firstWipe!==next.firstWipe) detailedCandidate.push({input:entry.input,firstDifference:revised,
      mechanismRefs:reasons(revised),before:frame(middle),after:frame(next)});
    if (!middle.firstWipe) continue;
    const oldProof=validateWipe(middle);
    const newProof=next.firstWipe?validateWipe(next):null;
    const alternative=start(Battle,row,{voidMarkTiming:"after-cast"});
    const victim=row.left==="arceus"?1:0;
    const slots=orders.map(order=>{
      const teams=squads(row);
      const targetTeam=teams[victim];
      teams[victim]=order.map(i=>targetTeam[i]);
      const result=start(Battle,row,undefined,teams);
      return {order:teams[victim].map(p=>p.id),firstWipe:result.firstWipe,actions:result.actions,winner:result.winner};
    });
    wipes.push({input:entry.input,historicalProof:oldProof,diagnosticProof:newProof,
      historical:middle,diagnostic:next,alternate:alternative,opponentSlotOrder:slots});
  }
  assert.equal(cases.length,270);
  assert.equal(wipes.length,24);
  writeGzip("historical-divergences.ndjson.gz",detailedHistory);
  writeGzip("v36-divergences.ndjson.gz",detailedCandidate);
  writeGzip("first-action-wipes.ndjson.gz",wipes);
  const shortTransitions=cases.filter(row=>row.shortChanged);
  const shortByPair=Object.fromEntries([...new Set(shortTransitions.map(r=>[r.input.left,r.input.right].sort().join("|")))]
    .map(pair=>[pair,shortTransitions.filter(r=>[r.input.left,r.input.right].sort().join("|")===pair)
      .map(({input,v34,v35,historical,causalProbes})=>({input,v34,v35,historical,causalProbes}))]));
  const smokeSummary=(run,rows)=>({...run.summary.total,meanActions:rows.reduce((sum,r)=>sum+Number(r.actions),0)/rows.length});
  const comparison={version:"3.6.0-diagnostic",baselines:{v34Fixture:hash(readFileSync(fixture)),v35Commit},
    smoke:{v34:smokeSummary(prior34,prior34.rows),v35:smokeSummary(prior35,prior35.rows),v36:smokeSummary(candidate,candidate.rows)},
    historical:{behaviorChanged:detailedHistory.length,newShort:shortTransitions.filter(row=>row.v35.actions<=3).length,
      noLongerShort:shortTransitions.filter(row=>row.v35.actions>3).length,byPair:shortByPair},
    revised:{behaviorChanged:detailedCandidate.length,winnerChanged:cases.filter(row=>row.v35.winner!==row.v36.winner).length,
      endReasons:endCounts([...by36.values()],"endReason")},
    wipeChecks:{traces:wipes.length,paymentsVerified:wipes.filter(w=>Math.abs(w.historicalProof.fee-382.4)<1e-8).length,stillWipe:wipes.filter(w=>w.diagnostic.firstWipe).length,
      afterCastWipe:wipes.filter(w=>w.alternate.firstWipe).length,
      slotPermutations:wipes.length*orders.length,slotPermutationWipes:wipes.flatMap(w=>w.opponentSlotOrder).filter(s=>s.firstWipe).length},
    files:{historical:"historical-divergences.ndjson.gz",current:"v36-divergences.ndjson.gz",wipes:"first-action-wipes.ndjson.gz"},cases};
  writeFileSync(join(output,"comparison.json"),JSON.stringify(comparison,null,2)+"\n");
  console.log(JSON.stringify({historical:{...comparison.historical,byPair:Object.fromEntries(Object.entries(shortByPair)
    .map(([pair,rows])=>[pair,rows.length]))},revised:comparison.revised,wipeChecks:comparison.wipeChecks}));
} finally { rmSync(tmp,{force:true,recursive:true}); }
