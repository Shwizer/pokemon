import assert from "node:assert/strict";
import {test} from "node:test";
import benchmark from "../reports/archive/catalog/team-benchmark.json" with { type: "json" };
import {aggregateMatches, rankTeams} from "../apps/web/app/team-ranking.ts";
import {effectiveness,sameType} from "../apps/web/app/research/type-chart.ts";
import {buildRosterModel} from "../tools/archive/roster-v1/roster-model.ts";
import {archivedCatalog as data} from "../tools/archive/roster-v1/catalog.mjs";
import {damageComponent, openingStats, optimize, runBatch, simulate, teamProblem, validateTeams} from "../tools/archive/roster-v1/engine.ts";

const profiles = data.profiles;
const byId = new Map(profiles.map(p=>[p.id,p]));
const left = ["miraidon","koraidon","arceus"];
const right = ["white-kyurem","black-kyurem","unova-kyurem"];
const request = {left,right,count:20,seed:303,scale:.6,strategy:"balanced",mode:"research"};

test("The current team policy preserves explicit source exceptions", () => {
  assert.equal(teamProblem(left.map(id=>byId.get(id))), null);
  assert.equal(byId.has("arceus-bc"), false);
  assert.match(teamProblem([{...byId.get("arceus"), archiveOnly:true}]), /CH Dynamax/);
  assert.match(teamProblem(["source-25-01","source-25-05"].map(id=>byId.get(id))), /Ceruledge/);
  assert.equal(teamProblem(["source-25-09","source-25-47"].map(id=>byId.get(id))), null);
  assert.throws(()=>validateTeams(left.map(id=>byId.get(id)),right.map(id=>byId.get(id)),"strict"),/Strict Mode/);
});

test("Layered damage, Resonance, and armor retain the research mechanics", () => {
  assert.ok(Math.abs(damageComponent(100,200,"normal",0,true,false,[],[.7,.7])-9)<1e-9);
  assert.equal(damageComponent(100,200,"normal",0,true,false,[.5,.5]),225);
  for (let i=0;i<4;i++) {
    assert.equal(damageComponent(100,200,"normal",i,false,false),100+50*i);
    assert.equal(damageComponent(100,200,"normal",i,true,false),100);
    assert.equal(damageComponent(100,200,"harvest",i,false,true),50);
    assert.equal(damageComponent(100,200,"true",i,false,true),100);
  }
});

test("A batch is deterministic and retains one complete sample replay", () => {
  const progress=[];
  const result=runBatch(profiles,data.version,request,n=>progress.push(n));
  assert.deepEqual(result,runBatch(profiles,data.version,request,()=>{}));
  assert.deepEqual(progress,[20]);
  assert.equal(Object.values(result.counts).reduce((a,b)=>a+b),20);
  assert.ok(result.example.events.some(e=>e.actor.endsWith(":arceus")));
  assert.ok(result.example.events[0].targets.length);
  assert.throws(()=>runBatch(profiles,data.version,{...request,count:1001},()=>{}),/Kiểm tra số trận/);
});

test("Optimizer respects team locks and returns bounded candidate counts", () => {
  const result=optimize(profiles,data.version,right,["miraidon","koraidon"],1000,.6);
  assert.equal(result.candidates,8);
  assert.ok(result.leaders.every(row=>row.ids.includes("miraidon")&&row.ids.includes("koraidon")));
});


test("P1 adds opening stats without subtracting or mutating base stats", () => {
  const miraidon = byId.get("miraidon");
  const koraidon = byId.get("koraidon");
  assert.equal(openingStats(miraidon).crit, 302.4);
  assert.equal(openingStats(miraidon).dam, 140);
  assert.equal(openingStats(koraidon).hp, 279.5);
  assert.equal(openingStats(koraidon).crit, 137);
  assert.equal(miraidon.stats.crit, 252);
  assert.equal(koraidon.stats.hp, 211);
});

