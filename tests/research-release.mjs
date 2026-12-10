import assert from "node:assert/strict";
import { test } from "node:test";
import catalog from "../apps/web/public/catalog/2.0.json" with {type:"json"};
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { runUnifiedBatch } from "../apps/web/app/research/unified/batch.ts";
import { experimentalTeams } from "../apps/web/app/research/unified/experimental.ts";
import { releaseGate, requireDiagnostic } from "../apps/web/app/research/unified/gate.ts";
import { buildReleaseStudy } from "../apps/web/app/research/unified/release-study.ts";
import { special } from "../apps/web/app/research/unified/skills.ts";
import { MAX_SWEEP_GAMES, planTeamSearch, researchTeam, researchTeams, searchTeams, supportedRoster,
  teamKey } from "../apps/web/app/research/unified/team-search.ts";

const roster=supportedRoster(catalog.profiles);
const byId=new Map(roster.map(p=>[p.id,p]));
const teams=experimentalTeams(catalog.profiles);
const sample={mode:"sweep",locked:[],opponents:["galar"],profiles:["reference-v41"],policies:[["tactical","tactical"]],
  seed:5,seedCount:2,limit:9};
const make=(left,right,options={})=>new Battle([teams[left],teams[right]],{profile:"reference-v41",trace:true,seed:1,...options});
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);

test("v4.1 the release roster enumerates legal form-specific lineups and excludes archive variants",()=>{
  assert.equal(roster.length,17);
  const lineups=researchTeams(roster);
  assert.equal(lineups.length,680);
  assert.equal(new Set(lineups.map(teamKey)).size,680);
  assert.equal(researchTeams(roster,["archaludon"]).length,120);
  assert.ok(lineups.some(ids=>teamKey(ids)===teamKey(teams.necrozma.map(p=>p.id))));
  for(const ids of lineups) assert.equal(researchTeam(ids,byId).length,3);
  assert.throws(()=>researchTeam(["arceus-bc","miraidon","koraidon"],byId),/chưa có dữ liệu/);
  assert.throws(()=>researchTeam(["arceus","arceus","koraidon"],byId),/khác nhau/);
  assert.equal(releaseGate.open,false);
  assert.throws(()=>requireDiagnostic(false),/chính thức/);
});

test("v4.1 bounded sweep covers every team at its default budget and samples reproducibly below it",()=>{
  const full=planTeamSearch(roster,{...sample,limit:680,opponents:["galar","arceus","paldea"]});
  assert.equal(full.games,8160);
  assert.equal(full.selected.length,680);
  assert.equal(MAX_SWEEP_GAMES,12000);
  assert.throws(()=>planTeamSearch(roster,{...sample,limit:680,seedCount:64}),/vượt giới hạn/);
  const plan=planTeamSearch(roster,sample);
  assert.equal(plan.selected.length,9);
  const progress=[];
  const result=searchTeams(roster,sample,completed=>progress.push(completed));
  assert.deepEqual(result,searchTeams(roster,sample,()=>{}));
  assert.equal(progress.at(-1),plan.games);
  for (const row of result.results[0].ranked) {
    assert.ok(row.confidence[0]<=row.rate&&row.rate<=row.confidence[1]);
    assert.equal(row.bySide.length,2);
  }
});

test("v4.1 optimizer preserves locks and compare is paired for every selected profile",()=>{
  const locked=["necrozma-sun","necrozma-moon"];
  const result=searchTeams(roster,{...sample,mode:"optimize",locked},()=>{});
  assert.equal(result.qualified,15);
  assert.ok(result.results[0].ranked.every(row=>locked.every(id=>row.ids.includes(id))));
  const compared=["necrozma","galar"].map(team=>teams[team].map(p=>p.id));
  const request={...sample,mode:"compare",compared,profiles:["reference-v41","release-inheritance"]};
  const a=searchTeams(roster,request,()=>{});
  const b=searchTeams(roster,{...request,compared:compared.toReversed()},()=>{});
  assert.equal(a.games,16);
  for (const [i,item] of a.results.entries()) close(item.delta.estimate,-b.results[i].delta.estimate);
  assert.throws(()=>searchTeams(roster,{...request,compared:[compared[0],compared[0]]},()=>{}),/hai đội khác/);
});

