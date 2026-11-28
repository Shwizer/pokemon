import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { catalogTeamPlan, readTypeBuffTargets } from "../apps/web/app/research/catalog-teams.ts";
import { teamProblem } from "../apps/web/app/research/engine.ts";

const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const snapshot=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/catalog-teams-v41.json",import.meta.url)));
const byId=new Map(catalog.profiles.map(p=>[p.id,p]));

test("catalog assignment uses all 91 profiles, with loans confined to the final incomplete team",()=>{
  const plan=catalogTeamPlan(catalog);
  assert.deepEqual(plan,snapshot);
  assert.equal(plan.official,false);
  assert.equal(plan.rosterSize,91);
  assert.equal(plan.teams.length,31);
  assert.equal(plan.loans,2);
  const assigned=new Map();
  for (const [i,team] of plan.teams.entries()) {
    assert.equal(team.ids.length,3);
    assert.equal(teamProblem(team.ids.map(id=>byId.get(id))),null);
    const repeated=team.ids.flatMap(id=>assigned.has(id)?[{id,from:assigned.get(id)}]:[]);
    assert.deepEqual(team.borrowed,repeated);
    if (i<30) assert.equal(repeated.length,0);
    for(const id of team.ids) if (!assigned.has(id)) assigned.set(id,i+1);
    for(const note of team.evidence) {
      assert.ok(team.ids.includes(note.from)&&team.ids.includes(note.to));
      assert.ok(note.source.line>0&&note.text);
    }
  }
  assert.deepEqual([...assigned.keys()].sort(),catalog.profiles.filter(p=>!p.archiveOnly).map(p=>p.id).sort());
});

test("catalog team links resolve the exact Overlord forms and use skill citations in both directions",()=>{
  for (const [a,b,lines] of [
    ["source-25-44","source-25-50",[1555,1612]],
    ["source-25-48","source-25-55",[1593,1663]],
  ]) {
    const team=snapshot.teams.find(t=>t.ids.includes(a));
    assert.ok(team.ids.includes(b));
    assert.equal(team.borrowed.length,0);
    assert.ok(byId.get(a).stage.startsWith("BC")&&byId.get(b).stage.startsWith("BC"));
    const named=team.evidence.filter(record=>record.kind==="named");
    assert.ok(named.some(e=>e.from===a&&e.to===b&&e.source.line===lines[0]));
    assert.ok(named.some(e=>e.from===b&&e.to===a&&e.source.line===lines[1]));
  }
  assert.ok(snapshot.teams.some(t=>["mega-necrozma","necrozma-sun","necrozma-moon"].every(id=>t.ids.includes(id))));
  assert.ok(snapshot.teams.every(t=>t.evidence.every(note=>!note.text.includes("Cháy để Crystal Critical"))));
});

test("typed buff scopes include both listed types and exclude enemies or team-wide effects",()=>{
  assert.deepEqual(readTypeBuffTargets("mở màn pet Rồng/Siêu phe ta +30% DEF/ARM 4 lượt"),["Rồng","Siêu"]);
  assert.deepEqual(readTypeBuffTargets("đồng minh hệ Băng và Nước +100% uy lực"),["Băng","Nước"]);
  assert.deepEqual(readTypeBuffTargets("toàn phe miễn CC khi có Latias BC"),[]);
  assert.deepEqual(readTypeBuffTargets("đồng minh hệ Rồng bay được"),["Rồng"]);
  assert.deepEqual(readTypeBuffTargets("pet Rồng phe địch bị giảm DAM, đồng minh tăng thủ"),[]);
});

test("Eon Red and Eon Blue choose a new ally who receives both typed buffs",()=>{
  const latias="source-25-42",latios="source-25-43",jirachi="source-25-39",hoOh="source-25-15";
  const team=snapshot.teams.find(row=>row.ids.includes(latias));
  assert.deepEqual(team.ids,[latias,latios,jirachi]);
  assert.equal(team.borrowed.length,0);
  assert.ok(byId.get(jirachi).types.includes("Siêu"));
  assert.ok(!team.ids.includes(hoOh));
  assert.deepEqual(team.evidence.filter(row=>row.kind==="typed"&&row.to===jirachi).map(row=>[row.from,row.source.line]),
    [[latias,1536],[latios,1545]]);
  assert.ok(snapshot.teams.find(row=>row.ids.includes(hoOh)).evidence.some(row=>row.kind==="typed"&&row.to===hoOh));
});
