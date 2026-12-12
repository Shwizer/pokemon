// Nhánh kỹ năng Đột phá v1.0 trong lõi game.
// Nguyên tắc: kỹ năng game của ô là gốc; chỉ phần trường có cấu trúc của nhánh KHÁC kỹ năng gốc trong hồ sơ repo mới được
// áp lên kỹ năng game (pet có trong game thì giữ như game, phần Đột phá thì theo repo).
// - Ô → kỹ năng game theo chữ số cuối id kỹ năng trong bộ kỹ năng của pet: Skill 1 = 3, Skill 2 = 2, Skill 3 = 1, Nộ = 0
//   (Đặc tính = 4, chưa áp).
// - Kỹ năng gốc trong repo: Skill 1–3 = kỹ năng chủ động thứ 1–3; Nộ = kỹ năng loại rage, không có thì kỹ năng chủ động thứ 4.
// - Uy lực: nhân EffectParameter3 và EffectParameter4 (cả giá trị cấp 1) của mọi thành phần sát thương trực tiếp
//   trong nhóm hiệu ứng của kỹ năng (và bullet do kỹ năng bắn) với uy lực nhánh / uy lực gốc.
// - Gốc không gây sát thương (uy lực 0) và kỹ năng game không có thành phần sát thương: thêm một thành phần sát thương
//   P3 = uy lực/50, P4 = 15 × uy lực (cùng quy đổi với Archaludon), đơn thể hoặc toàn địch theo nhánh. Nhánh khác tên kỹ năng
//   gốc thì thay hẳn nhóm hiệu ứng (bỏ hiệu ứng hỗ trợ của kỹ năng cũ), cùng tên thì giữ hiệu ứng cũ và thêm sát thương.
// - Hệ → Element của kỹ năng; hồi chiêu → SkillCD = hồi chiêu repo (không có = 0); loại sát thương → EffectParameter1/2
//   (DAM = 1/4 công vật lý, CRIT = 2/5 đặc công) của các thành phần dùng công vật lý/đặc công.
// - Hiệu ứng mô tả bằng chữ của nhánh và Đặc tính chưa áp; liệt kê trong ghi chú.
import type { Branch, Profile, Skill } from "../../data";
import type { GameKit, KitIndex, Row } from "./kit.ts";
import { REPO_ELEMENT } from "./repo-pets.ts";

export const SLOT_SUFFIX: Record<string, number> = { "Skill 1": 3, "Skill 2": 2, "Skill 3": 1, "Nộ": 0 };
const DAMAGE_EFFECTS = new Set([1, 2, 4, 31, 44, 56, 59]); // ET Damage, MultiDamage, DamageVampire, Rush, Fake, SuperpositionDamage, DamageAbsorb
const BULLET = 26;
const NO_ELEMENT = 1; // hàng khắc hệ 1 toàn 1: không thuộc tính
const KIND = { DAM: { p1: 1, p2: 4, damageType: 2 }, CRIT: { p1: 2, p2: 5, damageType: 1 } } as const;
const SYNTH_EFFECT = 700000; // id thành phần tổng hợp = 700000 + id kỹ năng game − 200000
const SYNTH_GROUP = 9000000; // id nhóm hiệu ứng tổng hợp = 9000000 + id kỹ năng game

export type BranchPlan = { branch: Branch; slot: string; base: Skill | null; gameSkill: number; applied: string[]; skipped: string[] };
export type BranchPatch = { extra: Partial<GameKit>; lv1: Record<string, number>; plans: BranchPlan[] };

function element(type: string | null) {
  if (type === null) return undefined;
  if (type === "Không thuộc tính") return NO_ELEMENT;
  return REPO_ELEMENT[type];
}
const isAoe = (s: { target: string | null } | null) => /AOE/i.test(s?.target ?? "");

/** Kỹ năng gốc của hồ sơ repo theo ô Đột phá. */
export function baseSkill(profile: Profile, slot: string): Skill | null {
  const actives = profile.skills.filter(s => s.category === "active");
  if (slot === "Nộ") return profile.skills.find(s => s.category === "rage") ?? actives[3] ?? null;
  const i = ["Skill 1", "Skill 2", "Skill 3"].indexOf(slot);
  return i >= 0 ? actives[i] ?? null : null;
}

