import { researchParameters, gameRules, type GameComponent } from "./research-model.ts";
import { effectiveness } from "../type-chart.ts";
import { gameBaseDamage, resonantFactor, type Config } from "./config.ts";
import type { Component } from "./skills.ts";
import { equipmentPower } from "./equipment-effects.ts";
import type { Unit } from "./unit.ts";

/** Thành phần sát thương; `game` có mặt khi thành phần lấy trực tiếp từ EffectConfig của game. */
export type GameAwareComponent = Component & {game?:GameComponent};
export const gameSpec=(c:Component)=>(c as GameAwareComponent).game;

/**
 * Hệ số khắc hệ theo ElementReinforceList của game: tích hai hệ của mục tiêu (hệ trống tính là 1).
 * Hệ ∞ (AllProperty) gây ×2 với mỗi ô hệ thường, nên ×4 với mục tiêu một hoặc hai hệ và ×2 với mục tiêu hệ ∞.
 */
export function gameEffectiveness(element:string,types:readonly string[]) {
  if (element!=="∞") return effectiveness(element,[...types]);
  if (!types.length) return 4;
  return types.includes("∞")?2:4;
}

const adverse=["stun","freeze","paralysis","sleep","stat-lock","ult-lock","rage-lock","bleeding","vulnerability","hostile-bind","extra-lock"];
function afflicted(t:Unit) {
  return adverse.some(key=>t.has(key))||t.burns.length>0||
    t.stats.activeModifiers().some(m=>m.amount<0&&["dam","crit","def","arm","speed","power","damage"].includes(m.stat));
}
/** Hệ số điều kiện P7/P8 của game (effect.lua countDamageValue). Mã chưa mô hình hoá trả về 1. */
export function conditionFactor(a:Unit,t:Unit,g:GameComponent) {
  const v=g.conditionValue??0;
  switch (g.condition) {
    case "target-afflicted": return afflicted(t)?1+v:1;
    case "target-any-buff": return t.stats.activeModifiers().some(m=>!m.protected&&m.amount>0)?1+v:1;
    case "backwater": {const lost=1-a.hp/a.maxHp;return 1+lost**3*v;}
    case "full-hp": return 1+t.hp/t.maxHp*v;
    case "hp-ratio": {const r=t.hp/Math.max(1,a.hp);return r>1?Math.min(r,v)+1.5:1;}
    case "rage-pain": return 1+Math.min(a.rage,gameRules.rage.max)/gameRules.rage.max*v;
    case "execute": return t.hp/t.maxHp<=v?2.5:1;
    default: return 1;
  }
}

/** Nguồn sát thương: DAM−DEF hoặc CRIT−ARM (sàn Công/10), hoặc chỉ số của chính người đánh. */
function base(a:Unit,t:Unit,c:Component,g:GameComponent|undefined,ignoreDefense:boolean) {
  const basis=g?.basis??(c.formula==="mesprit"?"mesprit":c.attack==="dam"?"dam-def":"crit-arm");
  if (basis==="dam-def"||basis==="crit-arm") {
    const offense=basis==="dam-def"?"dam":"crit";
    const defenseStat=basis==="dam-def"?"def":"arm";
    const attack=a.stats.normalized(offense);
    const currentDefense=t.stats.normalized(defenseStat);
    const defense=ignoreDefense?0:currentDefense;
    return {basis,attack,defenseStat,currentDefense,defense,value:Math.max(attack-defense,attack*gameRules.defenseFloor)};
  }
  if (basis==="mesprit") {
    const attack=researchParameters.mespritTargetOffense*(t.stats.normalized("dam")+t.stats.normalized("crit"));
    return {basis,attack,defenseStat:null,currentDefense:0,defense:0,value:attack};
  }
  const stat=basis==="hp"?"hp":basis as "def"|"arm"|"speed"|"dam"|"crit";
  const attack=stat==="hp"?a.maxHp:a.stats.normalized(stat);
  return {basis,attack,defenseStat:null,currentDefense:0,defense:0,value:attack};
}

const scalarStats=["damage","reduction","typeReduction","typeDamage","typeBonus","power","critChance","critResist","critFactor"];
function damageModifiers(u:Unit,element:string) {
  return u.stats.activeModifiers().filter(m=>scalarStats.includes(m.stat)||m.stat===`element:${element}`);
}
type Audit = (detail:Record<string,unknown>)=>void;
/**
 * Thứ tự theo game: nền (Công−Thủ)×P3+P4 → P7 → giảm sát thương của đích (nhân) → tăng sát thương của nguồn (cộng)
 * → bạo kích → khắc hệ (×tỉ lệ khắc chế, kẹp [0,5; 2]) → dao động ×(0,9–1,1) → lấy phần nguyên.
 * `floatRoll` thuộc [0,1); bỏ qua khi config.damageFloat="off".
 */
