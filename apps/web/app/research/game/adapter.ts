// Chạy hồ sơ của repo trong lõi trận của game (core.ts).
// - Chỉ số chính (HP, DAM, CRIT, DEF, ARM, Speed) = round(chỉ số gốc của hồ sơ repo × Đột phá k × U) cho mọi hồ sơ.
// - Hồ sơ có PetConfig trong game: Hit, Dodge, CritX, Tness, hệ, AI và bộ kỹ năng cấp 50 của game (battle-kit.json).
// - Hồ sơ chỉ có trong repo: Hit/Dodge/CritX/Tness mặc định (REPO_COMBAT_DEFAULTS trong game-profiles.ts), kỹ năng và hiệu ứng repo viết thành
//   cấu hình game trong repo-pets.ts.
// Đội trái là phe công (attacker), đội phải là phe thủ (defender), như PvP của game. Hết giới hạn lượt thì phe thủ thắng (Battle.isAttackerWin).
import kitData from "../../../../../data/game/2024-09-14/battle-kit.json" with { type: "json" };
import type { Event, Profile, RunRequest, RunResult, SimulationSummary } from "../../data";
import { gameProfile, gameSkillMap, REPO_COMBAT_DEFAULTS } from "./game-profiles.ts";
import { Battle, changeIdHP, type Pet, type PetSpec, type Result } from "./core.ts";
import { KitIndex, type CompactKit, type Row } from "./kit.ts";
import { REPO_ELEMENT, combineHooks, repoPets } from "./repo-pets.ts";
import { GEAR_KIT, GEAR_NOT_APPLIED, applyGameStatSkills, gameGearSkills, gearFor, prepareRepoMechanics, resonanceSources } from "./gear.ts";
import type { GearBySlot } from "../equipment.ts";
import { profilePros, proNotes, type ProPlan } from "./pros.ts";
import { NEW_FORM_KIT, NEW_FORM_NOTES, UNOVA_X, newFormHooks, newFormOverrides, newFormPros, newFormSkills, type FormUnit } from "./new-forms.ts";
import { SLOT_SUFFIX, baseSkill, branchPatch, branchSlots, type BranchPatch, type BranchPlan } from "./breakthrough.ts";

export const GAME_CORE_VERSION = "game-core-2024-09-14.10";
export const gameCoreNotes = [
  "Lõi trận theo mã client game 2024-09-14: lập lịch, kỹ năng, hiệu ứng, buff, Nộ, trúng, bạo kích, khắc hệ và AI của game.",
  "Chỉ số vào trận = round(chỉ số gốc hồ sơ × Đột phá k × U), U = HP 1416,05; công (DAM, CRIT) 209,714; thủ (DEF, ARM) 146,161; Speed 55,908. Hit, Dodge, CritX, Tness, hệ, AI và kỹ năng cấp 50 lấy từ game.",
  "Cộng hưởng dùng kỹ năng chung Resonant Power của game (900001/900002, đối chiếu 400 trận với mã Lua của game); máy chủ gắn kỹ năng này nên client không ghi pet nào có, lõi gắn cho mọi hồ sơ có Cộng hưởng.",
  "Đạo cụ có đúng bản trong client (kỹ năng Releaseer 6 do máy chủ gắn, gear.ts GAME_GEAR) chạy bằng kỹ năng đạo cụ của game; kỹ năng chỉ số phụ SkillType 6 (game không nhận trong trận) cộng vào chỉ số vào trận. Đạo cụ không có bản trùng theo luật repo (gear.ts): chỉ số % cộng vào chỉ số vào trận, uy lực/tăng/giảm sát thương nhân vào mỗi lần mất máu do hiệu ứng, hệ số hồi máu vào HealImprove của game; phần trùng kỹ năng/buff của game dùng bản của game (PRO 20112, 20182, 20192, 20862; khiên 602919), phần còn lại viết thành buff cấu hình game.",
  "Nhánh Đột phá (Đặc tính, Skill 1–3, Nộ) áp lên kỹ năng game của ô (chữ số cuối id: Đặc tính = 4, Skill 1 = 3, Skill 2 = 2, Skill 3 = 1, Nộ = 0), chỉ phần khác kỹ năng gốc trong hồ sơ repo: uy lực nhân P3/P4 các thành phần sát thương theo tỉ lệ uy lực nhánh/gốc, hệ, hồi chiêu, loại sát thương (không áp cho ô Đặc tính); gốc không gây sát thương thì thêm thành phần P3 = uy lực/50, P4 = 15 × uy lực. Hiệu ứng mô tả bằng chữ theo bảng đối chiếu tay (breakthrough-text.ts, 28 nhánh): đổi số game chỉ khi bằng đúng số gốc repo, thêm hiệu ứng chỉ khi có hàng game khớp (bản sao id 790001+), bỏ hiệu ứng chỉ khi chữ nhánh nói rõ; phần mô tả còn lại chưa áp và ghi trong ghi chú từng trận.",
  "Pro của hồ sơ (tùy chọn, mặc định tắt) dùng kỹ năng PRO của client ở cấp 1 (pros.ts, đối chiếu 400 trận với mã Lua của game); Pro không có trong client không chạy.",
  "Necrozma Nhật thực, Nguyệt thực, Ultra và Unova Kyurem dùng dạng Cộng hưởng mới theo ảnh trong game 26/12/2026 (new-forms.ts): kỹ năng gốc của client cộng phần mới viết thành buff; chưa đối chiếu với client có các dạng này.",
  "Hết giới hạn lượt của game thì phe phải (phe thủ) thắng, như PvP của game.",
  "Archaludon (chỉ có trong repo) dùng cùng công thức chỉ số, Hit/Dodge/CritX/Tness mặc định và kỹ năng repo viết thành cấu hình game; AI tổng hợp theo định dạng game.",
];

