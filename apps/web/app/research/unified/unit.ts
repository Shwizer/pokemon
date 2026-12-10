import { planEffects } from "./mechanic-registry.ts";
import type { Effect } from "./combat-schema.ts";
import type { Profile, Stat } from "../../data";
import { normalizeElement } from "../type-chart.ts";
import type { Config } from "./config.ts";
import { artifactSkill, validateGear, type GearBuild } from "./equipment.ts";
import { combatKit, skillKit, type Component, type Skill } from "./skills.ts";
import { gameProfile, gameRules, gameSkill, gameSkillMap } from "./research-model.ts";
import type { GameAwareComponent } from "./damage.ts";
import { BattleStats, initialBattleStats, statKeys, type LedgerEvent, type Modifier } from "./stats.ts";

export type Side = 0|1;
export type CombatAttributes = {hit:number; dodge:number; critX:number; tness:number; source:"game"|"repo-scaled"};

/** Chỉ số khởi tạo: theo PetConfig của game khi có; nếu không, chỉ số dự án × trung vị tỉ lệ game/dự án. */
export function combatBaseline(profile:Profile) {
  const game=gameProfile(profile.id);
  if (game) {
    const {hit,dodge,critX,tness,...core}=game.stats;
    return {stats:core as Profile["stats"],types:game.types,combat:{hit,dodge,critX,tness,source:"game"} as CombatAttributes};
  }
  const scale=gameRules.repoStatScale;
  const stats=Object.fromEntries(Object.entries(profile.stats).map(([key,value])=>
    [key,value===null?null:Math.round(value*scale[key as Stat])])) as Profile["stats"];
  return {stats,types:profile.types,combat:{...gameRules.repoCombatDefaults,source:"repo-scaled"} as CombatAttributes};
}

/**
 * Thay các thành phần sát thương "normal" của kỹ năng đã ghép (chất lượng tốt/khá) bằng thành phần EffectConfig của game.
 * Giữ các thành phần đặc biệt của dự án (harvest, theo HP, chuẩn…). Thành phần lấy từ game không mang cờ khắc hệ hay
 * xuyên thủ của dự án (fixedType, neutralIf, minimumIf, weaknessBonus, bonusType, pierce): hệ số khắc hệ theo
 * ElementReinforceList và xuyên thủ chỉ khi EffectParameter7 = 34, như đã đối chiếu với oracle game.
 */
export function gameAdaptedSkill(profileId:string,skill:Skill):Skill {
  const pair=gameSkillMap(profileId).find(row=>row.project===skill.id&&(row.quality==="good"||row.quality==="fair"));
  const source=pair?.game?gameSkill(profileId,pair.game):undefined;
  if (!source) return skill;
  const replaced=(part:Component)=>part.kind==="normal"||part.kind==="hp-self";
  const normals=skill.parts.filter(part=>part.kind==="normal");
  const components=source.components.filter(c=>c.target===null||["skill-target","all","current","random"].includes(c.target));
  if (!components.length||!normals.length) return skill;
  const template=(attack:Component["attack"])=>{
    const {power,targetAvoidance}=normals.find(part=>part.attack===attack)??normals[0];
    return {power,...(targetAvoidance?{targetAvoidance}:{})};
  };
  const converted:Component[]=components.map(game=>({...template(game.type),kind:"normal",attack:game.type,element:source.element,
    pierce:game.condition==="ignore-defense",...(skill.aoe&&game.target!=="all"?{primaryOnly:true}:{}),game} as GameAwareComponent));
  const slots=skill.parts.flatMap((part,index)=>replaced(part)?[index]:[]);
  const parts=slots.length===converted.length
    ?skill.parts.map((part,index)=>replaced(part)?converted[slots.indexOf(index)]:part)
    :skill.parts.flatMap((part,index)=>index===slots[0]?converted:replaced(part)?[]:[part]);
  return {...skill,parts,cd:source.cooldown};
}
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
  readonly combat:CombatAttributes;
  hp:number;
  private rageValue=0;
  private observe?: (event:string,detail:Record<string,unknown>)=>void;
  get rage() {return this.rageValue;}
  set rage(value:number) {this.changeRage(value,"set");}
  private gaugeValue=0;
  private gaugeVersion=0;
  /** AP của game (0..Max_AP), cập nhật khi lập lịch; mỗi lần gán tính là một lần game gọi setTime. */
  get gauge() {return this.gaugeValue;}
  set gauge(value:number) {this.gaugeValue=value;this.gaugeVersion++;}
  get clockVersion() {return this.gaugeVersion+this.stats.speedVersion;}
  /** Vị trí trong đội (0..2), dùng cho thứ tự sắp xếp lượt của game. */
  slot=0;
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
    const baseline=combatBaseline(profile);
    this.types=baseline.types.map(normalizeElement);
    this.combat=baseline.combat;
    this.resonant=profile.resonant;
    this.key=side+":"+profile.id;
    const equipped=config.gear?.[this.key];
    if (equipped) this.gear=validateGear(this.id,equipped);
    const factor=config.builds?.[this.key]??1;
    const breakthrough=factor===1?config.breakthrough:
      Object.fromEntries(statKeys.map(stat=>[stat,(config.breakthrough[stat]??1)*factor]));
    this.stats=new BattleStats(this.key,initialBattleStats(baseline.stats,config.scale,breakthrough),config.scale,ledger);
    const kit=combatKit(this.id);
    this.mechanics=kit?.effects;
    this.mechanicsByPoint=this.mechanics?planEffects(this.mechanics):undefined;
    this.traits=kit?.traits;
    this.skills=skillKit(profile,config.variants?.[this.key],config.sourceCorrections,config.phase2,config.allowPartial,benchmark)
      .map(skill=>gameAdaptedSkill(this.id,skill));
    const unlocked=artifactSkill(this.gear);
    if (unlocked) this.skills.push(unlocked);
    this.hp=this.maxHp;
  }
  private changeRage(value:number,reason:string,source=this.key,requested=value-this.rage) {
    if (!Number.isFinite(value)||!Number.isFinite(requested)) throw new RangeError("Nộ không hợp lệ.");
    const before=this.rageValue;
    // Game (Pet:changeMP): MP không có trần, chỉ chặn dưới 0; chiêu cuối cần ≥ rage.max (1000 MP) và đặt về 0.
    this.rageValue=Math.max(0,value);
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
