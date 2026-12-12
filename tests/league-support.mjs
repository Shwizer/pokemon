// Phần dùng chung của Benchmark và Tối ưu đội hình (ngoài trận): hiệp đồng đội mẫu và kiểm tra build đạo cụ.
// Chuyển từ round-robin.mjs và equipment.mjs khi gỡ engine Unified.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { assignSynergyTeams, teamSynergies } from "../apps/web/app/research/league/team-synergy.ts";
import { teamIds } from "../apps/web/app/research/teams.ts";
import { itemFits, validateGear } from "../apps/web/app/research/equipment.ts";

const teamKey=ids=>[...ids].sort().join("+");

test("synergy assignment keeps the Necrozma trio and both named Dragon cores with one loan",()=>{
  const league=JSON.parse(readFileSync(new URL("../reports/archive/catalog/round-robin-v41.json",import.meta.url)));
  const plan=assignSynergyTeams(league.standings);
  assert.equal(plan.length,6);
  assert.equal(new Set(plan.flatMap(row=>row.team.ids)).size,17);
  for (const ids of Object.values(teamIds)) assert.ok(plan.some(row=>teamKey(row.team.ids)===teamKey(ids)));
  // Baseline game-2024-09-14: Archaludon là thành viên duy nhất được mượn (vị trí đội nguồn phụ thuộc bảng xếp hạng).
  assert.deepEqual(plan.flatMap(row=>row.borrowed).map(entry=>entry.id),["archaludon"]);
  const home=plan.flatMap(row=>row.team.ids.filter(id=>!row.borrowed.some(entry=>entry.id===id)));
  assert.equal(home.length,new Set(home).size);
  assert.deepEqual(teamSynergies(["miraidon","koraidon","mega-necrozma"]).map(link=>link.kind),["partial"]);
  assert.equal(teamSynergies(teamIds.necrozma)[0].kind,"core");
});

test("without documented links, the synergy solver chooses the greatest total points for a full split",()=>{
  const rows=[
    {ids:["a","b","c"],points:11},
    {ids:["d","e","f"],points:4},
    {ids:["a","b","d"],points:9},
    {ids:["c","e","f"],points:8},
    {ids:["a","d","e"],points:9},
  ];
  const plan=assignSynergyTeams(rows);
  assert.equal(plan.reduce((sum,row)=>sum+row.team.points,0),17);
  assert.equal(plan.flatMap(row=>row.borrowed).length,0);
});

test("gear builds: holder items only fit their holder, unknown items and amplifiers are rejected",()=>{
  assert.throws(()=>validateGear("zacian",{item:"ITEM-39"}),/không hợp lệ/);
  assert.throws(()=>validateGear("zacian",{item:"ITEM-01",amplifier:"fake"}),/không hợp lệ/);
  assert.throws(()=>validateGear("zacian",{item:"ITEM-01",extra:1}),/không hợp lệ/);
  assert.deepEqual(validateGear("miraidon",{item:"ITEM-17",amplifier:"AMP-08"}),{item:"ITEM-17",amplifier:"AMP-08"});
  assert.equal(itemFits("ITEM-40","zacian"),true);
  assert.equal(itemFits("ITEM-40","zamazenta"),false);
  assert.equal(itemFits("ITEM-05","zamazenta"),true);
});
