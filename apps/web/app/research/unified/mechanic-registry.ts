import { customDeclarations } from "./mechanic-contract.ts";
import type { Battle } from "./battle.ts";
import type { Basis, Effect, Point, Scope } from "./combat-schema.ts";
import { GAUGE_THRESHOLD } from "./scheduler.ts";
import { buff, convert, type Unit } from "./unit.ts";

export type MechanicBattle=Pick<Battle,"config"|"allies"|"enemies"|"decision"|"heal"|"sacrifice"|"status"|"debuff"|"applyBurn"|"dispel"|"routeDebuff"|"queue">;
type Context={battle:MechanicBattle; owner:Unit; target?:Unit; loss?:number; ownKo?:boolean; key?:string};
type Operation=Effect["op"];
type Handler<K extends Operation>=(effect:Extract<Effect,{op:K}>|Effect,unit:Unit,context:Context,rule:string)=>void;
type Handlers=Record<Operation,Handler<Operation>>;

function amount(basis:Basis,ratio:number,unit:Unit,context:Context) {
  const reference=basis==="hp-lost"?context.loss:basis==="own-max-hp"?context.owner.maxHp:unit.maxHp;
  if (reference===undefined) throw new Error("Event không có giá trị HP mất.");
  return reference*ratio;
}

type Immunity=Extract<Effect,{op:"immunity"}>["immunity"];
export function applyImmunity(unit:Unit,immunity:Immunity,rule:string) {
  switch (immunity) {
    case "holy-body":
      unit.stats.holyBody=true;
      unit.statuses.set("holy-body",{rule,source:unit.key,expires:Infinity,protected:true});
      break;
    case "levitate":
      unit.statuses.set("levitate",{rule,source:unit.key,expires:Infinity,protected:true});
      break;
    case "smart": unit.stats.immuneCritDecrease=true;break;
    case "machamp": unit.stats.immuneDamDecrease=true;break;
  }
}

// Complex callbacks use the same primitives and deterministic event context as simple operations.
type Custom = {at:Point; source:string; run:(effect:Effect,unit:Unit,context:Context)=>void};
const callbacks={
  cosmic:(_effect,unit,{battle})=>{
    unit.counters.set("cosmic",0);
    for (const ally of battle.allies(unit)) {
      buff(ally,unit,{rule:"GA4",key:"cosmic",values:{dam:.25,crit:.25},duration:battle.config.cosmicBuffTurns,
        scope:"team",trigger:"third-attack-unlock",protected:true,status:"assumption"});
      ally.gain(40,"GA4:cosmic",unit.key);
    }
    for (const foe of battle.enemies(unit)) battle.debuff(unit,foe,"stat-lock",2,"GA4");
    battle.queue.push(unit);
  },
} satisfies Record<keyof typeof customDeclarations,Custom["run"]>;
export const customHandlers=new Map<string,Custom>((Object.keys(customDeclarations) as (keyof typeof customDeclarations)[])
  .map(id=>[id,{...customDeclarations[id],run:callbacks[id]}]));
