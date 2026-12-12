// Cộng hưởng (Resonant Power) và đạo cụ trong lõi game. Client game 2024-09-14 không có hai cơ chế này
// (không có dữ liệu Resonant Power `123713`, mã trận không có trang bị), nên áp theo luật của repo:
// - Cộng hưởng: hồ sơ nền v1.9 §3, PvP v2.0 G8; cách tính theo Unified (config.ts resonantFactor/resonantDefenseFactor, hồ sơ tham chiếu "single").
// - Đạo cụ: equipment.md qua research/unified/equipment.ts và equipment-effects.ts.
// Quy đổi sang lõi game:
// - Chỉ số % (DAM, CRIT, DEF, ARM, Speed) cộng vào chỉ số vào trận trước khi vào trận: round(chỉ số × (1 + tổng %)).
// - Khuếch đại: +15% bạo kích = CritX +150, +15% kháng bạo = Tness +150 (tỉ lệ bạo kích game = CritX − Tness trên 1000).
// - "power" (uy lực, chỉ thành phần dùng công vật lý/đặc công) và "damage" (tăng sát thương gây) là hệ số cộng dồn của người đánh;
//   "reduction" là hệ số nhân của người nhận; nhân thêm vào mỗi lần mất máu do hiệu ứng (hook damageFactor của lõi).
// - Cộng hưởng nhân sát thương nhận của pet không Cộng hưởng với 1 + 0,5 × số nguồn Cộng hưởng phe địch (đếm từ đội hình vào trận);
//   đúng một nguồn thì Tness và Dodge gốc của pet đó × 0,5. Không áp cho buff sát thương theo lượt và Harvest (game: Sickle không qua changeHP).
import type { Profile } from "../../data";
import { equipment, validateGear, type GearBuild, type GearBySlot, type ItemId } from "../unified/equipment.ts";
import { Result, changeIdHP, type CoreHooks, type Effect, type Pet } from "./core.ts";
import { REPO_ELEMENT } from "./repo-pets.ts";

const DAMAGE_EFFECTS = new Set([1, 2, 4, 31, 44, 56, 59]);
const PHYSICAL = 4, SPECIAL = 5; // EffectParameter2: công vật lý (DAM) / đặc công (CRIT)
const ATTR = { hp: 1, dam: 2, crit: 3, def: 4, arm: 5, speed: 6, dodge: 8, critX: 9, tness: 10 } as const;
const ELEMENT = (name: string) => REPO_ELEMENT[name === "Nham" ? "Đá" : name];
const RESONANT_DEFENSE = 0.5;

