import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import catalog from "../apps/web/public/catalog/2.0.json" with {type:"json"};
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { runUnifiedBatch } from "../apps/web/app/research/unified/batch.ts";
import { configuration, resonantDefenseFactor, resonantFactor } from "../apps/web/app/research/unified/config.ts";
import { evidenceProfiles, importGameEvidence, unresolvedRules } from "../apps/web/app/research/unified/evidence.ts";
import { analyzeProfiles, experiments, experimentalTeams } from "../apps/web/app/research/unified/experimental.ts";
import { requireDiagnostic } from "../apps/web/app/research/unified/gate.ts";
import { experimentalProfiles, historicalProfile, mechanicProfiles, profileConfig, profileId, referenceProfile } from "../apps/web/app/research/unified/profiles.ts";
import { special } from "../apps/web/app/research/unified/skills.ts";
import { buff, combatBaseline } from "../apps/web/app/research/unified/unit.ts";

const teams=experimentalTeams(catalog.profiles);
const pvp=(a,b,extra={})=>new Battle([teams[a],teams[b]],{profile:referenceProfile,seed:7,trace:true,...extra});
const nearly=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(a),Math.abs(b)),`${a} ≠ ${b}`);

test("v4 every profile changes exactly its declared configuration and reproduces its trace",()=>{
  const reference=pvp("galar","arceus").config;
  for (const id of experimentalProfiles) {
    const left=pvp("galar","arceus",{profile:id});
    const right=pvp("galar","arceus",{profile:id});
    const expected=Object.entries(mechanicProfiles[id].config).filter(([key,value])=>reference[key]!==value).map(([key])=>key).sort();
    const changes=Object.keys(left.config).filter(key=>reference[key]!==left.config[key]).sort();
    // Default map fields have frozen identities shared across profiles.
    assert.deepEqual(changes,expected,id);
    assert.ok(mechanicProfiles[id].source&&mechanicProfiles[id].assumptions);
    assert.deepEqual(left.run(),right.run(),id);
    assert.equal(left.events[0].profile,id);
  }
  assert.equal(pvp("galar","arceus").config.resonantPenalty,"single");
  assert.throws(()=>profileId("__proto__"),/không hợp lệ/);
  assert.throws(()=>configuration({royaleChance:2}),/không hợp lệ/);
});

test("v4 Legacy explicit profile reproduces the engine's implicit historical trace",()=>{
  const legacy=new Battle([teams.galar,teams.paldea],{seed:0,trace:true});
  const explicit=new Battle([teams.galar,teams.paldea],{profile:historicalProfile,seed:0,trace:true});
  assert.deepEqual(legacy.run(),explicit.run());
  assert.equal(legacy.config.randomMode,"legacy");
  assert.ok(legacy.events.every(event=>event.event!=="mechanic-profile"));
});

test("v4 RNG isolates component, target, AI and hit contexts",()=>{
  const reference=pvp("galar","arceus");
  const variant=pvp("galar","arceus",{profile:"royale-low"});
  const before=reference.decision("critical","0:zacian",2,"zacian-6","1:arceus","primary",0)();
  variant.decision("royale","0:koraidon",1)();
  variant.decision("accuracy","0:zacian",2,"1:arceus")();
  assert.equal(variant.decision("critical","0:zacian",2,"zacian-6","1:arceus","primary",0)(),before);
  assert.notEqual(variant.decision("critical","0:zacian",2,"zacian-6","1:arceus","primary",1)(),before);
  assert.notEqual(pvp("galar","arceus",{seed:8}).decision("critical","0:zacian",2,"zacian-6","1:arceus","primary",0)(),before);
});

test("v4 Resonant confirmed linear damage and single-source Bền/Né with suppression and immunity",()=>{
  const ref=configuration(profileConfig(referenceProfile));
  const add=configuration(profileConfig("resonant-additive-penalty"));
  const mul=configuration(profileConfig("resonant-multiply-penalty"));
  assert.deepEqual([0,1,2,3].map(n=>resonantFactor(n,false)),[1,1.5,2,2.5]);
  assert.equal(resonantFactor(3,true),1);
  assert.equal(resonantDefenseFactor(ref,1,false),.5);
  assert.equal(resonantDefenseFactor(ref,2,false),1);
  assert.equal(resonantDefenseFactor(add,2,false),0);
  assert.equal(resonantDefenseFactor(mul,2,false),.25);
  assert.equal(resonantDefenseFactor(mul,3,true),1);
});

test("v4 source rage cap is applied before the Nộ request is logged",()=>{
  const battle=pvp("galar","arceus");
  const [source]=battle.units;
  const target=battle.units.find(p=>p.id==="source-25-24");
  battle.hit(source,target,target.maxHp,special("true",target.maxHp),undefined,false);
  const gain=battle.events.find(e=>e.event==="rage"&&e.reason==="game:hp-lost"&&e.target===target.key);
  assert.equal(gain.requested,100);
});

