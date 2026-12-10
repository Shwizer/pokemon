import type { AccuracyProfile } from "./config.ts";
import type { Skill } from "./skills.ts";
import type { Unit } from "./unit.ts";

export const avoidanceStates = ["airborne","burrowed","diving","shadow-force"] as const;
export type Avoidance = typeof avoidanceStates[number];

type AccuracyResult =
  | {hit:false; reason:"special-evasion"; state:Avoidance}
  | {hit:true; reason:"guaranteed"|"unquantified"}
  | {hit:boolean; reason:"game"; chance:number; roll:number|null; accuracy:number; evasion:number};

export function accuracy(skill:Skill, attacker:Unit, target:Unit, random:()=>number,
  profile?:AccuracyProfile, skillBonus=0, evasionFactor=1):AccuracyResult {
  const state=avoidanceStates.find(current=>target.has(current)&&!skill.reaches?.includes(current));
  if (state&&!attacker.stats.has("power-construct")&&attacker.id!=="unova-kyurem") {
    return {hit:false,reason:"special-evasion",state};
  }
  if (skill.guaranteed) return {hit:true,reason:"guaranteed"};
  // Game skill.lua hitRate: randCompare(Hit − Dodge + ExtraHitRate, 1000). AccuracyProfile chỉ còn dùng để ghi đè khi đối chứng.
  const value=(profile?.bySkill?.[skill.id]??skill.accuracy??profile?.baseAccuracy??attacker.combat.hit/1000)+attacker.stats.sum("accuracy")+skillBonus;
  const evasion=((profile?.byTarget?.[target.id]??profile?.baseEvasion??target.combat.dodge/1000)+target.stats.sum("evasion"))*evasionFactor;
  const chance=Math.min(1,Math.max(0,value-evasion));
  // Tỉ lệ ≥ 1 trúng chắc chắn nên không tiêu một lần quay ngẫu nhiên (giả định mô phỏng, không ảnh hưởng kết quả trúng).
  const roll=chance>=1?null:random();
  return {hit:roll===null||roll<chance,reason:"game",accuracy:value,evasion,chance,roll};
}