/** Các nhánh chọn được trong lõi game: ô Skill 1–3 và Nộ của hồ sơ có dữ liệu Đột phá. */
export function branchSlots(profile: Profile) {
  return (profile.breakthrough?.slots ?? []).filter(s => s.label in SLOT_SUFFIX && s.choices.length);
}

/** Kế hoạch và hàng cấu hình thay thế cho các nhánh đã chọn của một pet game. */
export function branchPatch(kit: KitIndex, profile: Profile, petSkills: number[], branchIds: string[], into?: BranchPatch): BranchPatch {
  const out: BranchPatch = into ?? { extra: { skills: {}, effects: {}, bullets: {}, effectGroups: {} }, lv1: {}, plans: [] };
  const slots = branchSlots(profile);
  const seen = new Set<string>();
  for (const id of branchIds) {
    const slot = slots.find(s => s.choices.some(c => c.id === id));
    if (!slot) throw new Error(`${profile.id}: không có nhánh Đột phá ${id} ở ô Skill 1–3/Nộ`);
    if (seen.has(slot.label)) throw new Error(`${profile.id}: chọn hai nhánh cho ô ${slot.label}`);
    seen.add(slot.label);
    const branch = slot.choices.find(c => c.id === id)!;
    const gameSkill = petSkills.find(s => s % 10 === SLOT_SUFFIX[slot.label]);
    if (gameSkill === undefined) throw new Error(`${profile.id}: không có kỹ năng game cho ô ${slot.label}`);
    out.plans.push(applyBranch(kit, out, profile, slot.label, branch, gameSkill));
  }
  return out;
}

