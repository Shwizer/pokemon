import assert from "node:assert/strict";
import {test} from "node:test";
import data from "../apps/web/public/catalog/1.9.json" with { type: "json" };
import {damageComponent, optimize, runBatch, teamProblem, validateTeams} from "../apps/web/app/research/engine.ts";

const profiles = data.profiles;
const byId = new Map(profiles.map(p=>[p.id,p]));
const left = ["miraidon","koraidon","arceus"];
const right = ["white-kyurem","black-kyurem","unova-kyurem"];
const request = {left,right,count:20,seed:303,scale:.6,strategy:"balanced",mode:"research"};

test("The current team policy preserves explicit source exceptions", () => {
  assert.equal(teamProblem(left.map(id=>byId.get(id))), null);
  assert.match(teamProblem([byId.get("arceus-bc")]), /CH Dynamax/);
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
