import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { applyLiveProfile, applyProfileConfirmation } from "../apps/web/app/profile-confirmations.ts";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { runUnifiedBatch } from "../apps/web/app/research/unified/batch.ts";
import { configuration } from "../apps/web/app/research/unified/config.ts";
import { damage } from "../apps/web/app/research/unified/damage.ts";
import { artifactBonus, artifactSkill, artifactTechniques, equipmentLimits } from "../apps/web/app/research/unified/equipment.ts";
import { beginEquipmentTurn, endEquipmentTurn, equipmentCritGrowth, equipmentDefense, equipmentLifesteal,
  equipmentPower, finishArtifactCast, growOnEquipmentKo, noteArtifactHit, openEquipment } from "../apps/web/app/research/unified/equipment-effects.ts";
import { eligibility, liveBattleOptions } from "../apps/web/app/research/unified/live-model.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";
import { skillKit } from "../apps/web/app/research/unified/skills.ts";
import { GAUGE_THRESHOLD } from "../apps/web/app/research/unified/scheduler.ts";
import { buff, Unit } from "../apps/web/app/research/unified/unit.ts";

const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const profiles=catalog.profiles.map(applyLiveProfile);
const profile=id=>profiles.find(p=>p.id===id);
const team=name=>teamIds[name].map(profile);
const noHeal=()=>{};
const noRoll=()=>1;
const unit=(id,item,side=0,amplifier)=>new Unit(profile(id),side,configuration({phase2:true,
  gear:item?{[`${side}:${id}`]:{item,amplifier}}:undefined}));
const turn=(u,number)=>{u.stats.turn=number;u.expire();};
const equal=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-8,`${actual} != ${expected}`);

test("build validation, one item per actor, scoped holders and opt-in stats",()=>{
  assert.throws(()=>unit("zacian","ITEM-39"),/không hợp lệ/);
  assert.throws(()=>unit("zacian","ITEM-01",0,"fake"),/không hợp lệ/);
  const a=unit("miraidon","ITEM-17",0,"AMP-08");
  const b=unit("miraidon");
  openEquipment([a,b],noRoll);
  assert.deepEqual(a.stats.initial,b.stats.initial);
  assert.equal(a.stats.sum("critChance"),.15);
  assert.equal(b.stats.sum("critChance"),0);
  assert.equal(a.skills.length,b.skills.length+1);
});

test("D01 Leftovers applies +20% healing and its end-turn heal through the same path",()=>{
  const battle=new Battle([team("paldea"),team("galar")],liveBattleOptions(1000,true,0,{"0:miraidon":{item:"ITEM-01"}}));
  const [holder,other]=battle.units;
  holder.hp=holder.maxHp*.1;
  other.hp=other.maxHp*.1;
  battle.heal(holder,holder.maxHp*.1);
  equal(holder.hp,holder.maxHp*.22);
  endEquipmentTurn(holder,(target,amount)=>battle.heal(target,amount));
  equal(holder.hp,holder.maxHp*.46);
  endEquipmentTurn(other,(target,amount)=>battle.heal(target,amount));
  equal(other.hp,other.maxHp*.1);
  battle.status(other,holder,"anti-heal",1,"test");
  endEquipmentTurn(holder,(target,amount)=>battle.heal(target,amount));
  equal(holder.hp,holder.maxHp*.46);
});

test("D02 keeps unconfirmed 50% separate from known Thần Tốc–T",()=>{
  const a=unit("miraidon","ITEM-08"),b=unit("miraidon","ITEM-08",1);
  openEquipment([a,b],(key,u)=>{assert.equal(key,"TSK-05");return u===a?.39:.4;});
  assert.equal(equipmentLimits.quickClaw.value,.5);
  assert.equal(equipmentLimits.quickClaw.enabled,false);
  equal(a.stats.normalized("speed"),a.stats.initial.speed*2);
  equal(b.stats.normalized("speed"),b.stats.initial.speed);
  turn(a,2);
  equal(a.stats.normalized("speed"),a.stats.initial.speed);
});