function applyBranch(kit: KitIndex, out: BranchPatch, profile: Profile, slot: string, branch: Branch, gameSkill: number): BranchPlan {
  const base = baseSkill(profile, slot);
  const plan: BranchPlan = { branch, slot, base, gameSkill, applied: [], skipped: [] };
  const skill = { ...kit.kit.skills[String(gameSkill)] } as Row;
  const groupId = skill.SkillEffectGroupID as number;
  const effectIds = kit.effectGroup(groupId) ?? [];
  // Thành phần sát thương trực tiếp và bullet sát thương do kỹ năng bắn.
  const damage: { table: "effects" | "bullets"; id: number; row: Row }[] = [];
  for (const id of effectIds) {
    const row = kit.kit.effects[String(id)];
    if (!row) continue;
    if (DAMAGE_EFFECTS.has(row.EffectType as number)) damage.push({ table: "effects", id, row });
    else if (row.EffectType === BULLET) {
      const b = kit.kit.bullets[String(row.EffectParameter8)];
      if (b && DAMAGE_EFFECTS.has(b.EffectType as number)) damage.push({ table: "bullets", id: row.EffectParameter8 as number, row: b });
    }
  }
  const patched = new Map<string, Row>(damage.map(d => [d.table + d.id, { ...d.row }]));
  const lv1Key = (d: { table: string; id: number }, field: string) => (d.table === "effects" ? "effect" : "bullet") + d.id + "." + field;

  const basePower = base?.power ?? 0, power = branch.power ?? 0;
  if (power !== basePower) {
    if (basePower > 0 && damage.length) {
      const r = power / basePower;
      for (const d of damage) {
        const row = patched.get(d.table + d.id)!;
        row.EffectParameter3 = (row.EffectParameter3 as number ?? 0) * r;
        row.EffectParameter4 = (row.EffectParameter4 as number ?? 0) * r;
        const lv1 = kit.kit.lv1?.[lv1Key(d, "EffectParameter4")];
        if (lv1 !== undefined) out.lv1[lv1Key(d, "EffectParameter4")] = lv1 * r;
        const lv1p3 = kit.kit.lv1?.[lv1Key(d, "EffectParameter3")];
        if (lv1p3 !== undefined) out.lv1[lv1Key(d, "EffectParameter3")] = lv1p3 * r;
      }
      plan.applied.push(`uy lực ${basePower} → ${power} (×${+r.toFixed(4)} trên ${damage.length} thành phần sát thương)`);
    } else if (basePower > 0) plan.skipped.push(`uy lực ${basePower} → ${power}: kỹ năng game không có thành phần sát thương trực tiếp`);
    else if (power > 0 && damage.length) plan.skipped.push(`uy lực ${power}: gốc repo không có uy lực, giữ sát thương của kỹ năng game`);
    else if (power > 0) {
      const kind = KIND[(branch.damageKind as "DAM" | "CRIT" | null) ?? "CRIT"] ?? KIND.CRIT;
      const target = isAoe(branch)
        ? { SkillSelfXTarget: 1, TargetNumber: 3, TargetParameter1: 1, TargetParameter2: 7, TargetParameter3: 2 }
        : { SkillSelfXTarget: 3, TargetNumber: 1, TargetParameter1: 1, TargetParameter2: 0, TargetParameter3: 1 };
      const effectId = SYNTH_EFFECT + gameSkill - 200000, group = SYNTH_GROUP + gameSkill;
      if (kit.kit.effects[String(effectId)] || kit.effectGroup(group)) throw new Error(`Id tổng hợp ${effectId}/${group} đã có`);
      out.extra.effects![effectId] = { EffectDelay: 0, EffectGroupID: group, EffectParameter1: kind.p1, EffectParameter2: kind.p2,
        EffectParameter3: power / 50, EffectParameter4: 15 * power, EffectParameter5: 1.5, EffectParameter6: 0, EffectParameter7: 0,
        EffectParameter8: 0, EffectType: 1, ExtraCritXRate: 0, ExtraHitRate: 0, SkillHitType: 2, ...target };
      const sameMove = !!base && base.name === branch.name;
      out.extra.effectGroups![group] = sameMove ? [...effectIds, effectId] : [effectId];
      skill.SkillEffectGroupID = group;
      skill.DamageType = kind.damageType; skill.SkillEffectType = 1;
      skill.HitRange = isAoe(branch) ? 7 : 1;
      plan.applied.push(`thêm sát thương uy lực ${power} (${branch.damageKind ?? "CRIT"}, ${isAoe(branch) ? "toàn địch" : "đơn thể"})` +
        (sameMove ? ", giữ hiệu ứng của kỹ năng game" : ", thay hiệu ứng hỗ trợ của kỹ năng game"));
    }
  }
  if (branch.type !== (base?.type ?? null) && branch.type !== null) {
    const el = element(branch.type);
    if (el === undefined) plan.skipped.push(`hệ ${branch.type}: chưa có mã hệ game`);
    else if (el !== skill.Element) { skill.Element = el; plan.applied.push(`hệ ${base?.type ?? "—"} → ${branch.type}`); }
  }
  if ((branch.cooldown ?? null) !== (base?.cooldown ?? null)) {
    const cd = branch.cooldown ?? 0;
    if (cd !== skill.SkillCD) { skill.SkillCD = cd; plan.applied.push(`hồi chiêu ${base?.cooldown ?? 0} → ${cd}`); }
  }
  if (branch.damageKind && branch.damageKind !== base?.damageKind) {
    const kind = KIND[branch.damageKind as "DAM" | "CRIT"];
    let changed = 0;
    if (kind) for (const d of damage) {
      const row = patched.get(d.table + d.id)!;
      if ((row.EffectParameter2 === 4 || row.EffectParameter2 === 5) && row.EffectParameter2 !== kind.p2) {
        row.EffectParameter1 = kind.p1; row.EffectParameter2 = kind.p2; changed++;
      }
    }
    if (changed) plan.applied.push(`loại sát thương → ${branch.damageKind} (${changed} thành phần)`);
  }
  if (isAoe(branch) !== isAoe(base) && !(power > 0 && !(basePower > 0) && !damage.length))
    plan.skipped.push(`mục tiêu ${base?.target ?? "—"} → ${branch.target}: giữ vùng đánh của kỹ năng game`);
  if (branch.description) plan.skipped.push("hiệu ứng mô tả bằng chữ của nhánh");

  out.extra.skills![gameSkill] = skill;
  for (const d of damage) (out.extra[d.table] as Record<string, Row>)[d.id] = patched.get(d.table + d.id)!;
  return plan;
}
