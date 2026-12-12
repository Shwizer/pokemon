// Đạo cụ trong lõi game. Client game 2024-09-14 có đạo cụ dưới dạng kỹ năng (Releaseer 6) do máy chủ gắn vào pet.
// - Đạo cụ/khuếch đại có đúng bản trong client (GAME_GEAR): pet mang kỹ năng đạo cụ của game (cấp 50, như kỹ năng pet), lõi chạy
//   hiệu ứng của chúng như mọi kỹ năng; kỹ năng chỉ số phụ SkillType 6 (ShowProperty) không được Pet:addSkill của game nhận trong trận
//   nên được cộng vào chỉ số vào trận trước khi vào trận (giả định: máy chủ cộng sẵn vào chỉ số).
// - Đạo cụ còn lại (không có bản trùng trong client 2024) áp theo luật của repo: equipment.md qua research/unified/equipment.ts.
//   Phần luật repo trùng một kỹ năng/buff có sẵn của game thì dùng kỹ năng/buff đó (REPO_GEAR_SKILLS, khiên 602919), phần còn lại
//   viết thành buff cấu hình game (GEAR_KIT) hoặc hook. Xác suất của luật repo dùng bộ sinh số riêng gieo từ thời điểm trận,
//   để không đổi dãy số của game.
// Cộng hưởng không nằm ở đây: lõi dùng kỹ năng chung Resonant Power của game (900001/900002, xem adapter.ts RESONANT_POWER).
// Quy đổi luật repo sang lõi game:
// - Chỉ số % (DAM, CRIT, DEF, ARM, Speed) cộng vào chỉ số vào trận trước khi vào trận: round(chỉ số × (1 + tổng %)).
// - Khuếch đại: +15% bạo kích = CritX +150, +15% kháng bạo = Tness +150 (tỉ lệ bạo kích game = CritX − Tness trên 1000).
// - "power" (uy lực, chỉ thành phần dùng công vật lý/đặc công) và "damage" (tăng sát thương gây) là hệ số cộng dồn của người đánh;
//   "reduction" là hệ số nhân của người nhận; nhân thêm vào mỗi lần mất máu do hiệu ứng (hook damageFactor của lõi).
//   Không áp cho sát thương theo lượt của buff và Harvest (game: Sickle không qua changeHP).
import type { Profile } from "../../data";
import { equipment, validateGear, type AmplifierId, type GearBuild, type GearBySlot, type ItemId } from "../unified/equipment.ts";
import { Result, Skill, changeIdHP, type CoreHooks, type Effect, type Pet } from "./core.ts";
import type { GameKit, KitIndex, Row } from "./kit.ts";
import { GameRng } from "./rng.ts";
import { REPO_ELEMENT } from "./repo-pets.ts";

const DAMAGE_EFFECTS = new Set([1, 2, 4, 31, 44, 56, 59]);
const PHYSICAL = 4, SPECIAL = 5; // EffectParameter2: công vật lý (DAM) / đặc công (CRIT)
const ATTR = { hp: 1, dam: 2, crit: 3, def: 4, arm: 5, speed: 6, dodge: 8, critX: 9, tness: 10 } as const;
const HEAL_IMPROVE = 7; // fightAttr HealImprove của game: hồi máu (Heal, hút máu) × (1 + giá trị)
const ELEMENT = (name: string) => REPO_ELEMENT[name === "Nham" ? "Đá" : name];

type Stats = Partial<Record<"dam" | "crit" | "def" | "arm" | "speed", number>>;
export type GearUnit = { profile: Profile; side: 0 | 1; attrs: number[]; gear?: GearBuild };
type Static = { stats: Stats; power: number; damage: number; reduction: number[]; critX: number; tness: number; healing: number; notes: string[] };

/**
 * Đạo cụ/khuếch đại của repo có đúng bản trong client 2024-09-14 → kỹ năng đạo cụ của game (Releaseer 6).
 * `battle`: kỹ năng pet mang vào trận (bị động, hào quang, kích hoạt; gọi tiếp kỹ năng qua AdSkill như PRO, Dragon Explosion).
 * `stat`: kỹ năng chỉ số phụ SkillType 6, cộng vào chỉ số vào trận. Đối chiếu theo mô tả và số liệu của kỹ năng (REPORT.md#đạo-cụ-theo-game).
 */
