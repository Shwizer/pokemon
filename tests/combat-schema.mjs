import assert from "node:assert/strict";
import { test } from "node:test";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { validateCombatCatalog } from "../apps/web/app/research/unified/combat-schema.ts";
import { applyEffects, registeredCustom, registeredRoles, skillHandlers } from "../apps/web/app/research/unified/mechanic-registry.ts";
import { teamIds } from "../apps/web/app/research/unified/opening.ts";
import { buff } from "../apps/web/app/research/unified/unit.ts";
import { byId } from "../tools/phase3-parity.mjs";

const source={document:"base",section:"25.8",line:1185,version:"1.9",status:"DOCUMENTED"};
const shape={id:"test",source,verification:"documented",at:"after-cast",scope:"self"};
const effect=(op,patch)=>({...shape,id:op,op,...patch});
const move={source,skill:{id:"fixture",name:"Fixture",parts:[{kind:"normal",attack:"crit",power:50,element:"Siêu"}]}};
const doc=patch=>({version:1,kits:[{id:"deoxys",availability:"reference",moves:[move],...patch}]});
const validate=input=>validateCombatCatalog(input,skillHandlers,registeredRoles,registeredCustom);
const fresh=()=>new Battle([teamIds.galar.map(id=>byId.get(id)),teamIds.paldea.map(id=>byId.get(id))],{seed:77});

test("schema rejects invalid components, source, duplicate IDs, custom names and unsupported clocks",()=>{
  assert.equal(validate(doc()).kits.length,1);
  const invalid=[
    doc({moves:[{...move,skill:{...move.skill,parts:[{...move.skill.parts[0],ratio:20,attack:"hp"}]}}]}),
    doc({moves:[{...move,skill:{...move.skill,unexpected:1}}]}),
    doc({moves:[{...move,skill:{...move.skill,parts:[{...move.skill.parts[0],targetAvoidance:["stun"]}]}}]}),
    doc({moves:[{...move,source:{...source,line:0}}]}),
    doc({moves:[move,move]}),
    doc({moves:[{...move,skill:{...move.skill,effect:"unknown"}}]}),
    doc({effects:[effect("heal",{amount:.2,basis:"unknown"})]}),
    doc({effects:[effect("heal",{amount:.2,basis:"target-max-hp",clock:"global-round"})]}),
    doc({effects:[effect("status",{status:"valid",chance:1.1})]}),
    doc({effects:[effect("modifier",{values:{dam:.1},stack:{mode:"unknown"}})]}),
    doc({effects:[effect("custom",{handler:"no-such-mechanic"})]}),
    doc({effects:[effect("custom",{handler:"cosmic",at:"before-cast"})]}),
  ];
  for (const sample of invalid) assert.throws(()=>validate(sample),/Combat schema/);
});

test("registry orders real buffs, caps independent timed stacks, and resolves type scope and immunity",()=>{
  const battle=fresh(),[owner,ally]=battle.units;
  const effects=[
    effect("modifier",{values:{def:.1},duration:2,stack:{mode:"independent",max:2}}),
    effect("immunity",{immunity:"holy-body"}),
    effect("debuff",{scope:"target",status:"stun",duration:1,chance:1}),
    effect("modifier",{id:"matching-ally",scope:"other-allies",condition:{bodyType:ally.types[0]},values:{dam:.2}}),
  ];
  validate(doc({effects}));
  const base=owner.stats.normalized("def");
  for (let i=0;i<5;i++) applyEffects(effects,"after-cast",{battle,owner,target:battle.units[3]});
  assert.ok(Math.abs(owner.stats.normalized("def")-base-owner.stats.initial.def*.2)<1e-8);
  assert.equal(owner.stats.holyBody,true);
  assert.ok(ally.stats.has("matching-ally"));
  assert.ok(battle.units[3].has("stun"));
  owner.stats.turn=3;
  owner.expire();
  assert.equal(owner.stats.normalized("def"),base);
});

test("registry reuses health, protection, rage, gauge, revive, reflection, queue, conversion and dispel",()=>{
  const battle=fresh(),[owner,ally]=battle.units;
  const foe=battle.units[3];
  owner.hp=.5*owner.maxHp;
  owner.rage=20;
  owner.cooldowns.set("fixture",4);
  buff(foe,owner,{rule:"fixture",key:"penalty",values:{speed:-.2}});
  const effects=[
    effect("heal",{amount:.15,basis:"own-max-hp"}),effect("hp-loss",{amount:.05,basis:"target-max-hp"}),
    effect("shield",{scope:"target",amount:.2,basis:"own-max-hp",duration:2}),
    effect("guard",{amount:2}),effect("revive",{amount:.3}),effect("reflect",{amount:.4}),
    effect("gain-rage",{amount:13}),effect("action-gauge",{amount:.3}),
    effect("reset-cooldowns"),effect("extra-turn"),
    effect("status",{status:"fixture",duration:2}),
    effect("convert",{scope:"target",from:"crit",to:"def",ratio:.4}),
    effect("dispel",{scope:"opponents",positive:false}),
  ];
  validate(doc({effects}));
  const before=ally.stats.normalized("def");
  applyEffects(effects,"after-cast",{battle,owner,target:ally});
  assert.ok(Math.abs(owner.hp-owner.maxHp*.6)<1e-8);
  assert.ok(Math.abs(ally.shield.amount-owner.maxHp*.2)<1e-8);
  assert.deepEqual([owner.guard,owner.revive,owner.reflect,owner.rage,owner.cooldowns.size],[2,.3,.4,33,0]);
  assert.ok(owner.gauge>0&&battle.queue.includes(owner)&&owner.has("fixture"));
  assert.ok(Math.abs(ally.stats.normalized("def")-before-owner.stats.normalized("crit")*.4)<1e-8);
  assert.equal(foe.stats.has("penalty"),false);
});

test("blocked and unmet effects do not execute, while Cosmic uses real team state and queue",()=>{
  const battle=fresh(),owner=battle.units.find(unit=>unit.id==="eternatus");
  const effects=[
    effect("gain-rage",{verification:"blocked",amount:30}),effect("action-gauge",{chance:0,amount:1}),
    effect("heal",{condition:{hpBelow:.5},amount:.2,basis:"target-max-hp"}),
    effect("custom",{handler:"cosmic"}),
  ];
  validate(doc({effects}));
  const rage=owner.rage;
  applyEffects(effects,"after-cast",{battle,owner});
  assert.equal(owner.gauge,0);
  assert.equal(owner.rage-rage,40);
  assert.ok(battle.allies(owner).every(unit=>unit.stats.has("cosmic")));
  assert.ok(battle.enemies(owner).every(unit=>unit.has("stat-lock")));
  assert.ok(battle.queue.includes(owner));
});

test("Base Stats can be removed after battle initialization",()=>{
  const profiles=Object.values(teamIds).slice(0,2).map(team=>team.map(id=>({...byId.get(id)})));
  const battle=new Battle(profiles,{seed:79,trace:true});
  for (const p of profiles.flat()) Object.defineProperty(p,"stats",{get(){throw new Error("Base Stats leaked");}});
  assert.ok(battle.run().actions>0);
});