test("G8 retains a fallen ally's Resonant Power through later attacks", () => {
  const miraidon = structuredClone(byId.get("miraidon"));
  const fallen = structuredClone(byId.get("koraidon"));
  const opponent = structuredClone(byId.get("necrozma-sun"));
  Object.assign(miraidon.stats, {hp:1000,speed:200});
  Object.assign(fallen.stats, {hp:1,crit:0,speed:1});
  Object.assign(opponent.stats, {hp:10000,speed:500});
  const withSource = simulate([miraidon,fallen],[opponent],{...request,strategy:"focus"},303,true);
  const withoutSource = simulate([miraidon,{...fallen,resonant:false}],[opponent],{...request,strategy:"focus"},303,true);
  assert.match(withSource.events[0].targets[0].id, /koraidon$/);
  assert.equal(withSource.events[0].targets[0].hp, 0);
  const parts = result => result.events.find(e=>e.actor.endsWith(":miraidon")).targets[0].parts;
  assert.ok(Math.abs(parts(withSource)[0].hpDamage - parts(withoutSource)[0].hpDamage * 2 / 1.5) < .003);
  assert.equal(parts(withSource)[1].hpDamage, parts(withoutSource)[1].hpDamage);
});


test("Every current profile gets a legal 3v3 lineup before repeats", () => {
  const unique = new Set();
  assert.equal(benchmark.lineups.length,31);
  for (const team of benchmark.lineups) {
    assert.equal(team.ids.length,3);
    assert.equal(teamProblem(team.ids.map(id=>byId.get(id))),null);
    assert.deepEqual(team.reused,team.ids.filter(id=>unique.has(id)));
    if (team.reused.length) assert.equal(benchmark.lineups.at(-1).id,team.id);
    team.ids.forEach(id=>unique.add(id));
  }
  assert.equal(unique.size,91);
  assert.equal(benchmark.repeatCount,2);
});

test("Every roster build gets a sourced normal attack and uses at most one branch per slot", () => {
  const {model,builds}=buildRosterModel(profiles);
  assert.equal(builds.length,91);
  for (const build of builds) {
    assert.ok(build.attacks.some(a=>!a.rage && a.power>0 && a.source.line>0));
    assert.equal(new Set(build.branches.map(b=>b.id.split("-").slice(0,-1).join("-"))).size,build.branches.length);
  }
  assert.ok(model.attacks.get("source-25-19").some(move=>move.name==="Aeroblast"));
  assert.equal(effectiveness("Lửa",["Cỏ","Thép"]),4);
  assert.equal(effectiveness("Điện",["Đất","Nước"]),0);
  assert.equal(effectiveness("∞",[]),1);
  assert.equal(effectiveness("∞",["Cỏ","Thép"]),2);
  assert.equal(sameType("Rồng",["Thép","Rồng"]),1.5);
});

test("Round robin has each pair and rank preserves match totals and tied points", () => {
  assert.equal(benchmark.scenarios.length,9);
  const expectedPairs=benchmark.lineups.length*(benchmark.lineups.length-1)/2;
  for (const scenario of benchmark.scenarios) {
    assert.equal(scenario.matches.length,expectedPairs);
    assert.equal(new Set(scenario.matches.map(m=>[m.a,m.b].sort().join(":"))).size,expectedPairs);
    for (const match of scenario.matches) {
      assert.equal(match.aWins+match.bWins+match.draws,benchmark.countPerPair);
    }
  }
  const ranking=rankTeams(aggregateMatches(benchmark.scenarios));
  assert.equal(ranking.length,31);
  assert.ok(ranking.every(r=>r.played===10800));
  assert.equal(ranking.reduce((sum,t)=>sum+t.played,0)/2,167400);
  const draw = rankTeams([{a:"a", b:"b", aWins:1, bWins:1, draws:2, meanActions:1}]);
  assert.deepEqual(draw.map(r=>[r.rank,r.played,r.points]), [[1,4,5],[1,4,5]]);
});