type Stats = Partial<Record<"dam" | "crit" | "def" | "arm" | "speed", number>>;
export type GearUnit = { profile: Profile; side: 0 | 1; attrs: number[]; gear?: GearBuild };
type Static = { stats: Stats; power: number; damage: number; reduction: number[]; critX: number; tness: number; healing: number; notes: string[] };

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
export function prepareRepoMechanics(units: GearUnit[], options: { resonance: boolean }) {
  const sources = options.resonance ? resonanceSources(units) : [0, 0];
  const statics: Static[] = units.map(() => ({ stats: {}, power: 0, damage: 0, reduction: [], critX: 0, tness: 0, healing: 0, notes: [] }));
  const add = (s: Static, stats: Stats) => { for (const [k, v] of Object.entries(stats)) s.stats[k as keyof Stats] = (s.stats[k as keyof Stats] ?? 0) + v; };
  const notes: string[] = [];
  units.forEach((u, i) => {
    const g = u.gear;
    if (!g) return;
    const s = statics[i], allies = units.map((v, j) => [v, j] as const).filter(([v]) => v.side === u.side);
    switch (g.item) {
      case "ITEM-01": s.healing += 0.2; break;
      case "ITEM-02": case "ITEM-04": case "ITEM-06": case "ITEM-07": case "ITEM-10": case "ITEM-11": add(s, { dam: 0.12, crit: 0.12 }); break;
      case "ITEM-16": case "ITEM-41":
        add(s, g.item === "ITEM-16" ? { def: 0.36, arm: 0.36 } : { def: 0.36, crit: 0.36 }); add(s, { def: 0.3, arm: 0.3 });
        for (const [, j] of allies) statics[j].reduction.push(0.8);
        break;
      case "ITEM-17": case "ITEM-40":
        add(s, g.item === "ITEM-17" ? { crit: 0.36, speed: 0.24 } : { dam: 0.36, speed: 0.24 }); add(s, { dam: 0.16, crit: 0.16 }); break;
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
      case "ITEM-25": case "ITEM-39": s.power += 0.44; break;
      case "ITEM-26": s.power += 0.44; add(s, { crit: 0.16 }); break;
      case "ITEM-28": s.power += 0.52; add(s, { def: 0.2, arm: 0.2 }); break;
      case "ITEM-32":
        s.power += 0.48; add(s, { dam: 0.16 });
        for (const [j] of units.map((v, j) => [j, v] as const).filter(([, v]) => v.side !== u.side)) statics[j].healing -= 0.48;
        break;
      case "ITEM-38": for (const [, j] of allies) { statics[j].damage += 0.28; statics[j].reduction.push(0.72); } break;
    }
    if (g.amplifier === "AMP-08") s.critX += 150;
    if (g.amplifier === "AMP-09") s.tness += 150;
  });
  units.forEach((u, i) => {
    const s = statics[i], a = u.attrs;
    for (const [k, v] of Object.entries(s.stats)) a[ATTR[k as keyof Stats]] = Math.round(a[ATTR[k as keyof Stats]] * (1 + v));
    a[ATTR.critX] += s.critX; a[ATTR.tness] += s.tness;
    const enemy = sources[1 - u.side];
    if (enemy === 1 && !u.profile.resonant) { a[ATTR.tness] = Math.round(a[ATTR.tness] * RESONANT_DEFENSE); a[ATTR.dodge] = Math.round(a[ATTR.dodge] * RESONANT_DEFENSE); }
  });
  if (options.resonance) notes.push(`Cộng hưởng (luật repo): nguồn phe trái ${sources[0]}, phe phải ${sources[1]}; pet không Cộng hưởng nhận sát thương × (1 + 0,5 × số nguồn phe địch); đúng một nguồn thì Tness và Dodge × 0,5.`);
  else notes.push("Cộng hưởng tắt.");

  function hooks(pets: Pet[]): CoreHooks {
    const index = new Map(pets.map((p, i) => [p, i]));
    const round = (p: Pet) => p.getPetRound();
    const timed = new Map<Pet, { until: number; attr: number; value: number }[]>();
    const powerUntil = new Map<Pet, { until: number; value: number }[]>();
    const dead = new Set<Pet>();
    let actor: Pet | undefined;
    const heal = (p: Pet, amount: number, list: Result[]) => {
      const i = index.get(p)!;
      const value = Math.floor(amount * Math.max(0, 1 + statics[i].healing));
      if (value > 0 && p.isAlive()) p.changeHPResult(new Result(p.toNumber(), changeIdHP, value), list);
    };
    const addTimed = (p: Pet, attr: number, rate: number, until: number) => {
      const value = Math.round(p.petAttrBase[attr] * rate);
      p.petAttr[attr] += value;
      const list = timed.get(p) ?? []; list.push({ until, attr, value }); timed.set(p, list);
    };
    const normal = (e: Effect) => DAMAGE_EFFECTS.has(e.config.EffectType) && (e.config.EffectParameter2 === PHYSICAL || e.config.EffectParameter2 === SPECIAL);
    return {
      beforeCast(a) { actor = a; },
      damageFactor(effect, target) {
        if (effect.config.BUFFType !== undefined) return 1; // sát thương theo lượt của buff
        let f = 1;
        const t = index.get(target);
        if (t !== undefined) {
          const enemy = sources[1 - units[t].side];
          if (enemy && !units[t].profile.resonant) f *= 1 + 0.5 * enemy;
          for (const r of statics[t].reduction) f *= r;
        }
        const src = effect.source, i = src && index.get(src);
        if (src && i !== undefined && units[i].side !== units[t ?? i].side) {
          const s = statics[i], item = units[i].gear && equipment[units[i].gear!.item as ItemId];
          let power = s.power + (powerUntil.get(src) ?? []).filter(x => x.until >= round(src)).reduce((v, x) => v + x.value, 0);
          let weakness = 1;
          if (normal(effect) && item && "power" in item) {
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
        if (!target.isAlive() && !dead.has(target)) {
          dead.add(target);
          if (item === "ITEM-20" || item === "ITEM-25" || item === "ITEM-38") {
            addTimed(src, ATTR.dam, 0.15, Infinity); addTimed(src, ATTR.crit, 0.15, Infinity);
          }
        }
      },
      afterCast(a, _skill, list) {
        actor = undefined;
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
        if ((item === "ITEM-12" || item === "ITEM-13") && r % 3 === 0) {
          heal(pet, 0.4 * pet.petAttr[ATTR.hp], list);
          const l = powerUntil.get(pet) ?? []; l.push({ until: r + 1, value: 0.44 }); powerUntil.set(pet, l);
        }
        if (item === "ITEM-26" && r <= 2 && !powerUntil.has(pet)) powerUntil.set(pet, [{ until: 2, value: 0.44 }]);
        const pro: Stats | undefined = item === "ITEM-39" ? { dam: 0.08, crit: 0.08 } : item === "ITEM-25" || item === "ITEM-12" || item === "ITEM-38" ? { dam: 0.08 }
          : item === "ITEM-13" || item === "ITEM-20" || item === "ITEM-26" ? { crit: 0.08 } : undefined;
        if (pro) for (const [k, v] of Object.entries(pro)) addTimed(pet, ATTR[k as keyof Stats], v, r + 3);
        if (item === "ITEM-32") addTimed(pet, ATTR.speed, 0.12, r + 1);
      },
    };
  }
  const gearNotes = units.filter(u => u.gear).map(u => `Đạo cụ ${u.profile.name} (${u.side ? "phải" : "trái"}): ${equipment[u.gear!.item].name}${u.gear!.amplifier ? " + " + u.gear!.amplifier : ""}.`);
  return { hooks, notes: [...notes, ...gearNotes], sources };
}

/** Phần đạo cụ của repo chưa có trong lõi game. */
export const GEAR_NOT_APPLIED = "Đạo cụ chưa áp trong lõi game: Quick Claw (40% Speed lượt đầu), Holy Body của Đá C.H (ITEM-12/13), khiên 30% của Lustrous Orb (ITEM-28), miễn giảm chỉ số (ITEM-26/32), hút máu sau bạo kích DAM của Corviknight (ITEM-38), mở rộng của Energy Storage Core (ITEM-39), Guard-T của Đồ Ăn Thừa, tăng uy lực theo bạo kích của Zygarde Cube (ITEM-25), kỹ năng đạo cụ ACT-01/03, khuếch đại AMP-10 (né bạo kích); hệ số hồi máu chỉ áp cho hồi máu của đạo cụ, không áp cho hồi máu của kỹ năng game.";