let shared: KitIndex | undefined;
/** Bộ dữ liệu game kèm cấu hình của các pet chỉ có trong repo. */
export function gameKit() {
  if (!shared) {
    shared = new KitIndex(kitData as unknown as CompactKit);
    for (const def of Object.values(repoPets)) shared.extend(def.kit);
    shared.extend(GEAR_KIT);
    shared.extend(NEW_FORM_KIT);
  }
  return shared;
}

/** Hệ số quy đổi chỉ số hiển thị → chỉ số trong trận của game: HP và Speed có U riêng; DAM và CRIT chung U công;
 * DEF và ARM chung U thủ. Khớp bình phương tối thiểu trên 37 hồ sơ mà PetConfig 2024 trùng hình dạng với hồ sơ repo v1.9
 * (mỗi chỉ số lệch ≤ 1,5%; với U chung lệch tối đa 1,04%). Không phụ thuộc BST. Xem REPORT.md#chỉ-số-vào-trận. */
export const UNIT = { hp: 1416.05, attack: 209.714, defense: 146.161, speed: 55.908 } as const;
export const DISPLAY_UNIT = { hp: UNIT.hp, dam: UNIT.attack, crit: UNIT.attack, def: UNIT.defense, arm: UNIT.defense, speed: UNIT.speed } as const;
export const BASE_STATS = ["hp", "dam", "crit", "def", "arm", "speed"] as const;
export type BaseStat = typeof BASE_STATS[number];
/** Hệ số Đột phá k của một con: số nguyên dương, mặc định 1, áp cho cả 6 chỉ số. */
export const BREAKTHROUGH_MAX = 100;
export function checkBreakthrough(k = 1) {
  if (!Number.isInteger(k) || k < 1 || k > BREAKTHROUGH_MAX) throw new Error(`Đột phá k cần là số nguyên 1–${BREAKTHROUGH_MAX}.`);
  return k;
}
/** Chỉ số vào trận (chưa buff) = round(chỉ số gốc hiển thị × k × U). */
export function battleStats(profile: Profile, k = 1) {
  checkBreakthrough(k);
  return Object.fromEntries(BASE_STATS.map(stat => {
    const base = profile.stats[stat];
    if (base === null || !(base > 0)) throw new Error(`${profile.id}: thiếu chỉ số gốc ${stat}`);
    return [stat, Math.round(base * k * DISPLAY_UNIT[stat])];
  })) as Record<BaseStat, number>;
}