export function damage(config:Config,a:Unit,t:Unit,c:Component,resonance:number,multiplier=1,critical=1,
  audit?:Audit,bypassLevitate=false,floatRoll?:number) {
  const ratio=c.ratio??0;
  if (["harvest","true","reflect","dot"].includes(c.kind)) {
    const harvest=c.kind==="harvest";
    const amount=harvest?ratio*t.maxHp:ratio;
    const factor=harvest&&t.has("harvest-immune")?0:c.kind==="reflect"||c.kind==="dot"?t.stats.factors("reduction"):1;
    const total=amount*factor;
    audit?.({component:c.kind,element:c.element,ratio,base:amount,factor,result:total,targetMaxHp:t.maxHp,
      targetModifiers:damageModifiers(t,c.element)});
    return total;
  }
  const g=gameSpec(c);
  const item=a.gear?equipmentPower(a,c):undefined;
  const powerFactor=Math.max(0,1+a.stats.sum("power")+(item?.power??0));
  let source:ReturnType<typeof base>, scale:number, flat:number;
  if (c.kind==="normal") {
    source=base(a,t,c,g,Boolean(c.pierce)||g?.condition==="ignore-defense");
    scale=(g?.scale??c.power*gameRules.powerScale)*powerFactor;
    flat=(g?.flat??c.power*gameRules.powerFlat)*powerFactor;
  } else {
    const hp=c.kind==="hp-self"?a.maxHp:t.maxHp;
    source={basis:c.kind,attack:hp,defenseStat:null,currentDefense:0,defense:0,value:hp};
    scale=ratio;flat=0;
  }
  const raw=gameBaseDamage(source.value,0,scale,flat,0);
  const condition=g?conditionFactor(a,t,g):1;
  const effectiveTypes=t.has("dragon-type")?["Rồng"]:t.types;
  const levitating=c.element==="Đất"&&t.has("levitate")&&!bypassLevitate;
  let type=levitating?0:c.fixedType??(c.neutralIf&&effectiveTypes.includes(c.neutralIf)?1:gameEffectiveness(c.element,effectiveTypes));
  if (c.minimumIf&&effectiveTypes.includes(c.minimumIf)) type=Math.max(1,type);
  if (type>1&&c.fixedType===undefined&&t.has("snow")) type=1;
  const matchup=type;
  const gearWeakness=item&&"weakness" in item?item.weakness:1;
  // Game getReinforce: tỉ lệ = 1000 + WeaknessDamagePromote(nguồn) − WeaknessDamageDemote(đích), kẹp [500; 2000].
  const promote=a.stats.sum("typeDamage")+a.stats.sum("typeBonus")+((c.weaknessBonus??1)-1)+(gearWeakness-1);
  const demote=-t.stats.sum("typeReduction");
  const reinforceRate=type>1?Math.min(2,Math.max(.5,1+promote-demote)):1;
  type*=reinforceRate;
  const adaptability=c.element!=="∞"&&a.types.includes(c.element)&&a.traits?.includes("adaptability")?1.2:1;
  const resonant=resonantFactor(resonance,t.resonant);
  // Game damageImprove: cộng dồn các nguồn tăng sát thương của người đánh.
  const berserk=a.traits?.includes("berserk")&&a.hp<a.maxHp*.5?.4:0;
  const offenseBuffs=Math.max(0,1+a.stats.sum("damage")+berserk);
  const vulnerability=t.has("vulnerability")?1.5:1;
  // Game damageDerate: nhân theo từng nguồn giảm sát thương của đích.
  const mitigation=t.stats.factors("reduction");
  const elementalMitigation=t.stats.factors(`element:${c.element}`);
  const strongest=a.traits?.includes("ice-field-origin")&&c.element==="Rồng"?1.5:1;
  const typeBonus=c.bonusType&&effectiveTypes.includes(c.bonusType)?2:1;
  const float=config.damageFloat==="off"||floatRoll===undefined?1:
    (1000-gameRules.damageFloat*1000+Math.floor(floatRoll*gameRules.damageFloat*2000))/1000;
  const total=raw*condition*mitigation*elementalMitigation*offenseBuffs*critical*type*
    adaptability*resonant*multiplier*vulnerability*strongest*typeBonus*float;
  if (!Number.isFinite(total)) throw new RangeError("Sát thương vượt phạm vi số thực.");
  const result=Math.max(0,Math.floor(total));
  if (audit) audit({component:c.kind,element:c.element,basis:source.basis,attack:source.attack,
    defenseStat:source.defenseStat,currentDefense:source.currentDefense,defense:source.defense,piercing:Boolean(c.pierce)||g?.condition==="ignore-defense",
    scale,flat,powerFactor,power:c.power,gameComponent:g??null,raw,condition,matchup,promote,demote,reinforceRate,type,adaptability,
    resonanceSources:resonance,resonant,critical,multiplier,offenseBuffs,vulnerability,mitigation,elementalMitigation,strongest,typeBonus,float,
    levitating,targetTypes:effectiveTypes,attackerModifiers:damageModifiers(a,c.element),targetModifiers:damageModifiers(t,c.element),result});
  return result;
}
