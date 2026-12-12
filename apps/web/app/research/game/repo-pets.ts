// Pet chỉ có trong repo (không có trong client game 2024-09-14) chạy trong lõi trận của game.
// Kỹ năng, hiệu ứng, buff và AI được viết thành hàng cấu hình theo định dạng của game (id ở dải trống của bộ dữ liệu),
// để sát thương, trúng, bạo kích, khắc hệ, Nộ, hồi chiêu và thời hạn buff đi qua đúng mã của game.
// Phần luật repo không có loại hiệu ứng game tương ứng (kích hoạt khi mất máu, khi đồng minh Rồng tới lượt…) gắn qua CoreHooks.
// Số liệu theo repo: uy lực → P3 = uy lực/50, P4 = 15 × uy lực (game-derived-profiles.json, rules.powerToComponent);
// tham số Archaludon trong research-model.ts (archaludonDragonGrowth, chargeRetaliation). Giả định ghi trong REPORT.md.
import { Result, Skill, changeIdHP, type Battle, type CoreHooks, type Effect, type Pet, type PetSpec } from "./core.ts";
import type { GameKit, Row } from "./kit.ts";

export const REPO_ELEMENT: Record<string, number> = {
  "Thường": 2, "Đánh": 3, "Bay": 4, "Độc": 5, "Đất": 6, "Đá": 7, "Sâu": 8, "Hồn": 9, "Thép": 10, "Lửa": 11, "Nước": 12,
  "Cỏ": 13, "Điện": 14, "Siêu": 15, "Băng": 16, "Rồng": 17, "Ác": 18, "Yêu": 19, "∞": 21,
};
const DRAGON = 17;
const ALL_ELEMENTS = 62; // P1.ElementTotal: tăng/giảm sát thương mọi hệ
const AP_MAX = 99999;

export type RepoStats = { hp: number; dam: number; crit: number; def: number; arm: number; speed: number;
  hit: number; dodge: number; critX: number; tness: number };
export type RepoPetDefinition = { id: string; aiId: number; types: string[]; kit: Partial<GameKit>; skills: number[];
  spec(stats: RepoStats): PetSpec; hooks(battle: Battle, pets: Pet[]): CoreHooks };

// ---- Hàng cấu hình ----
// Mẫu theo kỹ năng 235221 / 235220 của game: chỉ đổi trường cần thiết.
function skillRow(o: { element: number; cd: number; aoe: boolean; group: number; ult?: boolean; support?: boolean; melee?: boolean }): Row {
  return {
    AttackDistance: o.melee ? 2 : 1, CastTime: o.ult ? 1200 : 0, ConsumeParameter1: o.ult ? 1000 : 0, ConsumeParameter2: 0,
    ConsumeType: o.ult ? 1 : 4, DamageType: o.support ? 3 : 1, Element: o.element, ExtraHitRate: 0, FightPowerPara: 0,
    HitRange: o.aoe ? 7 : 1, InitCD: 0, PublicCDTime: 0, ReleaseCondition1: 0, ReleaseCondition2: 0, ReleaseCondition3: 0,
    ReleaseType: o.ult ? 2 : 1, Releaseer: 1, SkillCD: o.cd, SkillEffectGroupID: o.group, SkillEffectType: o.support ? 3 : 1,
    SkillHitType: 3, SkillPowder: 0, SkillRange: o.aoe ? 2 : 1, SkillReleaseCondition: 0, SkillType: o.ult ? 4 : 1,
    TargetForwordDistance: 1000, TriggerRate: 1,
  };
}
const single = { SkillSelfXTarget: 3, TargetNumber: 1, TargetParameter1: 1, TargetParameter2: 0, TargetParameter3: 1 };
const allEnemies = { SkillSelfXTarget: 1, TargetNumber: 3, TargetParameter1: 1, TargetParameter2: 7, TargetParameter3: 2 };
const self = { SkillSelfXTarget: 1, TargetNumber: 1, TargetParameter1: 3, TargetParameter2: 0, TargetParameter3: 2 };
const alliesOfElement = (element: number) => ({ SkillSelfXTarget: 1, TargetNumber: 3, TargetParameter1: 2, TargetParameter2: 18 + element, TargetParameter3: 2 });
// Thành phần sát thương CRIT (đặc công, SpeAttackX − SpeDefense) theo uy lực repo.
const critDamage = (power: number, target: Row): Row => ({ EffectType: 1, EffectParameter1: 2, EffectParameter2: 5,
  EffectParameter3: power / 50, EffectParameter4: 15 * power, EffectParameter5: 1.5, SkillHitType: 2, ...target });