test("v4.1 source corrections restore Moongeist second damage component and ultimate type effect",()=>{
  const old=make("necrozma","arceus",{profile:"reference-v40"});
  const next=make("necrozma","arceus",{config:{crit:"off"}});
  const [mega]=next.units, opponent=next.units.find(p=>p.id==="source-25-24");
  opponent.protect(100,Infinity);
  const skill=id=>mega.skills.find(move=>move.id===id);
  // Game 226512 thay cả bản gốc lẫn bản hiệu chỉnh: hai thành phần DAM và hai thành phần CRIT.
  assert.deepEqual(old.units[0].skills.find(move=>move.id==="mega-necrozma-3").parts.map(p=>p.attack),["dam","dam","crit","crit"]);
  assert.deepEqual(skill("mega-necrozma-3").parts.map(p=>p.attack),["dam","dam","crit","crit"]);
  next.cast(mega,skill("mega-necrozma-3"),opponent);
  assert.deepEqual(next.events.filter(e=>e.event==="damage-calculation").map(e=>e.defenseStat),["def","def","arm","arm"]);
  mega.rage=100;
  // Với chỉ số game, tuyệt kỹ bỏ qua khiên và đòn trước đã làm mục tiêu mất phần lớn máu; hồi đầy máu
  // để thành phần thứ nhất không hạ gục (hồi sinh sẽ dừng vòng thành phần) và cả hai thành phần đều được tính.
  opponent.hp=opponent.maxHp;
  next.cast(mega,skill("mega-necrozma-5"),opponent);
  assert.ok(opponent.has("dragon-type"));
  assert.deepEqual(next.events.filter(e=>e.event==="damage-calculation"&&e.skill==="mega-necrozma-5").map(e=>e.matchup),[2,2]);
});

test("v4.1 Prism Armor has two sourced layers and preserves immunity and Dusk/Dawn after a form falls",()=>{
  const battle=make("necrozma","arceus");
  const [mega,sun,moon]=battle.units;
  const opponent=battle.units.find(p=>p.id==="arceus");
  for (const actor of [mega,sun,moon]) {
    assert.equal(actor.stats.activeModifiers().filter(m=>m.key==="prism"&&m.stat==="speed").length,2);
    close(actor.stats.factors("reduction"),.85**2);
    assert.equal(actor.stats.sum("critResist"),.5);
    assert.ok(actor.has("mirror"));
  }
  battle.hit(opponent,sun,sun.maxHp,special("true",sun.maxHp));
  battle.hit(opponent,moon,moon.maxHp*.51,special("true",moon.maxHp*.51));
  assert.ok(battle.queue.includes(mega));
  assert.ok(moon.has("dawn")&&mega.has("dawn"));
  close(mega.stats.factors("reduction"),.85**2*.5);
  assert.equal(mega.stats.activeModifiers().filter(m=>m.key==="prism"&&m.stat==="speed").length,2);
});

test("v4.1 independent Smashing Blade copy is restricted to the explicit hypothesis",()=>{
  const base=make("galar","arceus");
  const modeled=make("galar","arceus",{profile:"release-inheritance",config:{crit:"off"}});
  const [zac,,eter]=modeled.units;
  for (const actor of modeled.units.slice(0,3)) {
    const baseActor=base.units.find(u=>u.key===actor.key);
    assert.ok(!baseActor.stats.has("smashing-copy"));
    assert.ok(actor.stats.has("smashing-copy"));
    close(actor.stats.normalized("speed")/actor.stats.initial.speed-baseActor.stats.normalized("speed")/baseActor.stats.initial.speed,.5);
  }
  zac.rage=100;
  modeled.cast(zac,zac.skills.find(s=>s.ult),modeled.units.at(-1));
  assert.equal(modeled.ledger.filter(e=>e.source===eter.key&&e.key==="smashing-copy"&&e.trigger==="zacian-ultimate"&&e.stat==="speed").length,3);
});

test("v4.1 contextual AI accounts for Photon stacks and the new replay tags the engine version",()=>{
  const battle=make("necrozma","galar",{policies:["contextual","tactical"],config:{crit:"off"}});
  const [,sun]=battle.units;
  for (const foe of battle.enemies(sun)) battle.photon.set(foe,[{source:sun,expires:10}]);
  assert.equal(battle.select(sun).skill.effect,"photon");
  assert.equal(battle.events.at(-1).reason,"contextual-heuristic");
  const output=runUnifiedBatch(catalog.profiles,catalog.version,{left:teams.necrozma.map(p=>p.id),right:teams.galar.map(p=>p.id),
    count:1,seed:0,scale:7/15,strategy:"contextual",mode:"diagnostic",profile:"reference-v41"},()=>{});
  assert.equal(output.engineVersion,"4.1.0");
  assert.ok(output.example.trace.some(e=>e.event==="ai-decision"));
});

test("v4.1 the release study reports paired replacements to each anchor and separates validation seeds",()=>{
  const output=buildReleaseStudy(catalog.profiles,{screenSeeds:[0,1],confirmSeeds:[100,101],fixedSeeds:[0,1],finalistsPerProfile:1});
  assert.equal(output.official,false);
  assert.equal(output.screen.count,254);
  assert.equal(output.controlled.length,252);
  assert.equal(output.synergy.length,3);
  // Game-2024-09-14 bỏ hồ sơ release-g10 (G10 được thay bằng công thức game), còn ba hồ sơ cố định.
  assert.equal(output.fixed.profiles.length,3);
  assert.ok(output.confirmation.ranges.length<output.screen.ranges.length);
  assert.ok(output.controlled.every(row=>row.estimates.length===3&&row.estimates.every(e=>e.byOpponent.length===6)));
  assert.equal(output.fixed.games,540);
});