export const GAME_GEAR: Partial<Record<ItemId | AmplifierId, { battle: number[]; stat?: number }>> = {
  "ITEM-02": { battle: [40909], stat: 49002 },
  "ITEM-12": { battle: [49809, 49811] },
  "ITEM-13": { battle: [49909, 49911] },
  "ITEM-16": { battle: [61912], stat: 48503 },
  "ITEM-17": { battle: [62012], stat: 49003 },
  "ITEM-25": { battle: [49059, 49011] },
  "ITEM-26": { battle: [48909, 48911] },
  "ITEM-38": { battle: [61512, 61514] },
  "ITEM-39": { battle: [61612] },
  "ITEM-40": { battle: [46529], stat: 49003 },
  "ITEM-41": { battle: [46629], stat: 48503 },
  "AMP-08": { battle: [40012] },
  "AMP-09": { battle: [40034] },
  "AMP-10": { battle: [40045] },
};
/**
 * Đạo cụ theo luật repo có phần trùng kỹ năng của game: gắn kỹ năng đó cấp 1 như PRO qua AdSkill của game.
 * ITEM-32 Kiên Định II gồm PRO Machamp III; kỹ năng game 20192 = miễn giảm DAM (Immune PetAttr DAM) + DAM +16%,
 * cũng là PRO mà ITEM-12 gọi qua AdSkill. Speed Boost III không có bản khớp (+12% mỗi lượt, 3 tầng) nên theo hook.
 */
export const REPO_GEAR_SKILLS: Partial<Record<ItemId, number[]>> = { "ITEM-32": [20192] };
/** Buff game: khiên 30% HP tối đa (Absorb LifeUpLimit × 0,3, 300 lượt), dùng cho khiên đầu trận của Lustrous Orb (ITEM-28). */
export const SHIELD_30 = 602919;
const G = { carrier: 970199, guardDef: 979001, guardArm: 979002, poison: 979003 } as const;
/**
 * Cấu hình game cho phần luật repo không có buff trùng trong client:
 * - Bảo Vệ–T (TSK-01 của ITEM-01): +30% DEF và +30% ARM (PropertyChange theo chỉ số gốc), 2 lượt, cộng dồn, loại buff có lợi.
 * - Độc của Kén Hủy Diệt (ITEM-32): trạng thái Trúng độc của game (StatusChange 9), mất 10% HP tối đa mỗi lượt, 3 lượt, gắn lại thì làm mới;
 *   cùng dạng buff độc 600709 của game (6%/5 lượt).
 * - Kỹ năng mang buff (carrier) không có hiệu ứng.
 */
export const GEAR_KIT: Partial<GameKit> = {
  skills: {
    [G.carrier]: { AttackDistance: 1, CastTime: 0, ConsumeParameter1: 0, ConsumeParameter2: 0, ConsumeType: 4, DamageType: 3, Element: 1,
      ExtraHitRate: 0, FightPowerPara: 0, HitRange: 1, InitCD: 0, PublicCDTime: 0, ReleaseCondition1: 0, ReleaseCondition2: 0, ReleaseCondition3: 0,
      ReleaseType: 1, Releaseer: 6, SkillCD: 0, SkillEffectGroupID: 0, SkillEffectType: 3, SkillHitType: 3, SkillPowder: 0, SkillRange: 1,
      SkillReleaseCondition: 0, SkillType: 2, TargetForwordDistance: 1000, TriggerRate: 1 },
  },
  buffs: {
    [G.guardDef]: buffRow({ BUFFType: 2, ClassID: G.guardDef, ContinueTime: 2, EffectType: 23, EffectParameter2: 2 + ATTR.def, EffectParameter3: 0.3, MutexRule: 1, SuperpositionUpLimit: 99 }),
    [G.guardArm]: buffRow({ BUFFType: 2, ClassID: G.guardArm, ContinueTime: 2, EffectType: 23, EffectParameter2: 2 + ATTR.arm, EffectParameter3: 0.3, MutexRule: 1, SuperpositionUpLimit: 99 }),
    [G.poison]: buffRow({ BUFFType: 5, ClassID: G.poison, ContinueTime: 3, EffectType: 18, EffectParameter1: 9, EffectParameter5: 1.5, EffectParameter7: 2, EffectParameter8: 0.1, MutexRule: 2, SuperpositionUpLimit: 1 }),
  },
};
function buffRow(r: Row): Row {
  return { BUFFType: 2, CasterBy: 2, ClassID: 0, ContinueTime: 1, EffectParameter1: 0, EffectParameter2: 0, EffectParameter3: 0, EffectParameter4: 0,
    EffectParameter5: 0, EffectParameter6: 0, EffectParameter7: 0, EffectParameter8: 0, EffectType: 0, MutexRule: 1, SuperpositionUpLimit: 0, TriggerSpan: 0, ...r };
}