test("v4 split Bind layer expiration preserves newer stacks and the shared shield refresh",()=>{
  const battle=pvp("zygarde","arceus",{profile:"bind-expiry-separate"});
  const [zyg,flare]=battle.units;
  battle.bind(flare,zyg);
  zyg.stats.turn=3;
  battle.bind(flare,zyg);
  nearly(zyg.stats.sum("critResist"),.6);
  zyg.stats.turn=6;
  battle.refreshBind(zyg);
  nearly(zyg.stats.sum("critResist"),.3);
  zyg.stats.turn=9;
  battle.refreshBind(zyg);
  nearly(zyg.stats.sum("critResist"),0);
});

test("v4 source buff theft acquires timed modifiers and leaves protected buffs with target",()=>{
  const battle=pvp("galar","paldea",{config:{crit:"off"},profile:referenceProfile});
  const [zac]=battle.units;
  const target=battle.units.find(unit=>unit.id==="archaludon");
  buff(target,target,{rule:"test",key:"timed",values:{dam:.25},duration:2});
  buff(target,target,{rule:"test",key:"protected-extra",values:{crit:.5},protected:true});
  battle.cast(zac,zac.skills.find(skill=>skill.effect==="bite"),target);
  assert.equal(target.stats.has("timed"),false);
  assert.equal(target.stats.has("protected-extra"),true);
  assert.equal(zac.stats.has("protected-extra"),false);
  assert.equal(zac.stats.has("timed"),true);
  assert.equal(zac.stats.activeModifiers().find(m=>m.key==="timed").expires,zac.turn+3);
  assert.ok(battle.events.some(e=>e.event==="buff-steal"&&e.key==="timed"));
});

test("v4 Dynamax Mystery applies sourced healing without a guessed gauge increment",()=>{
  const battle=pvp("galar","arceus");
  const eter=battle.units.find(unit=>unit.id==="eternatus");
  const foe=battle.units.find(unit=>unit.id==="source-25-24");
  const amount=.6*eter.maxHp;
  battle.hit(foe,eter,amount,special("true",amount),undefined,false);
  assert.ok(eter.has("mystery-lifesteal"));
  assert.equal(eter.gauge,0);
  assert.equal(eter.passiveCooldowns.get("mystery"),eter.turn+3);
  const hp=eter.hp;
  battle.hit(eter,foe,10,special("true",10),undefined,true);
  nearly(eter.hp-hp,5);
  assert.equal(battle.events.filter(e=>e.event==="dynamax-mystery").length,1);
});

test("v4 the selected breakthrough and investment are applied per actor",()=>{
  const battle=pvp("zygarde","arceus",{config:{builds:{"0:zygarde":1.25},variants:{"0:zygarde":"zygarde-bt-3-1"}}});
  const unit=battle.units[0];
  const target=battle.units.find(p=>p.id==="source-25-24");
  const skill=unit.skills.find(s=>s.effect==="revelation-dance");
  assert.ok(skill);
  assert.ok(!unit.skills.some(s=>s.effect==="glare"));
  nearly(unit.stats.initial.dam,combatBaseline(teams.zygarde[0]).stats.dam*1.25);
  for (const foe of battle.enemies(unit)) {foe.rage=60;foe.protect(100,Infinity);}
  battle.cast(unit,skill,target);
  const halved=battle.events.filter(e=>e.event==="rage"&&e.reason==="Zygarde:revelation-dance");
  assert.equal(halved.length,battle.enemies(unit).length);
  for (const e of halved) nearly(e.after,e.before/2);
  assert.ok(battle.enemies(unit).every(foe=>foe.has("rage-lock")));
  assert.throws(()=>pvp("zygarde","arceus",{config:{variants:{"0:zygarde":"unavailable"}}}),/chưa được hỗ trợ/);
});

test("v4 same-seed batch exposes paired outcomes, warning, and complete ordered trace",()=>{
  const input={left:teams.galar.map(p=>p.id),right:teams.arceus.map(p=>p.id),count:3,seed:1,scale:7/15,
    strategy:"focus",rightStrategy:"defensive",mode:"diagnostic",profile:"reference-v40",compareProfile:"mark-after-cast"};
  const progress=[];
  const result=runUnifiedBatch(catalog.profiles,catalog.version,input,n=>progress.push(n));
  assert.deepEqual(progress,[1,2,3,4,5,6]);
  assert.deepEqual(result,runUnifiedBatch(catalog.profiles,catalog.version,input,()=>{}));
  assert.ok(result.comparison.changedWinners>=0&&result.comparison.changedWinners<=3);
  for (const row of [result,result.comparison.summary]) {
    assert.match(row.assumptions.join(" "),/chưa định lượng/);
    assert.equal(row.example.trace.at(-1).event,"battle-end");
    assert.ok(row.example.trace.some(e=>e.event==="damage-calculation"&&Number.isFinite(e.scale)&&Number.isFinite(e.flat)));
    const eventIds=[...row.example.trace,...row.example.ledger].map(e=>e.eventId);
    assert.equal(eventIds.length,new Set(eventIds).size);
  }
  assert.throws(()=>runUnifiedBatch(catalog.profiles,catalog.version,{...input,compareProfile:input.profile},()=>{}),/khác nhau/);
  assert.throws(()=>requireDiagnostic(false),/coverage/);
});