test("D05 doubles the advantage term for an included element, with independent power and exclusion",()=>{
  const attacker=unit("miraidon","ITEM-11"),target=unit("eternatus",undefined,1);
  const config=configuration();
  const normal={kind:"normal",attack:"crit",power:100,element:"Rồng"};
  let details;
  damage(config,attacker,target,normal,0,1,1,event=>{details=event;});
  assert.equal(details.matchup,2);
  // Game getReinforce: tỉ lệ khắc chế 1 + 1 (D05) = 2, nhân vào hệ số khắc hệ 2.
  assert.equal(details.type,4);
  assert.equal(details.powerFactor,1.4);
  assert.equal(equipmentPower(attacker,{...normal,element:"Nước"}),undefined);
  assert.equal(equipmentPower(attacker,{...normal,kind:"harvest"}),undefined);
  assert.equal(equipmentPower(unit("miraidon","ITEM-05"),normal),undefined);
  assert.equal(equipmentPower(unit("miraidon","ITEM-09"),normal).power,.3);
});

test("T02 evaluates one eligible incoming attack at a time, stacks and expires separately",()=>{
  const holder=unit("miraidon","ITEM-01");
  const base=holder.stats.normalized("def");
  assert.equal(equipmentDefense(holder,1,()=>.5),false);
  assert.equal(equipmentDefense(holder,2,()=>{throw new Error("ambiguous composite");}),false);
  assert.equal(equipmentDefense(holder,1,()=>.49),true);
  turn(holder,1);
  assert.equal(equipmentDefense(holder,1,()=>0),true);
  equal(holder.stats.normalized("def"),base*1.6);
  turn(holder,3);
  equal(holder.stats.normalized("def"),base*1.3);
  turn(holder,4);
  equal(holder.stats.normalized("def"),base);
});

for (const [id,item,stat] of [["black-kyurem","ITEM-12","dam"],["white-kyurem","ITEM-13","crit"]]) {
  test(`P10/P11 ${id} · periodic mode, immunity and capped gear PRO`,()=>{
    const holder=unit(id,item),bare=unit(id);
    openEquipment([holder,bare],noRoll);
    const selected=[];
    for (let i=1;i<=9;i++) {
      turn(holder,i);
      if (i===6) assert.equal(holder.stats.sum("power"),0);
      beginEquipmentTurn(holder,(_,amount)=>selected.push([i,amount]));
      assert.equal(holder.stats.sum("power"),i<3?0:.44);
    }
    assert.deepEqual(selected,[[3,.4*holder.maxHp],[6,.4*holder.maxHp],[9,.4*holder.maxHp]]);
    assert.equal(holder.stats.activeModifiers().filter(m=>m.rule==="PRO-02/03").length,5);
    equal(holder.stats.normalized(stat),holder.stats.initial[stat]*1.4);
    buff(holder,bare,{rule:"test",key:"down",values:{[stat]:-.5}});
    equal(holder.stats.normalized(stat),holder.stats.initial[stat]*1.4);
    buff(holder,bare,{rule:"test",key:"hp-down",values:{hp:-.2}});
    equal(holder.maxHp,holder.stats.initial.hp*.8);
    beginEquipmentTurn(bare,()=>{throw new Error("unequipped");});
  });
}

test("P12 power accumulates with no cap on unambiguous critical attacks, and Moxie stays separate",()=>{
  const zyg=unit("zygarde","ITEM-25");
  openEquipment([zyg],noRoll);
  for (const counts of [0,2,4]) equipmentCritGrowth(zyg,counts);
  assert.equal(zyg.stats.sum("power"),.44);
  for (let n=0;n<20;n++) equipmentCritGrowth(zyg,1);
  turn(zyg,100);
  equal(zyg.stats.sum("power"),2.04);
  growOnEquipmentKo(zyg);
  equal(zyg.stats.normalized("dam"),1.15*zyg.stats.initial.dam);
});

test("P05 Fire Core scopes power to the same-side pair and retains the bonus after the partner falls",()=>{
  const flare=unit("zygarde-flare","ITEM-20"),zyg=unit("zygarde"),other=unit("zygarde",undefined,1);
  openEquipment([flare,zyg,other],noRoll);
  assert.deepEqual([flare,zyg,other].map(u=>u.stats.sum("power")),[1,.5,0]);
  zyg.hp=0;
  turn(flare,20);
  assert.equal(flare.stats.sum("power"),1);
  const solo=unit("zygarde-flare","ITEM-20");
  openEquipment([solo,other],noRoll);
  assert.equal(solo.stats.sum("power"),.5);
});

