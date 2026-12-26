// Cơ chế của các dạng Cộng hưởng mới (Necrozma Nhật thực, Nguyệt thực, Ultra; Unova Kyurem) theo ảnh trong game 26/12/2026
// (data/game/2026-12-26/new-forms.json). Client 2024-09-14 chưa có các dạng này: pet vẫn chạy bộ kỹ năng cũ của client (uy lực chiêu không đổi),
// phần mới viết thành buff theo định dạng game và gắn qua CoreHooks. Chỉ bật khi hồ sơ có `form`.
// Giảm sát thương nhân dồn, tăng sát thương cộng dồn, thời hạn theo lượt của pet mang buff: như mã client.
// Giả định và phần chưa mô phỏng: NEW_FORM_NOTES.
import type { Profile } from "../../data";
import { Skill, Result, changeIdHP, type Battle, type CoreHooks, type Pet } from "./core.ts";
import type { GameKit, Row } from "./kit.ts";
import { PROFILE_PROS } from "./pros.ts";

const SUN = "necrozma-sun", MOON = "necrozma-moon", ULTRA = "mega-necrozma", UNOVA = "unova-kyurem", BLACK = "black-kyurem", WHITE = "white-kyurem";
const ATTR = { hp: 1, dam: 2, crit: 3, def: 4, arm: 5, speed: 6, dodge: 8, tness: 10, weakUp: 15 } as const;
const HP = 1, MP = 2, AP = 3, HP_RATE = 10, AP_MAX = 99999, ALL = 62, EL = { fire: 51, electric: 54, ice: 56 } as const;
const ICE = 16, DRAGON = 17;
/** Loại buff của game: 2 có lợi (xóa/cướp được), 3 bất lợi, 4 khống chế, 7 không thể xóa, 8 Hồn Hộ Vệ, 9 hộ thuẫn. */
const T = { good: 2, bad: 3, control: 4, fixed: 7, guard: 8, shield: 9 } as const;
const CARRIER = 970299;
/** Kỹ năng client cấp Diamond Dust (Tinh Thể Băng) mỗi đầu lượt cho pet mang nó. */
const DIAMOND_DUST = 234315;
/** Buff client +15% DAM/CRIT cho Unova khi pet Rồng tới lượt; dạng mới là +10%. */
const DRAGON_STACK = [603310, 603311] as const;
/** Kỹ năng client làm mới hồi chiêu của Mega Necrozma khi có pet gục; dạng mới không còn. */
const RESET_CD = 226516;

const PARAMS: Row = Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => ["EffectParameter" + i, 0]));
const row = (type: number, effect: number, time: number, p: Row): Row =>
  ({ BUFFType: type, CasterBy: 2, ClassID: 0, ContinueTime: time, EffectType: effect, MutexRule: 2, SuperpositionUpLimit: 0, TriggerSpan: 0, ...PARAMS, ...p });
const stat = (attr: number, rate: number, flat = 0): Row => ({ EffectParameter2: attr + 2, EffectParameter3: rate, EffectParameter4: flat });
const dealt = (rate: number): Row => ({ EffectParameter1: ALL, EffectParameter3: rate });
const taken = (rate: number, element: number = ALL): Row => ({ EffectParameter1: element, EffectParameter3: rate });
const FOREVER = 999, PROP = 23, DEAL = 21, TAKE = 28, IMMUNE = 27;