const harvest = (ratio: number, target: Row): Row => ({ EffectType: 7, EffectParameter2: 3, EffectParameter3: ratio, EffectParameter5: 1, SkillHitType: 2, ...target });
const xbuff = (buffId: number, target: Row): Row => ({ EffectType: 24, EffectParameter8: buffId, SkillHitType: 5, ...target });
// Hàng của game luôn có đủ EffectParameter1–8 (0 khác nil: ví dụ EffectParameter5 có mặt thì có lượt bạo kích).
const ZERO_PARAMS: Row = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => ["EffectParameter" + i, 0]));
// Buff: thời hạn theo lượt của mục tiêu (game gỡ sau hành động thứ ContinueTime); 999 = cả trận.
function buffRow(effectType: number, p: Row, o: { time: number; stack?: number; mutex?: number; type?: number }): Row {
  return { BUFFType: o.type ?? 2, CasterBy: 2, ClassID: 0, ContinueTime: o.time, EffectType: effectType, MutexRule: o.mutex ?? 0,
    SuperpositionUpLimit: o.stack ?? 0, TriggerSpan: 0, ...ZERO_PARAMS, ...p };
}
// PropertyChange theo PetAttr: P2 = chỉ số + 2; giá trị = chỉ số gốc × P3 + P4.
const ATTR = { SpeAttackX: 3, PhyDefense: 4, SpeDefense: 5, Speed: 6, Tness: 10 } as const;
const property = (attr: number, rate: number, flat = 0) => ({ EffectParameter2: attr + 2, EffectParameter3: rate, EffectParameter4: flat });

// ---- Archaludon ----
const S = { shot: 970001, cheer: 970002, swipe: 970003, flash: 970004, depletion: 970005, carrier: 970099 } as const;
const B = { heavy: 690001, spotlight: 690002, swipeDamage: 690003, swipeReduction: 690004, flash: 690005,
  chargeCrit: 690006, chargeSpeed: 690007, staticCollector: 690008, firmDef: 690009, firmArm: 690010,
  growthCrit: 690011, growthSpeed: 690012 } as const;
const AI_ID = 99001;