const gameGear = (g?: GearBuild) => g ? [GAME_GEAR[g.item], g.amplifier && GAME_GEAR[g.amplifier]].filter(x => !!x) as { battle: number[]; stat?: number }[] : [];
/** Kỹ năng game mà pet mang vào trận do đạo cụ: [id, cấp]. Kỹ năng đạo cụ cấp 50; PRO của luật repo (REPO_GEAR_SKILLS) cấp 1. */
export function gameGearSkills(g?: GearBuild): [number, number][] {
  return [...gameGear(g).flatMap(x => x.battle.map(id => [id, 50] as [number, number])),
    ...(g && !GAME_GEAR[g.item] ? REPO_GEAR_SKILLS[g.item] ?? [] : []).map(id => [id, 1] as [number, number])];
}
/** Cộng kỹ năng chỉ số phụ (SkillType 6, PropertyChange) vào chỉ số vào trận: chỉ số += round(chỉ số × P3 + P4); id chỉ số = P2 − 2. */
export function applyGameStatSkills(kit: KitIndex, g: GearBuild | undefined, attrs: number[]) {
  const base = [...attrs];
  for (const x of gameGear(g)) {
    if (!x.stat) continue;
    const skill = kit.skill(x.stat);
    if (!skill || skill.SkillType !== 6) throw new Error(`Kỹ năng chỉ số đạo cụ ${x.stat} không có trong bộ dữ liệu`);
    for (const id of kit.effectGroup(Number(skill.SkillEffectGroupID)) ?? []) {
      const e = kit.effect(id)!;
      if (e.EffectType !== 23) throw new Error(`Hiệu ứng ${id} của kỹ năng ${x.stat} không phải PropertyChange`);
      const attr = Number(e.EffectParameter2) - 2;
      attrs[attr] += Math.round(base[attr] * (Number(e.EffectParameter3) || 0) + (Number(e.EffectParameter4) || 0));
    }
  }
  return attrs;
}

/** Đạo cụ hợp lệ theo khóa `${side}:${id}` như Unified. */
export function gearFor(units: { profile: Profile; side: 0 | 1 }[], gear: GearBySlot = {}) {
  const keys = new Set(units.map(u => `${u.side}:${u.profile.id}`));
  for (const key of Object.keys(gear)) if (!keys.has(key)) throw new Error(`Đạo cụ cho ${key} nhưng Pokémon này không có trong trận`);
  return units.map(u => { const g = gear[`${u.side}:${u.profile.id}`]; return g ? validateGear(u.profile.id, g) : undefined; });
}

/** Số nguồn Cộng hưởng mỗi phe (đếm từ đội hình vào trận, gồm cả con đã chết sau đó). */
export function resonanceSources(units: { profile: Profile; side: 0 | 1 }[]) {
  return [0, 1].map(side => units.filter(u => u.side === side && u.profile.resonant).length);
}

/**
 * Áp phần tĩnh lên attrs (chỉ số vào trận) của từng pet và trả về hooks cho phần trong trận.
 * Gọi trước khi tạo Battle; `bind` gắn Pet của lõi theo cùng thứ tự đơn vị.
 */