export { registeredCustom, registeredRoles, skillHandlers } from "./mechanic-contract.ts";
function modify(effect:Effect,target:Unit,{owner}:Context,rule:string) {
  if (effect.op!=="modifier"&&effect.op!=="stat-debuff") return;
  const independent=effect.stack?.mode==="independent";
  const key=!independent?effect.id:effect.id+":"+(target.bump(effect.id)-1)%(effect.stack?.max??Number.MAX_SAFE_INTEGER);
  buff(target,owner,{rule,key,values:effect.values,duration:effect.duration,protected:effect.protected,
    trigger:effect.ledgerTrigger??effect.at,...(effect.scope!=="self"?{scope:effect.scope}:{}),
    status:effect.verification==="confirmed"?"confirmed":effect.verification==="model"?"assumption":"interpretation"});
}
const operations={
  modifier:modify,
  "stat-debuff":(effect,unit,context,rule)=>{
    const recipient=context.battle.routeDebuff(context.owner,unit,rule);
    if (recipient) modify(effect,recipient,context,rule);
  },
  heal:(effect,unit,context)=>{
    if (effect.op==="heal") context.battle.heal(unit,amount(effect.basis,effect.amount,unit,context));
  },
  "hp-loss":(effect,unit,context)=>{
    if (effect.op==="hp-loss"&&unit.alive) context.battle.sacrifice(unit,amount(effect.basis,effect.amount,unit,context));
  },
  shield:(effect,unit,context)=>{
    if (effect.op==="shield") unit.protect(amount(effect.basis,effect.amount,unit,context)/unit.maxHp,effect.duration??Infinity,effect.protected);
  },
  "gain-rage":(effect,unit,{owner},rule)=>{
    if (effect.op==="gain-rage") unit.gain(effect.amount,rule,owner.key);
  },
  "action-gauge":(effect,unit)=>{
    if (effect.op==="action-gauge") unit.gauge=Math.max(0,unit.gauge+effect.amount*GAUGE_THRESHOLD);
  },
  guard:(effect,unit)=>{if (effect.op==="guard") unit.guard=effect.amount;},
  revive:(effect,unit)=>{if (effect.op==="revive") unit.revive=effect.amount;},
  reflect:(effect,unit)=>{if (effect.op==="reflect") unit.reflect=effect.amount;},
  status:(effect,unit,{battle,owner},rule)=>{
    if (effect.op==="status") battle.status(owner,unit,effect.status,effect.duration??Infinity,rule,effect.protected);
  },
  debuff:(effect,unit,{battle,owner},rule)=>{
    if (effect.op==="debuff") battle.debuff(owner,unit,effect.status,effect.duration??Infinity,rule,effect.protected);
  },
  immunity:(effect,unit,_,rule)=>{if (effect.op==="immunity") applyImmunity(unit,effect.immunity,rule);},
  dispel:(effect,unit,{battle})=>{if (effect.op==="dispel") battle.dispel(unit,effect.positive);},
  "extra-turn":(_,unit,{battle})=>{if (unit.alive) battle.queue.push(unit);},
  "reset-cooldowns":(_,unit)=>unit.cooldowns.clear(),
  convert:(effect,unit,{battle,owner},rule)=>{
    if (effect.op==="convert") convert(unit,owner,rule,effect.to,effect.from,effect.ratio,battle.config.conversion);
  },
  burn:(effect,unit,{battle,owner},rule)=>{
    if (effect.op==="burn") battle.applyBurn(owner,unit,effect.amount,effect.duration!,effect.stacks,rule);
  },
  custom:(effect,unit,context)=>{
    if (effect.op!=="custom") return;
    const handler=customHandlers.get(effect.handler);
    if (!handler||handler.at!==effect.at) throw new Error(`Handler sai trigger: ${effect.handler}`);
    handler.run(effect,unit,context);
  },
} satisfies Handlers;
export const mechanicHandlers=Object.freeze(operations);

function recipients(scope:Scope,{owner,target,battle}:Context) {
  switch (scope) {
    case "self": return [owner];
    case "target": {
      if (!target) throw new Error("Effect cần mục tiêu từ event.");
      return [target];
    }
    case "allies": return battle.allies(owner);
    case "other-allies": return battle.allies(owner).filter(unit=>unit!==owner);
    case "opponents": return battle.enemies(owner);
  }
}

type EffectPlan=Partial<Record<Point,Effect[]>>;
const plans=new WeakMap<readonly Effect[],EffectPlan>();

export function planEffects(effects:readonly Effect[]):EffectPlan {
  const stable=Object.isFrozen(effects);
  const existing=stable?plans.get(effects):undefined;
  if (existing) return existing;
  const plan:EffectPlan={};
  for (const effect of effects) {
    if (effect.verification!=="blocked") (plan[effect.at]??=[]).push(effect);
  }
  for (const rows of Object.values(plan)) rows.sort((a,b)=>(a.order??0)-(b.order??0));
  if (stable) plans.set(effects,plan);
  return plan;
}

export function applyEffects(effects:readonly Effect[]|undefined,at:Point,context:Context) {
  const ordered=effects&&planEffects(effects)[at];
  if (ordered) applyPlannedEffects(ordered,context);
}

export function applyPlannedEffects(ordered:readonly Effect[],context:Context) {
  for (const effect of ordered) for (const unit of recipients(effect.scope,context)) {
    const condition=effect.condition;
    if (condition&&(condition.hpBelow!==undefined&&!(unit.hp<condition.hpBelow*unit.maxHp)||
      condition.profileId!==undefined&&unit.id!==condition.profileId||
      condition.bodyType!==undefined&&!unit.types.includes(condition.bodyType)||
      condition.bodyTypes!==undefined&&!condition.bodyTypes.some(type=>unit.types.includes(type))||
      condition.ownKo!==undefined&&condition.ownKo!==!!context.ownKo||
      condition.targetAlive!==undefined&&unit.alive!==condition.targetAlive||
      condition.requires&&!unit.has(condition.requires)||condition.excludes&&unit.has(condition.excludes))) continue;
    if (effect.chance!==undefined&&context.battle.decision("schema",effect.id,effect.at,context.owner.key,
      context.owner.turn,unit.key,context.key??"")()>=effect.chance) continue;
    const rule=effect.rule??effect.source.document+" §"+effect.source.section;
    mechanicHandlers[effect.op](effect,unit,context,rule);
  }
}
