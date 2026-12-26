import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { applyProfileConfirmation, profileConfirmationSource } from "../apps/web/app/profile-confirmations.ts";
import { catalogTeamPlan, readTypeBuffTargets } from "../tools/archive/roster-v1/catalog-teams.ts";
import { archivedCatalog } from "../tools/archive/roster-v1/catalog.mjs";
import { runCatalogLeague } from "../tools/archive/roster-v1/catalog-league.ts";
import { catalogLeagueSettings, catalogRosterKey } from "../tools/archive/roster-v1/catalog-league-config.ts";
import { teamProblem } from "../tools/archive/roster-v1/engine.ts";

const catalog=archivedCatalog;
const snapshot=JSON.parse(readFileSync(new URL("../reports/archive/catalog/catalog-teams-v41.json",import.meta.url)));
const league=JSON.parse(readFileSync(new URL("../reports/archive/catalog/catalog-league-v1.json",import.meta.url)));
const byId=new Map(catalog.profiles.map(p=>[p.id,p]));
const home=(id)=>snapshot.teams.find(team=>team.ids.includes(id)&&!team.borrowed.some(member=>member.id===id));

test("catalog assignment uses all 91 profiles, with loans confined to the final incomplete team",()=>{
  const plan=catalogTeamPlan(catalog);
  assert.deepEqual(plan,snapshot);
  assert.equal(plan.official,false);
  assert.equal(plan.profileConfirmationVersion,profileConfirmationSource.version);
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
      if (note.kind==="typed") {
        assert.ok(note.types.length>0);
        assert.ok(note.types.every(type=>plan.typing[note.to].types.includes(type)));
      }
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
  assert.deepEqual(readTypeBuffTargets("pet phe ta Nham/Đất nhận khiên"),["Đá","Đất"]);
  assert.deepEqual(readTypeBuffTargets("toàn phe miễn CC khi có Latias BC"),[]);
  assert.deepEqual(readTypeBuffTargets("đồng minh hệ Rồng bay được"),["Rồng"]);
  assert.deepEqual(readTypeBuffTargets("pet Rồng phe địch bị giảm DAM, đồng minh tăng thủ"),[]);
  assert.deepEqual(readTypeBuffTargets("skill Ác của toàn đồng minh +25% ST"),[]);
  assert.deepEqual(readTypeBuffTargets("pet Ác phe ta chịu ST thì bản thân +8% DAM"),[]);
});

test("Eon Red and Eon Blue choose a new ally who receives both typed buffs",()=>{
  const latias="source-25-42",latios="source-25-43",hoOh="source-25-15";
  const team=home(latias);
  assert.ok(team.ids.includes(latios));
  assert.equal(team.borrowed.length,0);
  assert.ok(!team.ids.includes(hoOh));
  const third=team.ids.find(id=>id!==latias&&id!==latios);
  assert.ok(snapshot.typing[third].types.some(type=>type==="Siêu"||type==="Rồng"));
  assert.deepEqual(team.evidence.filter(row=>row.kind==="typed"&&row.to===third&&[latias,latios].includes(row.from))
    .map(row=>[row.from,row.source.line]),
    [[latias,1536],[latios,1545]]);
  assert.ok(home(hoOh).evidence.some(row=>row.kind==="typed"&&row.to===hoOh));
});

test("type eligibility uses catalog overrides and traceable species references",()=>{
  assert.equal(Object.keys(snapshot.typing).length,91);
  assert.equal(snapshot.unknownTypes,0);
  assert.deepEqual(snapshot.typing["source-25-64"],{types:["Hồn","Ác"],basis:"catalog"});
  assert.equal(Object.values(snapshot.typing).filter(row=>row.basis==="catalog").length,53);
  assert.equal(Object.values(snapshot.typing).filter(row=>row.basis==="species").length,38);
  assert.deepEqual(snapshot.typing["source-25-01"],{types:["Lửa","Siêu"],basis:"species",reference:"https://pokeapi.co/api/v2/pokemon/armarouge/"});

});