export function prepareRepoMechanics(units: GearUnit[], time = 0) {
  const statics: Static[] = units.map(() => ({ stats: {}, power: 0, damage: 0, reduction: [], critX: 0, tness: 0, healing: 0, notes: [] }));
  const add = (s: Static, stats: Stats) => { for (const [k, v] of Object.entries(stats)) s.stats[k as keyof Stats] = (s.stats[k as keyof Stats] ?? 0) + v; };
  const notes: string[] = [];
  units.forEach((u, i) => {
    const g = u.gear;
    if (!g) return;
    const s = statics[i], allies = units.map((v, j) => [v, j] as const).filter(([v]) => v.side === u.side);
    switch (g.item) {
      case "ITEM-01": s.healing += 0.2; break;
      case "ITEM-04": case "ITEM-06": case "ITEM-07": case "ITEM-10": case "ITEM-11": add(s, { dam: 0.12, crit: 0.12 }); break;
      case "ITEM-18": case "ITEM-19": {
        const type = g.item === "ITEM-18" ? "Cỏ" : "Độc";
        for (const [v, j] of allies) if (j === i || v.profile.types.includes(type)) {
          statics[j].power += g.item === "ITEM-18" ? 0.32 : 0.48;
          if (g.item === "ITEM-18") add(statics[j], { def: 0.32, arm: 0.32 });
        }
        if (g.item === "ITEM-19") for (const [j] of units.map((v, j) => [j, v] as const).filter(([, v]) => v.side !== u.side)) statics[j].healing -= 0.48;
        break;
      }
      case "ITEM-20": {
        const partner = allies.find(([v]) => v.profile.id === "zygarde");
        s.power += partner ? 1 : 0.5;
        if (partner) statics[partner[1]].power += 0.5;
        break;
      }
      case "ITEM-28": s.power += 0.52; add(s, { def: 0.2, arm: 0.2 }); break;
      case "ITEM-32":
        s.power += 0.48; // DAM +16% và miễn giảm DAM: kỹ năng game 20192 (REPO_GEAR_SKILLS)
        for (const [j] of units.map((v, j) => [j, v] as const).filter(([, v]) => v.side !== u.side)) statics[j].healing -= 0.48;
        break;
    }
  });
  units.forEach((u, i) => {
    const s = statics[i], a = u.attrs;
    for (const [k, v] of Object.entries(s.stats)) a[ATTR[k as keyof Stats]] = Math.round(a[ATTR[k as keyof Stats]] * (1 + v));
    a[ATTR.critX] += s.critX; a[ATTR.tness] += s.tness;
  });

  function hooks(pets: Pet[]): CoreHooks {
    const index = new Map(pets.map((p, i) => [p, i]));
    const b = pets[0]?.b;
    // Bộ sinh số riêng của luật repo (cùng thuật toán của game), gieo từ thời điểm trận; không tiêu số của game.
    const rng = new GameRng(((time >>> 0) % 131071) + 1);
    const carriers = new Map<Pet, Skill>();
    const carrier = (p: Pet) => { let c = carriers.get(p); if (!c) carriers.set(p, c = new Skill(b, G.carrier, 1, p)); return c; };
    const quick = new Map<Pet, number>(); // Thần Tốc–T: Speed đã cộng, gỡ sau lượt hành động đầu của pet
    const struck = new Set<Pet>(); // đích đã xét Bảo Vệ–T / độc ITEM-32 trong lần tung chiêu hiện tại
    const poisonAt = new Map<string, number>(); // `${chủ ITEM-32}:${kẻ tấn công}` → lượt của kẻ tấn công lúc bị độc
    const setSpeed = (p: Pet, delta: number) => { p.petAttr[ATTR.speed] += delta; p.setTime(); };
    const round = (p: Pet) => p.getPetRound();
    const timed = new Map<Pet, { until: number; attr: number; value: number }[]>();
    const powerUntil = new Map<Pet, { until: number; value: number }[]>();
    const dead = new Set<Pet>();
    let actor: Pet | undefined;
    const heal = (p: Pet, amount: number, list: Result[]) => {
      const value = Math.floor(amount * Math.max(0, 1 + (p.fightAttr[HEAL_IMPROVE] ?? 0)));
      if (value > 0 && p.isAlive()) p.changeHPResult(new Result(p.toNumber(), changeIdHP, value), list);
    };
    const addTimed = (p: Pet, attr: number, rate: number, until: number) => {
      const value = Math.round(p.petAttrBase[attr] * rate);
      p.petAttr[attr] += value;
      if (attr === ATTR.speed) p.setTime();
      const list = timed.get(p) ?? []; list.push({ until, attr, value }); timed.set(p, list);
    };
    const normal = (e: Effect) => DAMAGE_EFFECTS.has(e.config.EffectType) && (e.config.EffectParameter2 === PHYSICAL || e.config.EffectParameter2 === SPECIAL);
    return {
      onBattleStart(list) {
        pets.forEach((p, i) => {
          if (!p.isAlive()) return;
          // Hệ số hồi máu của luật repo (Đồ Ăn Thừa +20%, ITEM-19/32 của địch −48%) vào HealImprove của game: áp cho mọi hồi máu.
          if (statics[i].healing) p.fightAttr[HEAL_IMPROVE] = (p.fightAttr[HEAL_IMPROVE] ?? 0) + statics[i].healing;
          const item = units[i].gear?.item;
          if (item === "ITEM-28") list.push(...b.applyBuff(p, p, SHIELD_30, carrier(p)));
          // Thần Tốc–T (TSK-05 của Quick Claw): vào trận 40% tỉ lệ +100% Speed, kéo dài 1 lượt (không bị xóa).
          if (item === "ITEM-08" && rng.randCompare(0.4)) { const v = p.petAttrBase[ATTR.speed]; quick.set(p, v); setSpeed(p, v); }
        });
      },
      beforeCast(a) { actor = a; struck.clear(); },
      damageFactor(effect, target) {
        if (effect.config.BUFFType !== undefined) return 1; // sát thương theo lượt của buff
        let f = 1;
        const t = index.get(target);
        if (t !== undefined) {
          for (const r of statics[t].reduction) f *= r;
        }
        const src = effect.source, i = src && index.get(src);
        if (src && i !== undefined && units[i].side !== units[t ?? i].side) {
          const s = statics[i], item = units[i].gear && equipment[units[i].gear!.item as ItemId];
          let power = s.power + (powerUntil.get(src) ?? []).filter(x => x.until >= round(src)).reduce((v, x) => v + x.value, 0);
          let weakness = 1;
          if (normal(effect) && item && "power" in item && !GAME_GEAR[units[i].gear!.item]) {
            const el = effect.skill.config.Element;
            const match = "attack" in item
              ? (item.attack === "dam" ? PHYSICAL : SPECIAL) === effect.config.EffectParameter2
              : (item.elements as readonly string[]).some(n => ELEMENT(n) === el);
            if (match) {
              power += item.power;
              if ("weakness" in item && target.getElementReinforce(el) > 1) {
                const clamp = (v: number) => Math.min(2000, Math.max(500, v));
                const rate = clamp(1000 + (src.petAttr[15] ?? 0) - (target.petAttr[16] ?? 0));
                weakness = clamp(rate + 1000 * (item.weakness - 1)) / rate;
              }
            }
          }
          if (normal(effect)) f *= Math.max(0, 1 + power);
          f *= Math.max(0, 1 + s.damage) * weakness;
        }
        return f;
      },
      onHpLoss(target, effect, loss, list) {
        const src = effect?.source;
        if (!src || src !== actor || src === target) return;
        const i = index.get(src), t = index.get(target);
        if (i === undefined || t === undefined || units[i].side === units[t].side) return;
        const item = units[i].gear?.item;
        if ((item === "ITEM-05" || item === "ITEM-09") && loss > 0) heal(src, 0.3 * loss, list);
        const held = units[t].gear?.item;
        if (target.isAlive() && !struck.has(target) && (held === "ITEM-01" || held === "ITEM-32")) {
          struck.add(target);
          // Bảo Vệ–T (TSK-01, T02): mỗi đòn trúng 50% tỉ lệ +30% DEF/ARM 2 lượt, cộng dồn.
          if (held === "ITEM-01" && rng.randCompare(0.5)) list.push(...b.applyBuff(target, target, G.guardDef, carrier(target)), ...b.applyBuff(target, target, G.guardArm, carrier(target)));
          // Kén Hủy Diệt: kẻ tấn công bị Trúng độc (10% HP tối đa/lượt, 3 lượt); chờ 5 lượt (của kẻ tấn công) riêng từng kẻ tấn công.
          if (held === "ITEM-32") {
            const key = `${t}:${i}`, last = poisonAt.get(key);
            if (last === undefined || round(src) >= last + 5) { poisonAt.set(key, round(src)); list.push(...b.applyBuff(target, src, G.poison, carrier(target), true)); }
          }
        }
        if (!target.isAlive() && !dead.has(target)) {
          dead.add(target);
          if (item === "ITEM-20") {
            addTimed(src, ATTR.dam, 0.15, Infinity); addTimed(src, ATTR.crit, 0.15, Infinity);
          }
        }
      },
      afterCast(a, _skill, list) {
        actor = undefined;
        const q = quick.get(a);
        if (q !== undefined) { quick.delete(a); setSpeed(a, -q); }
        const i = index.get(a);
        if (i !== undefined && units[i].gear?.item === "ITEM-01") heal(a, 0.2 * a.petAttr[ATTR.hp], list);
      },
      onTurnStart(pet, list) {
        const i = index.get(pet);
        if (i === undefined) return;
        const r = round(pet);
        const keep = (timed.get(pet) ?? []).filter(x => { if (x.until < r) { pet.petAttr[x.attr] -= x.value; return false; } return true; });
        timed.set(pet, keep);
        const item = units[i].gear?.item;
        if (!item) return;
        if (item === "ITEM-20") addTimed(pet, ATTR.crit, 0.08, r + 3);
        if (item === "ITEM-32") addTimed(pet, ATTR.speed, 0.12, r + 1);
      },
    };
  }
  const how = (id: string) => GAME_GEAR[id as ItemId] ? `kỹ năng game ${[...GAME_GEAR[id as ItemId]!.battle, ...(GAME_GEAR[id as ItemId]!.stat ? [GAME_GEAR[id as ItemId]!.stat!] : [])].join(", ")}` : "luật repo";
  const gearNotes = units.filter(u => u.gear).map(u => `Đạo cụ ${u.profile.name} (${u.side ? "phải" : "trái"}): ${equipment[u.gear!.item].name} (${how(u.gear!.item)})` +
    `${u.gear!.amplifier ? `, ${u.gear!.amplifier} (${how(u.gear!.amplifier)})` : ""}.`);
  return { hooks, notes: [...notes, ...gearNotes] };
}