const B = {
  sunDam: 691001, sunCrit: 691002, sunCut: 691003, sunIce: 691004, sunFire: 691005, sunElectric: 691006,
  sunSelf: 691007, sunPower: 691008, sunArmor: 691009, noSickle: 691010, duskShield: 691011, duskDam: 691012,
  sunCutDef: 691013, sunCutArm: 691014, sunCutSpeed: 691015, sunBreakDef: 691016, sunBreakArm: 691017,
  moonCut: 691021, moonDodge: 691022, moonDam: 691023, moonCrit: 691024, moonSelf: 691025, moonPower: 691026, moonArmor: 691027, dawn: 691028,
  moonSlow: 691029, moonCutDam: 691030, moonCutCrit: 691031, moonCutDodge: 691032, falter: 691033, moonBreakDef: 691034, moonBreakArm: 691035,
  ultraCut: 691041, radiance: 691042, ultraBreakDef: 691043, ultraBreakArm: 691044,
  kinPower: 691051, kinCut: 691052, triHp: 691053, triDam: 691054, triCrit: 691055, linkBlack: 691056, linkWhite: 691057,
  volt: 691058, sheerDam: 691059, sheerCrit: 691060,
  nodie: 691061, noCrit: 691062, yinYang: 691063, frostHp: 691064, frostDef: 691065, frostArm: 691066,
} as const;
const ROWS: Record<number, Row> = {
  [B.sunDam]: row(T.fixed, PROP, FOREVER, stat(ATTR.dam, 0.5)), [B.sunCrit]: row(T.fixed, PROP, FOREVER, stat(ATTR.crit, 0.5)),
  [B.sunCut]: row(T.fixed, TAKE, FOREVER, taken(0.6)), [B.sunIce]: row(T.fixed, TAKE, FOREVER, taken(0.6, EL.ice)),
  [B.sunFire]: row(T.fixed, TAKE, FOREVER, taken(0.6, EL.fire)), [B.sunElectric]: row(T.fixed, TAKE, FOREVER, taken(0.6, EL.electric)),
  [B.sunSelf]: row(T.fixed, PROP, FOREVER, stat(ATTR.dam, 0.15)), [B.sunPower]: row(T.fixed, DEAL, FOREVER, dealt(0.6)), [B.sunArmor]: row(T.fixed, TAKE, FOREVER, taken(0.35)),
  [B.noSickle]: row(T.fixed, IMMUNE, 3, { EffectParameter2: 32 }),
  [B.duskShield]: row(T.shield, 11, 2, { EffectParameter1: ALL, EffectParameter2: 3, EffectParameter3: 0.2 }), [B.duskDam]: row(T.good, PROP, 2, stat(ATTR.dam, 0.2)),
  [B.sunCutDef]: row(T.good, PROP, 3, stat(ATTR.def, 0.08)), [B.sunCutArm]: row(T.good, PROP, 3, stat(ATTR.arm, 0.08)), [B.sunCutSpeed]: row(T.good, PROP, 3, stat(ATTR.speed, 0.03)),
  [B.sunBreakDef]: row(T.bad, PROP, 3, stat(ATTR.def, -0.25)), [B.sunBreakArm]: row(T.bad, PROP, 3, stat(ATTR.arm, -0.25)),
  [B.moonCut]: row(T.fixed, TAKE, FOREVER, taken(0.7)), [B.moonDodge]: row(T.fixed, PROP, FOREVER, stat(ATTR.dodge, 0, 280)),
  [B.moonDam]: row(T.fixed, PROP, FOREVER, stat(ATTR.dam, 0.35)), [B.moonCrit]: row(T.fixed, PROP, FOREVER, stat(ATTR.crit, 0.35)),
  [B.moonSelf]: row(T.fixed, PROP, FOREVER, stat(ATTR.crit, 0.15)), [B.moonPower]: row(T.fixed, DEAL, FOREVER, dealt(0.6)), [B.moonArmor]: row(T.fixed, TAKE, FOREVER, taken(0.4)),
  [B.dawn]: row(T.good, DEAL, 2, dealt(0.2)), [B.moonSlow]: row(T.bad, PROP, 3, stat(ATTR.speed, -0.4)),
  [B.moonCutDam]: row(T.good, PROP, 3, stat(ATTR.dam, 0.08)), [B.moonCutCrit]: row(T.good, PROP, 3, stat(ATTR.crit, 0.08)), [B.moonCutDodge]: row(T.good, PROP, 3, stat(ATTR.dodge, 0, 30)),
  // Mất lượt kế tiếp = Choáng 1 lượt (như buff 600012 của game).
  [B.falter]: { ...row(T.control, 18, 1, { EffectParameter1: 3 }), MutexRule: 3, ClassID: 111 },
  [B.moonBreakDef]: row(T.bad, PROP, 3, stat(ATTR.def, -0.19)), [B.moonBreakArm]: row(T.bad, PROP, 3, stat(ATTR.arm, -0.19)),
  [B.ultraCut]: row(T.fixed, TAKE, FOREVER, taken(0.85)), [B.radiance]: row(T.good, DEAL, 2, dealt(0.2)),
  [B.ultraBreakDef]: row(T.bad, PROP, 3, stat(ATTR.def, -0.11)), [B.ultraBreakArm]: row(T.bad, PROP, 3, stat(ATTR.arm, -0.11)),
  [B.kinPower]: row(T.fixed, DEAL, FOREVER, dealt(0.3)), [B.kinCut]: row(T.fixed, TAKE, FOREVER, taken(0.8)),
  [B.triHp]: row(T.fixed, PROP, FOREVER, stat(ATTR.hp, 0.15)), [B.triDam]: row(T.fixed, PROP, FOREVER, stat(ATTR.dam, 0.2)), [B.triCrit]: row(T.fixed, PROP, FOREVER, stat(ATTR.crit, 0.2)),
  [B.linkBlack]: row(T.fixed, DEAL, 2, dealt(0.25)), [B.linkWhite]: row(T.fixed, TAKE, 2, taken(0.82)),
  [B.volt]: row(T.good, DEAL, 3, dealt(0.25)), [B.sheerDam]: row(T.bad, PROP, 3, stat(ATTR.dam, -0.2)), [B.sheerCrit]: row(T.bad, PROP, 3, stat(ATTR.crit, -0.2)),
  [B.nodie]: row(T.fixed, 37, FOREVER, { EffectParameter2: 21, EffectParameter4: 1 }), [B.noCrit]: row(T.fixed, IMMUNE, FOREVER, { EffectParameter2: 11 }),
  [B.yinYang]: row(T.fixed, PROP, FOREVER, stat(ATTR.dodge, 0, 100)),
  [B.frostHp]: row(T.fixed, PROP, FOREVER, stat(ATTR.hp, 0.15)), [B.frostDef]: row(T.fixed, PROP, FOREVER, stat(ATTR.def, 0.2)), [B.frostArm]: row(T.fixed, PROP, FOREVER, stat(ATTR.arm, 0.2)),
};
for (const [id, r] of Object.entries(ROWS)) if (!r.ClassID) r.ClassID = Number(id);
/** Buff mới (id ở dải trống của bộ dữ liệu game). */
export const NEW_FORM_KIT: Partial<GameKit> = { buffs: ROWS as unknown as GameKit["buffs"], skills: { [CARRIER]: {
  AttackDistance: 1, CastTime: 0, ConsumeParameter1: 0, ConsumeParameter2: 0, ConsumeType: 4, DamageType: 3, Element: 1, ExtraHitRate: 0, FightPowerPara: 0,
  HitRange: 7, InitCD: 0, PublicCDTime: 0, ReleaseCondition1: 0, ReleaseCondition2: 0, ReleaseCondition3: 0, ReleaseType: 1, Releaseer: 1, SkillCD: 0,
  SkillEffectGroupID: 0, SkillEffectType: 3, SkillHitType: 3, SkillPowder: 0, SkillRange: 1, SkillReleaseCondition: 0, SkillType: 2, TargetForwordDistance: 1000, TriggerRate: 1,
} } as unknown as GameKit["skills"] };