test("T03 lifesteal uses attacking damage and excludes Harvest",()=>{
  const battle=new Battle([team("paldea"),team("galar")],liveBattleOptions(1000,true,0,
    {"0:miraidon":{item:"ITEM-09"}}));
  const a=battle.units[0],t=battle.units[3];
  a.hp=a.maxHp*.1;
  const initial=a.hp;
  const original=a.skills[1];
  const harvest=original.parts.find(part=>part.kind==="harvest");
  const noHealCast=battle.cast(a,{...original,parts:[harvest],effect:undefined},t);
  assert.ok(noHealCast.targets[0].components[0].loss>0);
  equal(a.hp,initial);
  const damageCast=battle.cast(a,{...original,parts:[{...original.parts[0],power:4}],effect:undefined},t);
  equal(a.hp,initial+.3*damageCast.targets[0].components[0].loss);
});

test("P13 Silver Wing has two early turns and Smart III only protects CRIT",()=>{
  const lugia=unit("source-25-19","ITEM-26");
  openEquipment([lugia],noRoll);
  for(const n of [1,2,3,4]) {
    turn(lugia,n);
    equal(lugia.stats.sum("power"),n<=2?.88:.44);
  }
  buff(lugia,lugia,{rule:"test",key:"down",values:{crit:-.5,dam:-.5}});
  equal(lugia.stats.normalized("crit"),1.16*lugia.stats.initial.crit);
  equal(lugia.stats.normalized("dam"),.5*lugia.stats.initial.dam);
});

test("P08 includes the whole side and only a DAM critical grants timed lifesteal",()=>{
  const corvi=unit("source-25-06","ITEM-38"),ally=unit("zygarde"),enemy=unit("koraidon",undefined,1);
  openEquipment([corvi,ally,enemy],noRoll);
  for(const target of [corvi,ally]) {
    equal(target.stats.factors("damage"),1.28);
    equal(target.stats.factors("reduction"),.72);
  }
  equal(enemy.stats.factors("damage"),1);
  const healed=[];
  const hit=(crit,loss)=>equipmentLifesteal(ally,crit,loss,[corvi,ally],(target,amount)=>healed.push([target,amount]));
  hit(false,20);
  assert.equal(ally.has("equipment-dam-lifesteal"),false);
  hit(true,20);
  assert.deepEqual(healed,[]);
  turn(ally,1);
  hit(true,20);
  turn(ally,2);
  hit(false,40);
  turn(ally,3);
  hit(false,60);
  assert.deepEqual(healed,[[ally,12],[ally,24]]);
});

test("P15 has permanent opposing healing suppression with poison timing kept unresolved",()=>{
  const y=unit("source-25-73","ITEM-32"),ally=unit("zygarde"),foe=unit("koraidon",undefined,1);
  openEquipment([y,ally,foe],noRoll);
  turn(foe,30);
  equal(foe.stats.factors("healing"),.52);
  equal(y.stats.factors("healing"),1);
  equal(ally.stats.factors("healing"),1);
  assert.equal(equipmentLimits.retaliationPoison.cooldown,5);
  assert.equal(foe.burns.length,0);
  assert.match(profile("source-25-73").skills.at(-1).name,/Double Hit III, Berserk III/);
  assert.match(applyProfileConfirmation(catalog.profiles.find(p=>p.id==="source-25-73")).skills.at(-1).name,/Machamp III/);
});

test("P18 Lustrous Orb shields until broken and does not equip on a different form",()=>{
  const p=unit("source-25-57","ITEM-28");
  openEquipment([p],noRoll);
  equal(p.shield.amount,.3*p.maxHp);
  turn(p,100);
  assert.equal(p.shield.expires,Infinity);
  assert.equal(p.stats.sum("power"),.52);
  assert.throws(()=>unit("eternatus","ITEM-28"),/không hợp lệ/);
});

