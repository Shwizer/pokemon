import { researchParameters } from "./research-model.ts";
import { effectiveness, sameType } from "../type-chart.ts";
import { damageCoefficient, resonantFactor, roundComponent, type Config } from "./config.ts";
import type { Component } from "./skills.ts";
import { equipmentPower } from "./equipment-effects.ts";
import type { Unit } from "./unit.ts";

function offense(config:Config,a:Unit,t:Unit,c:Component) {
  const dam=a.stats.normalized("dam");
  switch (c.formula) {
    case "koraidon": return dam+config.koraDef*a.stats.normalized("def");
    case "zamazenta": return dam+config.zamDefense*(a.stats.normalized("def")+a.stats.normalized("arm"));
    case "dam": return dam;
    case "mesprit": return researchParameters.mespritTargetOffense*(t.stats.normalized("dam")+t.stats.normalized("crit"));
    default: return a.stats.normalized(c.attack);
  }
}
const scalarStats=["damage","reduction","typeReduction","typeDamage","typeBonus","power","critChance","critResist","critFactor"];
function damageModifiers(u:Unit,element:string) {
  return u.stats.activeModifiers().filter(m=>scalarStats.includes(m.stat)||m.stat===`element:${element}`);
}
type Audit = (detail:Record<string,unknown>)=>void;
export function damage(config:Config,a:Unit,t:Unit,c:Component,resonance:number,multiplier=1,critical=1,
  audit?:Audit,bypassLevitate=false) {
  const ratio=c.ratio??0;
  if (["harvest","true","reflect","dot"].includes(c.kind)) {
    const harvest=c.kind==="harvest";
    const base=harvest?ratio*t.maxHp:ratio;
    const factor=harvest&&t.has("harvest-immune")?0:c.kind==="reflect"||c.kind==="dot"?t.stats.factors("reduction"):1;
    const total=base*factor;
    audit?.({component:c.kind,element:c.element,ratio,base,factor,result:total,targetMaxHp:t.maxHp,
      targetModifiers:damageModifiers(t,c.element)});
    return total;
  }
  const item=a.gear?equipmentPower(a,c):undefined;
  const powerFactor=Math.max(0,1+a.stats.sum("power")+(item?.power??0));
  const power=c.power*powerFactor;
  const attack=offense(config,a,t,c);
  const k=damageCoefficient(config);
  const raw=c.kind==="normal"?k*power/100*attack:ratio*(c.kind==="hp-self"?a.maxHp:t.maxHp);
  const defenseStat=c.attack==="dam"?"def":"arm";
  const currentDefense=t.stats.normalized(defenseStat);
  const defense=c.pierce||c.kind!=="normal"&&!config.hpComponentUsesDefense?0:currentDefense;
  const defenseFactor=config.f0/(config.f0+defense);
  const effectiveTypes=t.has("dragon-type")?["Rồng"]:t.types;
  const levitating=c.element==="Đất"&&t.has("levitate")&&!bypassLevitate;
  let type=levitating?0:c.fixedType??(c.neutralIf&&effectiveTypes.includes(c.neutralIf)?1:effectiveness(c.element,effectiveTypes));
  if (c.minimumIf&&effectiveTypes.includes(c.minimumIf)) type=Math.max(1,type);
  if (type>1&&c.fixedType===undefined&&t.has("snow")) type=1;
  const matchup=type;
  const gearWeakness=item&&"weakness" in item?item.weakness:1;
  const typeOffense=a.stats.factors("typeDamage")*(1+a.stats.sum("typeBonus"))*(c.weaknessBonus??1)*gearWeakness;
  const typeDefense=t.stats.factors("typeReduction");
  if (type>1) type=1+(type-1)*typeDefense*typeOffense;
  const stab=c.element==="∞"?1:sameType(c.element,a.has("dragon-type")?["Rồng"]:a.types);
  const adaptability=stab>1&&a.traits?.includes("adaptability")?1.2:1;
  const resonant=resonantFactor(resonance,t.resonant);
  const offenseBuffs=a.stats.factors("damage")*(a.traits?.includes("berserk")&&a.hp<a.maxHp*.5?1.4:1);
  const vulnerability=t.has("vulnerability")?1.5:1;
  const mitigation=t.stats.factors("reduction");
  const elementalMitigation=t.stats.factors(`element:${c.element}`);
  const strongest=a.traits?.includes("ice-field-origin")&&c.element==="Rồng"?1.5:1;
  const typeBonus=c.bonusType&&effectiveTypes.includes(c.bonusType)?2:1;
  const total=raw*defenseFactor*type*stab*adaptability*resonant*critical*multiplier*
    offenseBuffs*vulnerability*mitigation*elementalMitigation*strongest*typeBonus;
  if (!Number.isFinite(total)) throw new RangeError("Sát thương vượt phạm vi số thực.");
  const result=roundComponent(config,total);
  if (audit) audit({component:c.kind,element:c.element,offenseStat:c.attack,attack,effectiveFormula:c.formula??null,
    defenseStat,currentDefense,defense,defenseFactor,piercing:Boolean(c.pierce),f0:config.f0,k,power:c.power,powerFactor,
    effectivePower:power,raw,ratio,matchup,typeDefense,typeOffense,type,stab,adaptability,resonanceSources:resonance,
    resonant,critical,multiplier,offenseBuffs,vulnerability,mitigation,elementalMitigation,strongest,typeBonus,
    ...(config.randomMode==="paired"?{rounding:config.rounding}:{}),levitating,targetTypes:effectiveTypes,attackerModifiers:damageModifiers(a,c.element),targetModifiers:damageModifiers(t,c.element),result});
  return result;
}