/** Pro 4 của Unova chỉ chọn một trong hai. */
export const UNOVA_X = ["Con Rồng Cuối Cùng X", "Băng Nguyên Thủy X"] as const;
const UNOVA_PROS = ["Rồng Hoàn Hảo", "Cướp Đoạt Băng Giá", "Âm Dương"] as const;
export const NEW_FORM_NOTES: Record<string, string> = {
  [SUN]: "Nhật thực CH: −25% DEF/ARM của Nộ tính 3 lượt (ảnh không ghi thời hạn); buff cướp được lấy trước khi Nộ xóa buff của mục tiêu.",
  [MOON]: "Nguyệt thực CH: −19% DEF/ARM của Nộ tính 3 lượt (ảnh không ghi thời hạn); mất lượt tính là Choáng 1 lượt nên bị miễn khống chế chặn.",
  [ULTRA]: "Ultra CH: −11% DEF/ARM của Nộ tính 3 lượt (ảnh không ghi thời hạn); +20% uy lực khi địch gục làm mới, không cộng dồn; sân Rồng không bị xóa.",
  [UNOVA]: "Unova CH chưa tính: mức tăng bạo kích của Outrage Blade và mức tăng điểm hành động của Nộ (ảnh không ghi số). Pro 1 tính ngưỡng 50% HP; Âm Dương chép các Pro thường của Black/White; Lực Chiến so bằng tổng chỉ số vào trận quy đổi.",
};

