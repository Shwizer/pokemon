import { gameRules, researchParameters } from "./research-model.ts";
import type { Profile } from "../../data";
import { configuration, contextualGenerator, criticalChance, generator, resonantDefenseFactor, type Config, type Policy } from "./config.ts";
import { accuracy, avoidanceStates } from "./accuracy.ts";
import { damage, gameSpec } from "./damage.ts";
import { artifactBonus, artifactMark, artifactTechniques } from "./equipment.ts";
import { beginEquipmentTurn, endEquipmentTurn, equipmentCritGrowth, equipmentDefense, equipmentLifesteal,
  finishArtifactCast, growOnEquipmentKo, noteArtifactHit, openEquipment } from "./equipment-effects.ts";
import { galarIds, guardian, necroIds, opening, teamIds } from "./opening.ts";
import { historicalProfile, mechanicProfiles, profileConfig, type ProfileId } from "./profiles.ts";
import { schedule } from "./scheduler.ts";
import { applyPlannedEffects, applyEffects } from "./mechanic-registry.ts";
import { special, type Component, type Skill } from "./skills.ts";
import type { LedgerEvent, Modifier } from "./stats.ts";
import { buff, Unit, type Side } from "./unit.ts";

type DamageRecord = {
  component:Component["kind"]; incoming:number; afterHeavy:number; absorbed:number;
  before:number; after:number; loss:number; ko:boolean;
};
type TargetRecord = {
  target:string; phase:"primary"|"collateral"; hpBefore:number; maxHp:number; hpAfter:number; castsBeforeKo:number;
  components:DamageRecord[]; ko:boolean; blocked:boolean; fullHpKo:boolean;
};
export type CastRecord = {action:number; side:Side; skill:string; actor:string; aoe:boolean; offensive:boolean; targets:TargetRecord[]};
export type TraceEvent = {eventId:number; action:number; time:number; event:string; [key:string]:unknown};
type CastResolution = {actor:Unit; skill:Skill; immediateTurn:boolean; delayedMarks:Map<Unit,Unit>};
type Options = {profile?:ProfileId; config?:Partial<Config>; seed?:number; policies?:readonly [Policy,Policy];
  trace?:boolean; collectOpening?:boolean; benchmark?:boolean; openingSide?:Side; format?:"solo"};
const four={dam:.15,crit:.15,def:.15,arm:.15};
const blackWhite=["black-kyurem","white-kyurem"];
const disable=["stun","freeze","sleep"];
const positiveStatuses=["snow","dawn","charge","heavy","spotlight","immortal","immortal-window","swipe-reflect","mystery-lifesteal"];
const separateStates=["levitate",...avoidanceStates];
const buffTheftEffects=new Set(["bite","crunch","surge","koraidon-outrage","volt-flame"]);
function positiveModifier(m:Modifier) {
  return m.stat==="reduction"||m.stat==="typeReduction"||m.stat.startsWith("element:")?m.amount<0:m.amount>0;
}

