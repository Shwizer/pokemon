import type { AccuracyProfile } from "./config.ts";
import type { Skill } from "./skills.ts";
import type { Unit } from "./unit.ts";

export const avoidanceStates = ["airborne","burrowed","diving","shadow-force"] as const;
export type Avoidance = typeof avoidanceStates[number];

type AccuracyResult =
  | {hit:false; reason:"special-evasion"; state:Avoidance}
  | {hit:true; reason:"guaranteed"|"unquantified"}
  | {hit:boolean; reason:"configured"; chance:number; roll:number; accuracy:number; evasion:number};

export function accuracy(skill:Skill, attacker:Unit, target:Unit, random:()=>number,
  profile?:AccuracyProfile, skillBonus=0, evasionFactor=1):AccuracyResult {
  const state=avoidanceStates.find(current=>target.has(current)&&!skill.reaches?.includes(current));
  if (state&&!attacker.stats.has("power-construct")&&attacker.id!=="unova-kyurem") {
    return {hit:false,reason:"special-evasion",state};
  }
  if (skill.guaranteed) return {hit:true,reason:"guaranteed"};
  if (!profile) return {hit:true,reason:"unquantified"};
  const value=(profile.bySkill?.[skill.id]??skill.accuracy??profile.baseAccuracy)+attacker.stats.sum("accuracy")+skillBonus;
  const evasion=((profile.byTarget?.[target.id]??profile.baseEvasion)+target.stats.sum("evasion"))*evasionFactor;
  const chance=Math.min(1,Math.max(0,value-evasion));
  const roll=random();
  return {hit:roll<chance,reason:"configured",accuracy:value,evasion,chance,roll};
}