/** Phần đạo cụ chưa có trong lõi game. */
export const GEAR_NOT_APPLIED = "Đạo cụ theo kỹ năng game: ITEM-02, 12, 13, 16, 17, 25, 26, 38, 39, 40, 41, AMP-08, 09, 10 (pet mang kỹ năng đạo cụ cấp 50; kỹ năng gọi qua AdSkill ở cấp 1 như game; chỉ số phụ SkillType 6 cộng trước trận). Kỹ năng phụ Double Hit III, Draco Limit III của Energy Storage Core (ITEM-39) không tìm thấy trong client nên chưa áp. Đạo cụ còn lại theo luật repo: Kén Hủy Diệt (ITEM-32) mang PRO Machamp III của game (20192: DAM +16%, miễn giảm DAM) và gây Trúng độc cho kẻ tấn công; Lustrous Orb (ITEM-28) có khiên 30% HP tối đa (buff game 602919) đầu trận; Bảo Vệ–T của Đồ Ăn Thừa và Thần Tốc–T của Quick Claw dùng bộ sinh số riêng của luật repo; hệ số hồi máu cộng vào HealImprove của game. Chưa áp: hiệu ứng riêng của Quick Claw (có lúc +30% Speed, miễn khống chế 6 lượt) vì nguồn chưa ghi điều kiện, thời điểm và tỉ lệ.";