export type FormUnit = { profile: Profile; side: 0 | 1; attrs: number[] };
const isForm = (u: FormUnit, id?: string) => !!u.profile.form && (id === undefined ? u.profile.id in NEW_FORM_NOTES : u.profile.id === id);
const kinOf = (units: readonly FormUnit[], u: FormUnit) => units.filter(x => x.side === u.side && (x.profile.id === BLACK || x.profile.id === WHITE));
/** Kỹ năng client gắn thêm lúc vào trận: Black/White cùng đội Unova mới có Diamond Dust. */
export function newFormSkills(units: readonly FormUnit[], u: FormUnit): [number, number][] {
  const unova = units.some(x => x.side === u.side && isForm(x, UNOVA));
  return unova && (u.profile.id === BLACK || u.profile.id === WHITE) ? [[DIAMOND_DUST, 50]] : [];
}
/** Pro của dạng mới: tên Pro chạy bằng hook, và tên Pro thường chép từ Black/White đồng minh (Âm Dương). */
export function newFormPros(units: readonly FormUnit[], u: FormUnit, xPro: string = UNOVA_X[0]): { own: string[]; copied: string[] } {
  if (!isForm(u, UNOVA)) return { own: [], copied: [] };
  return { own: [...UNOVA_PROS, xPro], copied: [...new Set(kinOf(units, u).flatMap(k => PROFILE_PROS[k.profile.id] ?? []))].filter(name => !name.endsWith(" X")) };
}

