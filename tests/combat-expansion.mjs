import assert from "node:assert/strict";
import { test } from "node:test";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { coverageLevel, benchmarkRoster } from "../apps/web/app/research/unified/coverage-tier.ts";
import { damage } from "../apps/web/app/research/unified/damage.ts";
import { applyEffects } from "../apps/web/app/research/unified/mechanic-registry.ts";
import { eligibleProfiles, liveBattleOptions } from "../apps/web/app/research/unified/live-model.ts";
import { combatKit, skillKit } from "../apps/web/app/research/unified/skills.ts";
import { Unit } from "../apps/web/app/research/unified/unit.ts";
import { byId } from "../tools/phase3-parity.mjs";

const profile=n=>byId.get("source-25-"+n);
const groups=[["31","23","16"],["53","59","71"]].map(row=>row.map(profile));
const fixture=(detailed=true)=>new Battle(groups,{...liveBattleOptions(29,detailed),config:{phase2:true,allowPartial:true}});
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);

test("partial declarations execute only in an explicit audit, and Level 1 stays outside the main roster",()=>{
  const roster=[...byId.values()];
  assert.equal(roster.length,91);
  assert.equal(roster.filter(p=>coverageLevel(p)===1).length,26);
  assert.equal(roster.filter(p=>coverageLevel(p)===0).length,65);
  assert.equal(roster.filter(p=>combatKit(p.id)).length,91);
  assert.equal(benchmarkRoster(roster).length,0);
  assert.equal(eligibleProfiles(roster).length,18);
  assert.deepEqual(skillKit(profile("31"),undefined,true,true),[]);
  assert.equal(skillKit(profile("31"),undefined,true,true,true).length,3);
  assert.throws(()=>new Battle(groups,liveBattleOptions(29,false)),/chưa có bộ kỹ năng/);
  const detailed=fixture().run(), benchmark=fixture(false).run();
  for (const key of ["winner","actions","timeout","endReason","firstWipe"]) assert.equal(detailed[key],benchmark[key]);
  assert.ok(detailed.casts.length);
});

test("Charizard X targets one extra component, applies burn stacks, flies, and resets cooldowns on actual KO",()=>{
  const battle=fixture(),[char,mel,,volc,pika]=battle.units;
  const flame=char.skills.find(m=>m.name==="Flamethrower");
  const fly=char.skills.find(m=>m.name==="Fly");
  const claw=char.skills.find(m=>m.name==="Dragon Claw");
  for (const unit of battle.units) unit.guard=0;
  for (const foe of battle.enemies(char)) foe.protect(100,Infinity);
  const row=battle.cast(char,flame,volc);
  assert.equal(row.targets.find(t=>t.target===volc.id).components.length,2);
  assert.equal(row.targets.find(t=>t.target===pika.id).components.length,1);
  assert.ok(volc.burns.length===1&&pika.burns.length===1);
  assert.equal(pika.burns[0].ratio,.06);
  battle.cast(char,fly,volc);
  assert.ok(char.has("airborne")&&char.cooldowns.has(fly.id));
  battle.cast(char,claw,volc);
  assert.equal(char.cooldowns.size,0);
  battle.cast(char,fly,volc);
  assert.ok(char.cooldowns.has(fly.id));
  const lethal={kind:"true",attack:"dam",power:0,element:"",ratio:volc.hp};
  battle.hit(mel,volc,volc.hp,lethal);
  assert.equal(char.cooldowns.size,0);
});

test("Melmetal uses four ordered components and Awesome Fist queues an extra action",()=>{
  const battle=fixture(),mel=battle.units[1],target=battle.units[3];
  const bash=mel.skills.find(m=>m.name==="Double Iron Bash α");
  target.protect(100,Infinity);
  const cast=battle.cast(mel,bash,target);
  assert.deepEqual(cast.targets[0].components.map(v=>v.component),["normal","harvest","normal","harvest"]);
  for (const hit of cast.targets[0].components.filter(v=>v.component==="harvest")) near(hit.incoming,.1*target.maxHp);
  battle.cast(mel,mel.skills.find(s=>s.name==="Awesome Fist"),target);
  assert.equal(battle.queue.at(-1),mel);
});

test("Pikachu and Volcanion reuse real control and modifier routing, scoped to the hit target",()=>{
  const squads=[[profile("53"),profile("59"),profile("71")],["mega-necrozma","necrozma-sun","necrozma-moon"].map(id=>byId.get(id))];
  const battle=new Battle(squads,{...liveBattleOptions(90,true),config:{phase2:true,allowPartial:true}});
  const [volc,pika,,mega,necroSun]=battle.units;
  battle.decision=(key)=>()=>key==="schema"?0.2:0.99;
  mega.protect(100,Infinity);
  battle.cast(volc,volc.skills[0],mega);
  assert.equal(volc.stats.has("hydro-cannon-slow"),false);
  volc.stats.holyBody=false;
  battle.cast(volc,volc.skills[0],mega);
  assert.ok(volc.stats.has("hydro-cannon-slow"));
  assert.equal(mega.stats.has("hydro-cannon-slow"),false);
  necroSun.statuses.delete("mirror");
  necroSun.protect(100,Infinity);
  battle.cast(pika,pika.skills.find(s=>s.name==="Thunderbolt"),necroSun);
  assert.ok(necroSun.has("paralysis"));
  assert.doesNotThrow(()=>battle.cast(pika,pika.skills.find(s=>s.name==="Magnet Ray"),necroSun));
  assert.ok(pika.stats.has("magnet-ray-damage")&&battle.queue.includes(pika));
});

test("supported PRO and type auras alter only matching recipients and use battle stats",()=>{
  const battle=fixture(),[char,mel,hoopa]=battle.units;
  assert.ok(Math.abs(mel.maxHp/mel.stats.initial.hp-1.1)<1e-8);
  assert.ok(battle.units[3].stats.holyBody);
  assert.ok(hoopa.stats.has("magician-opening"));
  const latios=new Unit({...profile("43"),types:["Rồng","Siêu"]},0,battle.config);
  const same=new Unit({...profile("42"),types:["Rồng","Siêu"]},0,battle.config);
  const other=new Unit({...profile("53"),types:["Nước"]},0,battle.config);
  const scope={...battle,allies:()=>[latios,same,other]};
  applyEffects(combatKit(latios.id).effects,"opening",{battle:scope,owner:latios});
  near(same.stats.normalized("crit"),1.3*same.stats.initial.crit);
  near(other.stats.normalized("crit"),other.stats.initial.crit);

  const j=profile("39");
  const jUnit=new Unit(j,0,battle.config);
  applyEffects(jUnit.mechanics,"battle-ko",{battle,owner:jUnit,target:battle.units[3]});
  assert.equal(jUnit.rage,50);
  const component=char.skills[1].parts[0],target=battle.units[3];
  const full=damage(battle.config,char,target,component,0);
  char.hp=.49*char.maxHp;
  near(damage(battle.config,char,target,component,0),full*1.4);
});