test("P16/P17 include the correct holder and matching body type, never the wrong side or a related form",()=>{
  const bulu=unit("source-25-68","ITEM-18"),nihilego=unit("source-25-28","ITEM-19");
  const poison=unit("eternatus"),enemy=unit("eternatus",undefined,1),neutral=unit("necrozma-sun");
  openEquipment([bulu,nihilego,poison,enemy,neutral],noRoll);
  assert.deepEqual([bulu,nihilego,poison,enemy,neutral].map(u=>u.stats.sum("power")),[.32,.48,.48,0,0]);
  equal(bulu.stats.normalized("def"),bulu.stats.initial.def*1.32);
  equal(enemy.stats.factors("healing"),.52);
  assert.equal(bulu.shield,undefined);
  assert.throws(()=>unit("source-25-20","ITEM-19"),/không hợp lệ/);
});

test("ACT-01/03 are separate slots and bypass guardian, piercing defense while preserving ordinary shield",()=>{
  for (const [id,item,artifact] of [["miraidon","ITEM-17","ACT-01"],["zacian","ITEM-40","ACT-03"]]) {
    const battle=new Battle([team(id==="miraidon"?"paldea":"galar"),team("zygarde")],liveBattleOptions(1000,true,0,{[`0:${id}`]:{item}}));
    const a=battle.units.find(u=>u.id===id);
    const t=battle.units.find(u=>u.side===1);
    const skill=a.skills.find(move=>move.id===artifact);
    assert.equal(skill.cd,3);
    assert.equal(skill.parts[0].power,120);
    t.guard=3;
    t.shield=undefined;
    t.protect(100,Infinity);
    battle.status(t,t,"airborne",3,"test");
    const cast=battle.cast(a,skill,t);
    assert.equal(cast.aoe,true);
    assert.equal(t.guard,0);
    assert.ok(t.shield?.amount>0);
    assert.ok(cast.targets[0].components[0].absorbed>0);
    assert.equal(a.cooldowns.get(artifact),a.turn+4);
    assert.equal(battle.events.find(e=>e.event==="damage-calculation").defense,0);
    const gauge=a.gauge;
    finishArtifactCast(a,skill,false);
    assert.equal(a.gauge,gauge);
    finishArtifactCast(a,skill,true);
    equal(a.gauge,gauge+.4*GAUGE_THRESHOLD);
  }
  assert.ok(artifactTechniques["ACT-01"].reaches.includes("diving"));
  assert.ok(!artifactTechniques["ACT-03"].reaches.includes("diving"));
  assert.deepEqual(Object.values(artifactTechniques).flatMap(row=>row.aliases),["Dragon Blast","Beast Slash","Beast Blast"]);
});

test("P28/P29/P37 marks are persistent, target-local and side-local while ACT-02/04 remain closed",()=>{
  const enemy=unit("zygarde",undefined,1),other=unit("zygarde-flare",undefined,1);
  for (const [actor,item,first,second] of [["koraidon","ITEM-16","ACT-02","ACT-01"],
    ["zamazenta","ITEM-41","ACT-04","ACT-03"]]) {
    const owner=unit(actor,item);
    assert.equal(artifactSkill(owner.gear),undefined);
    const mark={artifact:first};
    noteArtifactHit(unit(actor),enemy,mark);
    assert.equal(artifactBonus(0,second,enemy.marks),1);
    noteArtifactHit(owner,enemy,mark);
    assert.equal(artifactBonus(0,second,enemy.marks),2);
    assert.equal(artifactBonus(0,second,enemy.marks),2);
    assert.equal(artifactBonus(0,second,other.marks),1);
    assert.equal(artifactBonus(1,second,enemy.marks),1);
  }
});

test("P38 Eternatus keeps its own artifact and PRO and never receives the kings' skills or off-scope fields",()=>{
  const build={"0:zacian":{item:"ITEM-40"},"0:zamazenta":{item:"ITEM-41"}};
  const battle=new Battle([team("galar"),team("unova")],liveBattleOptions(1000,true,0,build));
  const eter=battle.units.find(u=>u.id==="eternatus");
  assert.ok(eter.skills.every(s=>!s.artifact));
  assert.ok(eter.stats.activeModifiers().every(m=>m.rule!=="ITEM-40"&&(m.rule!=="ITEM-41"||m.scope==="allies"&&m.stat==="reduction")));
  const mixed=[profile("eternatus"),profile("miraidon"),profile("necrozma-moon")];
  for (const equipped of [false,true]) {
    const next=new Battle([mixed,team("unova")],liveBattleOptions(10,true,0,equipped?{"0:eternatus":{item:"ITEM-39"}}:undefined));
    const [owner,dragon,ghost]=next.units;
    turn(owner,1);
    next.start(owner);
    assert.equal(owner.stats.sum("power"),equipped?.44:0);
    assert.equal(dragon.stats.has("eternamax"),equipped);
    assert.equal(ghost.stats.has("eternamax"),equipped);
    assert.equal(owner.stats.activeModifiers().filter(m=>m.rule==="PRO-02/03").length,equipped?2:0);
  }
});