/** Kỹ năng chung Resonant Power của game (máy chủ gắn cho pet Cộng hưởng; 900001 tự đánh dấu và gắn 900002 lên chính nó qua AdSkill;
 * 900002: đánh dấu pet địch chưa có Resonant Power, rồi trên pet mang dấu đó: Né −500, Kháng bạo −500, sát thương nhận × 1,5 cho mọi hệ). */
export const RESONANT_POWER = 900001;
export type GameUnit = { profile: Profile; spec: PetSpec; source: "game" | "repo" };
/** Lý do hồ sơ chưa chạy được trong lõi game, hoặc null. */
export function gameEligibility(profile: Profile) {
  if (profile.archiveOnly) return "Hồ sơ lịch sử";
  if (BASE_STATS.some(stat => !((profile.stats[stat] ?? 0) > 0))) return "Thiếu chỉ số gốc";
  const game = gameProfile(profile.id);
  if (game) return gameKit().kit.pets[String(game.id)] ? null : "Thiếu PetConfig trong bộ dữ liệu";
  return repoPets[profile.id] ? null : "Chưa có trong game và chưa chuyển sang lõi game";
}
/** Pet của lõi game. Chỉ số chính theo `battleStats`; Hit, Dodge, CritX, Tness, hệ, AI và kỹ năng cấp 50 lấy từ game
 * (pet chỉ có trong repo: giá trị mặc định đã quy đổi, kỹ năng trong repo-pets.ts). */
export function gameUnit(profile: Profile, k = 1): GameUnit {
  const reason = gameEligibility(profile);
  if (reason) throw new Error(`${profile.id}: ${reason}`);
  const st = battleStats(profile, k);
  const game = gameProfile(profile.id);
  if (game) {
    const pet = gameKit().kit.pets[String(game.id)];
    const s = game.stats, types = game.types.map(t => REPO_ELEMENT[t] ?? 1);
    const element = (types[0] ?? 1) + 100 * (types[1] ?? 1);
    const attrs = [0, st.hp, st.dam, st.crit, st.def, st.arm, st.speed, s.hit, s.dodge, s.critX, s.tness, element, Number(pet.AI_ID), 0];
    for (let i = attrs.length; i <= 18; i++) attrs[i] = 0;
    attrs[19] = 0; attrs[20] = 1;
    return { profile, spec: { id: game.id, attrs, skills: (pet.skills ?? []).map(id => [id, 50] as [number, number]) }, source: "game" };
  }
  const def = repoPets[profile.id];
  const c = REPO_COMBAT_DEFAULTS;
  return { profile, spec: def.spec({ ...st, hit: c.hit, dodge: c.dodge, critX: c.critX, tness: c.tness }), source: "repo" };
}

