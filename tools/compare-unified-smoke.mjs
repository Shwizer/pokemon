import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";

// Lưu trữ: so engine v3.4 với v3.5 trên smoke 270 trận đã ghi ở reports/combat-v3.5/smoke. Engine Unified đã đổi từ commit 802b3b6
// (v3.6) nên vết v3.5 không còn khớp; công cụ chỉ chạy đúng tại commit c43b3f4 (đã chạy lại và đạt). Mã được giữ nguyên để đối chiếu.
throw new Error("compare-unified-smoke.mjs là công cụ lưu trữ của Combat Engine v3.5. Chạy tại commit c43b3f4: git worktree add ../pokemon-v35 c43b3f4 && cd ../pokemon-v35 && node tools/compare-unified-smoke.mjs");

const root=fileURLToPath(new URL("../",import.meta.url));
const reports=join(root,"reports");
const oldPath=join(reports,"combat-v3.4","smoke");
const newReport=join(reports,"combat-v3.5");
const newPath=join(newReport,"smoke");
const readJson=path=>JSON.parse(readFileSync(path,"utf8"));
function readCsv(path) {
  const [header,...rows]=readFileSync(path,"utf8").trimEnd().split("\n");
  const fields=header.split(",");
  return rows.map(line=>Object.fromEntries(line.split(",").map((field,i)=>[fields[i],field.replace(/^"|"$/g,"")])));
}
const catalog=readJson(join(root,"apps/web/public/catalog/2.0.json"));
const profiles=new Map(catalog.profiles.map(p=>[p.id,p]));
const members=id=>teamIds[id].map(key=>profiles.get(key));
const oldRows=readCsv(join(oldPath,"games.csv"));
const currentRows=readCsv(join(newPath,"games.csv"));
const key=row=>[row.left,row.right,row.ai0,row.ai1,row.seed].join("|");
const current=new Map(currentRows.map(row=>[key(row),row]));
assert.equal(current.size,270);
assert.equal(oldRows.length,270);
const cut=(x)=>Math.round(x*1e7)/1e7;
const summarize=rows=>{
  const actions=rows.map(row=>Number(row.actions)).sort((a,b)=>a-b);
  const count=rows.length;
  const actionsMean=actions.reduce((sum,n)=>sum+n,0)/count;
  return {games:count,actionsMean,medianActions:(actions[134]+actions[135])/2,
    p90Actions:actions[Math.ceil(count*.9)-1],short:rows.filter(row=>row.short==="1").length,
    wipes:rows.filter(row=>row.firstWipe==="1").length,timeouts:rows.filter(row=>row.timeout==="1").length};
};
function shape(event) {
  if (event.event==="scheduled") return [event.event,event.actor,Boolean(event.extra)];
  if (event.event==="cast") return [event.event,event.actor,event.skill,event.targets];
  if (event.event==="damage") return [event.event,event.source,event.target,event.skill??null,
    event.component,cut(event.incoming),cut(event.absorbed),cut(event.loss),Boolean(event.ko)];
}
const changed=[];
const shortCases=[];
const checks=[];
const classify=(old,next)=> {
  const candidates=new Set();
  const skills=[old?.[2],next?.[2],old?.[3],next?.[3]].filter(value=>typeof value==="string");
  if (skills.some(id=>id.includes("necrozma"))) candidates.add("N2/N8/N10/N11 · Prism, Hàm Quang, field hoặc kỹ năng");
  if (skills.some(id=>id.includes("kyurem"))) candidates.add("U1/U7 · trạng thái và kỹ năng riêng");
  if (skills.includes("zamazenta-5")) candidates.add("GA7 · cướp DEF Steel Beam");
  if (skills.some(id=>id.startsWith("source-25-24"))) candidates.add("AR8–AR11 / hồ sơ Mesprit");
  if (skills.includes("arceus-5")) candidates.add("AR6/G8 · dấu, hệ và lớp Resonant");
  if (!candidates.size) candidates.add("Cần truy vết nhánh tiếp theo; các lần roll chung có thể lệch sau khác biệt đầu.");
  return [...candidates];
};
const temp=mkdtempSync(join(tmpdir(),"pokeland-compare-"));
try {
  execFileSync("unzip",["-q",join(root,"tests/fixtures/Combat_Engine_v3_4_Diagnostic.zip"),"-d",temp]);
  assert.deepEqual(readFileSync(join(temp,"reports/combat-v3.4/smoke/games.csv")),readFileSync(join(oldPath,"games.csv")));
  const {Battle:BaselineBattle}=await import(pathToFileURL(join(temp,"apps/web/app/research/unified/battle.ts")));
  for (const previous of oldRows) {
    const updated=current.get(key(previous));
    assert.ok(updated,key(previous));
    const input={left:previous.left,right:previous.right,ai0:previous.ai0,ai1:previous.ai1,seed:Number(previous.seed)};
    const setup=[members(input.left),members(input.right)];
    const options={trace:true,seed:input.seed,policies:[input.ai0,input.ai1]};
    const baseline=new BaselineBattle(setup,options).run();
    const result=new Battle(setup,options).run();
    for (const [row,ran] of [[previous,baseline],[updated,result]]) {
      assert.equal(Number(row.actions),ran.actions);
      assert.equal(row.winner,ran.winner);
      assert.equal(Number(row.firstWipe),Number(ran.firstWipe));
    }
    const before=baseline.events.map(shape).filter(Boolean);
    const after=result.events.map(shape).filter(Boolean);
    const index=Array.from({length:Math.max(before.length,after.length)},(_,i)=>i)
      .find(i=>JSON.stringify(before[i])!==JSON.stringify(after[i]));
    const ending=item=>item.casts.findLast(c=>c.targets.some(t=>t.ko))?.skill??null;
    if (baseline.actions<=3||result.actions<=3) shortCases.push({input,
      baseline:{actions:baseline.actions,firstWipe:baseline.firstWipe,finisher:ending(baseline)},
      v35:{actions:result.actions,firstWipe:result.firstWipe,finisher:ending(result)}});
    if (index!==undefined) changed.push({input,before:{winner:baseline.winner,actions:baseline.actions},
      after:{winner:result.winner,actions:result.actions},firstDivergence:{index,baseline:before[index]??null,v35:after[index]??null},
      candidateRules:classify(before[index],after[index])});
    if (baseline.firstWipe||result.firstWipe) checks.push({input,baseline:baseline.firstWipe,v35:result.firstWipe,
      schedule:result.events.filter(e=>e.event==="scheduled").map(e=>e.actor),
      eligibility:result.events.find(e=>e.event==="ultimate-eligibility"),
      damage:result.events.filter(e=>e.event==="damage-calculation"&&e.skill==="arceus-5").map(e=>({
        target:e.target,stat:e.offenseStat,critical:e.critical,multiplier:e.multiplier,incoming:e.result
      }))});
  }
} finally {rmSync(temp,{recursive:true,force:true});}
function difference(file,keys,metrics) {
  const old=readCsv(join(oldPath,file)), newRows=readCsv(join(newPath,file));
  const makeKey=row=>keys.map(key=>row[key]).join("|");
  const oldIndex=new Map(old.map(row=>[makeKey(row),row]));
  const newIndex=new Map(newRows.map(row=>[makeKey(row),row]));
  return [...new Set([...oldIndex.keys(),...newIndex.keys()])].sort().map(id=>{
    const a=oldIndex.get(id),b=newIndex.get(id);
    return {key:id,metrics:Object.fromEntries(metrics.map(metric=>[metric,{v34:Number(a?.[metric]??0),v35:Number(b?.[metric]??0),
      delta:Number(b?.[metric]??0)-Number(a?.[metric]??0)}]))};
  });
}
const oldSummary=readJson(join(oldPath,"summary.json"));
const newSummary=readJson(join(newPath,"summary.json"));
const shortFinishers={};
const increaseByMatch={};
for (const row of shortCases) {
  for (const [side,state] of [["v34",row.baseline],["v35",row.v35]]) {
    if (state.actions<=3) {
      const score=shortFinishers[state.finisher??"indirect"]??={v34:0,v35:0};
      score[side]++;
    }
  }
  const match=[row.input.left,row.input.right].sort().join("|");
  increaseByMatch[match]=(increaseByMatch[match]??0)+Number(row.v35.actions<=3)-Number(row.baseline.actions<=3);
}
const report={
  config:oldSummary.config, sameBaselineConfig:Object.keys(oldSummary.config).every(key=>
    JSON.stringify(oldSummary.config[key])===JSON.stringify(newSummary.config[key])),
  v34:{...summarize(oldRows),aoe:oldSummary.total.aoe,single:oldSummary.total.single,
    coverage:readJson(join(reports,"combat-v3.4","coverage.json")).summary},
  v35:{...summarize(currentRows),aoe:newSummary.total.aoe,single:newSummary.total.single,coverage:newSummary.coverage},
  changes:{trace:changed.length,actions:changed.filter(row=>row.before.actions!==row.after.actions).length,
    winner:changed.filter(row=>row.before.winner!==row.after.winner).length,
    sameWipeSet:checks.every(row=>row.baseline===row.v35),shortFinishers,increaseByMatch},
  opening:{v34:readJson(join(oldPath,"opening-trace.json")).map(e=>e.scheduleFirstSix),
    v35:readJson(join(newPath,"opening-trace.json")).map(e=>e.scheduleFirstSix)},
  skills:difference("skill-metrics.csv",["actor","skill","scope"],["hpLoss","casts","kos","components"]),
  hitToKill:difference("hit-to-kill.csv",["actor","skill","scope","target","phase"],
    ["ko","fullHpKo","meanFinalCastParts","meanReceivedCastsBeforeKo","meanHpFraction"]),
  evidence:{trace:"first-divergences.ndjson",short:"short-comparison.ndjson",wipes:"wipe-comparison.ndjson"},
};
assert.equal(report.sameBaselineConfig,true);
function write(name,rows) {
  writeFileSync(join(newReport,name),rows.map(row=>JSON.stringify(row)).join("\n")+"\n");
}
write("first-divergences.ndjson",changed);
write("short-comparison.ndjson",shortCases);
write("wipe-comparison.ndjson",checks);
writeFileSync(join(newReport,"comparison.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({v34:report.v34,v35:report.v35,changes:report.changes}));