test("G06/G07 attack components can critically evade and N11 Bền is distinct from Kháng bạo",()=>{
  const battle=new Battle([team("paldea"),team("necrozma")],liveBattleOptions(1000,true,0,
    {"1:necrozma-sun":{item:"ITEM-01",amplifier:"AMP-10"}}));
  const kora=battle.units.find(u=>u.id==="koraidon"),sun=battle.units.find(u=>u.id==="necrozma-sun");
  assert.equal(sun.stats.sum("tenacity"),.5);
  assert.equal(sun.stats.sum("critResist"),0);
  assert.equal(sun.stats.sum("critEvasion"),.1);
  battle.decision=(event,...args)=>()=>event==="critical"?(args.at(-1)===0?0:1):event==="equipment-critical-evasion"?0:1;
  const cast=battle.cast(kora,kora.skills[0],sun);
  const hits=cast.targets.find(t=>t.target===sun.id).components;
  assert.equal(hits[0].incoming,0);
  assert.ok(hits[1].incoming>0);
  assert.equal(battle.events.filter(e=>e.event==="critical-evaded").length,1);
});

test("Deoxys uses its four sourced slots, opening PRO, duration, recoil and Detailed parity",()=>{
  const deoxys=profile("source-25-08");
  const allies=[deoxys,profile("zygarde"),profile("zygarde-flare")];
  const foes=team("galar");
  assert.equal(eligibility(deoxys),null);
  assert.deepEqual(deoxys.types,["Siêu"]);
  assert.deepEqual(skillKit(deoxys),[]);
  const battle=new Battle([allies,foes],liveBattleOptions(40,true));
  const [a]=battle.units;
  assert.deepEqual(a.skills.map(move=>move.name),["Moongeist Beam","Calm Mind","Psybeam","Giga Impact"]);
  equal(a.stats.normalized("crit"),a.stats.initial.crit*1.18);
  assert.ok(a.has("levitate")&&a.stats.holyBody);
  equal(a.stats.factors("element:Ác"),.65);
  const [enemy]=battle.enemies(a);
  turn(a,1);
  battle.cast(a,a.skills[1],enemy);
  equal(a.stats.normalized("crit"),a.stats.initial.crit*1.48);
  assert.ok(!battle.available(a).some(move=>move.id===a.skills[1].id));
  turn(a,6);
  equal(a.stats.normalized("crit"),a.stats.initial.crit*1.18);
  assert.equal(a.skills.at(-1).ult,true);
  assert.equal(a.skills.at(-1).parts[0].power,250);
  battle.queue.push(a);
  const hp=a.hp;
  battle.step();
  assert.ok(a.hp<=hp-.06*a.maxHp+1e-8);
  const expected=new Battle([allies,foes],liveBattleOptions(40,false)).run();
  const detail=runUnifiedBatch(profiles,catalog.version,{left:allies.map(p=>p.id),right:foes.map(p=>p.id),
    seed:40,count:1,strategy:"contextual",scale:7/15,mode:"diagnostic"},()=>{},true);
  assert.deepEqual([detail.example.winner,detail.actionsMean],[expected.winner,expected.actions]);
});

test("contextual AI respects legal targets, checks live avoidance and never draws next combat RNG",()=>{
  const battle=new Battle([team("paldea"),team("galar")],liveBattleOptions(800,true));
  const user=battle.units[0];
  const targets=battle.enemies(user);
  for (const target of targets) battle.status(target,target,"diving",2,"test");
  for (const target of targets.slice(1)) target.guard=3;
  battle.decision=()=>{throw new Error("AI used RNG");};
  const choice=battle.select(user);
  assert.ok(choice.skill.reaches.includes("diving"));
  assert.equal(choice.skill.ult,false);
  assert.ok(battle.available(user).includes(choice.skill));
});