/** Trận 3v3 (hoặc 1v1) trong lõi game. `time` là thời điểm trận, cũng là seed RNG của game. */
/** `breakthrough`: hệ số Đột phá theo id hồ sơ (áp cho mọi bản sao của hồ sơ đó trong trận). */
/** `branches`: id nhánh Đột phá đã chọn theo id hồ sơ (tối đa một nhánh mỗi ô Đặc tính/Skill 1–3/Nộ; chỉ pet có trong game). */
/** `options.gear`: đạo cụ theo khóa `${side}:${id}` (0 = trái, 1 = phải); `options.resonance` (mặc định bật): pet Cộng hưởng nhận kỹ năng chung Resonant Power của game; `options.pro` (mặc định tắt): pet mang Pro của hồ sơ bằng kỹ năng PRO của client (pros.ts). */
export type GameOptions = { breakthrough?: Record<string, number>; branches?: Record<string, string[]>; gear?: GearBySlot; resonance?: boolean; pro?: boolean; proX?: string };
export function gameBattle(left: Profile[], right: Profile[], time: number, breakthrough: Record<string, number> = {}, branches: Record<string, string[]> = {},
  extra: Pick<GameOptions, "gear" | "resonance" | "pro" | "proX"> = {}) {
  const l = left.map(p => gameUnit(p, breakthrough[p.id])), r = right.map(p => gameUnit(p, breakthrough[p.id]));
  const units = [...l, ...r];
  const sided = units.map((u, i) => ({ profile: u.profile, side: (i < l.length ? 0 : 1) as 0 | 1, attrs: u.spec.attrs }));
  const gear = gearFor(sided, extra.gear);
  const kit = formKit(branchKit(units, branches).kit, sided);
  sided.forEach((u, i) => applyGameStatSkills(kit, gear[i], u.attrs));
  const repo = prepareRepoMechanics(sided.map((u, i) => ({ ...u, gear: gear[i] })), time);
  const resonance = extra.resonance ?? true;
  const pros: ProPlan[] | undefined = extra.pro ? units.map((u, i) => profilePros(kit, u.profile, gameGearSkills(gear[i]), newFormPros(sided, sided[i]).copied)) : undefined;
  // Kỹ năng Resonant Power, kỹ năng đạo cụ và Pro thêm sau branchKit: nhánh Đột phá chọn ô theo chữ số cuối id kỹ năng của pet.
  const spec = (u: GameUnit, i: number): PetSpec => {
    const more: [number, number][] = [...(resonance && u.profile.resonant ? [[RESONANT_POWER, 50] as [number, number]] : []), ...gameGearSkills(gear[i]), ...newFormSkills(sided, sided[i]), ...(pros?.[i].skills ?? [])];
    return more.length ? { ...u.spec, skills: [...u.spec.skills, ...more] } : u.spec;
  };
  const battle = new Battle(kit, l.map((u, i) => spec(u, i)), r.map((u, i) => spec(u, l.length + i)), time);
  const src = resonanceSources(sided);
  const notes = [resonance
    ? `Cộng hưởng (kỹ năng game ${RESONANT_POWER}): nguồn phe trái ${src[0]}, phe phải ${src[1]}. Mỗi nguồn: pet địch không có Resonant Power −500 Kháng bạo và −500 Né (‰), sát thương nhận × 1,5 (nhân dồn).`
    : "Cộng hưởng tắt.", ...(pros ? proNotes(units.map((u, i) => ({ profile: u.profile, plan: pros[i] }))) : ["Pro tắt: chưa tính Pro của hồ sơ (riêng Archaludon luôn có Pro viết sẵn trong bộ kỹ năng repo)."]), ...repo.notes];
  const pets = [...battle.attacker, ...battle.defender];
  const hooks = Object.values(repoPets).flatMap(def => {
    const own = pets.filter((_, i) => units[i].profile.id === def.id);
    return own.length ? [def.hooks(battle, own)] : [];
  });
  const xPro = extra.proX ?? UNOVA_X[0];
  if (!(UNOVA_X as readonly string[]).includes(xPro)) throw new Error("Pro 4 không hợp lệ: " + xPro);
  const forms = newFormHooks(battle, sided, pets, !!extra.pro, xPro);
  battle.hooks = combineHooks([...hooks, ...(forms ? [forms] : []), repo.hooks(pets)]);
  for (const id of new Set(sided.filter(u => u.profile.form).map(u => u.profile.id))) if (NEW_FORM_NOTES[id]) notes.push(NEW_FORM_NOTES[id]);
  if (extra.pro) sided.forEach(u => { const own = newFormPros(sided, u, xPro).own; if (own.length) notes.push(`Pro theo ảnh của ${u.profile.name}: ${own.join(", ")}.`); });
  battle.startHooks();
  const keys = new Map<number, string>(pets.map((p, i) => [p.toNumber(), `${i < l.length ? 0 : 1}:0:${units[i].profile.id}`]));
  return { battle, keys, pets, units, notes };
}

const formKits = new WeakMap<KitIndex, KitIndex>();
/** Kit có hàng buff đổi số theo dạng mới (lưu đệm theo kit gốc); trận không có dạng mới dùng nguyên kit gốc. */
function formKit(base: KitIndex, units: readonly FormUnit[]) {
  const rows = newFormOverrides(units, id => base.buff(id) as unknown as Row);
  if (!rows) return base;
  let hit = formKits.get(base);
  if (!hit) formKits.set(base, hit = base.withOverrides(rows));
  return hit;
}