/** Hook của các dạng mới, hoặc undefined khi trận không có dạng mới nào. `pets` cùng thứ tự với `units`; `xPro`: Pro 4 của Unova. */
export function newFormHooks(b: Battle, units: readonly FormUnit[], pets: Pet[], pro: boolean, xPro: string = UNOVA_X[0]): CoreHooks | undefined {
  if (!units.some(u => isForm(u))) return undefined;
  const unit = new Map(pets.map((p, i) => [p, units[i]]));
  const form = (p: Pet) => (isForm(unit.get(p)!) ? unit.get(p)!.profile.id : "");
  const team = (p: Pet) => pets.filter(q => unit.get(q)!.side === unit.get(p)!.side && q.isAlive());
  const foes = (p: Pet) => pets.filter(q => unit.get(q)!.side !== unit.get(p)!.side && q.isAlive());
  const carriers = new Map<Pet, Skill>();
  const carrier = (p: Pet) => { let s = carriers.get(p); if (!s) carriers.set(p, s = new Skill(b, CARRIER, 50, p)); return s; };
  const give = (list: Result[], from: Pet, to: Pet, ...ids: number[]) => { for (const id of ids) list.push(...b.applyBuff(from, to, id, carrier(from))); };
  const curse = (list: Result[], from: Pet, to: Pet, ...ids: number[]) => { for (const id of ids) list.push(...b.applyBuff(from, to, id, carrier(from), true)); };
  /** Cộng chỉ số đến hết trận (lượng lấy từ chỉ số của pet khác nên không viết thành buff được). */
  const add = (p: Pet, attr: number, value: number) => {
    p.petAttr[attr] += Math.floor(value);
    if (attr === ATTR.hp) p.fightAttr[HP] = Math.ceil(p.fightAttr[HP_RATE] * p.petAttr[ATTR.hp]);
    if (attr === ATTR.speed) p.setTime();
  };
  const morale = (list: Result[], p: Pet, value: number) => { const r = p.changeMP(value); if (r) list.push(r); };
  const kin = (p: Pet, id: string) => team(p).find(q => unit.get(q)!.profile.id === id);
  // Hồn Hộ Vệ của toàn địch: dùng chính hiệu ứng xóa loại 8 trong chiêu của game.
  const clearGuard = (list: Result[], actor: Pet, skill: Skill) => {
    const clear = skill.getEffect().find(e => e.config.EffectType === 34 && e.config.EffectParameter7 === 42);
    if (clear) for (const q of foes(actor)) list.push(...q.clearBuffer(clear));
  };

  const dusk = new Set<Pet>(), dead = new Set<Pet>(), extraTurn = new Set<Pet>();
  const actions = new Map<Pet, number>(), steals = new Map<Pet, number>(), finalDragon = new Map<Pet, number>();
  let actor: Pet | undefined, hit = new Set<Pet>(), stealable = new Map<Pet, number>();

  const perfect = (list: Result[]) => { // Pro 1: chỉ khi Black và White Cộng hưởng đồng minh đều còn sống
    if (pro) for (const p of pets) {
      if (form(p) !== UNOVA || !p.isAlive()) continue;
      const on = !!kin(p, BLACK) && !!kin(p, WHITE), low = on && p.fightAttr[HP] <= p.petAttr[ATTR.hp] * 0.5;
      for (const [id, want] of [[B.nodie, on], [B.noCrit, low]] as const) {
        if (want && !p.hasBuffId(id)) give(list, p, p, id);
        else if (!want && p.hasBuffId(id)) list.push(...b.removeBuff(p, id));
      }
    }
  };
  const check = (list: Result[]) => { // sự kiện theo HP và pet gục
    for (const p of pets) if (form(p) === SUN && !dusk.has(p) && p.isAlive() && p.fightAttr[HP] < p.petAttr[ATTR.hp] * 0.5) { dusk.add(p); give(list, p, p, B.duskShield, B.duskDam); }
    for (const q of pets) if (!q.isAlive() && !dead.has(q)) {
      dead.add(q);
      for (const p of foes(q)) if (form(p) === ULTRA) {
        p.changeHPResult(new Result(p.toNumber(), changeIdHP, Math.floor(p.petAttr[ATTR.hp] * 0.1)), list);
        give(list, p, p, B.radiance);
      }
    }
    perfect(list);
  };

  return {
    onBattleStart(list) {
      for (const p of pets) {
        const id = form(p), all = team(p);
        if (id === SUN) {
          for (const q of all) give(list, p, q, B.sunDam, B.sunCrit, B.sunCut, B.sunIce, B.sunFire, B.sunElectric);
          give(list, p, p, B.sunSelf, B.sunPower, B.sunArmor, B.noSickle);
        } else if (id === MOON) {
          for (const q of all) give(list, p, q, B.moonCut, B.moonDodge, B.moonDam, B.moonCrit);
          give(list, p, p, B.moonSelf, B.moonPower, B.moonArmor, B.noSickle, B.dawn);
        } else if (id === ULTRA) {
          for (const q of all) give(list, p, q, B.ultraCut);
          p.petAttr[ATTR.weakUp] -= 300; // +30% khắc chế giờ chỉ thuộc Nộ
          p.skillTrigger = p.skillTrigger.filter(s => s.id !== RESET_CD);
        } else if (id === UNOVA) {
          for (const q of all) if ([BLACK, WHITE].includes(unit.get(q)!.profile.id)) {
            for (const [attr, rate] of [[ATTR.hp, 0.4], [ATTR.dam, 0.4], [ATTR.crit, 0.4], [ATTR.speed, 0.2]] as const) add(q, attr, p.petAttrBase[attr] * rate);
            give(list, p, q, B.kinPower, B.kinCut);
          }
          give(list, p, p, B.triHp, B.triDam, B.triCrit, B.linkBlack, B.linkWhite);
          if (pro) {
            for (const q of all) give(list, p, q, B.yinYang);
            if (xPro === UNOVA_X[1]) for (const q of all.filter(q => q.isElement(DRAGON)).slice(0, 3)) give(list, p, q, B.frostHp, B.frostDef, B.frostArm);
          }
        }
      }
      perfect(list);
    },
    onTurnStart(p, list) {
      check(list);
      const id = unit.get(p)!.profile.id;
      const unova = team(p).find(q => form(q) === UNOVA);
      if (unova && id === BLACK) give(list, unova, unova, B.linkBlack);
      if (unova && id === WHITE) give(list, unova, unova, B.linkWhite);
      if (form(p) !== UNOVA || !p.isAlive()) return;
      const others = team(p).filter(q => q !== p);
      if (others.length) morale(list, others[b.rng.randInt(others.length)], 100);
      const n = finalDragon.get(p) ?? 0;
      if (pro && xPro === UNOVA_X[0] && n < 5) {
        finalDragon.set(p, n + 1);
        const s = unit.get(p)!.profile.stats, shown = [0, 0, s.dam, s.crit, s.def, s.arm, s.speed];
        for (let i = ATTR.dam; i <= ATTR.speed; i++) add(p, i, p.petAttrBase[i] / shown[i]! * 10);
      }
    },
    beforeCast(a, skill) {
      actor = a; hit = new Set(); stealable = new Map();
      const slot = skill.id % 10;
      if (slot === 0 && form(a) === ULTRA) a.petAttr[ATTR.weakUp] += 300;
      if (slot === 0 && form(a) === SUN) for (const q of foes(a)) {
        const good = q.bufferList.find(rv => rv.effect.config.BUFFType === T.good);
        if (good) stealable.set(q, good.effect.id);
      }
    },
    afterCast(a, skill, list) {
      const id = form(a), own = skill.id < 960000 && skill.config.SkillType !== 5, slot = skill.id % 10;
      if (id === ULTRA && slot === 0) a.petAttr[ATTR.weakUp] -= 300;
      check(list);
      actor = undefined;
      if (!id || !own || !a.isAlive()) return;
      if (id === SUN && slot === 1) for (const q of team(a)) give(list, a, q, B.sunCutDef, B.sunCutArm, B.sunCutSpeed);
      if (id === SUN && slot === 0) {
        clearGuard(list, a, skill);
        const stolen = [...hit].map(q => stealable.get(q)).find(x => x !== undefined);
        if (stolen !== undefined) list.push(...b.applyBuff(a, a, stolen, carrier(a)));
        for (const q of foes(a)) curse(list, a, q, B.sunBreakDef, B.sunBreakArm);
      }
      if (id === MOON && slot === 1) {
        for (const q of hit) if (q.isAlive()) curse(list, a, q, B.moonSlow);
        for (const q of team(a)) give(list, a, q, B.moonCutDam, B.moonCutCrit, B.moonCutDodge);
      }
      if (id === MOON && slot === 0) for (const q of foes(a)) {
        if (b.rng.randCompare(0.38)) curse(list, a, q, B.falter);
        curse(list, a, q, B.moonBreakDef, B.moonBreakArm);
      }
      if (id === ULTRA && slot === 1) clearGuard(list, a, skill);
      if (id === ULTRA && slot === 0) for (const q of foes(a)) curse(list, a, q, B.ultraBreakDef, B.ultraBreakArm);
      if (id !== UNOVA) return;
      if (skill.config.SkillEffectType === 1) morale(list, a, 200);
      if (slot === 3) for (const q of team(a)) if (q !== a && q.isElement(ICE)) give(list, a, q, B.volt);
      if (slot === 1) for (const q of foes(a)) curse(list, a, q, B.sheerDam, B.sheerCrit);
      if (slot === 0) for (const k of [kin(a, BLACK), kin(a, WHITE)]) if (k && k.fightAttr[MP] < 1000) morale(list, k, 1000 - k.fightAttr[MP]);
      if (!pro) return;
      const n = (actions.get(a) ?? 0) + 1; actions.set(a, n);
      if (n % 4 === 0 && (steals.get(a) ?? 0) < 2) {
        const top = foes(a).sort((x, y) => power(unit.get(y)!.attrs) - power(unit.get(x)!.attrs))[0];
        if (top) {
          steals.set(a, (steals.get(a) ?? 0) + 1);
          for (let i = ATTR.dam; i <= ATTR.speed; i++) { const v = Math.floor(top.petAttrBase[i] * 0.08); add(top, i, -v); add(a, i, v); }
        }
      }
      if (extraTurn.has(a)) extraTurn.delete(a);
      else if (a.hasBuffId(B.noCrit)) { extraTurn.add(a); a.fightAttr[AP] = AP_MAX; a.setTime(); }
    },
    onHpLoss(target, effect, _loss, list) {
      if (actor && effect?.source === actor && unit.get(target)!.side !== unit.get(actor)!.side) hit.add(target);
      check(list);
    },
    // Nộ của Unova: phần sát thương theo HP tối đa của bản thân 20% → 30%.
    damageFactor: effect => (effect.source && form(effect.source) === UNOVA && effect.skill.id % 10 === 0 && effect.config.EffectType === 1 && effect.config.EffectParameter2 === 3 ? 1.5 : 1),
  };
}
/** Lực Chiến gần đúng: tổng chỉ số vào trận quy về chỉ số hiển thị (U của adapter.ts). */
const power = (a: number[]) => a[1] / 1416.05 + (a[2] + a[3]) / 209.714 + (a[4] + a[5]) / 146.161 + a[6] / 55.908;
/** Hàng buff client đổi số theo dạng mới (chỉ trong trận có dạng mới). */
export function newFormOverrides(units: readonly FormUnit[], buff: (id: number) => Row): Partial<GameKit> | undefined {
  if (!units.some(u => isForm(u, UNOVA))) return undefined;
  return { buffs: Object.fromEntries(DRAGON_STACK.map(id => [id, { ...buff(id), EffectParameter3: 0.1 }])) as unknown as GameKit["buffs"] };
}
