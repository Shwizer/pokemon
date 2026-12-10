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
  assert.equal(roster.filter(p=>coverageLevel(p)===1).length,31);
  assert.equal(roster.filter(p=>coverageLevel(p)===0).length,60);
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
  // Game 204661: một thành phần cho đích chính và năm thành phần cho toàn bộ đích.
  assert.equal(row.targets.find(t=>t.target===volc.id).components.length,6);
  assert.equal(row.targets.find(t=>t.target===pika.id).components.length,5);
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
  // Game lấy phần nguyên sau cùng nên chênh tối đa 1 điểm so với phép nhân thực.
  assert.ok(Math.abs(damage(battle.config,char,target,component,0)-full*1.4)<=1.4);
});

test("Synthesis uses current combat ledger and only buffs its own side for three protected turns",()=>{
  const b=expansionBattle(["source-25-04","miraidon","koraidon"]);
  const [owner,ally,,enemy]=b.units;
  const before=[owner,ally,enemy].map(unit=>unit.stats.current.dam);
  b.cast(owner,owner.skills[0],enemy);
  for (const [index,unit] of [owner,ally].entries()) {
    assert.ok(Math.abs(unit.stats.current.dam-before[index]-unit.stats.initial.dam*.3)<1e-8);
    b.dispel(unit,true);
    assert.ok(unit.stats.has("synthesis"));
    unit.stats.turn=3;
    unit.expire();
    assert.ok(unit.stats.has("synthesis"));
    unit.stats.turn=4;
    unit.expire();
    assert.ok(!unit.stats.has("synthesis"));
  }
  assert.equal(ally.stats.factors("typeDamage"),1);
  assert.equal(enemy.stats.current.dam,before[2]);
});

function expansionBattle(ids,variant) {
  const enemies=["zacian","zamazenta","eternatus"].map(id=>byId.get(id));
  const b=new Battle([ids.map(id=>byId.get(id)),enemies],{profile:"reference-v41",trace:true,
    config:{phase2:true,allowPartial:true,crit:"off",breakthrough:{hp:20},...(variant?{variants:variant}:{})}});
  return b;
}

test("Guardian and Giant Guard add a separate Harvest component only on documented avoidance states",()=>{
  const b=expansionBattle(["source-25-66","source-25-67","source-25-08"]);
  const [koko,lele,,airborne,diving,shadow]=b.units;
  b.status(airborne,airborne,"airborne",1,"fixture");
  b.status(diving,diving,"diving",1,"fixture");
  b.status(shadow,shadow,"shadow-force",1,"fixture");
  const choose=(u,t)=>{b.cast(u,u.skills[0],t);return b.casts.at(-1);};
  const cast=choose(koko,airborne);
  for (const target of cast.targets.filter(row=>row.target!==shadow.id)) {
    // Game 220733: thành phần theo HP bản thân và thành phần DAM thay cho hai thành phần đầu của dự án.
    assert.deepEqual(target.components.map(row=>row.component),["normal","normal","harvest"]);
    assert.ok(Math.abs(target.components[2].incoming-target.maxHp*.2)<1e-8);
  }
  assert.equal(cast.targets.find(row=>row.target===shadow.id).components.length,0);
  // Kỹ năng ghép với game có sáu thành phần sát thương thường; Harvest của dự án vẫn đứng riêng sau chúng.
  const harvests=row=>row.components.filter(c=>c.component==="harvest");
  const giant=choose(lele,diving).targets[0];
  assert.equal(harvests(giant).length,2);
  assert.ok(Math.abs(harvests(giant)[0].incoming-giant.maxHp*.1)<1e-8);
  diving.statuses.delete("diving");
  const plain=choose(lele,diving).targets[0];
  assert.equal(harvests(plain).length,1);
  assert.equal(plain.components.length,giant.components.length-1);
});

test("Pheromosa protected power stacks respect individual caps and elemental Dark Mewtwo branches stay distinct",()=>{
  const dark="source-25-64";
  const b=expansionBattle(["source-25-58",dark,"source-25-08"],{["0:"+dark]:dark+"-bt-2-2"});
  const [bug,mewtwo,,foe]=b.units;
  const [ice,kick]=bug.skills;
  for (let i=0;i<6;i++) b.cast(bug,ice,foe);
  assert.equal(bug.stats.sum("power"),1);
  for (let i=0;i<4;i++) b.cast(bug,kick,foe);
  b.dispel(bug,true);
  assert.ok(Math.abs(bug.stats.sum("power")-1.6)<1e-8);
  bug.stats.turn=6;
  bug.expire();
  assert.equal(bug.stats.sum("power"),0);
  b.cast(mewtwo,mewtwo.skills[0],foe);
  assert.equal(mewtwo.stats.factors("element:Ác"),0);
  assert.equal(mewtwo.stats.factors("element:Hồn"),1);
  mewtwo.stats.turn=3;
  mewtwo.expire();
  assert.equal(mewtwo.stats.factors("element:Ác"),1);
});

test("Closed Moon and Sunburst affect each other, the owner and no unrelated ally",()=>{
  const profiles=["source-25-44","source-25-50","source-25-43"].map(id=>byId.get(id));
  const friends=profiles.map(profile=>new Unit(profile,0,{phase2:true,allowPartial:true,scale:{},breakthrough:{}}));
  const [lunala,solgaleo,latios]=friends;
  const outsider=new Unit(profiles[1],1,{phase2:true,allowPartial:true,scale:{},breakthrough:{}});
  const b={allies:unit=>friends.filter(friend=>friend.side===unit.side),enemies:()=>[outsider]};
  for (const owner of friends) applyEffects(owner.mechanics,"opening",{battle:b,owner});
  // Hệ lấy từ game (Siêu/Hồn, Siêu/Thép) nên Eon Blue của Latios (+30% DAM cho đồng minh Siêu/Rồng) cũng áp dụng.
  near(lunala.stats.current.dam,lunala.stats.initial.dam*1.45);
  near(lunala.stats.current.def,lunala.stats.initial.def*1.15);
  near(solgaleo.stats.current.dam,solgaleo.stats.initial.dam*1.66);
  near(solgaleo.stats.current.def,solgaleo.stats.initial.def*1.15);
  near(lunala.stats.factors("damage"),1.30);
  near(solgaleo.stats.factors("damage"),1.30);
  near(latios.stats.factors("damage"),1);
  near(outsider.stats.factors("damage"),1);
});

test("Tapu Bulu uses the breakthrough values and gives opening rage only to Grass allies",()=>{
  const friends=["source-25-68","source-25-18","source-25-58"].map(id=>
    new Unit(byId.get(id),0,{phase2:true,allowPartial:true,scale:{},breakthrough:{}}));
  const [bulu,kartana,bug]=friends;
  applyEffects(bulu.mechanics,"opening",{battle:{allies:()=>friends},owner:bulu});
  near(bulu.stats.current.dam,bulu.stats.initial.dam*1.2);
  near(bulu.maxHp,bulu.stats.initial.hp*1.45);
  near(kartana.maxHp,kartana.stats.initial.hp*1.2);
  near(bug.maxHp,bug.stats.initial.hp*1.2);
  assert.deepEqual([bulu.rage,kartana.rage,bug.rage],[50,50,0]);
});