/** Ô Đột phá chọn nhánh được trong lõi game (Đặc tính, Skill 1–3, Nộ); rỗng với pet không có trong game hoặc không có dữ liệu Đột phá. */
export function gameBranchSlots(profile: Profile) {
  return gameProfile(profile.id) ? branchSlots(profile) : [];
}
const branchKits = new Map<string, { kit: KitIndex; plans: BranchPlan[] }>();
/** Kit của trận có nhánh Đột phá (bản sao có hàng thay thế, lưu đệm theo lựa chọn); không chọn nhánh thì dùng kit chung. */
export function branchKit(units: GameUnit[], branches: Record<string, string[]>) {
  const chosen = [...new Map(units.filter(u => branches[u.profile.id]?.length).map(u => [u.profile.id, u])).values()];
  if (!chosen.length) return { kit: gameKit(), plans: [] as BranchPlan[] };
  const key = JSON.stringify(chosen.map(u => [u.profile.id, [...branches[u.profile.id]].sort()]).sort());
  let hit = branchKits.get(key);
  if (!hit) {
    const base = gameKit();
    let patch: BranchPatch | undefined;
    for (const u of chosen) {
      if (u.source !== "game") throw new Error(`${u.profile.id}: nhánh Đột phá chỉ áp cho pet có trong game`);
      patch = branchPatch(base, u.profile, u.spec.skills.map(([id]) => id), branches[u.profile.id], patch);
    }
    hit = { kit: base.withOverrides(patch!.extra, patch!.lv1), plans: patch!.plans };
    branchKits.set(key, hit);
  }
  return hit;
}

export type GameOutcome = { winner: "left" | "right"; actions: number; timeout: boolean };
export function runGameBattle(left: Profile[], right: Profile[], time: number, limit = 1000,
  observe?: (battle: Battle, actor: Pet, skillId: number, keys: Map<number, string>) => void, breakthrough: Record<string, number> = {},
  branches: Record<string, string[]> = {}, extra: Pick<GameOptions, "gear" | "resonance" | "pro" | "proX"> = {}): GameOutcome & { battle: Battle; keys: Map<number, string>; notes: string[] } {
  const { battle, keys, notes } = gameBattle(left, right, time, breakthrough, branches, extra);
  let actions = 0;
  while (actions < limit && battle.getNextAction()) {
    const actor = battle.actorList[0];
    if (!actor) break;
    battle.doAction(0);
    actions++;
    observe?.(battle, actor, battle.action.skillId, keys);
  }
  if (!battle.isEnd()) throw new Error("Trận vượt giới hạn hành động của bộ chạy");
  const attackerWin = battle.isAttackerWin();
  const timeout = battle.attacker.some(p => p.isAlive()) && battle.defender.some(p => p.isAlive());
  return { winner: attackerWin ? "left" : "right", actions, timeout, battle, keys, notes };
}

function wilson(success: number, total: number, z = 1.959963984540054) {
  const p = success / total, denominator = 1 + z * z / total;
  const center = (p + z * z / (2 * total)) / denominator;
  const radius = z * Math.sqrt(p * (1 - p) / total + z * z / (4 * total * total)) / denominator;
  return [Math.max(0, center - radius), Math.min(1, center + radius)];
}

/** Tên kỹ năng repo theo id kỹ năng game: bảng ghép có sẵn trước, còn lại theo ô (chữ số cuối id, như nhánh Đột phá). */
function skillNames(profile: Profile) {
  const names = new Map<number, string>();
  if (gameProfile(profile.id)) for (const [id] of gameUnit(profile).spec.skills) {
    const slot = Object.keys(SLOT_SUFFIX).find(s => SLOT_SUFFIX[s] === id % 10);
    const base = slot && baseSkill(profile, slot);
    if (base) names.set(id, base.name.replace(/\s*\([^()]*\)$/, ""));
  }
  const byId = new Map(profile.skills.map(s => [s.id, s.name]));
  for (const row of gameSkillMap(profile.id)) if (row.game !== null && byId.has(row.project)) names.set(row.game, byId.get(row.project)!);
  return names;
}
const repoSkillNames: Record<number, string> = { 970001: "Electro Shot", 970002: "Dragon Cheer", 970003: "Breaking Swipe", 970004: "Flash Cannon", 970005: "G-Max Depletion" };
/** Kỹ năng cấp 50 mà lõi game dùng cho hồ sơ (tên theo hồ sơ repo đã ghép; kỹ năng chưa ghép ghi theo mã game). */
export function gameCoverage(profile: Profile): { source: GameUnit["source"]; moves: string[] } {
  const unit = gameUnit(profile);
  const names = unit.source === "game" ? skillNames(profile) : new Map(Object.entries(repoSkillNames).map(([id, name]) => [Number(id), name]));
  return { source: unit.source, moves: unit.spec.skills.map(([id]) => names.get(id) ?? `Kỹ năng game ${id}`) };
}