export class Battle {
  readonly units:Unit[];
  private readonly sideSize:1|3;
  readonly config:Config;
  readonly policies:readonly [Policy,Policy];
  readonly resonance:number[];
  readonly events:TraceEvent[]=[];
  readonly ledger:(LedgerEvent & {eventId:number;actor:string;action:number;time:number})[]=[];
  readonly casts:CastRecord[]=[];
  readonly globals:DamageRecord[]=[];
  readonly random:()=>number;
  readonly profile:ProfileId;
  private readonly seed:number;
  private readonly scheduleRandom:()=>number;
  private readonly bindLayers=new Map<Unit,{source:Unit;expires:number}[]>();
  readonly trace:boolean;
  readonly openingActors:Unit[]=[];
  private readonly collectOpening:boolean;
  private readonly benchmark:boolean;
  private readonly openingSide?:Side;
  private readonly gearActive:boolean;
  private firstAttack?:{side:Side;kos:number};
  firstActor?:Unit;
  openingTie=false;
  readonly queue:Unit[]=[];
  readonly focus=new Map<Unit,Map<Unit,number>>();
  readonly photon=new Map<Unit,{source:Unit; expires:number}[]>();
  private last?:Unit;
  private eventId=0;
  private currentCast?:CastResolution;
  time=0;
  actions=0;
  snow=false;
  private arceusMarks=new Map<Unit,Unit>();
  constructor(profiles:readonly [Profile[],Profile[]],options:Options={}) {
    this.sideSize=options.format==="solo"?1:3;
    for (const team of profiles) {
      if (team.length!==this.sideSize||new Set(team.map(p=>p.id)).size!==this.sideSize||team.some(p=>p.archiveOnly)) throw new Error(this.sideSize===1?"Mỗi phe solo cần một hồ sơ chiến đấu.":"Mỗi phe cần ba hồ sơ chiến đấu khác nhau.");
    }
    this.profile=options.profile??historicalProfile;
    this.config=configuration({...profileConfig(this.profile),...options.config});
    this.seed=options.seed??0;
    this.random=generator(this.seed);
    this.scheduleRandom=this.config.randomMode==="paired"?contextualGenerator(this.seed,["schedule-tie"]):()=>this.random();
    this.policies=options.policies??["aggressive","tactical"];
    this.benchmark=options.benchmark??false;
    this.trace=!this.benchmark&&(options.trace??false);
    this.collectOpening=options.collectOpening??false;
    this.openingSide=options.openingSide;
    if (this.profile!==historicalProfile) {
      const metadata=mechanicProfiles[this.profile];
      this.log("mechanic-profile",{profile:this.profile,source:metadata.source,assumptions:metadata.assumptions,config:this.config});
    }
    const ledger=this.trace?(event:LedgerEvent)=>this.ledger.push({...event,eventId:++this.eventId,
      actor:event.source,action:this.actions,time:this.time}):undefined;
    const observe=this.trace?(event:string,detail:Record<string,unknown>)=>this.log(event,detail):undefined;
    this.units=profiles.flatMap((team,i)=>team.map((profile,slot)=>Object.assign(new Unit(profile,i as Side,this.config,ledger,observe,this.benchmark),{slot})));
    this.gearActive=this.units.some(unit=>Boolean(unit.gear));
    if (this.trace) this.log("initialization",{units:this.units.map(u=>this.state(u))});
    if (this.units.some(u=>!u.skills.length)) throw new Error("Hồ sơ chưa có bộ kỹ năng trong cấu hình Unified này.");
    this.resonance=[0,1].map(side=>this.units.filter(u=>u.side===side&&u.resonant).length);
    for (const side of [0,1]) opening(this.units.filter(u=>u.side===side),this.config,this);
    if (this.gearActive) openEquipment(this.units,(event,unit)=>this.decision("gear-opening",event,unit.key)());
    for (const flare of this.units.filter(u=>u.id==="zygarde-flare")) {
      for (const target of this.enemies(flare).filter(u=>u.types.includes("Ác")||u.types.includes("Yêu"))) {
        const recipient=this.routeDebuff(flare,target,"Z1");
        if (recipient) buff(recipient,flare,{rule:"Z1",key:"flare-aura-penalty",values:{damage:-.25},scope:"opponent-dark-or-fairy"});
      }
    }
    for (const unit of this.units.filter(u=>u.id==="zygarde-flare")) this.bind(unit,unit);
    if (this.trace) this.log("setup",{units:this.units.map(u=>this.state(u)),resonance:this.resonance});
  }
  allies(unit:Unit,alive=true) {return this.units.filter(u=>u.side===unit.side&&(!alive||u.alive));}
  enemies(unit:Unit) {return this.units.filter(u=>u.side!==unit.side&&u.alive);}
  find(unit:Unit,id:string) {return this.allies(unit,false).find(u=>u.id===id);}
  decision(...context:(number|string)[]) {
    return this.config.randomMode==="paired"?contextualGenerator(this.seed,context):this.random;
  }
  pick<T>(items:T[],...context:(number|string)[]) {
    return items[Math.floor(this.decision(...context)()*items.length)];
  }
  log(event:string,detail:Record<string,unknown>) {
    if (this.trace) this.events.push({eventId:++this.eventId,action:this.actions,time:this.time,event,...detail});
  }
  state(u:Unit) {
    return {key:u.key,hp:u.hp,maxHp:u.maxHp,shield:u.shield?.amount??0,immortal:u.immortal,
      rage:u.rage,gauge:u.gauge,turn:u.turn,initial:u.stats.initial,current:u.stats.current,
      guard:u.guard,revive:u.revive,reflection:u.reflect,statuses:[...u.statuses.keys()],protectedShield:u.shield?.protected??false};
  }
  status(source:Unit,target:Unit,key:string,duration:number,rule:string,protectedStatus=false) {
    target.statuses.set(key,{source:source.key,rule,protected:protectedStatus||Boolean(target.statuses.get(key)?.protected),
      expires:Math.max(target.statuses.get(key)?.expires??0,target.turn+duration+1)});
    if (key==="stat-lock") target.stats.locked=true;
    this.log("status",{key,rule,source:source.key,target:target.key,expires:target.statuses.get(key)?.expires});
  }
  routeDebuff(source:Unit,target:Unit,rule:string,observe=true) {
    let recipient=target;
    if (target.has("mirror")) {
      if (source.has("mirror")||source===target) {
        if (observe) this.log("debuff-blocked",{rule,source:source.key,target:target.key,reason:"double-reflection"});
        return;
      }
      recipient=source;
      if (observe) this.log("debuff-reflected",{rule,source:source.key,target:target.key});
    }
    if (recipient.has("bind")||recipient.has("debuff-immune")) {
      if (observe) this.log("debuff-blocked",{rule,source:source.key,target:recipient.key,reason:"immune"});
      return;
    }
    return recipient;
  }
  private immune(unit:Unit,key:string) {
    return unit.has("bind")||unit.has("debuff-immune")||unit.has(key+"-immune");
  }
  debuff(source:Unit,target:Unit,key:string,duration:number,rule:string,protectedStatus=false) {
    const recipient=this.routeDebuff(source,target,rule);
    if (!recipient) return;
    if (this.immune(recipient,key)) {
      this.log("debuff-blocked",{rule,source:source.key,target:recipient.key,key,reason:"specific-immunity"});
      return;
    }
    this.status(source,recipient,key,duration,rule,protectedStatus);
    return recipient;
  }
  dispel(target:Unit,positive:boolean) {
    target.stats.remove(m=>!m.protected&&m.amount!==0&&positiveModifier(m)===positive);
    for (const [key,value] of target.statuses) {
      if (value.protected||separateStates.includes(key)||key.endsWith("-immune")) continue;
      if (positiveStatuses.includes(key)===positive) {
        target.statuses.delete(key);
        this.log("status-dispelled",{key,rule:value.rule,source:value.source,target:target.key});
      }
    }
    if (!positive) target.burns=[];
    target.stats.locked=target.has("stat-lock");
    target.hp=Math.min(target.hp,target.maxHp);
  }
  private stealBuffs(source:Unit,target:Unit,skill:Skill) {
    const active=target.stats.activeModifiers().filter(m=>!m.protected&&positiveModifier(m));
    for (const m of active) {
      const duration=m.expires===null?undefined:Math.max(0,m.expires-target.turn-1);
      const acquired=source.stats.apply({...m,duration,scope:"stealing-actor",trigger:skill.id,status:"interpretation"});
      if (acquired) target.stats.remove(entry=>entry===m);
      this.log("buff-steal",{rule:"G7",actor:source.key,target:target.key,skill:skill.id,
        key:m.key,stat:m.stat,acquired,duration:duration??null,origin:m.source});
    }
    for (const [key,value] of target.statuses) {
      if (value.protected||!positiveStatuses.includes(key)) continue;
      this.status(source,source,key,Math.max(0,value.expires-target.turn-1),"G7");
      target.statuses.delete(key);
      this.log("buff-steal",{rule:"G7",actor:source.key,target:target.key,skill:skill.id,key,acquired:true,origin:value.source});
    }
    target.hp=Math.min(target.hp,target.maxHp);
  }
  heal(u:Unit,amount:number) {
    if (!Number.isFinite(amount)||amount<0) throw new RangeError("Hồi HP không hợp lệ.");
    if (!u.alive||u.has("anti-heal")) return;
    if (u.has("bleeding")&&amount>0) this.sacrifice(u,amount);
    else {
      const before=u.hp;
      const healing=this.gearActive?amount*u.stats.factors("healing"):amount;
      u.hp=Math.min(u.maxHp,u.hp+Math.max(0,healing));
      this.log("heal",{target:u.key,before,after:u.hp,requested:amount});
    }
  }
  private refreshBind(target:Unit) {
    const layers=(this.bindLayers.get(target)??[]).filter(layer=>layer.expires>target.turn);
    this.bindLayers.set(target,layers);
    const n=layers.length;
    const layer=layers.at(-1);
    target.stats.remove(m=>m.key==="bind"&&(!layer||m.source!==layer.source.key));
    if (layer) buff(target,layer.source,{rule:"Z3",key:"bind",values:{def:.3*n,arm:.3*n,damage:.3*n,critResist:.3*n},
      duration:layer.expires-target.turn-1,scope:"friendly-target",trigger:"bind-layer-expiry",status:"assumption"});
  }
  bind(source:Unit,target:Unit) {
    if (source.side===target.side) {
      if (this.config.friendlyBindExpiry==="separate"&&target.id!=="zygarde-flare") {
        target.protect(.3,5);
        const layers=(this.bindLayers.get(target)??[]).filter(layer=>layer.expires>target.turn);
        this.bindLayers.set(target,[...layers.slice(-4),{source,expires:target.turn+6}]);
        this.refreshBind(target);
        return true;
      }
      if (!target.stats.has("bind")) target.counters.set("friendly-bind",0);
      const n=Math.min(5,target.bump("friendly-bind"));
      const duration=target.id==="zygarde-flare"?Infinity:5;
      target.protect(.3,5);
      buff(target,source,{rule:"Z3",key:"bind",values:{def:.3*n,arm:.3*n,damage:.3*n,critResist:.3*n},
        duration,scope:"friendly-target",trigger:"bind"});
    } else {
      const recipient=this.routeDebuff(source,target,"Z8");
      if (!recipient) return false;
      if (!recipient.has("hostile-bind")) recipient.counters.set("hostile-bind:"+source.key,0);
      this.status(source,recipient,"hostile-bind",3,"Z8",true);
      const n=Math.min(3,recipient.bump("hostile-bind:"+source.key));
      recipient.gain(-10,"Z8:bind",source.key);
      buff(recipient,source,{rule:"Z8",key:"hostile-bind",values:{damage:-.2*n,typeDamage:-.2*n,critResist:-.2*n},duration:3,
        scope:"debuff-target",trigger:"bind",protected:true});
    }
    return true;
  }
  private thresholds() {
    for (const u of this.units.filter(v=>v.alive&&v.traits?.includes("prism-form"))) {
      const sun=this.find(u,"necrozma-sun"), moon=this.find(u,"necrozma-moon");
      if (!sun||!moon||sun.hp>=.5*sun.maxHp||moon.hp>=.5*moon.maxHp) continue;
      if (u!==moon&&(u.passiveCooldowns.get("dusk")??0)<=u.turn) {
        u.passiveCooldowns.set("dusk",u.turn+3);
        this.queue.push(u);
        this.log("dusk",{actor:u.key});
      }
      if (u!==sun&&(u.passiveCooldowns.get("dawn")??0)<=u.turn) {
        u.passiveCooldowns.set("dawn",u.turn+3);
        this.status(u,u,"dawn",1,"N9");
        buff(u,u,{rule:"N9",key:"dawn",values:{reduction:-.5},duration:1,trigger:"hp-threshold"});
      }
    }
  }
  private onKo(a:Unit,t:Unit,skill?:Skill) {
    if (a!==t) a.gain(gameRules.rage.ko,"game:ko",t.key);
    if (this.gearActive&&a.side!==t.side&&a.alive) growOnEquipmentKo(a);
    this.log("ko",{source:a.key,target:t.key,skill:skill?.id,cause:skill?"skill-component":"secondary-or-cost"});
    if (a.mechanicsByPoint?.ko) applyPlannedEffects(a.mechanicsByPoint.ko,{battle:this,owner:a,target:t,ownKo:a.side!==t.side,key:skill?.id});
    for (const u of this.units.filter(v=>v.alive)) {
      if (u.mechanicsByPoint?.["battle-ko"]) applyPlannedEffects(u.mechanicsByPoint["battle-ko"],{battle:this,owner:u,target:t,key:t.key});
      if (u.traits?.includes("ko-reset")) u.cooldowns.clear();
      if (u.id==="miraidon") {
        const n=u.bump("miraidon-ko");
        buff(u,u,{rule:"P5",key:"miraidon-ko",values:{crit:.2*n,speed:.2*n},trigger:"ko",protected:true});
      }
      if (u.id==="arceus"&&this.arceusMarks.get(u)===t) {
        const cast=this.currentCast;
        if (cast&&cast.actor===u&&a===u&&skill===cast.skill&&skill.effect==="void") cast.immediateTurn=true;
        this.arceusMarks.delete(u);
        if (cast&&this.config.voidMarkTiming==="after-cast"&&cast.skill.effect==="void") cast.delayedMarks.set(u,t);
        else this.reassignMark(u,t);
      }
      if (u.id==="zacian"||u.id==="eternatus"&&this.find(u,"zacian")) {
        const n=u.bump("king-ko");
        buff(u,u,{rule:"GA2",key:"king-ko",values:{dam:.2*n,speed:.2*n},protected:true,trigger:"ko"});
      }
    }
  }
  private reassignMark(owner:Unit,previous:Unit) {
    const alive=this.enemies(owner);
    if (!owner.alive||!alive.length) return;
    const target=this.pick(alive,"mark-reassign",owner.key,owner.turn,previous.key);
    this.arceusMarks.set(owner,target);
    this.log("ultimate-being",{actor:owner.key,previous:previous.key,target:target.key,cause:"marked-target-ko",
      timing:this.config.voidMarkTiming??"on-ko"});
  }
  hit(a:Unit,t:Unit,incoming:number,c:Component,skill?:Skill,direct=true,wakesOnHit=true):DamageRecord {
    if (!Number.isFinite(incoming)||incoming<0) throw new RangeError("Sát thương không hợp lệ.");
    const before=t.hp;
    if (!t.alive) return {component:c.kind,incoming:0,afterHeavy:0,absorbed:0,before,after:before,loss:0,ko:false};
    const shieldable=c.kind!=="true";
    const afterHeavy=shieldable&&t.has("heavy")?Math.min(incoming,.25*t.maxHp):incoming;
    const shield=t.shield;
    const shieldBefore=shield?.amount??0;
    const absorbed=shieldable&&shield&&skill?.shield!=="pass"&&skill?.shield!=="both"?Math.min(shield.amount,afterHeavy):0;
    if (shield) shield.amount-=absorbed;
    t.hp=Math.max(0,before-(afterHeavy-absorbed));
    if (!t.alive&&(t.immortal||t.has("immortal")||t.has("immortal-window"))) {
      t.hp=Math.min(before,1);
      if (t.immortal) t.immortal--;
      else if (!t.has("immortal-window")) t.statuses.delete("immortal");
      this.log("immortality",{target:t.key});
    }
    const loss=Math.max(0,before-t.hp);
    const after=t.hp;
    const record={component:c.kind,incoming,afterHeavy,absorbed,before,after,loss,ko:!t.alive&&!t.revive};
    if (this.trace) this.log("damage",{source:a.key,target:t.key,skill:skill?.id,...record,shieldBefore,shieldAfter:shield?.amount??0,
      heavyArmor:t.has("heavy"),protectedShield:shield?.protected??false});
    if (a!==t&&direct) t.gain(gameRules.rage.hitTaken,"game:hit-taken",a.key);
    if (a!==t&&loss>0) t.gain(Math.ceil(loss*100/t.maxHp)*gameRules.rage.perHpPercent,"game:hp-lost",a.key);
    if (direct&&a!==t&&incoming>0&&wakesOnHit&&t.has("sleep")&&!skill?.keepsSleep) this.shortenSleep(t,a);
    if (direct&&a!==t&&incoming>0&&c.kind==="normal"&&["zygarde","zygarde-flare"].includes(t.id)&&this.find(t,"zygarde")) {
      const n=Math.min(10,t.bump("horde"));
      buff(t,t,{rule:"Z4",key:"horde",values:{[t.id==="zygarde"?"dam":"crit"]:.1*n,def:.1*n,arm:.1*n,damage:.1*n},
        trigger:"incoming-normal-component",protected:true});
    }
    if (direct&&a!==t&&loss>0&&t.has("charge")) {
      for (const u of this.allies(t).filter(ally=>ally.types.includes("Rồng"))) {
        const n=u.bump("charge");
        buff(u,t,{rule:"P5",key:"charge",values:{crit:.2*n,speed:.1*n},trigger:"hp-loss",scope:"dragon-allies"});
      }
    }
    if (!t.alive&&t.revive) {
      t.hp=t.maxHp*t.revive;
      t.revive=0;
      this.log("revive",{target:t.key,hp:t.hp});
    } else if (!t.alive) this.onKo(a,t,skill);
    if (!direct&&!this.benchmark) this.globals.push(record);
    if (direct&&a!==t&&incoming>0&&t.mechanicsByPoint?.["incoming-component"]) {
      const key=(skill?.id??c.kind)+":"+t.bump("schema-incoming-sequence");
      applyPlannedEffects(t.mechanicsByPoint["incoming-component"],{battle:this,owner:t,target:a,loss,key});
    }
    const reflected=t.reflect||(t.has("swipe-reflect") ? .6 : 0);
    if (direct&&a!==t&&loss>0&&reflected&&a.alive&&c.kind!=="true") {
      const reflect=special("reflect",loss*reflected);
      this.hit(t,a,damage(this.config,t,a,reflect,0),reflect,undefined,false);
    }
    if (this.profile!==historicalProfile&&t.id==="eternatus"&&loss>0&&t.alive&&
        before>=.5*t.maxHp&&t.hp<.5*t.maxHp&&(t.passiveCooldowns.get("mystery")??0)<=t.turn) {
      t.passiveCooldowns.set("mystery",t.turn+3);
      this.status(t,t,"mystery-lifesteal",1,"GA6");
      this.log("dynamax-mystery",{rule:"GA6",actor:t.key,trigger:"hp-crosses-50-percent",gauge:"unquantified"});
    }
    if (direct&&loss&&a.alive&&a!==t) {
      if (a.has("dawn")) this.heal(a,.5*loss);
      if (a.has("mystery-lifesteal")) this.heal(a,.5*loss);
      if (a.has("snow")) this.heal(a,.3*loss);
    }
    if (!this.currentCast||this.config.thresholdTiming==="after-component") this.thresholds();
    return record;
  }
  private shortenSleep(target:Unit,source:Unit) {
    const sleep=target.statuses.get("sleep");
    if (!sleep||!Number.isFinite(sleep.expires)) return;
    sleep.expires--;
    if (sleep.expires<=target.turn+1) target.statuses.delete("sleep");
    this.log("sleep-shortened",{source:source.key,target:target.key,expires:sleep.expires,awake:!target.has("sleep")});
  }
  sacrifice(unit:Unit,amount:number) {return this.hit(unit,unit,amount,special("true",amount),undefined,false);}
  start(u:Unit) {
    if (u.gear) beginEquipmentTurn(u,(target,amount)=>this.heal(target,amount));
    if (u.mechanicsByPoint?.["turn-start"]) applyPlannedEffects(u.mechanicsByPoint["turn-start"],{battle:this,owner:u});
    const foes=this.enemies(u);
    const allies=this.allies(u);
    const id=u.id;
    if (id==="arceus") {
      for (const foe of foes) {
        const had=foe.immortal>0||foe.has("immortal")||foe.has("immortal-window");
        foe.immortal=0;
        foe.statuses.delete("immortal");
        foe.statuses.delete("immortal-window");
        if (had) this.log("immortality-cleared",{actor:u.key,target:foe.key,rule:"AR12"});
      }
      if (u.turn===1&&foes.length) {
        const target=this.pick(foes,"opening-mark",u.key,u.turn);
        this.arceusMarks.set(u,target);
        this.log("ultimate-being",{actor:u.key,target:target.key,cause:"first-turn"});
      }
    }
    if (id==="source-25-15") {
      if (u.turn===1) {
        this.queue.push(u);
      }
      if ((u.turn-1)%researchParameters.afterglow.period===0||this.decision("ash",u.key,u.turn)()<researchParameters.afterglow.chance) {
        this.ash(u,2);
        u.revive=researchParameters.afterglow.revive;
      }
    }
    if (id==="zygarde-flare") {
      const pool=this.units.filter(v=>v.alive);
      const count=Math.min(3,pool.length);
      for (let i=0;i<count;i++) {
        const target=this.pick(pool,"flare",u.key,u.turn);
        pool.splice(pool.indexOf(target),1);
        this.bind(u,target);
      }
    }
    if (u.types.includes("Rồng")) for (const arch of allies.filter(v=>v.traits?.includes("firm-growth")&&v!==u)) {
      const n=arch.bump("firm-growth");
      buff(arch,arch,{rule:"P5",key:"firm-growth",values:{crit:researchParameters.archaludonDragonGrowth.crit*n,speed:researchParameters.archaludonDragonGrowth.speed*n},
        trigger:"allied-dragon-turn",status:"assumption"});
    }
    if (u.turn===1&&u.types.includes("Rồng")) for (const unova of this.units.filter(v=>v.alive&&v.traits?.includes("ice-field-origin"))) {
      if (unova.count("dragon-turn")<5) {
        const n=unova.bump("dragon-turn");
        buff(unova,u,{rule:"U6",key:"dragon-turn-"+n,values:{dam:.15,crit:.15},duration:5,trigger:"first-dragon-turn"});
      }
    }
    if (u.traits?.includes("ice-field-origin")) {
      if (u.turn===1&&!this.snow) {
        this.snow=true;
        for (const target of this.units.filter(v=>v.types.includes("Băng"))) {
          this.status(u,target,"snow",Infinity,"U6",true);
          buff(target,u,{rule:"U6",key:"snow",values:{damage:.3,reduction:-.2},protected:true,scope:"both-sides-ice"});
        }
      }
      this.crystal(u);
    }
    if (u.traits?.includes("kyurem-twin")) {
      const partner=this.find(u,blackWhite.find(value=>value!==id)!);
      if (u.turn===4) {
        if (partner?.alive) this.status(u,u,"debuff-immune",Infinity,"U4",true);
        else buff(u,u,{rule:"U4",key:"solo-speed",values:{speed:1},trigger:"after-three-turns"});
      }
      if (foes.length) {
        const target=this.pick(foes,"freeze",u.key,u.turn);
        this.debuff(u,target,"freeze",1,"U1");
      }
    }
    if (u.traits?.includes("paldea-royale")) {
      for (const foe of foes) foe.statuses.delete("spotlight");
      const pair=allies.filter(v=>v.traits?.includes("paldea-royale"));
      if (id==="miraidon") for (const target of pair) {
        const n=Math.min(3,target.bump("dragon-field"));
        buff(target,u,{rule:"P5",key:"dragon-field",values:{crit:.25*n,damage:.18*n},scope:"paldea-pair",trigger:"start"});
      }
      if (id==="koraidon") for (const target of pair) {
        const n=Math.min(3,target.bump("dragon-power"));
        buff(target,u,{rule:"P5",key:"dragon-power",values:{def:.25*n,arm:.25*n,reduction:-.18*n},scope:"paldea-pair",trigger:"start"});
      }
    }
    if (u.traits?.includes("galar-king")) {
      for (const foe of foes) foe.statuses.delete("spotlight");
      this.galarStart(u);
    }
    const moon=this.find(u,"necrozma-moon");
    if (moon&&u.traits?.includes("prism-form")) for (const target of foes) this.debuff(u,target,"stat-lock",1,"N7");
    if (id==="mega-necrozma") {
      for (const v of allies.filter(x=>x.types.includes("Rồng"))) {
        this.applyField(u,v,"N10","neuroforce",{power:1},3,"dragon-allies");
        buff(v,u,{rule:"N10",key:"neuroforce-mitigation",values:{typeReduction:-.9},duration:3,
          protected:true,scope:"dragon-allies",trigger:"start"});
      }
      if (foes.length) this.debuff(u,this.pick(foes,"dragon-type",u.key,u.turn),"dragon-type",1,"N10",true);
      if (u.turn%2===0) buff(u,u,{rule:"N10",key:"ultra",values:{power:1.5},duration:0,trigger:"even-turn"});
    }
    this.thresholds();
    return disable.some(key=>u.has(key))||u.has("paralysis")&&this.decision("paralysis",u.key,u.turn)()<.5;
  }
  private crystal(u:Unit) {
    if (u.glut.length<3) u.glut.push(u.turn+3);
    u.stats.remove(m=>m.key==="ice-crystal");
    const values={damage:u.glut.length>0 ? .3 : 0,typeReduction:u.glut.length>1?-.5:0,typeDamage:u.glut.length>2 ? .5 : 0};
    buff(u,u,{rule:"U7",key:"ice-crystal",values,trigger:"ice-crystal"});
  }
  private ash(u:Unit,duration:number) {
    const current=u.marks.get("ash-expires")??0;
    const remaining=current-u.turn-1;
    const active=Math.max(duration,remaining);
    u.marks.set("ash-expires",u.turn+active+1);
    for (const target of this.enemies(u)) this.status(u,target,"hooh-flame-mark",Infinity,"AR12",true);
    buff(u,u,{rule:"AR12",key:"ash",values:{reduction:-.5},duration:active,protected:true,trigger:"afterglow-or-sacred-fire"});
  }
  private galarStart(u:Unit) {
    for (const sourceId of ["zacian","zamazenta"]) {
      if (u.id!==sourceId&&(u.id!=="eternatus"||!this.find(u,sourceId))) continue;
      const key=sourceId==="zacian"?"dance":"steel";
      const recipients=u.id==="eternatus"?[u]:this.allies(u).filter(v=>v.id==="zacian"||v.id==="zamazenta");
      for (const target of recipients) {
        const n=Math.min(3,target.bump(key));
        buff(target,u,{rule:"GA8",key,values:key==="dance"?{dam:.25*n,damage:.18*n}:{def:.25*n,arm:.25*n,reduction:-.18*n},
          protected:key==="dance",scope:u.id==="eternatus"?"inheritance-self":"original-kings",trigger:"start"});
      }
    }
    if (u.id!=="eternatus") return;
    const n=Math.min(6,u.bump("nether"));
    buff(u,u,{rule:"GA8",key:"nether",values:{speed:.15*n,damage:.25*n},trigger:"start"});
    const expanded=u.gear?.item==="ITEM-39";
    const scope=expanded?"allies":"fairy-or-fighting";
    for (const target of this.allies(u).filter(v=>expanded||v.types.includes("Yêu")||v.types.includes("Đánh"))) {
      this.applyField(u,target,"GA6","eternamax",{damage:1},3,scope);
      buff(target,u,{rule:"GA6",key:"eternamax-mitigation",values:{typeReduction:-.9},duration:3,
        protected:true,scope,trigger:"start"});
    }
    for (const target of this.allies(u)) buff(target,u,{rule:"GA6",key:"eternamax-element",values:{typeDamage:1},duration:1,protected:true,scope:"team",trigger:"start"});
    for (const target of this.enemies(u)) this.debuff(u,target,"stat-lock",1,"GA6");
  }
  private applyField(source:Unit,target:Unit,rule:string,key:string,offense:{power:number}|{damage:number},duration:number,scope:string) {
    const meta={rule,key,duration,scope,protected:true,trigger:"start"};
    buff(target,source,{...meta,group:"field-offense",values:offense});
    buff(target,source,{...meta,group:"field-defense",values:{def:.5,arm:.5}});
  }
  applyBurn(source:Unit,target:Unit,ratio:number,duration:number,stacks:number,rule:string) {
    const recipient=this.routeDebuff(source,target,rule);
    if (!recipient) return;
    for (let n=0;n<stacks&&recipient.burns.filter(b=>b.ratio===ratio).length<5;n++) {
      recipient.burns.push({source,ratio,expires:recipient.turn+duration+1});
    }
  }
  private afflicted(target:Unit) {
    const adverse=["stun","freeze","paralysis","sleep","stat-lock","ult-lock","rage-lock","bleeding","vulnerability","hostile-bind","extra-lock"];
    return adverse.some(key=>target.has(key))||target.burns.length>0||
      target.stats.activeModifiers().some(m=>m.amount<0&&["dam","crit","def","arm","speed","power","damage"].includes(m.stat));
  }
  private partner(actor:Unit) {
    return this.find(actor,actor.id==="miraidon"?"koraidon":"miraidon");
  }
  private mesprit(u:Unit) {
    const mesprit=this.find(u,"source-25-24");
    return mesprit?.alive&&mesprit!==u?mesprit:undefined;
  }
  private skillLocked(u:Unit,s:Skill) {
    return u.has("skill-lock:"+s.id)||Boolean(s.ult&&u.has("ult-lock"));
  }
  available(u:Unit) {
    return u.skills.filter(s=>(u.cooldowns.get(s.id)??0)<=u.turn&&!this.skillLocked(u,s)&&
      (!s.ult||u.rage>=100||this.mesprit(u))&&
      (s.effect!=="cosmic"||u.count("cosmic")>=researchParameters.cosmicUnlockAttacks));
  }
  targetList(u:Unit,s:Skill,target:Unit) {
    const rageRoar=s.effect==="roar"&&this.last?.side===u.side&&blackWhite.includes(this.last.id)&&this.last!==u;
    if (s.aoe||rageRoar) return this.enemies(u);
    return [this.enemies(u).find(v=>v.has("spotlight"))??target];
  }
  select(u:Unit) {
    const skills=this.available(u);
    const enemies=this.enemies(u);
    if (!skills.length||!enemies.length) return;
    const policy=this.policies[u.side];
    if (policy==="random") {
      const skill=this.pick(skills,"ai-skill",u.key,u.turn),target=this.pick(enemies,"ai-target",u.key,u.turn);
      if (this.trace&&this.profile!==historicalProfile) this.log("ai-decision",{actor:u.key,policy,skill:skill.id,target:target.key,
        eligible:skills.map(move=>move.id),reason:"seeded-random"});
      return {skill,target};
    }
    if (policy==="contextual") return this.contextualChoice(u,skills,enemies);
    const target=enemies.reduce((a,b)=>a.hp+(a.shield?.amount??0)<=b.hp+(b.shield?.amount??0)?a:b);
    let best=skills[0], bestScore=-Infinity;
    for (const skill of skills) {
      let score=0;
      for (const foe of this.targetList(u,skill,target)) {
        if (foe.guard&&!skill.guard) continue;
        const total=skill.parts.reduce((value,part)=>value+damage(this.config,u,foe,part,this.resonance[u.side]),0);
        const available=skill.shield==="pass"||skill.shield==="both"?total:Math.max(0,total-(foe.shield?.amount??0));
        score+=available;
        if (policy==="tactical"&&available>=foe.hp) score+=foe.maxHp*.25;
        if (policy==="tactical"&&skill.effect==="perish") score+=foe.rage*1.2;
      }
      if (policy==="tactical") {
        const hp=this.allies(u).reduce((n,v)=>n+v.maxHp,0);
        if (skill.effect==="cosmic") score+=hp*.5;
        if (skill.effect==="birth"&&!u.has("primal-used")||skill.effect==="cheer"&&!u.has("charge")) score+=hp*.24;
        if (skill.effect==="depletion") score+=u.maxHp*.15;
        if (skill.ult&&u.rage<100) score-=(this.mesprit(u)?.maxHp??0)*.35;
      } else if (skill.ult&&u.rage<100) score-=(this.mesprit(u)?.maxHp??0)*.15;
      if (score>bestScore) {best=skill;bestScore=score;}
    }
    if (this.trace&&this.profile!==historicalProfile) this.log("ai-decision",{actor:u.key,policy,skill:best.id,target:target.key,
      eligible:skills.map(move=>move.id),score:bestScore,reason:"highest-heuristic-score"});
    return {skill:best,target};
  }
  private contextualChoice(u:Unit,skills:Skill[],enemies:Unit[]) {
    // Shared policy for every roster. Evaluate real cast context without mutating the battle or drawing RNG.
    let best={skill:skills[0],target:enemies[0],score:-Infinity};
    const allies=this.allies(u);
    const alliedHp=allies.reduce((sum,ally)=>sum+ally.maxHp,0);
    const availableUltimate=this.config.phase2&&u.rage>=70&&u.rage<100&&!u.has("rage-lock")&&
      u.skills.some(move=>move.ult&&!u.has("ult-lock")&&(u.cooldowns.get(move.id)??0)<=u.turn+1);
    for (const skill of skills) for (const target of (this.targetList(u,skill,enemies[0]).length>1&&!skill.parts.some(part=>part.primaryOnly)?[enemies[0]]:enemies)) {
      let score=0;
      let totalLoss=0;
      for (const foe of this.targetList(u,skill,target)) {
        if (foe.guard&&!skill.guard) continue;
        const hit=accuracy(skill,u,foe,()=>0,this.config.phase2?this.config.accuracy:undefined);
        if (!hit.hit) continue;
        const stacks=(this.photon.get(foe)??[]).filter(stack=>stack.expires>foe.turn).length;
        const binds=foe.has("hostile-bind")?Math.min(3,foe.count("hostile-bind:"+u.key)):0;
        const chain=Math.min(3,this.focus.get(u)?.get(foe)??0);
        const {parts,multiplier}=this.componentContext(u,foe,skill,chain,stacks,binds,foe===target);
        let hp=foe.hp;
        let shield=skill.shield==="both"||skill.shield==="pass"||skill.shield==="clear"&&!foe.shield?.protected?0:foe.shield?.amount??0;
        for (const part of parts) {
          let incoming=damage(this.config,u,foe,part,this.resonance[u.side],multiplier,1,undefined,skill.bypassLevitate);
          if (foe.has("heavy")&&part.kind!=="true") incoming=Math.min(incoming,.25*foe.maxHp);
          const absorbed=part.kind==="true"?0:Math.min(shield,incoming);
          shield-=absorbed;
          score+=absorbed*.15;
          const lost=Math.min(hp,incoming-absorbed);
          hp-=lost;
          score+=lost;
          totalLoss+=lost;
          if (hp<=0) {
            if (!foe.revive&&!foe.immortal&&!foe.has("immortal-window")) score+=foe.maxHp*.25;
            if (this.config.phase2&&!foe.revive&&!foe.immortal&&!foe.has("immortal-window")) {
              const ownSpeed=Math.max(1,u.stats.normalized("speed"));
              const urgency=Math.min(1,foe.stats.normalized("speed")/ownSpeed)*.5+foe.rage/200;
              score+=foe.maxHp*.15*urgency;
            }
            break;
          }
        }
        if (skill.effect==="photon"&&hp>0) score+=foe.maxHp*.08;
        if (skill.effect==="perish") score+=foe.rage*1.2;
        if (this.config.phase2&&hp>0&&hp<foe.hp) {
          const imminentRage=foe.rage>=70;
          if ((skill.effect==="eternabeam"||skill.effect==="necro-seal")&&imminentRage&&
              !foe.has("ult-lock")&&!this.immune(foe,"ult-lock")&&!foe.has("mirror")) score+=foe.maxHp*.10;
          if ((skill.effect==="electro-drift"||skill.effect==="stun"||skill.effect==="zacian-impact"||
              skill.effect==="zamazenta-impact")&&!foe.has("stun")&&!this.immune(foe,"stun")&&!foe.has("mirror")) {
            score+=foe.maxHp*(imminentRage?.10:.06);
          }
          if (skill.artifact) {
            const partner=artifactTechniques[skill.artifact].partner;
            if (!foe.marks.has(artifactMark(u.side,skill.artifact))&&
                allies.some(ally=>ally!==u&&ally.skills.some(move=>move.artifact===partner))) score+=foe.maxHp*.12;
          }
          if (skill.effect==="fusion"&&!foe.marks.has("fusion")&&
              allies.some(ally=>ally!==u&&ally.skills.some(move=>move.effect==="fusion"))) score+=foe.maxHp*.08;
        }
      }
      if (skill.effect==="cosmic") score+=alliedHp*.5;
      if (skill.effect==="birth"&&!u.has("primal-used")||skill.effect==="cheer"&&!u.has("charge")) score+=alliedHp*.24;
      if (skill.effect==="depletion") score+=u.maxHp*.15;
      if (skill.ult&&u.rage<100) score-=(this.mesprit(u)?.maxHp??0)*.35;
      if (this.config.phase2) {
        if (skill.effect==="calm-mind"&&!u.stats.has("calm-mind")) score+=u.maxHp*.18;
        if (skill.effect==="prison"&&!u.has("anti-heal")&&!u.has("bleeding")) score+=Math.min(u.maxHp-u.hp,totalLoss*.7)*.65;
        if (!skill.ult&&skill.parts.length&&availableUltimate) score+=u.maxHp*.07;
      }
      if (score>best.score) best={skill,target,score};
    }
    if (this.trace) this.log("ai-decision",{actor:u.key,policy:"contextual",skill:best.skill.id,target:best.target.key,
      eligible:skills.map(move=>move.id),score:best.score,reason:"contextual-heuristic"});
    return best;
  }
  private componentContext(u:Unit,t:Unit,s:Skill,chain:number,oldPhoton:number,binds:number,primary=true) {
    let multiplier=1;
    const parts=primary?[...s.parts]:s.parts.filter(part=>!part.primaryOnly);
    for (let i=parts.length-1;i>=0;i--) {
      const avoidance=parts[i].targetAvoidance;
      if (avoidance&&!avoidance.some(state=>t.has(state))) parts.splice(i,1);
    }
    if (s.artifact) multiplier*=artifactBonus(u.side,s.artifact,t.marks);
    if (u.id==="miraidon"||u.id==="zacian"||u.id==="eternatus"&&this.find(u,"zacian")) multiplier*=1+.6*chain;
    const ultimateBeing=this.arceusMarks.get(u)===t;
    if (ultimateBeing) multiplier*=2;
    if (["close","steel-beam"].includes(s.effect??"")&&this.find(u,"zacian")||
        s.effect==="sacred-sword"&&this.find(u,"zamazenta")||
        ["ancient-power","broken-waves"].includes(s.effect??"")&&this.find(u,"miraidon")) multiplier*=1.5;
    if (["bite","zacian-impact"].includes(s.effect??"")&&t.marks.has("hit-by-"+u.side+":zamazenta")||
        ["crunch","zamazenta-impact"].includes(s.effect??"")&&t.marks.has("hit-by-"+u.side+":zacian")||
        s.effect==="koraidon-outrage"&&t.marks.has("hit-by-"+u.side+":miraidon")||
        u.id==="koraidon"&&s.ult&&t.marks.has("electro-drift-"+u.side)) multiplier*=2;
    if (s.effect==="surge"&&t.marks.has("hit-by-"+u.side+":koraidon")||
        s.effect==="electro-drift"&&t.marks.has("collision-"+u.side)) multiplier*=2;
    if (s.effect==="shock-wave") {
      if (t.guard) multiplier*=2;
      if (this.find(u,"koraidon")) multiplier*=2;
    }
    if (s.effect==="sacred-sword"&&t.marks.has("guardian-ever")) parts.push(...s.parts);
    if (s.effect==="realm"&&u.has("primal-used")) parts.push(...s.parts.map(p=>({...p,pierce:true})));
    if (s.effect==="order"&&binds) parts.push(special("hp-self",.5,"Đất",{pierce:true}));
    if (s.effect==="flare-pulse"&&binds>=3) parts.push(special("hp-target",2,"Rồng"));
    if (s.effect==="prison"&&binds) parts.push(...s.parts);
    if (s.effect==="flare-core") multiplier*=1+.7*binds;
    if (s.effect==="photon") multiplier*=1+2*oldPhoton;
    if (s.effect==="necro-ultimate") {
      const dragon=t.has("dragon-type")||t.types.includes("Rồng")||
        this.routeDebuff(u,t,"N10",false)===t&&!this.immune(t,"dragon-type");
      if (dragon) for (let i=0;i<parts.length;i++) parts[i]={...parts[i],fixedType:2};
    }
    if (s.effect==="psycho"&&t.hp<.5*t.maxHp) multiplier*=2.5;
    if (["necro-afflicted","purge"].includes(s.effect??"")&&this.afflicted(t)) multiplier*=1.5;
    if (s.effect==="outrage-blade") multiplier*=1+Math.floor(Math.min(u.rage,gameRules.rage.max)/10)/10; // hiệu ứng riêng repo: giữ mức tối đa 100 cũ
    if (blackWhite.includes(u.id)) {
      const partner=this.find(u,blackWhite.find(id=>id!==u.id)!);
      const crossHit=partner&&t.marks.has("hit-by-"+partner.key);
      if (s.effect==="kyurem-glaciate"&&(crossHit||partner&&!partner.alive)) multiplier*=2;
      if (s.effect==="kyurem-ult"&&crossHit) multiplier*=1.5;
      if (s.effect==="fusion") {
        if (this.afflicted(t)) multiplier*=2;
        if (t.marks.has("fusion")) multiplier*=2;
      }
    }
    if (s.effect==="aeroblast"&&u.stats.has("ash")) parts.push(...s.parts);
    if (s.effect==="flamethrower"&&t.has("hooh-flame-mark")) parts.push(special("harvest",.3));
    if (s.effect==="sheer"&&this.immune(t,"freeze")) {
      multiplier*=2;
      parts.push(special("harvest",.2));
    }
    return {parts,multiplier,ultimateBeing};
  }
  private postTarget(u:Unit,t:Unit,s:Skill,old:{source:Unit;expires:number}[]) {
    if (s.effects) applyEffects(s.effects,"after-target",{battle:this,owner:u,target:t,key:s.id});
    if (s.effect==="electro-drift") t.marks.set("electro-drift-"+u.side,1);
    if (s.id==="koraidon-7") t.marks.set("collision-"+u.side,1);
    if (s.effect==="surge") {
      if (this.profile===historicalProfile) this.dispel(t,true);
      this.debuff(u,t,"rage-lock",3,"P3");
      if (t.marks.has("hit-by-"+u.side+":koraidon")) this.debuff(u,t,"bleeding",3,"P3");
    }
    if (s.effect==="bite"&&t.marks.has("hit-by-"+u.side+":zamazenta")) this.debuff(u,t,"bleeding",3,"GA5");
    if (s.effect==="crunch"||s.effect==="koraidon-outrage") {
      this.debuff(u,t,"extra-lock",3,u.id==="koraidon"?"P2":"GA7");
      const weakened=this.routeDebuff(u,t,"G7");
      if (weakened) buff(weakened,u,{rule:"G7",key:s.effect,values:{damage:-.5},duration:1,trigger:"cast"});
    }
    if (this.profile===historicalProfile&&(s.effect==="bite"||s.effect==="crunch"||s.effect==="koraidon-outrage")) this.dispel(t,true);
    if (s.effect==="flamethrower") this.applyBurn(u,t,.06,5,1,"AR12");
    if (s.effect==="sacred") this.applyBurn(u,t,.01,6,2,"AR12");
    if (s.effect==="glare") {
      t.gain(-100);
      this.debuff(u,t,"paralysis",3,"G1");
      this.debuff(u,t,"rage-lock",3,"G1");
    }
    if (s.effect==="zero") {
      this.debuff(u,t,"freeze",1,"U7");
      const slowed=this.routeDebuff(u,t,"U7");
      if (slowed) buff(slowed,u,{rule:"U7",key:"glaciate-slow",values:{speed:-.3},protected:true,duration:2,trigger:"cast"});
    }
    if (s.effect==="fusion") {
      t.marks.set("fusion",1);
      if (u.id==="black-kyurem") this.debuff(u,t,"paralysis",3,"U1");
      else this.applyBurn(u,t,.06,5,1,"U1");
    }
    if (s.effect==="kyurem-glaciate") {
      const recipient=this.routeDebuff(u,t,"U1");
      if (recipient) {
        const stack=recipient.stats.has("kyurem-glaciate")?2:1;
        buff(recipient,u,{rule:"U1",key:"kyurem-glaciate",values:{speed:-.1*stack},duration:3,trigger:"cast"});
      }
    }
    if (s.effect==="kyurem-ult") {
      const partner=this.find(u,blackWhite.find(id=>id!==u.id)!);
      if (u.id==="black-kyurem") this.debuff(u,t,"paralysis",3,"U1");
      if (partner&&t.marks.has("hit-by-"+partner.key)) {
        this.debuff(u,t,"freeze",1,"U1");
        const recipient=this.routeDebuff(u,t,"U1");
        if (recipient) buff(recipient,u,{rule:"U1",key:"kyurem-ult-speed",values:{speed:-.12},duration:3,trigger:"linked-attack"});
        if (u.id==="white-kyurem") this.applyBurn(u,t,.06,5,1,"U1");
      }
    }
    if (s.effect==="waves") {
      t.gain(-10);
      if (this.bind(u,t)) {
        const n=Math.min(5,u.bump("waves"));
        buff(u,u,{rule:"Z5",key:"waves",values:{speed:.3*n,damage:.3*n},duration:2,trigger:"bind-waves"});
      }
    }
    if (s.effect==="prison"||s.effect==="flare-core") this.bind(u,t);

    if (["realm","flare-core"].includes(s.effect??"")) this.dispel(t,true);
    if (s.effect==="realm") this.arceusMarks.set(u,t);
    if (s.effect==="perish") {
      const target=this.routeDebuff(u,t,"AR7");
      if (target) {
        const choices=[...target.skills];
        for (let i=0;i<Math.min(2,target.skills.length);i++) {
          const selected=this.pick(choices,"perish",u.key,u.turn,t.key);
          choices.splice(choices.indexOf(selected),1);
          this.status(u,target,"skill-lock:"+selected.id,3,"AR7",true);
        }
      }
    }
    if (s.effect==="photon") {
      const other=u.id==="necrozma-sun"?"necrozma-moon":"necrozma-sun";
      if (t.marks.has("photon-hit:"+u.side+":"+other)) this.debuff(u,t,"ult-lock",3,"N5",true);
      t.marks.set("photon-hit:"+u.side+":"+u.id,1);
      this.photon.set(t,[...old,{source:u,expires:t.turn+4}]);
      this.log("photon-stack",{actor:u.key,target:t.key,count:old.length+1,expires:t.turn+4});
    }
    if (s.effect==="weaken"||s.effect==="farewell") {
      const recipient=this.routeDebuff(u,t,"AR8");
      if (recipient) {
        const farewell=s.effect==="farewell";
        const values=farewell?{dam:-.5,crit:-.5,def:-.5,arm:-.5,speed:-.3}:{dam:-.3,crit:-.3,power:-.3};
        buff(recipient,u,{rule:"AR8",key:s.effect,values,duration:farewell?5:3,protected:farewell,trigger:"cast"});
      }
    }
  }
  private postCast(u:Unit,s:Skill,record:CastRecord,target:Unit) {
    const effect=s.effect;
    const harmed=record.targets.some(t=>t.components.some(c=>c.incoming>0));
    const ended=record.targets.some(t=>t.ko);
    const loss=record.targets.reduce((n,t)=>n+t.components.reduce((sum,c)=>sum+c.loss,0),0);
    if (s.effects) applyEffects(s.effects,"after-cast",{battle:this,owner:u,target,loss,ownKo:ended,key:s.id});
    if (!s.ult) u.gain(gameRules.rage.attack,"game:attack");
    if (s.parts.length&&u.id==="eternatus") u.bump("cosmic");
    if (effect==="birth") {
      const first=!u.has("primal-used");
      buff(u,u,{rule:"AR3",key:"creation",values:{dam:.5,crit:.5,def:.5,arm:.5},trigger:"cast",protected:true});
      u.protect(2,3,true);
      this.dispel(u,false);
      for (const foe of this.enemies(u)) {
        foe.guard=0;
        for (const key of ["airborne","burrowed","diving","shadow-force"]) foe.statuses.delete(key);
      }
      if (first) {
        this.status(u,u,"primal-used",Infinity,"AR3",true);
        this.status(u,u,"debuff-immune",0,"AR3",true);
        buff(u,u,{rule:"AR3",key:"primal-first",values:{dam:.3,crit:.3,speed:.3},once:true,trigger:"first-cast",protected:true});
        u.gain(100,"AR3:first-primal-birth");
      }
    }
    if (effect==="azure-flute"&&u.count("void")) {
      u.gain(50,"Arceus:azure-flute");
      u.cooldowns.clear();
      buff(u,u,{rule:"AR4",key:"azure-flute",values:{speed:.3},duration:1,trigger:"after-void"});
    }
    if (effect==="void") {
      const n=u.bump("void");
      for (const [stat,ratio] of Object.entries(four)) {
        buff(u,u,{rule:"AR4",key:"void",values:{[stat]:ratio*n},trigger:"cast"});
      }
    }
    if (harmed&&(effect==="dragon-claw"||effect==="fierce-tail")) for (const target of this.allies(u).filter(v=>v===u||v===this.partner(u))) {
      const n=target.bump(effect);
      buff(target,u,{rule:"P8",key:effect,values:effect==="dragon-claw"?{crit:.25*n,damage:.25*n}:{def:.3*n,arm:.3*n},
        scope:"paldea-pair",trigger:"cast"});
    }
    if (u.traits?.includes("paldea-royale")) {
      const partner=this.partner(u);
      if (s.parts.length&&partner?.alive&&(u.passiveCooldowns.get("royale")??0)<=u.turn) {
        u.passiveCooldowns.set("royale",u.turn+4);
        if (this.decision("royale",u.key,u.turn,s.id)()<this.config.royaleChance&&!partner.has("extra-lock")) this.queue.push(partner);
      }
      if (s.ult) {
        const targets=partner?.alive?this.allies(u):[u];
        for (const target of targets) {
          const key=u.id==="miraidon"?"power-charging":"heavy-guard";
          const amount=u.id==="miraidon"?(partner?.alive ? .5 : .1):(partner?.alive ? .7 : .14);
          buff(target,u,{rule:"P5",key,values:u.id==="miraidon"?{speed:amount,damage:amount}:{reduction:-amount,critResist:amount},
            scope:partner?.alive?"team":"self",duration:1,protected:true,trigger:"ultimate"});
        }
      }
      if (u.id==="koraidon"&&s.ult&&ended) {
        this.queue.push(...this.allies(u).filter(v=>v.types.includes("Rồng")&&!v.has("extra-lock")));
      }
    }
    if (effect==="cheer") {
      for (const target of this.allies(u).filter(v=>v.types.includes("Rồng"))) this.status(u,target,"heavy",1,"P5");
      this.status(u,u,"spotlight",0,"P5");
      this.status(u,u,"charge",0,"P5");
    }
    if (effect==="swipe") {
      for (const v of this.allies(u).filter(v=>v.types.includes("Rồng"))) {
        buff(v,u,{rule:"P5",key:"swipe",values:{damage:.5,reduction:-.2},duration:3,scope:"dragon-allies",trigger:"cast"});
      }
      this.status(u,u,"swipe-reflect",3,"P6");
    }
    const flashCost=effect!=="flash"||this.config.flashSelfDamage==="hp-loss"?loss:
      record.targets.reduce((total,t)=>total+t.components.reduce((sum,c)=>sum+c.incoming,0),0);
    if (effect==="flash"&&flashCost&&u.alive) {
      this.sacrifice(u,flashCost);
      for (const target of this.allies(u).filter(v=>v!==u&&v.types.includes("Rồng"))) {
        buff(target,u,{rule:"P7",key:"flash",values:{damage:1},scope:"other-dragon-allies",trigger:"flash-cannon"});
      }
    } else if (s.parts.length&&u.types.includes("Rồng")) {
      for (const target of this.allies(u)) target.stats.remove(m=>m.key==="flash");
    }
    if (effect==="revelation-dance"&&harmed) for (const foe of this.enemies(u)) {
      foe.gain(-.5*foe.rage,"Zygarde:revelation-dance",u.key);
      this.debuff(u,foe,"rage-lock",3,"G6");
    }
    if (effect==="depletion") {
      u.cooldowns.clear();
      if (s.cd) u.cooldowns.set(s.id,u.turn+s.cd+1);
      this.queue.push(u);
    }
    if (effect==="sheer") for (const target of this.allies(u)) {
      buff(target,u,{rule:"U7",key:"sheer-frozen",values:{typeDamage:.3},duration:2,trigger:"cast",scope:"team"});
    }
    if (effect==="kyurem-infinite") for (const target of this.allies(u)) {
      const key="kyurem-infinite-"+u.key;
      const stacks=target.stats.activeModifiers().some(m=>m.source===u.key&&m.key===key)?2:1;
      buff(target,u,{rule:"U1",key,values:{[u.id==="black-kyurem"?"dam":"crit"]:.15*stacks},
        duration:2,protected:true,trigger:"cast",scope:"team"});
    }
    if (effect==="zero") {
      if (u.glut.length>=3) u.glut=[];
      this.crystal(u);
    }
    if (effect==="prison") this.heal(u,.7*loss);
    if (effect==="zygarde-core") {
      for (const target of this.enemies(u)) {this.dispel(target,true);target.gain(-100);}
      this.heal(u,loss);
    }
    if ((effect==="zacian-impact"||effect==="electro-drift")&&ended) for (const teammate of this.allies(u)) teammate.cooldowns.clear();
    if (effect==="ancient-power") for (const target of this.allies(u)) buff(target,u,{rule:"P2",key:"ancient-speed",values:{speed:.5},duration:1,trigger:"cast",scope:"team"});
    if (effect==="defend") {
      for (const v of this.allies(u)) v.protect(.5,3);
      u.guard=1;
      u.marks.set("guardian-ever",1);
      buff(u,u,{rule:"AR8",key:"defend",values:{def:.5,arm:.5},duration:3,trigger:"cast"});
    }
    if (effect==="farewell"&&u.alive) {
      this.sacrifice(u,.7*u.maxHp);
    }
    if (effect==="mesprit-cost"&&u.alive) this.sacrifice(u,.5*u.maxHp);
    if (effect==="safeguard") for (const v of this.allies(u)) {
      buff(v,u,{rule:"AR12",key:"safeguard",values:{reduction:-.5,dam:.35,crit:.35},duration:2,scope:"team",trigger:"cast"});
      this.status(u,v,"immortal-window",1,"AR12",true);
    }
    if (effect==="sacred") this.ash(u,50);
    if (effect==="aeroblast"&&u.alive) this.sacrifice(u,researchParameters.aeroblastHpCost*u.hp);
    if (effect==="close") for (const target of this.allies(u)) {
      buff(target,u,{rule:"GA7",key:"close-speed",values:{speed:.5},duration:1,scope:"team",trigger:"cast"});
    }
    if (harmed&&(effect==="veteran-sword"||effect==="veteran-shield")) for (const target of this.allies(u).filter(v=>galarIds.includes(v.id))) {
      const n=target.bump(effect);
      buff(target,u,{rule:"GA2",key:effect,values:effect==="veteran-sword"?{dam:.25*n,damage:.25*n}:{def:.25*n,arm:.25*n},
        scope:"galar-trio",trigger:"veteran-cast"});
    }
    if (s.ult&&u.traits?.includes("galar-king")) {
      const zac=this.find(u,"zacian"), zam=this.find(u,"zamazenta");
      if (u===zam||u.id==="eternatus"&&zam) {
        for (const target of zac?this.allies(u):[u]) guardian(target,u,Boolean(zac));
      }
      if (u===zac||u.id==="eternatus"&&zac&&this.config.copySmashing&&this.config.smashingRefresh!=="zacian") {
        for (const target of zam?this.allies(u):[u]) {
          buff(target,u,{rule:"GA2",key:u===zac?"smashing":"smashing-copy",values:{speed:zam ? .5 : .1,damage:zam ? .5 : .1},
            duration:1,scope:zam?"team":"self",protected:true,trigger:"ultimate",status:u===zac?"interpretation":"assumption"});
        }
      }
    }
    if (s.ult&&u.id==="zacian"&&this.config.copySmashing&&this.config.smashingRefresh==="zacian") {
      const copy=this.find(u,"eternatus"), zam=this.find(u,"zamazenta");
      if (copy?.alive&&zam) for (const target of this.allies(u)) buff(target,copy,{rule:"GA2",key:"smashing-copy",
        values:{speed:researchParameters.inheritedSmashing.speed,damage:researchParameters.inheritedSmashing.damage},duration:researchParameters.inheritedSmashing.duration,scope:"team",protected:true,trigger:"zacian-ultimate",status:"assumption"});
    }
    if (harmed&&u.id==="archaludon") this.staticCollector(u);
    if (harmed) {
      const arch=this.units.find(v=>v.side!==u.side&&v.id==="archaludon"&&v.alive);
      if (arch) for (const fellow of this.allies(arch)) buff(fellow,arch,{rule:"P5",key:"firm-defense",
        values:{def:researchParameters.chargeRetaliation.def,arm:researchParameters.chargeRetaliation.arm},duration:researchParameters.chargeRetaliation.duration,scope:"team",trigger:"enemy-attack",status:"assumption"});
    }
  }
  private staticCollector(arch:Unit) {
    for (const u of this.allies(arch)) {
      const n=Math.min(6,u.bump("static-collector"));
      buff(u,arch,{rule:"P5",key:"static-collector",values:{critResist:.1*n},trigger:"archaludon-contact",scope:"team"});
    }
  }
  private stealDefense(source:Unit,target:Unit) {
    const ratio=.5;
    const amount=target.stats.current.def*ratio;
    const snapshot={actor:target.key,stat:"def" as const,value:target.stats.normalized("def"),ratio};
    const meta={stat:"def" as const,rule:"GA7",key:"steel-beam",source:source.key,
      basis:"current" as const,operation:"add" as const,duration:1,protected:false,
      trigger:"before-hit",status:"interpretation" as const,snapshot};
    if (target.stats.apply({...meta,amount:-amount,scope:"target"})) {
      source.stats.apply({...meta,amount,scope:"caster"});
    }
  }
  cast(u:Unit,s:Skill,target:Unit) {
    if (this.currentCast) throw new Error("Không thể bắt đầu kỹ năng trước khi kỹ năng hiện tại kết thúc.");
    if (!u.alive||!target.alive||u.side===target.side) throw new Error("Người dùng hoặc mục tiêu không hợp lệ.");
    if (this.skillLocked(u,s)) throw new Error("Kỹ năng đang bị phong ấn.");
    const cast:CastResolution={actor:u,skill:s,immediateTurn:false,delayedMarks:new Map()};
    this.currentCast=cast;
    try {
      const record=this.resolveCast(u,s,target);
      for (const [owner,previous] of cast.delayedMarks) this.reassignMark(owner,previous);
      if (this.config.thresholdTiming==="after-cast") this.thresholds();
      if (cast.immediateTurn&&u.alive&&this.enemies(u).length) {
        this.queue.unshift(u);
        this.log("immediate-turn",{actor:u.key,skill:s.id,rule:"AR6"});
      }
      return record;
    } finally {this.currentCast=undefined;}
  }
  private payUltimate(u:Unit,s:Skill) {
    const payer=u.rage<100?this.mesprit(u):undefined;
    const locked=this.skillLocked(u,s);
    this.log("ultimate-eligibility",{actor:u.key,skill:s.id,rage:u.rage,locked,
      cooldownUntil:u.cooldowns.get(s.id)??0,payer:payer?.key??null,
      reason:u.rage>=100?"full-rage":payer?"AR8:hp-substitution":"unavailable"});
    if (u.rage<100) {
      if (!payer) throw new Error("Không đủ Nộ để dùng Tuyệt kỹ.");
      const cost=.8*payer.maxHp;
      this.log("rage-substitution",{actor:u.key,payer:payer.key,amount:cost,rageBefore:u.rage});
      this.sacrifice(payer,cost);
    }
    u.spendRage("ultimate:"+s.id);
  }
  private beforeCast(u:Unit,s:Skill) {
    if (s.effect==="moonblast"||s.effect==="wild-charge") {
      const moon=s.effect==="moonblast";
      const count=this.find(u,moon?"zamazenta":"koraidon")?2:1;
      for (let stack=0;stack<count;stack++) {
        const slot=(u.bump("type-bonus")-1)%3;
        buff(u,u,{rule:moon?"GA5":"P3",key:"type-bonus-"+slot,values:{typeBonus:.5},duration:2,
          trigger:"before-cast",protected:true});
      }
    }

  }
  private resolveCast(u:Unit,s:Skill,target:Unit) {
    if (s.ult) this.payUltimate(u,s);
    if (s.cd) u.cooldowns.set(s.id,u.turn+s.cd+1);
    this.beforeCast(u,s);
    if (s.effects) applyEffects(s.effects,"before-cast",{battle:this,owner:u,target,key:s.id});
    const targets=this.targetList(u,s,target);
    const primary=targets.map(unit=>({unit,collateral:false}));
    const extra=s.effect==="flare-core"&&this.find(u,"zygarde")
      ?this.enemies(u).map(unit=>({unit,collateral:true})):[];
    const record:CastRecord={action:this.actions,side:u.side,skill:s.id,actor:u.id,aoe:Boolean(s.aoe)||targets.length>1||extra.length>0,
      offensive:s.parts.length>0,targets:[]};
    if (this.trace) this.log("cast",{actor:u.key,skill:s.id,targets:s.parts.length?[...new Set([...primary,...extra].map(v=>v.unit.key))]:[],state:this.state(u),aoe:record.aoe});
    const contacted=new Set<Unit>();
    let criticalComponents=0;
    const chains=this.focus.get(u)??new Map<Unit,number>();
    const nextChains=new Map<Unit,number>();
    for (const {unit:t,collateral} of [...primary,...extra]) {
      if (!u.alive) break;
      if (!t.alive) continue;
      const prior=(this.photon.get(t)??[]).filter(stack=>stack.expires>t.turn);
      const binds=t.has("hostile-bind")?Math.min(3,t.count("hostile-bind:"+u.key)):0;
      const chain=Math.min(3,chains.get(t)??0);
      const {parts,multiplier,ultimateBeing}=collateral?{parts:s.parts,multiplier:1,ultimateBeing:false}:this.componentContext(u,t,s,chain,prior.length,binds,t===target);
      const row:TargetRecord={target:t.id,phase:collateral?"collateral":"primary",hpBefore:t.hp,maxHp:t.maxHp,hpAfter:t.hp,castsBeforeKo:0,
        components:[],ko:false,blocked:false,fullHpKo:false};
      if (parts.length) {
        record.targets.push(row);
        const alreadyCounted=!this.benchmark&&record.targets.some(previous=>previous!==row&&previous.target===t.id);
        if (!this.benchmark) row.castsBeforeKo=t.received.length+(alreadyCounted?0:1);
        const bonus=s.effect==="volt-flame"&&this.find(u,"black-kyurem")?2:0;
        const resonancePenalty=resonantDefenseFactor(this.config,this.resonance[u.side],t.resonant);
        const rolled=accuracy(s,u,t,this.decision("accuracy",u.key,u.turn,s.id,t.key,row.phase),this.config.accuracy,bonus,resonancePenalty);
        // Game (Pet:takeEffect): mỗi hiệu ứng tự tung trúng/trượt, độc lập (đã đo trên oracle). Lần tung đầu dành cho phần game đầu tiên.
        const gameParts=parts.filter(part=>gameSpec(part));
        const missed=new Set<typeof parts[number]>();
        let hit=rolled;
        if (rolled.reason==="game"&&rolled.chance<1&&gameParts.length>1) {
          gameParts.forEach((part,index)=>{
            const landed=index===0?rolled.hit:this.decision("accuracy",u.key,u.turn,s.id,t.key,row.phase,index)()<rolled.chance;
            if (!landed) missed.add(part);
          });
          if (!rolled.hit&&missed.size<gameParts.length) hit={...rolled,hit:true};
          if (this.trace) this.log("accuracy-parts",{actor:u.key,target:t.key,skill:s.id,parts:gameParts.length,missed:missed.size});
        }
        if (this.trace) this.log("accuracy",{actor:u.key,target:t.key,skill:s.id,...hit});
        if (!hit.hit) {
          if (!this.benchmark&&!alreadyCounted) t.received.push({action:this.actions,skill:s.id,parts:0,loss:0});
          continue;
        }
        if (t.guard) t.marks.set("guardian-ever",1);
        if (t.guard&&!s.guard) {
          t.guard--;
          row.blocked=true;
          if (!this.benchmark&&!alreadyCounted) t.received.push({action:this.actions,skill:s.id,parts:0,loss:0});
          this.log("guardian",{actor:u.key,target:t.key,skill:s.id});
          continue;
        }
        if (s.guard==="clear") t.guard=0;
        if ((s.shield==="clear"||s.shield==="both")&&t.shield&&!t.shield.protected) t.shield=undefined;
        if (s.effect==="purge") this.dispel(t,true);
        if (s.effect==="necro-ultimate") this.debuff(u,t,"dragon-type",1,"N10",true);
        if (this.profile!==historicalProfile&&buffTheftEffects.has(s.effect??"")) this.stealBuffs(u,t,s);
        if (s.effect==="steel-beam") this.stealDefense(u,t);
        if (s.effect==="photon"||s.effect==="psycho"||s.effect==="purge") this.log("skill-factor",{skill:s.id,actor:u.key,target:t.key,multiplier});
        for (const part of parts) {
          if (!u.alive||!t.alive) break;
          if (missed.has(part)) {
            row.components.push({component:part.kind,incoming:0,afterHeavy:0,absorbed:0,before:t.hp,after:t.hp,loss:0,ko:false});
            continue;
          }
          const normal=part.kind==="normal";
          const linkedCrit=s.effect==="volt-flame"&&this.find(u,"white-kyurem")?2:0;
          const game=gameSpec(part);
          const rate=(game?.extraCrit??s.critChance??0)+(u.combat.critX-t.combat.tness)/1000+linkedCrit+u.stats.sum("critChance")+(this.config.highCritBonus?.[s.id]??0);
          const resist=t.stats.sum("critResist")*resonancePenalty;
          const chance=criticalChance(rate,resist);
          const rolledCrit=this.config.crit==="random"&&(normal||part.kind==="hp-self"||part.kind==="hp-target")&&
            this.decision("critical",u.key,u.turn,s.id,t.key,row.phase,row.components.length)()<chance;
          if (rolledCrit&&this.gearActive&&t.stats.sum("critEvasion")>0&&
              this.decision("equipment-critical-evasion",u.key,u.turn,s.id,t.key,row.phase,row.components.length)()<t.stats.sum("critEvasion")) {
            if (this.trace) this.log("critical-evaded",{actor:u.key,target:t.key,skill:s.id,rule:"G06"});
            row.components.push({component:part.kind,incoming:0,afterHeavy:0,absorbed:0,before:t.hp,after:t.hp,loss:0,ko:false});
            continue;
          }
          const crit=rolledCrit?Math.max(1,(game?.critMultiplier??s.crit??gameRules.critMultiplier)+u.stats.sum("critFactor")):1;
          const ice=s.effect==="zero"&&normal&&u.glut.length>=3?2.5:1;
          const audit=this.trace?(details:Record<string,unknown>)=>this.log("damage-calculation",{
            actor:u.key,target:t.key,skill:s.id,phase:row.phase,componentIndex:row.components.length+1,
            chance,...(this.config.randomMode==="paired"?{rate,resist,resonancePenalty}:{}),ice,skillMultiplier:multiplier,ultimateBeing,...details}):undefined;
          const floatRoll=this.decision("damage-float",u.key,u.turn,s.id,t.key,row.phase,row.components.length)();
          const incoming=damage(this.config,u,t,part,this.resonance[u.side],multiplier*ice,crit,audit,s.bypassLevitate,floatRoll);
          const firstContact=!row.components.some(component=>component.incoming>0);
          const outcome=this.hit(u,t,incoming,part,s,true,firstContact);
          row.components.push(outcome);
          if (this.gearActive&&incoming>0&&(normal||part.kind==="hp-self"||part.kind==="hp-target")) {
            if (rolledCrit) criticalComponents++;
            if (u.gear?.item==="ITEM-05"||u.gear?.item==="ITEM-09"||u.has("equipment-dam-lifesteal")||rolledCrit&&part.attack==="dam") {
              equipmentLifesteal(u,rolledCrit&&part.attack==="dam",outcome.loss,this.allies(u,false),
                (unit,amount)=>this.heal(unit,amount));
            }
          }
          if (t.hp>row.components.at(-1)!.after) break;
        }
        row.hpAfter=t.hp;
        row.ko=!t.alive;
        row.fullHpKo=row.ko&&row.hpBefore>=row.maxHp-1e-9;
        if (!this.benchmark) {
          const targetLoss=row.components.reduce((sum,c)=>sum+c.loss,0);
          const previous=alreadyCounted?t.received.at(-1):undefined;
          if (previous) {previous.parts+=row.components.length;previous.loss+=targetLoss;}
          else t.received.push({action:this.actions,skill:s.id,parts:row.components.length,loss:targetLoss});
        }
        if (row.components.some(part=>part.incoming>0)) {
          if (!collateral) contacted.add(t);
          if (s.artifact) noteArtifactHit(u,t,s);
          if (t.gear) equipmentDefense(t,parts.length===1?1:0,
            this.decision("equipment-guard",u.key,u.turn,s.id,t.key,row.phase));
          nextChains.set(t,Math.min(3,chain+1));
          t.marks.set("hit-by-"+u.key,1);
          if (t.id==="archaludon"&&t.alive) this.staticCollector(t);
        }
      }
      if (!collateral&&t.alive&&(parts.length===0||row.components.some(part=>part.incoming>0))) this.postTarget(u,t,s,prior);
    }
    if (contacted.size) {
      if (s.effect==="eternabeam"||s.effect==="necro-seal") {
        for (const foe of this.enemies(u)) this.debuff(u,foe,"ult-lock",3,s.effect==="eternabeam"?"GA6":"N3",true);
      }
      if (s.effect==="clean-enemy") {
        for (const foe of this.enemies(u)) this.dispel(foe,false);
        for (const foe of contacted) if (foe.alive) this.debuff(u,foe,"bleeding",3,"Z7");
      }
    }
    if (s.parts.length) this.focus.set(u,this.config.consecutiveFocus?nextChains:new Map([...chains,...nextChains]));
    if (!this.benchmark) this.casts.push(record);
    else if (this.actions===1&&record.offensive&&!this.firstAttack) {
      this.firstAttack={side:record.side,kos:new Set(record.targets.filter(target=>target.ko).map(target=>target.target)).size};
    }
    if (u.alive) this.postCast(u,s,record,target);
    if (u.alive&&u.gear) equipmentCritGrowth(u,criticalComponents);
    if (u.alive&&s.artifact) finishArtifactCast(u,s,record.targets.some(t=>t.ko));
    this.last=u;
    return record;
  }
  step() {
    const alive=this.units.filter(u=>u.alive);
    if (alive.every(u=>u.side===alive[0]?.side)) return false;
    let actor:Unit|undefined;
    while (!actor&&this.queue.length) {
      const candidate=this.queue.shift();
      if (candidate?.alive&&!candidate.has("extra-lock")) actor=candidate;
    }
    const extra=Boolean(actor);
    if (!actor) {
      const scheduled=schedule(alive,this.scheduleRandom,this.config.tie,this.actions===0?this.openingSide:undefined,this.time,this.openingSide??0);
      if (!scheduled) return false;
      actor=scheduled.actor;
      this.time=scheduled.time;
      if (scheduled.openingTie) this.openingTie=true;
    }
    this.firstActor??=actor;
    this.actions++;
    if (this.collectOpening&&this.openingActors.length<6) this.openingActors.push(actor);
    actor.stats.turn++;
    actor.expire();
    if (this.bindLayers.get(actor)?.some(layer=>layer.expires<=actor.turn)) this.refreshBind(actor);
    if (this.trace) this.log("scheduled",{actor:actor.key,extra,state:this.state(actor),gauges:alive.map(u=>[u.key,u.gauge])});
    const disabled=this.start(actor);
    for (const burn of actor.burns) {
      if (!actor.alive) break;
      const dot=special("dot",burn.ratio*actor.maxHp);
      this.hit(burn.source,actor,damage(this.config,burn.source,actor,dot,0),dot,undefined,false);
    }
    if (!actor.alive||disabled) this.log("skipped",{actor:actor.key,reason:actor.alive?"control":"ko"});
    else {
      const choice=this.select(actor);
      if (choice) this.cast(actor,choice.skill,choice.target);
      else this.log("skipped",{actor:actor.key,reason:"unavailable"});
    }
    if (actor.mechanicsByPoint?.["turn-end"]) applyPlannedEffects(actor.mechanicsByPoint["turn-end"],{battle:this,owner:actor});
    if (actor.gear) endEquipmentTurn(actor,(unit,amount)=>this.heal(unit,amount));
    this.last=actor;
    return true;
  }
  run() {
    while (this.actions<this.config.maxActions&&this.step()) { /* Resolve each scheduled personal turn. */ }
    const alive=this.units.filter(u=>u.alive);
    const timeout=alive.some(u=>u.side===0)&&alive.some(u=>u.side===1);
    const winner=timeout||!alive.length?"draw":alive[0].side===0?"left":"right";
    const endReason=timeout?(this.actions>=this.config.maxActions?"action-limit":"no-eligible-actor"):
      alive.length?"elimination":"mutual-ko";
    const attack=this.benchmark?this.firstAttack:this.casts.find(c=>c.action===1&&c.offensive);
    const firstWipe=Boolean(attack&&this.actions===1&&winner===(attack.side===0?"left":"right")&&
      ("kos" in attack?attack.kos:new Set(attack.targets.filter(t=>t.ko).map(t=>t.target)).size)===this.sideSize);
    if (this.trace) this.log("battle-end",{winner,timeout,endReason,firstWipe,units:this.units.map(u=>this.state(u))});
    return {winner,timeout,endReason,actions:this.actions,firstWipe,casts:this.casts,events:this.events,ledger:this.ledger,incidental:this.globals} as const;
  }
}
