import { planEffects } from "./mechanic-registry.ts";
import type { Effect } from "./combat-schema.ts";
import type { Profile, Stat } from "../../data";
import { normalizeElement } from "../type-chart.ts";
import type { Config } from "./config.ts";
import { artifactSkill, validateGear, type GearBuild } from "./equipment.ts";
import { combatKit, skillKit } from "./skills.ts";
import { BattleStats, initialBattleStats, statKeys, type LedgerEvent, type Modifier } from "./stats.ts";

export type Side = 0|1;
type Status = {rule:string; source:string; expires:number; protected:boolean};
export class Unit {
  readonly id:string;
  readonly side:Side;
  readonly name:string;
  readonly types:string[];
  readonly resonant:boolean;
  readonly key:string;
  readonly stats:BattleStats;
  readonly skills:ReturnType<typeof skillKit>;
  readonly gear?:GearBuild;
  readonly mechanicsByPoint?: ReturnType<typeof planEffects>;
  readonly mechanics?:readonly Effect[];
  readonly traits?:readonly string[];
  hp:number;
  private rageValue=0;
  private observe?: (event:string,detail:Record<string,unknown>)=>void;
  get rage() {return this.rageValue;}
  set rage(value:number) {this.changeRage(value,"set");}
  gauge=0;
  guard=0;
  reflect=0;
  immortal=0;
  revive=0;
  shield?:{amount:number; expires:number; protected:boolean};
  statuses=new Map<string,Status>();
  counters=new Map<string,number>();
  cooldowns=new Map<string,number>();
  passiveCooldowns=new Map<string,number>();
  marks=new Map<string,number>();
  burns:{source:Unit; ratio:number; expires:number}[]=[];
  glut:number[]=[];
  received:{action:number; skill:string; parts:number; loss:number}[]=[];
  get turn() {return this.stats.turn;}
  get alive() {return this.hp>0;}
  get maxHp() {return this.stats.normalized("hp");}
  constructor(profile:Profile, side:Side, config:Config, ledger?: (event:LedgerEvent)=>void,
    observe?: (event:string,detail:Record<string,unknown>)=>void,benchmark=false) {
    this.observe=observe;
    this.side=side;
    this.id=profile.id;
    this.name=profile.name;
    this.types=profile.types.map(normalizeElement);
    this.resonant=profile.resonant;
    this.key=side+":"+profile.id;
    const equipped=config.gear?.[this.key];
    if (equipped) this.gear=validateGear(this.id,equipped);
    const factor=config.builds?.[this.key]??1;
    const breakthrough=factor===1?config.breakthrough:
      Object.fromEntries(statKeys.map(stat=>[stat,(config.breakthrough[stat]??1)*factor]));
    this.stats=new BattleStats(this.key,initialBattleStats(profile.stats,config.scale,breakthrough),config.scale,ledger);
    const kit=combatKit(this.id);
    this.mechanics=kit?.effects;
    this.mechanicsByPoint=this.mechanics?planEffects(this.mechanics):undefined;
    this.traits=kit?.traits;
    this.skills=skillKit(profile,config.variants?.[this.key],config.sourceCorrections,config.phase2,config.allowPartial,benchmark);
    const unlocked=artifactSkill(this.gear);
    if (unlocked) this.skills.push(unlocked);
    this.hp=this.maxHp;
  }
  private changeRage(value:number,reason:string,source=this.key,requested=value-this.rage) {
    if (!Number.isFinite(value)||!Number.isFinite(requested)) throw new RangeError("Nộ không hợp lệ.");
    const before=this.rageValue;
    this.rageValue=Math.max(0,Math.min(100,value));
    this.observe?.("rage",{target:this.key,source,reason,before,after:this.rageValue,requested});
  }
  gain(amount:number,reason="gain",source=this.key) {
    const blocked=amount>0&&this.has("rage-lock");
    this.changeRage(blocked?this.rage:this.rage+amount,blocked?reason+":locked":reason,source,amount);
  }
  spendRage(reason:string) {this.changeRage(0,reason);}
  count(key:string) {return this.counters.get(key)??0;}
  bump(key:string) {const n=this.count(key)+1;this.counters.set(key,n);return n;}
  has(key:string) {return this.statuses.has(key);}
  protect(ratio:number,duration:number,protectedShield=false) {
    if (!Number.isFinite(ratio)||ratio<0||!Number.isFinite(ratio*this.maxHp)||!(duration>=0)) throw new RangeError("Khiên không hợp lệ.");
    if (this.shield?.protected&&this.shield.amount>0&&!protectedShield) return;
    const before=this.shield?.amount??0;
    this.shield={amount:ratio*this.maxHp,expires:this.turn+duration+1,protected:protectedShield};
    this.observe?.("shield",{target:this.key,before,after:this.shield.amount,protected:protectedShield,
      expires:Number.isFinite(this.shield.expires)?this.shield.expires:null});
  }
  expire() {
    this.stats.expire();
    for (const [key,status] of this.statuses) if (status.expires<=this.turn) this.statuses.delete(key);
    this.stats.locked=this.has("stat-lock");
    this.stats.immuneDecrease=this.has("bind")||this.has("stat-immune");
    if (this.shield&&this.shield.expires<=this.turn) this.shield=undefined;
    this.burns=this.burns.filter(burn=>burn.expires>this.turn);
    this.glut=this.glut.filter(t=>t>this.turn);
    this.hp=Math.min(this.hp,this.maxHp);
  }
}

type Buff = {
  rule:string; key:string; values:Partial<Record<Modifier["stat"],number>>;
  duration?:number; group?:Modifier["group"]; protected?:boolean; scope?:string; trigger?:string; once?:boolean;
  status?:Modifier["status"];
};
export function buff(target:Unit,source:Unit,draft:Buff) {
  const previous=target.maxHp;
  for (const [stat,amount] of Object.entries(draft.values) as [Modifier["stat"],number][]) {
    const attribute=statKeys.includes(stat as Stat);
    const anchor=stat as Stat;
    const snapshot=attribute?{actor:target.key,stat:anchor,value:target.stats.initial[anchor]/(target.stats.scale[anchor]??1),
      ratio:amount}:undefined;
    target.stats.apply({rule:draft.rule,key:draft.key,source:source.key,stat,amount,
      operation:attribute?"initialFraction":"factor",basis:attribute?"initial":"none",snapshot,
      group:draft.group,scope:draft.scope??"self",trigger:draft.trigger??"opening",duration:draft.duration,
      protected:draft.protected??false,status:draft.status??"interpretation",once:draft.once});
  }
  const delta=target.maxHp-previous;
  if (target.alive&&delta!==0) target.hp=Math.min(target.maxHp,target.hp+Math.max(0,delta));
}

export function convert(target:Unit,source:Unit,rule:string,to:Stat,from:Stat,ratio:number,mode:Config["conversion"]) {
  const draft={rule,source:source.key,key:rule+":"+from,stat:to,scope:target===source?"self":"inheritor",
    trigger:"opening-snapshot",protected:true,status:"interpretation" as const,once:true};
  if (mode==="anchored") target.stats.snapshot(draft,source.stats,from,ratio);
  else {
    const value=mode==="initial"?source.stats.initial[from]/(source.stats.scale[from]??1):source.stats.normalized(from);
    const opening=mode==="retroactive"?target.stats.current[to]/target.stats.initial[to]:1;
    target.stats.apply({...draft,operation:"add",basis:mode==="initial"?"initial":"current",
      amount:value*ratio*(target.stats.scale[to]??1)*opening,snapshot:{actor:source.key,stat:from,value,ratio},status:"assumption"});
  }
}