function breakthroughNotes(team: Profile[], breakthrough: Record<string, number>) {
  const used = team.filter(p => (breakthrough[p.id] ?? 1) !== 1);
  return [used.length ? "Đột phá k: " + used.map(p => `${p.name} ×${breakthrough[p.id]}`).join("; ") + "." : "Đột phá k = 1 cho mọi con."];
}

function branchNotes(plans: BranchPlan[]) {
  if (!plans.length) return ["Không chọn nhánh Đột phá: kỹ năng game giữ nguyên."];
  return plans.map(p => `Nhánh Đột phá ${p.branch.name} (${p.slot}, kỹ năng game ${p.gameSkill}): ` +
    (p.applied.length ? "áp " + p.applied.join("; ") : "không có trường khác gốc để áp") +
    (p.skipped.length ? ". Chưa áp: " + p.skipped.join("; ") : "") + ".");
}

/** Batch theo định dạng RunResult của repo; seed + i là thời điểm (seed RNG) của trận thứ i. */
export function runGameBatch(profiles: Profile[], version: string, request: RunRequest, progress: (completed: number) => void): RunResult {
  const byId = new Map(profiles.map(p => [p.id, p]));
  const team = (ids: string[]) => {
    if (!ids.length || ids.length > 3 || new Set(ids).size !== ids.length) throw new Error("Mỗi đội cần 1–3 Pokémon khác nhau.");
    return ids.map(id => { const p = byId.get(id); if (!p) throw new Error("Không có hồ sơ " + id); return p; });
  };
  const left = team(request.left), right = team(request.right);
  if (!Number.isInteger(request.count) || request.count < 1 || request.count > 1000
    || !Number.isInteger(request.seed) || request.seed < 0 || request.seed + request.count - 1 > 0xffffffff) {
    throw new Error("Dùng 1–1000 trận và seed hợp lệ trong phạm vi 32 bit.");
  }
  const breakthrough = request.breakthrough ?? {};
  for (const [id, k] of Object.entries(breakthrough)) { if (!byId.has(id)) throw new Error("Không có hồ sơ " + id); checkBreakthrough(k); }
  const branches = request.branches ?? {};
  for (const [id, list] of Object.entries(branches)) {
    if (!byId.has(id)) throw new Error("Không có hồ sơ " + id);
    if (![...left, ...right].some(p => p.id === id)) throw new Error(`${id}: chọn nhánh Đột phá cho Pokémon không có trong trận`);
    if (!Array.isArray(list) || list.some(b => typeof b !== "string")) throw new Error(`${id}: danh sách nhánh Đột phá không hợp lệ`);
  }
  const plans = branchKit([...left, ...right].map(p => gameUnit(p)), branches).plans;
  // Phe công của game (đứng trước trong danh sách lập lịch nên đi trước khi hòa thời điểm hành động): Đội A mặc định,
  // `openingSide = 1` cho Đội B làm phe công. Kết quả, khóa thống kê và đạo cụ vẫn theo Đội A (0) / Đội B (1).
  if (request.openingSide !== undefined && request.openingSide !== 0 && request.openingSide !== 1) throw new Error("Phe công phải là Đội A hoặc Đội B.");
  const swap = request.openingSide === 1;
  const flip = (key: string) => swap ? (key[0] === "0" ? "1" : "0") + key.slice(1) : key;
  const gearIn = Object.fromEntries(Object.entries(request.gear ?? {}).map(([k, v]) => [flip(k), v]));
  const extra = { gear: gearIn, resonance: request.resonance ?? true, pro: request.pro ?? false, ...(request.proX ? { proX: request.proX } : {}) };
  let repoNotes: string[] = [];
  const counts = { left: 0, right: 0, draw: 0 };
  const totals: RunResult["meanTotals"] = {};
  for (const [side, list] of [[0, left], [1, right]] as const) for (const p of list) totals[`${side}:0:${p.id}`] = { damage: 0, harvest: 0, received: 0, actions: 0 };
  const example: SimulationSummary["example"] = { winner: "draw", events: [] };
  const names = new Map<number, string>(Object.entries(repoSkillNames).map(([k, v]) => [Number(k), v]));
  for (const p of [...left, ...right]) for (const [k, v] of skillNames(p)) names.set(k, v);
  for (const plan of plans) names.set(plan.gameSkill, plan.branch.name);
  let actions = 0, timeouts = 0;
  for (let trial = 0; trial < request.count; trial++) {
    const events: Event[] = [];
    const raw = runGameBattle(swap ? right : left, swap ? left : right, request.seed + trial, 1000, trial === 0 ? (battle, actor, skillId, coreKeys) => {
      const keyOf = new Map([...coreKeys].map(([n, k]) => [n, flip(k)]));
      const targets = new Map<string, Event["targets"][number]>();
      for (const group of battle.action.resultGroup.values()) for (const r of group as Result[]) {
        if (r.changeId % 100000000 !== changeIdHP || r.changeValue >= 0) continue;
        const pet = [...battle.attacker, ...battle.defender].find(p => p.toNumber() === r.targetId);
        const id = keyOf.get(r.targetId);
        if (!pet || !id) continue;
        const entry = targets.get(id) ?? { id, hp: 0, maxHp: pet.petAttr[1], parts: [] };
        entry.hp = Math.max(0, r.finalValue); entry.parts.push({ kind: "normal", hpDamage: -r.changeValue - Math.max(0, -r.finalValue), absorbed: 0 });
        targets.set(id, entry);
      }
      events.push({ turn: battle.actionRound - 1, actor: keyOf.get(actor.toNumber()) ?? String(actor.option),
        rage: Math.round(actor.fightAttr[2] / 10), move: skillId ? names.get(skillId) ?? "#" + skillId : null,
        state: skillId ? null : "không hành động", targets: [...targets.values()] });
    } : undefined, breakthrough, branches, extra);
    const outcome = swap ? { ...raw, winner: raw.winner === "left" ? "right" as const : "left" as const, keys: new Map([...raw.keys].map(([n, k]) => [n, flip(k)])) } : raw;
    if (trial === 0) repoNotes = outcome.notes;
    counts[outcome.winner]++;
    actions += outcome.actions;
    if (outcome.timeout) timeouts++;
    for (const pet of [...outcome.battle.attacker, ...outcome.battle.defender]) {
      const t = totals[outcome.keys.get(pet.toNumber())!];
      t.damage += pet.statisticsList[3] ?? 0;
      t.received += pet.statisticsList[5] ?? 0;
      t.actions += pet.statisticsList[1] ?? 0;
    }
    if (trial === 0) { example.winner = outcome.winner; example.events = events; }
    progress(trial + 1);
  }
  for (const summary of Object.values(totals)) for (const stat of Object.keys(summary)) summary[stat] /= request.count;
  return {
    counts, actionsMean: actions / request.count, leftWinInterval: wilson(counts.left, request.count),
    assumptions: [...gameCoreNotes, swap ? "Phe công: Đội B (game: phe công đứng trước trong danh sách lập lịch nên đi trước khi hòa thời điểm hành động; hết giới hạn lượt thì phe thủ thắng). Ghi chú của lõi viết \"phe trái\" là phe công, tức Đội B." : "Phe công: Đội A (đi trước khi hòa thời điểm hành động; hết giới hạn lượt thì phe thủ, Đội B, thắng).", ...breakthroughNotes([...left, ...right], breakthrough), ...branchNotes(plans), ...repoNotes,
      ...(Object.keys(extra.gear).length ? [GEAR_NOT_APPLIED] : []),
      `Hết giới hạn lượt: ${timeouts}/${request.count} trận.`, "Sát thương trung bình gồm phần vượt quá máu còn lại (thống kê DoDamage/Damage của game)."],
    example, dataVersion: version, engineVersion: GAME_CORE_VERSION, meanTotals: totals,
  };
}
