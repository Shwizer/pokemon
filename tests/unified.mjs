import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { accuracy } from "../apps/web/app/research/unified/accuracy.ts";
import { Battle } from "../apps/web/app/research/unified/battle.ts";
import { runUnifiedBatch } from "../apps/web/app/research/unified/batch.ts";
import { gameBaseDamage } from "../apps/web/app/research/unified/config.ts";
import { gameRules } from "../apps/web/app/research/unified/research-model.ts";
import { damage, gameEffectiveness } from "../apps/web/app/research/unified/damage.ts";
import { requireDiagnostic } from "../apps/web/app/research/unified/gate.ts";
import { guardian, teamIds } from "../apps/web/app/research/unified/opening.ts";
import { schedule } from "../apps/web/app/research/unified/scheduler.ts";
import { special } from "../apps/web/app/research/unified/skills.ts";
import { buff, combatBaseline, convert } from "../apps/web/app/research/unified/unit.ts";

const read=(path)=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const catalog=read("../apps/web/public/catalog/2.0.json");
const byId=new Map(catalog.profiles.map(p=>[p.id,p]));
const members=id=>teamIds[id].map(p=>byId.get(p));
const battle=(a,b,config={},seed=0)=>new Battle([members(a),members(b)],{config:{damageFloat:"off",...config},seed,trace:true,policies:["aggressive","aggressive"]});
const unit=(b,id,side=0)=>b.units.find(u=>u.id===id&&u.side===side);
const skill=(u,id)=>u.skills.find(s=>s.id===id);
const basePart={kind:"normal",attack:"dam",power:100,element:""};
function close(a,b){assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`);}
// Game lấy phần nguyên sát thương sau cùng (Math.floor), nên tỉ lệ giữa hai đòn chỉ khớp tới ±1 đơn vị mỗi đòn.
function near(a,b,tol=1){assert.ok(Math.abs(a-b)<=tol,`${a} ≉ ${b}`);}
function noDamage(s){return {...s,parts:s.parts.map(p=>({...p,power:0,ratio:0}))};}
function personal(b,u,turn){u.stats.turn=turn;u.expire();b.start(u);}

test("Game · công thức (Công−Thủ)×P3+P4, initial stats immutable, K=2 and uneven K_scale normalized",()=>{
  const b=battle("paldea","galar",{},0);
  const u=unit(b,"koraidon"), v=unit(b,"zacian",1);
  const k=["hp","dam","crit","def","arm","speed"];
  const scale={hp:7,dam:2,crit:3,def:1.5,arm:.6,speed:4};
  const scaled=battle("paldea","galar",{scale});
  const doubled=battle("paldea","galar",{breakthrough:Object.fromEntries(k.map(stat=>[stat,2]))});
  const sourceBefore={...byId.get("koraidon").stats};
  assert.ok(Object.isFrozen(u.stats.initial));
  assert.ok(Object.isFrozen(u.stats.current));
  assert.throws(()=>{u.stats.initial.dam=999;},TypeError);
  for (const stat of k) close(unit(doubled,"koraidon").stats.current[stat],2*u.stats.current[stat]);
  for (const stat of k) close(unit(scaled,"koraidon").stats.normalized(stat),u.stats.normalized(stat));
  for (const part of [basePart,{...basePart,attack:"crit"},special("hp-self",.2),special("harvest",.2)]) {
    close(damage(b.config,u,v,part,2),damage(scaled.config,unit(scaled,"koraidon"),unit(scaled,"zacian",1),part,2));
  }
  assert.deepEqual(byId.get("koraidon").stats,sourceBefore);
  close(gameBaseDamage(1000,300,2,1500),2900);
  close(gameBaseDamage(1000,950,2,1500),1700);
  const plain=battle("unova","necrozma");
  const a=unit(plain,"unova-kyurem"), t=unit(plain,"necrozma-sun",1);
  const expected=(a.stats.normalized("dam")*100*gameRules.powerScale+100*gameRules.powerFlat)*.85*.85*Math.max(0,1+a.stats.sum("damage"));
  assert.equal(damage(plain.config,a,t,{...basePart,element:"",pierce:true},0),Math.floor(expected));
  const asymmetric=battle("paldea","galar",{breakthrough:{dam:2,crit:3,def:1.5}});
  const zac=combatBaseline(byId.get("zacian")).stats;
  close(unit(asymmetric,"zacian",1).stats.normalized("dam"),zac.dam*2*1.4+.36*zac.crit*3);
});

test("G3 · game scheduling (Pet:setTime): next=last+(Max_AP−AP)/(Speed/Max_AP), floor on act, Lua sort on ties",()=>{
  const actor=(speed,gauge,side=0,slot=0)=>({gauge,side,slot,stats:{normalized:()=>speed}});
  const a=actor(100,80000), b=actor(200,0,1);
  let s=schedule([a,b],()=>0,"seeded",undefined,0);
  assert.equal(s.actor,a);
  assert.equal(s.time,2e7);
  assert.equal(a.gauge,0);
  a.stats.normalized=()=>400;
  s=schedule([a,b],()=>0,"seeded",undefined,s.time);
  assert.equal(s.actor,a);
  assert.equal(s.time,4.5e7);
  s=schedule([a,b],()=>0,"seeded",undefined,s.time);
  assert.equal(s.actor,b);
  assert.equal(s.time,5e7);
  // Oracle game (6 con Speed 100): thứ tự 1,13,2,12,11,3 do quicksort của Lua 5.3.
  const six=[0,1,2].flatMap(slot=>[actor(100,0,0,slot),actor(100,0,1,slot)]);
  const option=u=>(u.side?11:1)+u.slot;
  const order=[];
  let now=0;
  for (let i=0;i<6;i++) {const next=schedule(six,()=>0,"seeded",undefined,now,0);now=next.time;order.push(option(next.actor));}
  assert.deepEqual(order,[1,13,2,12,11,3]);
  assert.equal(now,1e8);
  // Speed 0 được game coi là 1: vẫn có lượt, không kẹt.
  assert.equal(schedule([actor(0,0)],()=>0).time,1e10);
});

test("G1/G5/AR12 · paralysis 50%, turn-start runs while controlled, durations on extra turns",()=>{
  const b=battle("arceus","galar",{tie:"fixed"});
  const a=unit(b,"arceus"), t=unit(b,"zacian",1);
  t.immortal=1;
  b.status(t,a,"stun",1,"G5");
  b.queue.push(a,a);
  b.step();
  assert.equal(t.immortal,0);
  assert.equal(b.casts.length,0);
  b.step();
  assert.equal(a.turn,2);
  assert.equal(b.casts.length,1);
  const p=battle("galar","arceus");
  const e=unit(p,"eternatus"), foe=unit(p,"arceus",1);
  p.status(foe,e,"paralysis",2,"G1");
  p.random=()=>.499;
  assert.equal(p.start(e),true);
  p.random=()=>.5;
  assert.equal(p.start(e),false);
  assert.equal(e.count("nether"),2);
});

test("G2/G6/G7/G8/G9 · critical, immunity, Resonant source persists, damage and rage",()=>{
  const b=battle("paldea","necrozma",{crit:"random"});
  const a=unit(b,"archaludon"), t=unit(b,"necrozma-moon",1), dead=unit(b,"miraidon");
  dead.hp=0;
  assert.equal(b.resonance[0],3);
  near(damage(b.config,a,t,basePart,3),2.5*damage(b.config,a,t,basePart,0),2.5);
  close(damage(b.config,t,a,basePart,3),damage(b.config,t,a,basePart,0));
  close(damage(b.config,a,t,special("harvest",.35),3),.35*t.maxHp);
  assert.equal(damage(b.config,t,a,{...basePart,element:"Điện"},0),0);
  t.rage=0;
  t.hp=t.maxHp;
  // HP trong game là số nguyên: 9% máu mất → +9 Nộ, cộng +1 vì nhận một hiệu ứng sát thương.
  b.hit(a,t,Math.floor(.09*t.maxHp),basePart);
  close(t.rage,10);
  const move={id:"test",name:"test",parts:[basePart],critChance:.6};
  t.protect(100,1,true);
  b.random=()=>0;
  const must=b.cast(a,move,t).targets[0].components[0].incoming;
  b.random=()=>.99;
  const plain=b.cast(a,move,t).targets[0].components[0].incoming;
  // Game: hệ số bạo kích mặc định EffectParameter5 = 1,5 cộng CritXDamageImprove.
  const critical=(move.crit??1.5)+a.stats.sum("critFactor");
  near(must,critical*plain,critical);
  b.status(a,t,"stun",2,"G7",true);
  b.dispel(t,false);
  assert.ok(t.has("stun"));
  b.status(t,t,"debuff-immune",2,"G7");
  assert.equal(b.debuff(t,t,"freeze",1,"G7",true),undefined);
  assert.ok(!t.has("freeze"));
});

test("G7/P6/Z4 · whole-cast Guardian, shield before reflect, horde counts only normal parts",()=>{
  const b=battle("paldea","zygarde",{crit:"off"});
  const a=unit(b,"miraidon"), z=unit(b,"zygarde",1);
  z.guard=1;
  const dc={id:"test",name:"test",parts:[basePart,basePart,special("harvest",.1)]};
  assert.equal(b.cast(a,dc,z).targets[0].components.length,0);
  assert.equal(z.count("horde"),0);
  z.protect(99,2,true);
  const struck=b.cast(a,{...dc,shield:"clear"},z).targets[0];
  assert.equal(z.count("horde"),2);
  assert.ok(struck.components.every(c=>c.loss===0&&c.absorbed>0));
  const k=unit(b,"koraidon");
  k.shield=undefined;
  const before=z.hp;
  z.shield=undefined;
  const hit=b.hit(z,k,20,basePart);
  close(before-z.hp,hit.loss*.6*z.stats.factors("reduction"));
  const target=unit(b,"archaludon",1);
  target.hp=1;
  target.shield=undefined;
  assert.equal(b.cast(a,dc,target).targets[0].components.length,1);
});

test("P1/P2/P5/GA3/GA7 · opening conversion current once, no retroactive multiplier, Current attack formulas",()=>{
  const b=battle("paldea","galar",{crit:"off"});
  const m=unit(b,"miraidon"), z=unit(b,"zacian",1), e=unit(b,"eternatus",1), k=unit(b,"koraidon"), za=unit(b,"zamazenta",1);
  // Chỉ số gốc lấy từ PetConfig của game; các hệ số mở màn giữ nguyên của repo.
  const converted=(u,key)=>u.stats.activeModifiers().find(x=>x.key===key&&x.operation==="add");
  close(z.stats.normalized("dam"),z.stats.initial.dam*(1+.1+.3)+converted(z,"GA2:crit").amount);
  close(e.stats.normalized("dam"),e.stats.initial.dam*(1+.1+.3+.3+.2)+converted(e,"GA2:crit").amount);
  close(m.stats.normalized("crit"),m.stats.initial.crit*1.8+converted(m,"P1:dam").amount);
  close(converted(m,"P1:dam").amount,.36*converted(m,"P1:dam").snapshot.value);
  const before=z.stats.normalized("dam");
  assert.equal(convert(z,z,"GA2","dam","crit",.36,"anchored"),undefined);
  close(z.stats.normalized("dam"),before);
  buff(z,z,{rule:"GA2",key:"test",values:{dam:.5}});
  close(z.stats.normalized("dam"),before+.5*z.stats.initial.dam);
  assert.ok(b.ledger.some(e=>e.event==="duplicate"&&e.basis==="current"));
  // Game: công thức Koraidon/Zamazenta của repo không còn dùng; nguồn sát thương do EffectParameter2 quyết định.
  for (const [source,target] of [[k,z],[za,k]]) {
    let audit;
    damage(b.config,source,target,{...basePart,game:{effect:"damage",type:"dam",basis:"def",scale:2,flat:0,
      critMultiplier:1.5,condition:null,conditionValue:null,extraCrit:0,target:null}},0,1,1,d=>{audit=d;});
    assert.equal(audit.basis,"def");
    assert.equal(audit.defense,0);
    close(audit.raw,2*source.stats.normalized("def"));
  }
  const historical=battle("galar","arceus",{conversion:"retroactive",copySmashing:true});
  const he=unit(historical,"eternatus");
  close(he.stats.normalized("speed"),he.stats.initial.speed*(1+.3+.5+.5+.1));
  const ga2=converted(he,"GA2:crit");
  close(he.stats.normalized("dam"),he.stats.initial.dam*(1+.1+.3+.3+.2)+ga2.amount);
  assert.ok(ga2.amount>converted(e,"GA2:crit").amount);
});

test("P3/P4/P7/P8 · per-target chains, Royale first attack/CD4, Flash cost, permanent stacks",()=>{
  const b=battle("paldea","galar",{crit:"off"});
  b.random=()=>0;
  const m=unit(b,"miraidon"), k=unit(b,"koraidon"), a=unit(b,"archaludon"), e=unit(b,"eternatus",1), z=unit(b,"zacian",1);
  const strike={id:"test",name:"test",parts:[basePart]};
  b.cast(m,strike,e);
  assert.equal(b.queue[0],k);
  b.cast(m,strike,e);
  assert.equal(b.queue.length,1);
  assert.equal(b.focus.get(m).get(e),2);
  b.cast(m,{...strike,aoe:true},e);
  assert.equal(b.focus.get(m).get(e),3);
  assert.equal(b.focus.get(m).get(z),1);
  b.cast(m,strike,z);
  assert.equal(b.focus.get(m).has(e),false);
  m.stats.turn=4;
  b.cast(m,strike,z);
  assert.equal(b.queue.length,2);
  e.protect(100,1,true);
  for (let i=0;i<5;i++) b.cast(m,skill(m,"miraidon-7"),e);
  assert.equal(k.count("dragon-claw"),5);
  a.rage=100;
  z.shield=undefined;
  z.hp=z.maxHp;
  const before=a.hp;
  const result=b.cast(a,skill(a,"archaludon-8"),z);
  const dealt=result.targets[0].components.reduce((n,c)=>n+c.loss,0);
  assert.ok(dealt>0&&a.alive);
  close(before-a.hp,dealt);
});

test("Z1/Z2/Z3/Z5/Z6/Z7/Z8 · Bind independent, inherited persistence, and HP extra",()=>{
  const b=battle("zygarde","galar",{crit:"off"});
  const f=unit(b,"zygarde-flare"), z=unit(b,"zygarde"), za=unit(b,"zamazenta",1);
  z.hp=0;
  assert.ok(f.has("bind"));
  assert.ok(f.stats.has("power-construct"));
  assert.ok(b.bind(f,f));
  close(f.shield.amount,.3*f.maxHp);
  za.rage=60;
  for (let i=0;i<3;i++) b.bind(f,za);
  const pulse=b.cast(f,skill(f,"zygarde-flare-14"),za).targets[0];
  assert.deepEqual(pulse.components.map(c=>c.component),["normal","hp-target"]);
  const other=unit(b,"zacian",1);
  other.rage=60;
  const incoming={...noDamage(skill(f,"zygarde-flare-12")),parts:[]};
  b.cast(f,incoming,other);
  assert.equal(other.rage,40);
  f.rage=60;
  assert.equal(b.bind(za,f),false);
  assert.equal(f.rage,60);
  b.dispel(f,true);
  assert.ok(f.stats.has("power-construct"));
});

test("U1–U7 · overclock snapshot, rage once, immunity timed and retained, extra parts",()=>{
  const b=battle("unova","necrozma",{crit:"off"});
  const u=unit(b,"unova-kyurem"), black=unit(b,"black-kyurem"), white=unit(b,"white-kyurem"), mega=unit(b,"mega-necrozma",1);
  const overclocked=black.stats.initial.speed*1.8;
  close(black.stats.normalized("speed"),overclocked);
  close(u.stats.normalized("speed"),u.stats.initial.speed+2*.25*overclocked);
  assert.equal(u.rage,25);
  personal(b,black,3);
  close(black.stats.normalized("speed"),black.stats.initial.speed);
  close(u.stats.normalized("speed"),u.stats.initial.speed+2*.25*overclocked);
  assert.ok(!black.has("debuff-immune"));
  personal(b,black,4);
  assert.ok(black.has("debuff-immune"));
  white.hp=0;
  personal(b,black,5);
  assert.ok(black.has("debuff-immune"));
  close(black.stats.normalized("speed"),black.stats.initial.speed);
  personal(b,u,1);
  personal(b,u,2);
  personal(b,u,3);
  assert.equal(u.rage,25);
  u.rage=100;
  mega.protect(100,3,true);
  // Phần thứ ba nay là thành phần thường từ game nên nhận hệ số Băng ×2,5 khi đủ ba tầng Glut.
  const expected=damage(b.config,u,mega,skill(u,"unova-kyurem-7").parts[2],b.resonance[0],2.5);
  const result=b.cast(u,skill(u,"unova-kyurem-7"),mega);
  const row=result.targets.find(t=>t.target===mega.id);
  // Kỹ năng ghép với game: bốn thành phần sát thương lấy từ EffectConfig thay cho hai phần hp-self của repo.
  assert.deepEqual(row.components.map(c=>c.component),["normal","normal","normal","normal"]);
  close(row.components[2].incoming,expected);
  assert.equal(u.glut.length,1);
});

test("GA1/GA2/GA4/GA5/GA6/GA8 · distinct Guardian sources, inherited stack scope, Cosmic and persistence",()=>{
  const b=battle("galar","arceus",{crit:"off"});
  const e=unit(b,"eternatus"), z=unit(b,"zacian"), a=unit(b,"zamazenta"), t=unit(b,"arceus",1);
  const factors=b.ledger.filter(row=>row.target===e.key&&row.rule==="GA1"&&row.stat==="reduction");
  assert.deepEqual(factors.map(row=>row.source).sort(),[e.key,a.key].sort());
  close(factors.reduce((prod,row)=>prod*(1+row.amount),1),.09);
  guardian(e,e,true);
  assert.equal(b.ledger.at(-1).event,"refresh");
  personal(b,e,1);
  assert.equal(e.count("dance"),1);
  assert.equal(e.count("steel"),1);
  assert.equal(z.count("dance"),0);
  assert.equal(a.count("steel"),0);
  personal(b,z,1);
  assert.equal(e.count("dance"),1);
  assert.equal(z.count("dance"),1);
  assert.equal(a.count("dance"),1);
  const cosmic=skill(e,"eternatus-6");
  assert.ok(!b.available(e).includes(cosmic));
  t.protect(100,2,true);
  const hit={id:"test",name:"test",parts:[basePart],aoe:true};
  for (let i=0;i<3;i++) b.cast(e,hit,t);
  assert.ok(b.available(e).includes(cosmic));
  e.rage=z.rage=a.rage=0;
  b.cast(e,cosmic,t);
  assert.equal(e.count("cosmic"),0);
  // Game: mọi lần ra chiêu không phải tuyệt kỹ cộng 200 MP (20 Nộ) cho người dùng.
  assert.equal(e.rage,40+gameRules.rage.attack);
  assert.equal(z.rage,40);
  assert.equal(a.rage,40);
  assert.ok(t.stats.locked);
  assert.equal(b.queue.at(-1),e);
  const before=e.stats.normalized("dam");
  z.hp=a.hp=0;
  assert.equal(e.stats.normalized("dam"),before);
  personal(b,e,2);
  assert.equal(e.count("dance"),2);
  assert.equal(e.count("steel"),2);
});

test("AR1–AR7/AR12 · shield refresh, lock, permanent Void stacks, mark KO and one-shot immunity",()=>{
  const b=battle("arceus","galar",{crit:"off"});
  const a=unit(b,"arceus"), z=unit(b,"zacian",1), t=unit(b,"eternatus",1);
  close(a.stats.normalized("speed"),a.stats.initial.speed*1.4);
  assert.equal(a.immortal,1);
  a.shield.amount=3;
  const birth=skill(a,"arceus-3"), voidMove=skill(a,"arceus-5");
  b.status(z,a,"ult-lock",3,"AR5");
  assert.ok(b.available(a).includes(birth)&&!b.available(a).includes(voidMove));
  b.cast(a,birth,z);
  close(a.shield.amount,2*a.maxHp);
  // +100 (AR3) và +20 khi tung chiêu; game không chặn trần MP nên giữ 120.
  assert.equal(a.rage,120);
  a.shield.amount=1;
  b.cast(a,birth,z);
  close(a.shield.amount,2*a.maxHp);
  b.random=()=>0;
  personal(b,a,1);
  const dam=a.stats.normalized("dam");
  a.rage=100;
  z.hp=1;
  b.cast(a,voidMove,z);
  assert.ok(!z.alive&&b.queue.includes(a));
  close(a.stats.normalized("dam"),dam+.15*a.stats.initial.dam);
  assert.ok(voidMove.parts.every(p=>p.pierce));
  b.random=()=>.65;
  b.cast(a,skill(a,"arceus-10"),t);
  assert.equal([...t.statuses.keys()].filter(key=>key.startsWith("skill-lock:")).length,2);
  assert.ok(t.has("skill-lock:eternatus-4"));
  b.dispel(t,false);
  assert.equal([...t.statuses.keys()].filter(key=>key.startsWith("skill-lock:")).length,2);
  b.sacrifice(a,100*a.maxHp);
  assert.ok(a.alive&&a.immortal===0);
  b.sacrifice(a,100*a.maxHp);
  assert.ok(!a.alive);
});

test("AR8–AR11 · any ally can substitute, fixed maxHP cost, lethal payment revives once",()=>{
  const b=battle("arceus","zygarde",{crit:"off"});
  const a=unit(b,"arceus"), hooh=unit(b,"source-25-15"), m=unit(b,"source-25-24"), z=unit(b,"zygarde",1);
  z.protect(1000,9,true);
  const voidMove={...skill(a,"arceus-5"),parts:[]};
  const sacred={...skill(hooh,"source-25-15-bt-4-2"),parts:[]};
  const max=m.maxHp;
  a.rage=99;
  b.cast(a,voidMove,z);
  close(m.hp,.2*max);
  hooh.rage=1;
  b.cast(hooh,sacred,z);
  close(m.hp,.5*max);
  assert.equal(m.revive,0);
  a.rage=57;
  b.cast(a,voidMove,z);
  assert.ok(!m.alive&&!b.available(hooh).some(s=>s.ult));
  assert.equal(b.events.filter(e=>e.event==="rage-substitution").length,3);
});

test("N1/N2/N3/N7/N9/N10/N15 · corrected catalog, two Prism sources, Shadow and threshold with KO",()=>{
  const b=battle("necrozma","galar",{crit:"off"});
  const sun=unit(b,"necrozma-sun"), moon=unit(b,"necrozma-moon"), mega=unit(b,"mega-necrozma"), foe=unit(b,"eternatus",1);
  assert.deepEqual(mega.stats.initial,combatBaseline(byId.get("mega-necrozma")).stats);
  assert.equal(b.resonance[0],0);
  assert.equal(byId.get(sun.id).stage,"Thường");
  assert.equal(byId.get(mega.id).stage,"Mega");
  close(mega.stats.factors("reduction"),.85**2);
  close(mega.stats.factors("typeReduction"),.75**2);
  personal(b,mega,1);
  assert.ok(foe.stats.locked);
  assert.ok(mega.stats.has("neuroforce")&&!sun.stats.has("neuroforce")&&!moon.stats.has("neuroforce"));
  personal(b,mega,2);
  assert.ok(mega.stats.has("ultra"));
  foe.stats.turn=2;
  foe.expire();
  assert.ok(!foe.stats.locked);
  sun.hp=0;
  moon.hp=.49*moon.maxHp;
  personal(b,mega,3);
  assert.ok(b.queue.includes(mega));
  assert.ok(mega.has("dawn"));
  assert.ok(mega.has("mirror"));
  close(moon.stats.factors("reduction"),.85**2*.5);
});

test("N4/N5/N6/N14 · Photon type and potency, distinct target stack expiry and partner lock",()=>{
  const b=battle("necrozma","arceus",{crit:"off"});
  const sun=unit(b,"necrozma-sun"), moon=unit(b,"necrozma-moon"), t=unit(b,"arceus",1);
  const sunBeam=skill(sun,"necrozma-sun-2"), moonBeam=skill(moon,"necrozma-moon-2");
  assert.equal(sunBeam.parts[0].attack,"dam");
  assert.equal(moonBeam.parts[0].attack,"crit");
  assert.ok([sunBeam,moonBeam].every(s=>s.aoe&&s.shield==="both"&&s.parts[0].power===50));
  const low=s=>({...s,aoe:false,parts:s.parts.map(p=>({...p,power:1}))});
  b.cast(sun,low(sunBeam),t);
  assert.ok(!t.has("ult-lock"));
  t.stats.turn=1;
  b.cast(moon,low(moonBeam),t);
  assert.ok(t.has("ult-lock"));
  t.stats.turn=3;
  b.cast(moon,low(moonBeam),t);
  t.stats.turn=4;
  b.cast(moon,low(moonBeam),t);
  assert.deepEqual(b.events.filter(e=>e.event==="skill-factor"&&e.target===t.key).map(e=>e.multiplier),[1,3,5,5]);
  assert.deepEqual(b.photon.get(t).map(s=>s.expires),[5,7,8]);
});

test("N8/N11/N12/N13 · debuff routing, double reflection, and immunity after reflection",()=>{
  const b=battle("necrozma","galar");
  const sun=unit(b,"necrozma-sun"), moon=unit(b,"necrozma-moon"), mega=unit(b,"mega-necrozma");
  const attacker=unit(b,"eternatus",1);
  for (const holder of [sun,moon,mega]) {
    assert.ok(holder.has("mirror"));
    close(holder.stats.sum("critResist"),.5);
    assert.equal(b.debuff(attacker,holder,"paralysis",1,"N8"),attacker);
    assert.ok(!holder.has("paralysis")&&attacker.has("paralysis"));
  }
  assert.equal(b.debuff(sun,moon,"freeze",1,"N8"),undefined);
  assert.ok(!sun.has("freeze")&&!moon.has("freeze"));
  b.status(attacker,attacker,"debuff-immune",3,"N13");
  assert.equal(b.debuff(attacker,mega,"stun",1,"N8",true),undefined);
  assert.ok(!attacker.has("stun"));
});

test("Audit · game speeds: Eternatus acts twice before the rest of Galar vs Arceus and Paldea, including recorded casts",()=>{
  // Baseline game-2024-09-14: tốc độ PetConfig của Eternatus gần gấp đôi các thành viên khác.
  for (const [opponent,expected] of [
    ["arceus",["0:eternatus","0:eternatus","0:zacian","0:zamazenta"]],
    ["paldea",["0:eternatus","0:eternatus","0:zacian","0:zamazenta"]],
  ]) {
    const b=battle("galar",opponent);
    const result=b.run();
    const first=result.events.filter(e=>e.event==="scheduled").slice(0,expected.length);
    assert.deepEqual(first.map(e=>e.actor),expected);
    assert.equal(result.events.find(e=>e.event==="cast").actor,"0:eternatus");
  }
  const b=battle("galar","paldea");
  for (const [id,side,factor] of [["eternatus",0,1.9],["zacian",0,1.8],["zamazenta",0,1.8],["miraidon",1,1.8],["koraidon",1,1.8]]) {
    const u=unit(b,id,side);
    close(u.stats.normalized("speed"),u.stats.initial.speed*factor);
  }
});

test("Release gate · explicit diagnostic only, seeded replay reproducible and worker result shape",()=>{
  assert.throws(()=>requireDiagnostic(false),/coverage/);
  const input={left:[...teamIds.galar],right:[...teamIds.arceus],mode:"diagnostic",seed:15,count:2,scale:7/15,strategy:"balanced"};
  const progress=[];
  const first=runUnifiedBatch(catalog.profiles,catalog.version,input,i=>progress.push(i));
  assert.deepEqual(progress,[1,2]);
  assert.deepEqual(first,runUnifiedBatch(catalog.profiles,catalog.version,input,()=>{}));
  assert.match(first.engineVersion,/5\.0.*game.*diagnostic/);
  assert.equal(Object.values(first.counts).reduce((sum,n)=>sum+n,0),2);
  assert.ok(first.example.events.every(e=>/^[01]:0:/.test(e.actor)));
  assert.throws(()=>runUnifiedBatch(catalog.profiles,catalog.version,{...input,mode:"research"},()=>{}),/coverage/);
  assert.throws(()=>runUnifiedBatch(catalog.profiles,catalog.version,{...input,left:["zygarde"]},()=>{}),/ba Pokémon/);
});

test("P5 refresh · unpaired ult refresh is self-only; original team buff expires by recipient",()=>{
  const b=battle("paldea","arceus",{crit:"off"});
  const m=unit(b,"miraidon"), k=unit(b,"koraidon"), arch=unit(b,"archaludon"), t=unit(b,"arceus",1);
  m.hp=0;
  personal(b,k,2);
  personal(b,arch,2);
  k.rage=100;
  b.cast(k,skill(k,"koraidon-7"),t);
  assert.ok(k.stats.has("heavy-guard")&&!arch.stats.has("heavy-guard"));
  const guard=b.ledger.findLast(e=>e.key==="heavy-guard"&&e.stat==="reduction"&&e.target===k.key);
  close(guard.amount,-.14);
});

test("Z5 miễn Bind · Waves retains only its direct rage loss against immune target",()=>{
  const b=battle("zygarde","zygarde",{crit:"off"});
  const f=unit(b,"zygarde-flare"), z=unit(b,"zygarde",1);
  z.rage=80;
  b.cast(f,{...skill(f,"zygarde-flare-12"),aoe:false,parts:[]},z);
  assert.equal(z.rage,70);
  assert.ok(!z.has("hostile-bind"));
});

test("U4 solo · speed fallback triggers only when partner is down at the check",()=>{
  const b=battle("unova","galar");
  const white=unit(b,"white-kyurem"), black=unit(b,"black-kyurem");
  black.hp=0;
  personal(b,white,4);
  close(white.stats.normalized("speed"),white.stats.initial.speed*2);
  assert.ok(!white.has("debuff-immune"));
});

test("GA3 riêng · inherited elemental reduction, conversion and reflect survive both kings",()=>{
  const b=battle("galar","arceus",{crit:"off"});
  const e=unit(b,"eternatus"), z=unit(b,"zacian"), za=unit(b,"zamazenta"), t=unit(b,"source-25-24",1);
  z.hp=za.hp=0;
  close(e.stats.factors("element:∞"),.5);
  close(e.stats.normalized("hp"),e.stats.initial.hp+.25*e.stats.normalized("crit"));
  close(e.stats.normalized("dam"),e.stats.initial.dam*(1+.1+.3+.3+.2)+e.stats.activeModifiers().find(x=>x.key==="GA2:crit"&&x.operation==="add").amount);
  const hp=t.hp;
  b.hit(t,e,20,basePart);
  assert.ok(t.hp<hp);
});

test("GA5 Intrepid · Zacian and inherited Eternatus keep distinct target histories",()=>{
  const b=battle("galar","arceus",{crit:"off"});
  const e=unit(b,"eternatus"), z=unit(b,"zacian"), t=unit(b,"source-25-24",1), other=unit(b,"source-25-15",1);
  t.protect(50,5,true);
  other.protect(50,5,true);
  const move={id:"test",name:"test",parts:[basePart]};
  const one=b.cast(z,move,t).targets[0].components[0].incoming;
  const twice=b.cast(z,move,t).targets[0].components[0].incoming;
  near(twice,one*1.6,1.6);
  b.cast(z,move,other);
  assert.ok(!b.focus.get(z).has(t));
  assert.ok(!b.focus.has(e));
});

test("Zygarde Core · Flare secondary AOE has no Bind bonus and persists after Zygarde KO",()=>{
  const b=battle("zygarde","galar",{crit:"off"});
  const f=unit(b,"zygarde-flare"), z=unit(b,"zygarde"), t=unit(b,"zacian",1);
  z.hp=0;
  b.dispel(t,true);
  t.protect(100,7,true);
  b.bind(f,t);
  f.rage=100;
  const core=skill(f,"zygarde-flare-13");
  const record=b.cast(f,core,t);
  assert.ok(record.aoe);
  near(record.targets[0].components[0].incoming,1.7*record.targets[1].components[0].incoming,1.7);
  assert.equal(record.targets.filter(row=>row.phase==="collateral").length,3);
});

test("Base access stops at setup for a complete battle with nonuniform investment",()=>{
  let initialized=false;
  const protect=profile=>new Proxy(profile,{get(target,key,receiver){
    if (initialized&&key==="stats") throw new Error("Base accessed after initialization");
    return Reflect.get(target,key,receiver);
  }});
  const teams=[members("paldea"),members("galar")];
  const config={breakthrough:{dam:2,crit:3,def:1.5},scale:{hp:4,dam:2,crit:3,def:7,speed:2}};
  const watched=new Battle(teams.map(team=>team.map(protect)),{config,seed:91});
  initialized=true;
  const actual=watched.run();
  const expected=new Battle(teams,{config,seed:91}).run();
  assert.deepEqual(actual,expected);
});

test("Z7 Core Enforcer · only primary shield, positive dispel and rage loss affect opposing team",()=>{
  const b=battle("zygarde","arceus",{crit:"off"});
  const z=unit(b,"zygarde"), a=unit(b,"arceus",1), m=unit(b,"source-25-24",1);
  for (const target of [a,m]) {
    target.rage=80;
    buff(target,target,{rule:"Z7",key:"removable",values:{dam:.5}});
    buff(target,target,{rule:"Z7",key:"protected",values:{crit:.5},protected:true});
  }
  m.protect(2,2);
  z.rage=100;
  const move=skill(z,"zygarde-bt-4-1");
  b.cast(z,{...move,parts:move.parts.map(part=>({...part,power:1}))},m);
  assert.ok(!m.shield&&a.shield?.protected);
  for (const target of [a,m]) {
    assert.equal(target.rage,0);
    assert.ok(!target.stats.has("removable")&&target.stats.has("protected"));
  }
});

test("v3.5 accuracy · sourced hit reach, no invented default, once per target in AOE",()=>{
  const b=battle("galar","arceus",{crit:"off",accuracy:{baseAccuracy:.6,baseEvasion:.2}});
  const e=unit(b,"eternatus"), z=unit(b,"zacian"), a=unit(b,"arceus",1);
  const hot=skill(e,"eternatus-2"), ordinary={id:"test",name:"test",parts:[basePart,basePart],aoe:true};
  // Game: Hit − Dodge của PetConfig (1300 − 150) ≥ 1000 nên trúng chắc chắn, không cần quay.
  const plain=accuracy(ordinary,z,a,()=>{throw new Error("certain hit needs no roll");});
  assert.equal(plain.hit,true);
  assert.equal(plain.reason,"game");
  close(plain.chance,1);
  b.status(a,a,"shadow-force",1,"G9");
  assert.equal(accuracy(hot,e,a,()=>{throw new Error("guaranteed needs no roll");},b.config.accuracy).hit,true);
  assert.equal(accuracy(skill(z,"zacian-5"),z,a,()=>0,b.config.accuracy).reason,"special-evasion");
  a.statuses.delete("shadow-force");
  a.guard=1;
  a.protect(2,2,true);
  // Chỉ số game làm một đòn đủ hạ mục tiêu không khiên; khiên giữ cả hai thành phần để kiểm tra một lần quay mỗi mục tiêu.
  for (const enemy of b.enemies(e)) if (enemy!==a) enemy.protect(100,2,true);
  const rolls=[.49,.1,.1];
  b.random=()=>rolls.shift()??.99;
  const cast=b.cast(e,ordinary,a);
  assert.equal(cast.targets.length,3);
  assert.equal(cast.targets[0].components.length,0);
  assert.equal(a.guard,1);
  assert.equal(cast.targets[1].components.length,2);
  assert.equal(rolls.length,0);
});

test("v3.5 Z2/Levitate · Power Construct persists and reaches states without granting general guaranteed hit",()=>{
  const b=battle("zygarde","galar",{crit:"off"});
  const f=unit(b,"zygarde-flare"), g=unit(b,"zygarde"), t=unit(b,"zacian",1);
  g.hp=0;
  b.status(t,t,"airborne",1,"Z2");
  const normal={id:"test",name:"test",parts:[basePart]};
  assert.equal(accuracy(normal,f,t,()=>0).hit,true);
  assert.equal(accuracy(normal,f,t,()=>.9,{baseAccuracy:.7,baseEvasion:.1}).hit,false);
  b.status(t,t,"levitate",2,"G9");
  const ground={...basePart,element:"Đất"};
  assert.equal(damage(b.config,f,t,ground,0),0);
  assert.ok(damage(b.config,f,t,ground,0,1,1,undefined,true)>0);
});

test("v3.5 fields · exact eligible recipients, latest overlap wins then previous survives",()=>{
  const hybrid={...byId.get("koraidon"),types:["Rồng","Đánh"]};
  const b=new Battle([[byId.get("mega-necrozma"),byId.get("eternatus"),hybrid],members("arceus")],{trace:true});
  const mega=unit(b,"mega-necrozma"), eter=unit(b,"eternatus"), k=unit(b,"koraidon");
  const baseline=k.stats.normalized("def");
  const baselineMitigation=k.stats.factors("typeReduction");
  personal(b,mega,1);
  assert.equal(k.stats.sum("power"),1);
  assert.ok(!eter.stats.has("neuroforce")||eter.types.includes("Rồng"));
  close(k.stats.normalized("def"),baseline+.5*k.stats.initial.def);
  k.stats.turn=1;
  personal(b,eter,1);
  assert.equal(k.stats.sum("power"),0);
  close(k.stats.normalized("def"),baseline+.5*k.stats.initial.def);
  close(k.stats.factors("typeReduction"),baselineMitigation*.1*.1);
  personal(b,mega,2);
  assert.equal(k.stats.sum("power"),1);
  k.stats.remove(m=>m.source===mega.key&&m.group!==undefined);
  assert.equal(k.stats.sum("power"),0);
  assert.ok(k.stats.activeModifiers().some(m=>m.source===eter.key&&m.group==="field-offense"));
});

test("v3.5 sleep and Afterglow · hit-driven wake, permanent versus timed survival",()=>{
  const b=battle("arceus","galar",{crit:"off"});
  const h=unit(b,"source-25-15"), a=unit(b,"arceus"), z=unit(b,"zacian",1);
  b.status(a,z,"sleep",2,"G5");
  b.hit(a,z,1,basePart,{id:"does-not-wake",name:"test",parts:[basePart],keepsSleep:true});
  assert.equal(z.statuses.get("sleep").expires,3);
  b.hit(a,z,1,basePart);
  assert.equal(z.statuses.get("sleep").expires,2);
  b.hit(a,z,1,basePart);
  assert.ok(!z.has("sleep"));
  for (let i=0;i<2;i++) b.sacrifice(h,h.maxHp*2);
  assert.equal(h.hp,1);
  h.stats.turn=2;
  h.expire();
  b.sacrifice(h,h.maxHp*2);
  assert.equal(h.hp,0);
  assert.equal(a.immortal,1);
});

test("v3.5 U1 · two personal turns of alternate crit, sourced ice and electric immunities",()=>{
  const b=battle("unova","arceus");
  const black=unit(b,"black-kyurem"), white=unit(b,"white-kyurem"), unova=unit(b,"unova-kyurem");
  const a=unit(b,"arceus",1);
  assert.equal(b.debuff(a,unova,"freeze",1,"U1"),undefined);
  assert.equal(b.debuff(a,unova,"paralysis",1,"U1"),undefined);
  assert.equal(b.debuff(a,unova,"stun",1,"U1"),unova);
  assert.equal(black.stats.factors("critFactor"),1.8);
  close(black.stats.sum("critChance"),1.1);
  close(black.stats.factors("reduction"),.2);
  a.protect(100,1,true);
  b.random=()=>.45;
  const roar=skill(black,"black-kyurem-2");
  b.cast(black,roar,a);
  const critical=b.events.findLast(e=>e.event==="damage-calculation");
  // Game cộng hệ số bạo kích (EffectParameter5 + CritXDamageImprove), không nhân.
  close(critical.critical,(roar.crit??1.5)+black.stats.sum("critFactor"));
  black.stats.turn=3;
  black.expire();
  b.cast(black,roar,a);
  const uncritical=b.events.findLast(e=>e.event==="damage-calculation");
  close(uncritical.critical,1);
  close(white.stats.factors("critFactor"),1.8);
});

test("v3.5 GA · single king inheritance and Steel Beam transfers Current DEF once",()=>{
  const b=new Battle([[byId.get("eternatus"),byId.get("zamazenta"),byId.get("koraidon")],members("unova")],
    {config:{crit:"off"},trace:true});
  const e=unit(b,"eternatus"), z=unit(b,"zamazenta"), k=unit(b,"koraidon"), u=unit(b,"unova-kyurem",1);
  close(e.maxHp,e.stats.initial.hp+.25*e.stats.normalized("crit"));
  assert.equal(e.reflect,.6);
  assert.ok(k.stats.has("steadfast")&&k.stats.has("friend-guard"));
  const defense=u.stats.normalized("def");
  const sourceDefense=z.stats.normalized("def");
  u.protect(100,1,true);
  b.cast(z,skill(z,"zamazenta-5"),u);
  close(u.stats.normalized("def"),defense/2);
  close(z.stats.normalized("def"),sourceDefense+defense/2);
  const record=b.ledger.find(row=>row.key==="steel-beam"&&row.target===u.key);
  assert.equal(record.snapshot.value,defense);
  assert.ok(record.eventId>0&&record.duration===1);
  u.stats.turn=2;
  u.expire();
  close(u.stats.normalized("def"),defense);
  const pair=new Battle([[byId.get("eternatus"),byId.get("zacian"),byId.get("koraidon")],members("unova")]);
  const e2=unit(pair,"eternatus");
  close(e2.stats.normalized("dam"),e2.stats.initial.dam*1.9+.36*e2.stats.normalized("crit"));
  assert.equal(e2.reflect,0);
});

test("v3.5 Mesprit · sources for Drain, Nũng Nịu, Món Quà and personal healing",()=>{
  const b=battle("arceus","galar",{crit:"off"});
  const m=unit(b,"source-25-24"), z=unit(b,"zacian",1);
  b.cast(m,skill(m,"source-25-24-2"),z);
  close(z.stats.sum("power"),-.3);
  z.protect(100,1,true);
  z.rage=60;
  b.cast(m,skill(m,"source-25-24-4"),z);
  // Game BeAttackBasic: mỗi hiệu ứng sát thương nhận vào +10 MP (+1 Nộ), kể cả khi khiên chặn hết.
  assert.equal(z.rage,40+gameRules.rage.hitTaken);
  assert.ok(!z.stats.has("drain"));
  m.rage=100;
  const hp=m.maxHp;
  const before=m.hp;
  b.cast(m,skill(m,"source-25-24-5"),z);
  close(m.hp,before-.7*hp);
  assert.ok(z.stats.has("farewell"));
  b.dispel(z,false);
  assert.ok(z.stats.has("farewell"));
  const rageBefore=m.rage;
  b.status(z,m,"stun",1,"G5");
  b.queue.push(m);
  b.step();
  close(m.hp,before-.55*hp);
  assert.equal(m.rage,rageBefore);
});

test("v3.5 audit · chronological rage, protected shield, damage and KO evidence",()=>{
  const b=battle("arceus","necrozma",{crit:"off"});
  const result=b.run();
  const trace=result.events;
  assert.equal(trace[0].event,"initialization");
  assert.equal(trace.at(-1).event,"battle-end");
  const calculation=trace.find(e=>e.event==="damage-calculation");
  assert.equal(calculation.skill,"arceus-5");
  assert.equal(calculation.defense,0);
  assert.ok(calculation.currentDefense>0&&calculation.resonanceSources===3);
  const substituted=trace.find(e=>e.event==="ultimate-eligibility");
  assert.equal(substituted.reason,"AR8:hp-substitution");
  const ko=trace.find(e=>e.event==="ko");
  const lethal=trace.find(e=>e.event==="damage"&&e.target===ko.target&&e.ko);
  assert.ok(lethal.eventId<ko.eventId);
  assert.ok(trace.some(e=>e.event==="rage"&&e.reason==="ultimate:arceus-5"));
  const all=[...trace,...result.ledger].map(e=>e.eventId);
  assert.equal(new Set(all).size,all.length);
});

test("v3.5 P5 both sources · each Nộ refresh is team-wide with live duo, then each source goes solo",()=>{
  const b=battle("paldea","zygarde",{crit:"off"});
  const m=unit(b,"miraidon"), k=unit(b,"koraidon"), arch=unit(b,"archaludon"), enemy=unit(b,"zygarde-flare",1);
  enemy.protect(1000,5,true);
  for (const unit of b.enemies(m)) unit.protect(1000,5,true);
  m.rage=k.rage=100;
  b.cast(m,skill(m,"miraidon-6"),enemy);
  b.cast(k,skill(k,"koraidon-7"),enemy);
  const power=arch.stats.activeModifiers().find(row=>row.key==="power-charging"&&row.stat==="speed");
  const guard=arch.stats.activeModifiers().find(row=>row.key==="heavy-guard"&&row.stat==="critResist");
  assert.equal(power.amount,.5);
  assert.equal(guard.amount,.7);
  k.hp=0;
  for (const u of [m,arch]) {u.stats.turn=2;u.expire();}
  m.rage=100;
  b.cast(m,skill(m,"miraidon-6"),enemy);
  assert.equal(m.stats.activeModifiers().find(row=>row.key==="power-charging"&&row.stat==="speed").amount,.1);
  assert.ok(!arch.stats.has("power-charging"));
});

test("v3.5 Z1 solo and GA1 scope · source bonuses retained without inventing missing partners",()=>{
  const solo=new Battle([["zygarde","miraidon","koraidon"].map(id=>byId.get(id)),members("galar")],{trace:true});
  const z=unit(solo,"zygarde");
  for (const element of ["Băng","Rồng","Yêu"]) close(z.stats.factors("element:"+element),.5);
  assert.ok(!z.stats.has("power-construct"));
  const pair=new Battle([["zacian","zamazenta","miraidon"].map(id=>byId.get(id)),members("zygarde")],{trace:true});
  const third=unit(pair,"miraidon");
  const entries=third.stats.activeModifiers().filter(m=>m.key==="guardian-press"&&m.stat==="reduction");
  assert.deepEqual(entries.map(m=>[m.source,m.amount]),[["0:zamazenta",-.7]]);
  assert.ok(third.stats.has("smashing"));
  const soloZam=new Battle([["zamazenta","miraidon","koraidon"].map(id=>byId.get(id)),members("zygarde")]);
  assert.ok(!unit(soloZam,"miraidon").stats.has("guardian-press"));
  assert.equal(unit(soloZam,"zamazenta").stats.activeModifiers().find(m=>m.key==="guardian-press"&&m.stat==="reduction").amount,-.14);
});

test("v3.5 misses and wake · a missed attack changes neither ward nor offensive stacks",()=>{
  const b=battle("paldea","galar",{crit:"off",accuracy:{baseAccuracy:0,baseEvasion:0}});
  const m=unit(b,"miraidon"), k=unit(b,"koraidon"), z=unit(b,"zacian",1);
  z.guard=1;
  b.random=()=>.99;
  b.cast(m,skill(m,"miraidon-7"),z);
  assert.equal(z.guard,1);
  assert.equal(k.count("dragon-claw"),0);
  const q=battle("paldea","galar",{crit:"off"});
  const attacker=unit(q,"miraidon"), target=unit(q,"zacian",1);
  q.status(attacker,target,"sleep",2,"G5");
  target.protect(100,3,true);
  q.cast(attacker,{name:"test",id:"test",parts:[basePart,basePart]},target);
  assert.equal(target.statuses.get("sleep").expires,2);
});

test("v3.5 HP invariant · unrelated buff does not heal or round a survivor up to 1 HP",()=>{
  const b=battle("paldea","galar");
  const m=unit(b,"miraidon");
  m.hp=.25;
  buff(m,m,{rule:"P8",key:"test",values:{crit:.25,damage:.25}});
  close(m.hp,.25);
  const maxBefore=m.maxHp;
  buff(m,m,{rule:"P5",key:"max-hp-buff",values:{hp:.1},duration:1});
  close(m.hp,.25+m.maxHp-maxBefore);
  m.hp=m.maxHp;
  m.stats.turn=2;
  m.expire();
  close(m.hp,maxBefore);
});

test("v3.6 preparations · source power and stat buffs are applied before the first damage",()=>{
  const b=battle("paldea","galar",{crit:"off"});
  const m=unit(b,"miraidon"), z=unit(b,"zacian",1), k=unit(b,"koraidon");
  z.protect(100,3,true);
  k.protect(100,3,true);
  b.cast(m,skill(m,"miraidon-4"),z);
  const wild=b.events.find(e=>e.event==="damage-calculation"&&e.skill==="miraidon-4");
  close(m.stats.sum("typeBonus"),1);
  assert.equal(wild.attackerModifiers.filter(x=>x.stat==="typeBonus").length,2);
  b.cast(m,skill(m,"miraidon-4"),z);
  close(m.stats.sum("typeBonus"),1.5);
  b.cast(z,skill(z,"zacian-4"),k);
  close(z.stats.sum("typeBonus"),1);

  const beforeM=m.stats.normalized("crit");
  m.rage=z.rage=100;
  b.cast(m,skill(m,"miraidon-6"),z);
  const beforeZ=z.stats.normalized("dam");
  b.cast(z,skill(z,"zacian-6"),k);
  const drift=b.events.find(e=>e.event==="damage-calculation"&&e.skill==="miraidon-6");
  const impact=b.events.find(e=>e.event==="damage-calculation"&&e.skill==="zacian-6");
  close(drift.attack,beforeM+.3*m.stats.initial.crit);
  close(impact.attack,beforeZ+.3*z.stats.initial.dam);
  assert.ok(!b.queue.includes(m));
});

test("v3.6 AR6 · one immediate next turn; dying Necrozma does not own Ultimate Being",()=>{
  for (const voidMarkTiming of ["on-ko","after-cast"]) {
    const b=battle("arceus","galar",{crit:"off",voidMarkTiming});
    const a=unit(b,"arceus"), foes=b.enemies(a);
    b.random=()=>0;
    personal(b,a,1);
    foes[0].hp=1;
    foes[1].hp=1;
    foes[2].protect(100,4,true);
    a.rage=100;
    b.queue.push(foes[2]);
    b.cast(a,skill(a,"arceus-5"),foes[0]);
    assert.deepEqual(b.queue,[a,foes[2]]);
    assert.equal(b.events.filter(e=>e.event==="immediate-turn").length,1);
    const damage=b.events.filter(e=>e.event==="damage-calculation"&&e.skill==="arceus-5");
    assert.equal(damage[0].ultimateBeing,true);
    assert.equal(damage[1].ultimateBeing,voidMarkTiming==="on-ko");
    assert.ok(!b.events.some(e=>e.event==="ultimate-being"&&!String(e.actor).endsWith("arceus")));
  }
});

test("v3.6 resource transaction · availability checks lock and payer, fee precedes Void",()=>{
  const b=battle("arceus","necrozma",{crit:"off"});
  const a=unit(b,"arceus"), m=unit(b,"source-25-24"), t=unit(b,"mega-necrozma",1);
  const move=skill(a,"arceus-5");
  b.status(t,a,"ult-lock",1,"N5");
  assert.ok(!b.available(a).includes(move));
  assert.throws(()=>b.cast(a,move,t),/phong ấn/);
  close(m.hp,m.maxHp);
  assert.equal(a.rage,0);
  a.statuses.delete("ult-lock");
  assert.ok(b.available(a).includes(move));
  for (const enemy of b.enemies(a)) enemy.protect(100,4,true);
  b.cast(a,move,t);
  close(m.hp,.2*m.maxHp);
  const fee=b.events.find(e=>e.event==="rage-substitution");
  close(fee.amount,.8*m.maxHp);
  const damage=b.events.find(e=>e.event==="damage"&&e.target===m.key);
  const cast=b.events.find(e=>e.event==="cast"&&e.skill===move.id);
  assert.ok(fee.eventId<damage.eventId&&damage.eventId<cast.eventId);
  a.rage=100;
  b.cast(a,move,t);
  close(m.hp,.2*m.maxHp);
  assert.equal(b.events.filter(e=>e.event==="rage-substitution").length,1);
});

test("v3.6 passive cooldown · KO reset cannot rearm Dusk or Dawn in the same round",()=>{
  const b=battle("necrozma","arceus",{crit:"off"});
  const mega=unit(b,"mega-necrozma"), s=unit(b,"necrozma-sun"), m=unit(b,"necrozma-moon");
  const foe=unit(b,"source-25-24",1);
  s.hp=.1*s.maxHp;
  m.hp=.1*m.maxHp;
  b.start(mega);
  assert.equal(b.queue.filter(u=>u===mega).length,1);
  const dusk=mega.passiveCooldowns.get("dusk");
  const dawn=mega.passiveCooldowns.get("dawn");
  mega.cooldowns.set("mega-necrozma-2",9);
  foe.revive=0;
  b.hit(mega,foe,2*foe.hp,basePart);
  assert.equal(mega.cooldowns.size,0);
  assert.equal(mega.passiveCooldowns.get("dusk"),dusk);
  assert.equal(mega.passiveCooldowns.get("dawn"),dawn);
  assert.equal(b.queue.filter(u=>u===mega).length,1);
});

test("v3.6 seal · surviving enemies receive one seal when the direct target is KO",()=>{
  const b=battle("galar","arceus",{crit:"off"});
  const e=unit(b,"eternatus"), enemy=unit(b,"arceus",1), m=unit(b,"source-25-24",1);
  enemy.hp=1;
  enemy.immortal=0;
  b.cast(e,skill(e,"eternatus-1"),enemy);
  assert.equal(enemy.hp,0);
  const seals=b.events.filter(ev=>ev.event==="status"&&ev.key==="ult-lock");
  assert.equal(seals.length,2);
  assert.ok(m.has("ult-lock"));
});

test("v3.6 N5/N14 · expired damage stacks and prior cross-form hits have separate lifetimes",()=>{
  const b=battle("necrozma","paldea",{crit:"off"});
  const sun=unit(b,"necrozma-sun"), moon=unit(b,"necrozma-moon"), m=unit(b,"miraidon",1);
  m.protect(100,10,true);
  const probe=(u,id)=>{const s=skill(u,id);return {...s,aoe:false,parts:s.parts.map(p=>({...p,power:1}))};};
  b.cast(sun,probe(sun,"necrozma-sun-2"),m);
  m.stats.turn=5;
  m.expire();
  b.cast(moon,probe(moon,"necrozma-moon-2"),m);
  assert.equal(b.events.filter(e=>e.event==="skill-factor").at(-1).multiplier,1);
  assert.ok(m.has("ult-lock"));
});

test("v3.6 G7 · normal purge removes dispellable positive effects, preserving protected abilities",()=>{
  const b=battle("paldea","galar");
  const m=unit(b,"miraidon"), z=unit(b,"zacian",1);
  b.status(z,z,"heavy",2,"P5");
  b.status(z,z,"stun",2,"G5");
  b.status(z,z,"immortal-window",2,"AR12",true);
  b.status(z,z,"airborne",2,"G9");
  b.dispel(z,true);
  assert.ok(!z.has("heavy"));
  assert.ok(z.has("stun")&&z.has("immortal-window")&&z.has("airborne"));
  b.dispel(z,false);
  assert.ok(!z.has("stun")&&z.has("immortal-window")&&z.has("airborne"));
  assert.equal(m.hp,m.maxHp);
});

test("v3.6 boundaries · invalid arithmetic and repeated KO cannot mutate a battle",()=>{
  const b=battle("arceus","galar",{crit:"off"});
  const a=unit(b,"arceus"), t=unit(b,"zacian",1);
  assert.throws(()=>b.hit(a,t,NaN,basePart),/không hợp lệ/);
  assert.throws(()=>b.hit(a,t,-1,basePart),/không hợp lệ/);
  assert.throws(()=>b.heal(t,Infinity),/không hợp lệ/);
  assert.throws(()=>t.gain(NaN),/không hợp lệ/);
  assert.throws(()=>buff(t,t,{rule:"G10",key:"bad",values:{speed:Infinity}}),/không hợp lệ/);
  t.protect(1,1,true);
  assert.throws(()=>t.protect(-1,1),/không hợp lệ/);
  assert.equal(t.shield.amount,t.maxHp);
  t.shield=undefined;
  b.hit(a,t,t.hp,basePart);
  const rage=a.rage;
  b.hit(a,t,500,basePart);
  assert.equal(a.rage,rage);
  assert.equal(b.events.filter(e=>e.event==="ko"&&e.target===t.key).length,1);

  const stalled=battle("galar","galar",{crit:"off"});
  for (const u of stalled.units) buff(u,u,{rule:"G3",key:"no-speed",values:{speed:-10}});
  // Game coi Speed dưới 1 là 1 (Pet:setTime), nên đội Speed 0 vẫn có lượt.
  const result=stalled.run();
  assert.notEqual(result.endReason,"no-eligible-actor");
  assert.ok(result.actions>0);
  const limited=battle("arceus","galar",{maxActions:1});
  assert.equal(limited.run().endReason,"action-limit");
});


test("v3.6 independent Void damage · piercing, both Prism sources and three Resonants",()=>{
  const b=battle("arceus","necrozma",{crit:"off"});
  const a=unit(b,"arceus"), mega=unit(b,"mega-necrozma",1), move=skill(a,"arceus-5");
  const atk=a.stats.initial.dam*(1+.3+.5);
  const g=move.parts[0].game;
  // Xuyên giáp (P7=34): Công×P3+P4; hệ ∞ ×4, hai Prism hạ tỉ lệ khắc chế 1000→500 (kẹp sàn) → ×2.
  const twoPrismSuperEffective=gameEffectiveness("∞",mega.types)*Math.max(.5,1-.25-.25);
  const twoPrismReduction=.85*.85;
  const unmarked=gameBaseDamage(atk,0,g.scale,g.flat)*twoPrismSuperEffective*twoPrismReduction*2.5;
  close(damage(b.config,a,mega,move.parts[0],3),Math.floor(unmarked));
  b.random=()=>0;
  personal(b,a,1);
  const cast=b.cast(a,move,mega);
  near(cast.targets[0].components[0].incoming,2*unmarked,2);
  assert.equal(cast.targets[0].components.length,1);
  assert.equal(cast.targets[0].components[0].loss,mega.maxHp);
});

test("game · MP (Nộ) không có trần; mỗi phần sát thương game tự tung trúng độc lập",()=>{
  const b=battle("arceus","galar",{crit:"off"});
  const a=unit(b,"arceus");
  a.rage=150;
  a.gain(-100);
  assert.equal(a.rage,50);
  // Tỉ lệ trúng 0,5: đếm phần trúng và số lần trúng đủ mọi phần trên nhiều seed.
  let parts=0, landed=0, all=0, casts=0;
  for (let seed=0;seed<400;seed++) {
    const run=battle("paldea","arceus",{crit:"off"},seed);
    const attacker=run.units.find(u=>u.side===0&&u.skills.some(s=>s.parts.filter(p=>p.game).length>=2));
    const move=attacker.skills.find(s=>s.parts.filter(p=>p.game).length>=2&&!s.ult);
    const target=run.units.find(u=>u.side===1&&u.alive);
    target.hp=target.maxHp*1e6;
    buff(target,target,{rule:"test",key:"evade",values:{evasion:attacker.combat.hit/1000+attacker.stats.sum("accuracy")-target.combat.dodge/1000-0.5}});
    const before=run.events.length;
    run.cast(attacker,move,target);
    const row=run.events.slice(before).find(e=>e.event==="accuracy"&&e.target===target.key);
    if (!row||Math.abs(row.chance-0.5)>1e-9) continue;
    const count=move.parts.filter(p=>p.game).length;
    const hits=run.events.slice(before).filter(e=>e.event==="damage-calculation"&&e.target===target.key).length;
    casts++; parts+=count; landed+=hits; if (hits===count) all++;
  }
  assert.ok(casts>=300,"casts "+casts);
  assert.ok(Math.abs(landed/parts-0.5)<0.06,"per-part "+landed/parts);
  assert.ok(all/casts<0.4,"all-hit "+all/casts);
});