function archaludonKit(): Partial<GameKit> {
  const el = REPO_ELEMENT;
  const skills: Record<string, Row> = {
    [S.shot]: skillRow({ element: el["Điện"], cd: 0, aoe: false, group: S.shot }),
    [S.cheer]: skillRow({ element: el["Rồng"], cd: 4, aoe: true, group: S.cheer, support: true }),
    [S.swipe]: skillRow({ element: el["Rồng"], cd: 4, aoe: true, group: S.swipe, melee: true }),
    [S.flash]: skillRow({ element: el["Thép"], cd: 0, aoe: false, group: S.flash, ult: true }),
    [S.depletion]: skillRow({ element: el["Rồng"], cd: 3, aoe: false, group: S.depletion }),
    [S.carrier]: { ...skillRow({ element: el["Rồng"], cd: 0, aoe: false, group: 0, support: true }), SkillType: 2 },
  };
  const groups: Record<number, Row[]> = {
    // Electro Shot: Điện 80 CRIT + Harvest 15% HP tối đa của đích (game: Sickle, bị miễn bởi miễn nhiễm Sickle).
    [S.shot]: [critDamage(80, single), harvest(0.15, single)],
    // Dragon Cheer: Giáp nặng cho đồng minh Rồng (game: LifeProtection, mỗi đòn tối đa 25% HP tối đa), khiêu khích (Sneer).
    // Trạng thái Charge (kích hoạt khi mất máu) gắn qua hook.
    [S.cheer]: [xbuff(B.heavy, alliesOfElement(DRAGON)), xbuff(B.spotlight, self)],
    // Breaking Swipe: Rồng 70 CRIT toàn địch; đồng minh Rồng +50% sát thương, nhận −20% sát thương trong 3 lượt; phản 60% qua hook.
    [S.swipe]: [critDamage(70, allEnemies), xbuff(B.swipeDamage, alliesOfElement(DRAGON)), xbuff(B.swipeReduction, alliesOfElement(DRAGON))],
    // Flash Cannon (tuyệt kỹ): Thép 180 CRIT; tự mất máu và buff đồng minh Rồng qua hook.
    [S.flash]: [critDamage(180, single)],
    // G-Max Depletion: Rồng 80 CRIT, làm mới hồi chiêu (ClearCD) và đầy AP để hành động tiếp (như hiệu ứng 11480 của game).
    [S.depletion]: [critDamage(80, single), { EffectType: 52, SkillHitType: 5, ...self },
      { EffectType: 23, ...property(0, 0), EffectParameter2: 23, EffectParameter4: AP_MAX, SkillHitType: 5, ...self }],
  };
  const effects: Record<string, Row> = {}, effectGroups: Record<string, number[]> = {};
  let next = 980001;
  for (const [group, rows] of Object.entries(groups)) {
    effectGroups[group] = rows.map((row, i) => {
      const id = next++;
      effects[id] = { EffectDelay: 100 * (i + 1), EffectGroupID: Number(group), ExtraCritXRate: 0, ExtraHitRate: 0, ...ZERO_PARAMS, TargetParameter2: 0, ...row };
      return id;
    });
  }
  const buffs: Record<string, Row> = {
    [B.heavy]: buffRow(18, { EffectParameter1: 28, EffectParameter7: 2, EffectParameter8: 0.25 }, { time: 1, mutex: 2, type: 7 }),
    [B.spotlight]: buffRow(18, { EffectParameter1: 17 }, { time: 1, mutex: 2, type: 7 }),
    [B.swipeDamage]: buffRow(21, { EffectParameter1: ALL_ELEMENTS, EffectParameter3: 0.5 }, { time: 3, mutex: 2 }),
    [B.swipeReduction]: buffRow(28, { EffectParameter1: ALL_ELEMENTS, EffectParameter3: 0.8 }, { time: 3, mutex: 2 }),
    [B.flash]: buffRow(21, { EffectParameter1: ALL_ELEMENTS, EffectParameter3: 1 }, { time: 999, mutex: 2 }),
    [B.chargeCrit]: buffRow(23, property(ATTR.SpeAttackX, 0.2), { time: 999, stack: 999 }),
    [B.chargeSpeed]: buffRow(23, property(ATTR.Speed, 0.1), { time: 999, stack: 999 }),
    [B.staticCollector]: buffRow(23, property(ATTR.Tness, 0, 100), { time: 999, stack: 6 }),
    [B.firmDef]: buffRow(23, property(ATTR.PhyDefense, 0.1), { time: 1, mutex: 2 }),
    [B.firmArm]: buffRow(23, property(ATTR.SpeDefense, 0.1), { time: 1, mutex: 2 }),
    [B.growthCrit]: buffRow(23, property(ATTR.SpeAttackX, 0.1), { time: 999, stack: 999 }),
    [B.growthSpeed]: buffRow(23, property(ATTR.Speed, 0.1), { time: 999, stack: 999 }),
  };
  for (const [id, row] of Object.entries(buffs)) row.ClassID = Number(id);
  // AI theo định dạng AIConfig: tuyệt kỹ khi MP ≥ 1000, rồi các chiêu hồi chiêu, cuối cùng đòn thường.
  const order = [S.flash, S.depletion, S.swipe, S.cheer, S.shot];
  const ai: Record<string, Row> = {};
  order.forEach((skill, i) => {
    ai[AI_ID + i] = { StrategyAction1Type: 1, StrategyAction1Parameter1: skill, StrategyAction1PriorityX: 10 * i, StrategyAction1Rate: 100,
      ...(skill === S.flash ? { StrategyEXECondition1Type: 1, StrategyEXECondition1CompareType: 4, StrategyEXECondition1CompareParameter1: 1000 } : {}) };
  });
  return { skills, effects, effectGroups, buffs, ai, aiLists: { [AI_ID]: order.map((_, i) => AI_ID + i) } };
}

