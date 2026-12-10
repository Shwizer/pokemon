import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { assignRankedTeams, defaultLeague, playRoundRobin, standings } from "../apps/web/app/research/unified/round-robin.ts";
import { assignSynergyTeams, teamSynergies } from "../apps/web/app/research/unified/team-synergy.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";
import { lineup, researchTeams, supportedRoster, teamKey } from "../apps/web/app/research/unified/team-search.ts";

const bytes=readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url));
const catalog=JSON.parse(bytes);
const byId=new Map(catalog.profiles.map(p=>[p.id,p]));

test("round-robin standings count wins, draws and losses and share ranks on equal points",()=>{
  const [a,b,c,d]=standings([
    {ids:["e"],wins:0,draws:3,losses:1},
    {ids:["c"],wins:1,draws:0,losses:3},
    {ids:["b"],wins:1,draws:3,losses:0},
    {ids:["d"],wins:0,draws:2,losses:2},
  ]);
  assert.deepEqual([a,b,c,d].map(row=>[row.ids[0],row.rank,row.games,row.points]),
    [["b",1,4,6],["c",2,4,3],["e",2,4,3],["d",4,4,2]]);
});

test("round-robin plays every pair in both directions and attributes the winner to its team",()=>{
  const teams=[teamIds.necrozma,teamIds.paldea,teamIds.arceus].map(ids=>ids.map(id=>byId.get(id)));
  const events=[];
  const report=playRoundRobin(teams,defaultLeague,(done,total)=>events.push([done,total]));
  assert.deepEqual(events,[[4,6],[6,6]]);
  assert.equal(report.pairs,3);
  assert.equal(report.games,6);
  assert.ok(report.standings.every(row=>row.games===4));
  const counts=teams.map(team=>({ids:team.map(p=>p.id),wins:0,draws:0,losses:0}));
  for (let left=0;left<teams.length;left++) for (let right=0;right<teams.length;right++) {
    if (left===right) continue;
    const game=new Battle([teams[left],teams[right]],{profile:defaultLeague.profile,
      seed:defaultLeague.seed,policies:[defaultLeague.policy,defaultLeague.policy]}).run();
    if (game.winner==="draw") {
      counts[left].draws++;
      counts[right].draws++;
    } else {
      counts[game.winner==="left"?left:right].wins++;
      counts[game.winner==="left"?right:left].losses++;
    }
  }
  assert.deepEqual(report.standings,standings(counts));
  assert.throws(()=>playRoundRobin([teams[0],teams[0].toReversed()],defaultLeague),/không hợp lệ/);
});

test("published league covers every supported lineup and all match and score totals balance",()=>{
  const artifact=JSON.parse(readFileSync(new URL("../reports/archive/catalog/round-robin-v41.json",import.meta.url)));
  const expected=researchTeams(supportedRoster(catalog.profiles)).map(ids=>lineup(ids)).map(teamKey).sort();
  assert.deepEqual(artifact.standings.map(row=>teamKey(row.ids)).sort(),expected);
  assert.equal(artifact.catalogSha256,createHash("sha256").update(bytes).digest("hex"));
  assert.equal(artifact.official,false);
  assert.equal(artifact.standings.length,680);
  assert.equal(artifact.pairs,230860);
  assert.equal(artifact.games,461720);
  let wins=0,draws=0,losses=0;
  for(const row of artifact.standings) {
    assert.equal(row.games,1358);
    assert.equal(row.wins+row.draws+row.losses,1358);
    assert.equal(row.points,3*row.wins+row.draws);
    wins+=row.wins;
    draws+=row.draws;
    losses+=row.losses;
  }
  assert.equal(wins,losses);
  assert.equal(wins+draws/2,artifact.games);
  assert.ok(artifact.timeouts<=draws/2);
  assert.deepEqual(artifact.standings,standings(artifact.standings));
});

test("team assignment skips reused Pokémon while a fresh team exists",()=>{
  const rows=[
    {ids:["a","b","c"],points:12},
    {ids:["a","d","e"],points:11},
    {ids:["d","e","f"],points:10},
    {ids:["c","g","h"],points:9},
    {ids:["a","g","f"],points:8},
  ];
  const selected=assignRankedTeams(rows);
  assert.deepEqual(selected.map(x=>x.team),[rows[0],rows[2],rows[3]]);
  assert.deepEqual(selected.map(x=>x.borrowed),[[],[],[{id:"c",from:1}]]);
});

test("published standings allocate 17 Pokémon across six teams with just one borrowed slot",()=>{
  const artifact=JSON.parse(readFileSync(new URL("../reports/archive/catalog/round-robin-v41.json",import.meta.url)));
  const selected=assignRankedTeams(artifact.standings);
  assert.equal(selected.length,6);
  assert.equal(new Set(selected.flatMap(row=>row.team.ids)).size,17);
  // Baseline game-2024-09-14: đội cuối mượn Eternatus từ đội hạng 2.
  assert.deepEqual(selected.map(row=>row.borrowed),[[],[],[],[],[],[{id:"eternatus",from:2}]]);
  assert.equal(selected[0].team,artifact.standings[0]);
  const used=new Set();
  for (const row of selected) {
    const newMembers=row.team.ids.filter(id=>!used.has(id));
    const firstEligible=artifact.standings.find(team=>team.ids.filter(id=>!used.has(id)).length===newMembers.length);
    assert.equal(row.team,firstEligible);
    newMembers.forEach(id=>used.add(id));
  }
});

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