test("the current catalog preserves user-confirmed types, localized names and original aliases",()=>{
  for (const [id,types,name] of [
    ["source-25-16",["Siêu","Ác"]],
    ["source-25-17",["Thép","Yêu"]],
    ["source-25-20",["Nham","Độc"]],
    ["source-25-25",["Nước","Thép"]],
    ["source-25-33",["Băng","Nham"]],
    ["source-25-34",["Ác","Lửa"]],
    ["source-25-35",["Đất","Lửa"],"Quái vật lòng đất"],
    ["source-25-45",["Ác","Độc"],"Bậc thầy ảo ảnh"],
    ["source-25-60",["Đánh","Nước"]],
    ["source-25-71",["Thép","Lửa"]],
    ["source-25-26",["Siêu","Đánh"]],
    ["source-25-27",["Siêu"]],
    ["source-25-30",["Siêu","Thép"]],
    ["source-25-31",["Lửa","Rồng"]],
    ["source-25-38",["Đất","Lửa"]],
    ["source-25-41",["Nước"]],
    ["source-25-46",["Nước","Băng"],"Quái vật biển cả"],
    ["source-25-47",["Rồng","Ác"]],
    ["source-25-49",["Ác","Bay"]],
    ["source-25-56",["Ác"]],
    ["unown",["Lửa","Hồn"],"Vua Tháp Pha Lê"],
  ]) {
    const original=byId.get(id);
    const updated=applyProfileConfirmation(original);
    assert.deepEqual(updated.types,types);
    assert.equal(updated.id,id);
    assert.equal(updated.stage,original.stage);
    assert.equal(updated.name,name??original.name);
    if (name) assert.ok(updated.aliases.includes(original.name));
    assert.deepEqual(updated.confirmation,{...profileConfirmationSource,previousName:original.name,previousTypes:original.types});
    assert.equal(applyProfileConfirmation(updated),updated);
    assert.deepEqual(snapshot.typing[id],{types:types.map(type=>type==="Nham"?"Đá":type),basis:"catalog"});
  }
});

test("Vua Tháp Pha Lê remains an independent form from Entei",()=>{
  const king=applyProfileConfirmation(byId.get("unown"));
  const entei=applyProfileConfirmation(byId.get("source-25-11"));
  assert.equal(king.name,"Vua Tháp Pha Lê");
  assert.ok(king.aliases.includes("Spell of the Unown"));
  assert.ok(!king.aliases.includes("Entei"));
  assert.notEqual(king.id,entei.id);
  assert.equal(king.bst,955);
  assert.equal(entei.bst,1029);
  assert.equal(teamProblem([king,entei]),null);
});

test("scoped buffs drive multiple independent teams outside the named pairs",()=>{
  for (const [from,to,type,line] of [
    ["source-25-38","source-25-15","Lửa",1499],
    ["source-25-41","source-25-33","Băng",1528],
    ["source-25-66","source-25-72","Điện",1775],
    ["source-25-52","source-25-49","Bay",1635],
    ["source-25-65","zygarde","Đất",1766],
    ["source-25-68","source-25-18","Cỏ",1796],
    ["source-25-56","source-25-45","Ác",1675],
    ["source-25-28","source-25-20","Độc",1401],
    ["source-25-60","source-25-25","Nước",1717],
    ["source-25-23","source-25-71","Thép",1350],
    ["source-25-51","source-25-17","Yêu",1623],
  ]) {
    assert.ok(home(from).evidence.some(note=>note.from===from&&note.to===to&&note.kind==="typed"&&
      note.types.includes(type)&&note.source.line===line),`${from} → ${to} should receive ${type} support`);
  }
});

test("published standings cover every assigned team and every mirrored matchup",()=>{
  assert.equal(league.official,false);
  assert.equal(league.rosterKey,catalogRosterKey(catalog));
  assert.equal(league.standings.length,snapshot.teams.length);
  assert.equal(league.pairs,465);
  assert.equal(league.games,11160);
  assert.equal(league.gamesPerPair,2*catalogLeagueSettings.seedsPerPair);
  const pairs=new Set();
  for (const match of league.matches) {
    assert.notEqual(match.a,match.b);
    pairs.add([match.a,match.b].sort().join("/"));
    assert.equal(match.aWins+match.bWins+match.draws,league.gamesPerPair);
  }
  assert.equal(pairs.size,league.pairs);
  for (const [index,row] of league.standings.entries()) {
    assert.deepEqual(row.ids,snapshot.teams[Number(row.id)-1].ids);
    assert.equal(row.played,(league.standings.length-1)*league.gamesPerPair);
    assert.equal(row.played,row.wins+row.draws+row.losses);
    assert.equal(row.points,3*row.wins+row.draws);
    const higher=league.standings.filter(other=>other.points>row.points).length;
    assert.equal(row.rank,higher+1);
    if (index) assert.ok(league.standings[index-1].points>=row.points);
  }
});

test("re-running with extra profiles rebuilds lineups and recalculates the schedule",()=>{
  const members=catalog.profiles.filter(p=>["source-25-11","source-25-14","source-25-38",
    "source-25-16","source-25-10","source-25-12"].includes(p.id));
  const small={...catalog,teams:[],profiles:members};
  const sample=members.find(profile=>profile.id==="source-25-11");
  const added={...sample,id:"extra-benchmark-profile",name:"Pokémon mới",aliases:[],types:["Lửa"]};
  const larger={...small,profiles:[...members,added]};
  const games=[];
  const first=runCatalogLeague(small);
  const second=runCatalogLeague(larger,completed=>games.push(completed));
  assert.notEqual(first.rosterKey,second.rosterKey);
  assert.equal(first.pairs,1);
  assert.equal(second.pairs,3);
  assert.equal(second.games,3*second.gamesPerPair);
  assert.equal(games.at(-1),second.games);
  assert.equal(second.rosterSize,7);
  assert.ok(second.standings.some(row=>row.ids.includes(added.id)));
  assert.deepEqual(runCatalogLeague(larger),second);
});