test("v4 paired sensitivity crosses sides and AI and separates range from sampling error",()=>{
  const seeds=[0,1];
  const rows=experiments(seeds);
  assert.equal(rows.length,540);
  for (let i=0;i<rows.length;i+=2) {
    assert.equal(rows[i].left,rows[i+1].right);
    assert.deepEqual([...rows[i].policies].reverse(),rows[i+1].policies);
    assert.equal(rows[i].seed,rows[i+1].seed);
  }
  const ids=[referenceProfile,"royale-low","royale-high"];
  const report=analyzeProfiles(catalog.profiles,seeds,ids);
  assert.deepEqual(report,analyzeProfiles(catalog.profiles,seeds,ids));
  assert.equal(report.official,false);
  assert.equal(report.completeCoverage,false);
  assert.equal(report.profiles.length,3);
  assert.equal(report.comparisons.length,2);
  assert.equal(report.ranges.length,6);
  assert.equal(Object.keys(report.profiles[0].policyMatches).length,270);
  assert.equal(Object.keys(report.profiles[0].pokemon).length,17);
  for (const result of report.profiles) {
    nearly(result.hpLoss,result.aoeHpLoss+result.singleHpLoss);
    assert.ok(result.ranked.every(row=>row.sampling95[1]>row.sampling95[0]));
    assert.ok(result.ranked.every(row=>row.games===180&&row.sampling95[0]<=row.winRate&&row.winRate<=row.sampling95[1]));
  }
  assert.throws(()=>analyzeProfiles(catalog.profiles,seeds,[historicalProfile]),/paired reference/);
});

const fixtureContext={gameVersion:"synthetic test",teams:"controls",statsAndGear:"fixture",conditions:"fixture",skill:"test",capture:"fixture"};
test("v4 evidence validation compares controlled inputs while never marking coverage verified",()=>{
  const rows=[
    {id:"d",rule:"G10.01",type:"damage",observed:{damage:25},input:{formula:"regular",attack:100,power:100,defense:150,postFactor:1}},
    {id:"r",rule:"G8.03",type:"resonant-ratio",observed:{ratio:2},input:{sources:2,defenderResonant:false}},
    {id:"a",rule:"G9.05",type:"accuracy",observed:{trials:100,successes:90},input:{sources:0,defenderResonant:false,rate:null,defense:null}},
    {id:"b",rule:"G8.03",type:"accuracy",observed:{trials:100,successes:90},input:{sources:2,defenderResonant:false,rate:1,defense:.2}},
    {id:"g",rule:"G4.02",type:"royale",observed:{trials:100,successes:42}},
    {id:"m",rule:"AR6.03",type:"mark",observed:{timing:"after-cast"}},
    {id:"c",rule:"GA4.04",type:"cosmic",observed:{recipientTurns:1}},
    {id:"x",rule:"GA6.03",type:"manual",observed:{notes:"fixture"}},
  ].map(row=>({...row,source:"synthetic:test",context:fixtureContext}));
  const report=importGameEvidence({schema:1,records:rows});
  assert.deepEqual(report.verifiedRules,[]);
  assert.deepEqual(report.records[1].predictions.map(pred=>pred.predicted),evidenceProfiles.map(()=>2));
  assert.ok(report.records[2].predictions.every(pred=>pred.predicted===null));
  assert.equal(report.records[3].predictions.find(pred=>pred.profile==="resonant-multiply-penalty").predicted,.95);
  assert.equal(report.records[4].predictions.find(pred=>pred.profile===referenceProfile).withinSampling95,true);
  assert.equal(report.records[5].predictions.find(pred=>pred.profile==="mark-after-cast").matchesCategory,true);
  assert.equal(report.records[6].predictions.find(pred=>pred.profile==="cosmic-one-turn").predicted,1);
  assert.throws(()=>importGameEvidence({schema:1,records:[rows[0],rows[0]]}),/trùng/);
  assert.throws(()=>importGameEvidence({schema:1,records:[{...rows[4],observed:{trials:2,successes:3}}]}),/successes/);
  assert.throws(()=>importGameEvidence({schema:1,records:[{...rows[0],rule:"G8.03"}]}),/chưa đối chiếu/);
});

test("v4 matrix accounts for all 68 mechanics and protocol has every uncertain atomic subrule",()=>{
  const matrix=readFileSync(new URL("../reports/combat-v4.0/RULE_MATRIX.csv",import.meta.url),"utf8");
  const protocol=readFileSync(new URL("../reports/combat-v4.0/GAME_VALIDATION_PROTOCOL.md",import.meta.url),"utf8");
  const rows=matrix.trim().split("\n").slice(1);
  assert.equal(rows.length,195);
  assert.equal(new Set(rows.map(row=>row.match(/^"[^"]+","([^"]+)"/)?.[1])).size,68);
  for (const id of unresolvedRules) {
    assert.ok(rows.find(row=>row.startsWith(`"${id}"`)&&/blocked|model/i.test(row)&&row.includes("v4")),id);
    assert.match(protocol,new RegExp(`^### ${id.replace(".","\\.")}\\b`,"m"));
  }
});