function archaludonHooks(b: Battle, arches: Pet[]): CoreHooks {
  const isArch = (p: Pet) => arches.includes(p);
  const side = (p: Pet) => (p.option < 10 ? b.attacker : b.defender);
  const allies = (p: Pet) => side(p).filter(v => v && v.isAlive());
  const sameSide = (a: Pet, c: Pet) => (a.option < 10) === (c.option < 10);
  const dragon = (p: Pet) => p.isElement(DRAGON);
  const carriers = new Map<Pet, Skill>();
  const carrier = (p: Pet) => { let s = carriers.get(p); if (!s) carriers.set(p, s = new Skill(b, S.carrier, 50, p)); return s; };
  const give = (list: Result[], source: Pet, target: Pet, ...ids: number[]) => { for (const id of ids) list.push(...b.applyBuff(source, target, id, carrier(source))); };
  const chargeRound = new Map<Pet, number>(), reflectUntil = new Map<Pet, number>();
  let actor: Pet | undefined, dealt = 0, harmed = false;
  const hitArches = new Set<Pet>();
  return {
    beforeCast(a) { actor = a; dealt = 0; harmed = false; hitArches.clear(); },
    onHpLoss(target, effect, loss, list) {
      const source = effect?.source;
      const direct = !!source && source === actor && source !== target && !sameSide(source, target);
      if (!direct) return;
      harmed = true; dealt += loss;
      if (!isArch(target)) return;
      hitArches.add(target);
      // Charge: trong lượt sau Dragon Cheer, mỗi thành phần làm Archaludon mất máu cho đồng minh Rồng +20% CRIT, +10% Speed (cộng dồn).
      if (chargeRound.get(target) === target.getPetRound()) for (const v of allies(target).filter(dragon)) give(list, target, v, B.chargeCrit, B.chargeSpeed);
      // Swipe: phản 60% máu đã mất về kẻ đánh, nhân hệ số giảm sát thương nhận vào của kẻ đánh.
      if ((reflectUntil.get(target) ?? -1) >= target.getPetRound() && source.isAlive()) {
        const value = Math.floor(loss * 0.6 * (source.damageDerate[ALL_ELEMENTS] ?? 1));
        if (value > 0) source.changeHPResult(new Result(source.toNumber(), changeIdHP, -value), list);
      }
    },
    afterCast(a, skill, list) {
      actor = undefined;
      if (isArch(a)) {
        const round = a.getPetRound();
        if (skill.id === S.cheer) chargeRound.set(a, round);
        if (skill.id === S.swipe) reflectUntil.set(a, round + 3);
        if (skill.id === S.depletion) skill.lastActive = round;
        if (skill.id === S.flash && dealt > 0 && a.isAlive()) {
          a.changeHPResult(new Result(a.toNumber(), changeIdHP, -Math.floor(dealt)), list);
          for (const v of allies(a).filter(v => v !== a && dragon(v))) give(list, a, v, B.flash);
        }
      }
      // Năng lượng Flash bị dùng hết khi một con Rồng cùng phe tung chiêu sát thương khác.
      if (dragon(a) && skill.config.SkillEffectType === 1 && !(isArch(a) && skill.id === S.flash && dealt > 0)) {
        for (const v of allies(a)) list.push(...b.removeBuff(v, B.flash));
      }
      // Static Collector: Archaludon đánh trúng hoặc bị đánh trúng → mọi đồng minh +100 Tness (giảm 10% tỉ lệ bạo kích nhận), tối đa 6 tầng.
      const collectors = new Set<Pet>(hitArches);
      if (isArch(a) && harmed) collectors.add(a);
      for (const arch of collectors) if (arch.isAlive()) for (const v of allies(arch)) give(list, arch, v, B.staticCollector);
      // Firm: khi phe địch gây sát thương, đồng minh của Archaludon +10% DEF/ARM trong 1 lượt.
      if (harmed) for (const arch of arches.filter(p => p.isAlive() && !sameSide(p, a))) for (const v of allies(arch)) give(list, arch, v, B.firmDef, B.firmArm);
    },
    onTurnStart(pet, list) {
      if (!dragon(pet) || !pet.isAlive()) return;
      for (const arch of arches.filter(p => p !== pet && p.isAlive() && sameSide(p, pet))) give(list, arch, arch, B.growthCrit, B.growthSpeed);
    },
  };
}

export const repoPets: Record<string, RepoPetDefinition> = {
  archaludon: {
    id: "archaludon", aiId: AI_ID, types: ["Thép", "Rồng"], kit: archaludonKit(),
    skills: [S.shot, S.cheer, S.swipe, S.flash, S.depletion],
    spec(stats) {
      const element = REPO_ELEMENT["Thép"] + 100 * REPO_ELEMENT["Rồng"];
      const attrs = [0, stats.hp, stats.dam, stats.crit, stats.def, stats.arm, stats.speed, stats.hit, stats.dodge, stats.critX, stats.tness, element, AI_ID, 0];
      for (let i = attrs.length; i <= 18; i++) attrs[i] = 0;
      attrs[19] = 0; attrs[20] = 1;
      return { attrs, skills: this.skills.map(id => [id, 50] as [number, number]) };
    },
    hooks: archaludonHooks,
  },
};

export function combineHooks(list: CoreHooks[]): CoreHooks | undefined {
  if (!list.length) return undefined;
  if (list.length === 1) return list[0];
  return {
    beforeCast: (a, s) => { for (const h of list) h.beforeCast?.(a, s); },
    afterCast: (a, s, r) => { for (const h of list) h.afterCast?.(a, s, r); },
    onHpLoss: (t, e, l, r) => { for (const h of list) h.onHpLoss?.(t, e as Effect, l, r); },
    onTurnStart: (p, r) => { for (const h of list) h.onTurnStart?.(p, r); },
    onBattleStart: r => { for (const h of list) h.onBattleStart?.(r); },
    damageFactor: list.some(h => h.damageFactor) ? (e, t) => list.reduce((f, h) => f * (h.damageFactor?.(e, t) ?? 1), 1) : undefined,
  };
}
