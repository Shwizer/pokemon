// Chạy hồ sơ của repo trong lõi trận của game (core.ts).
// - Hồ sơ có PetConfig trong game: chỉ số, hệ, AI và bộ kỹ năng cấp 50 của game (battle-kit.json, game-derived-profiles.json).
// - Hồ sơ chỉ có trong repo: chỉ số repo quy đổi theo trung vị game/repo (combatBaseline), kỹ năng và hiệu ứng repo viết thành
//   cấu hình game trong repo-pets.ts.
// Đội trái là phe công (attacker), đội phải là phe thủ (defender), như PvP của game. Hết giới hạn lượt thì phe thủ thắng (Battle.isAttackerWin).
import kitData from "../../../../../data/game/2024-09-14/battle-kit.json" with { type: "json" };
import type { Event, Profile, RunRequest, RunResult, SimulationSummary } from "../../data";
import { gameProfile, gameSkillMap } from "../unified/research-model.ts";
import { combatBaseline } from "../unified/unit.ts";
import { Battle, changeIdHP, type Pet, type PetSpec, type Result } from "./core.ts";
import { KitIndex, type CompactKit } from "./kit.ts";
import { REPO_ELEMENT, combineHooks, repoPets } from "./repo-pets.ts";

export const GAME_CORE_VERSION = "game-core-2024-09-14.1";
export const gameCoreNotes = [
  "Lõi trận theo mã client game 2024-09-14: lập lịch, kỹ năng, hiệu ứng, buff, Nộ, trúng, bạo kích, khắc hệ và AI của game.",
  "Pet có trong game dùng chỉ số, hệ, AI và kỹ năng cấp 50 của game; nhánh đột phá, đạo cụ và Cộng hưởng của repo không áp dụng.",
  "Hết giới hạn lượt của game thì phe phải (phe thủ) thắng, như PvP của game.",
  "Archaludon (chỉ có trong repo) dùng chỉ số repo quy đổi và kỹ năng repo viết thành cấu hình game; AI tổng hợp theo định dạng game.",
];

let shared: KitIndex | undefined;
/** Bộ dữ liệu game kèm cấu hình của các pet chỉ có trong repo. */
export function gameKit() {
  if (!shared) {
    shared = new KitIndex(kitData as unknown as CompactKit);
    for (const def of Object.values(repoPets)) shared.extend(def.kit);
  }
  return shared;
}

/** Hệ số phát triển k: giả định mọi con được nuôi như nhau, nhân k vào HP, DAM, CRIT, DEF, ARM của chỉ số nền.
 * Hit, Dodge, CritX, Tness (tỉ lệ) và Speed (nhân đều không đổi thứ tự lượt) giữ nguyên. k = 1 là chỉ số nền. */
export const GROWTH_RANGE = { min: 1, max: 100 } as const;
export function checkGrowth(growth: number) {
  if (!Number.isFinite(growth) || growth < GROWTH_RANGE.min || growth > GROWTH_RANGE.max) throw new Error(`Hệ số phát triển k cần trong khoảng ${GROWTH_RANGE.min}–${GROWTH_RANGE.max}.`);
  return growth;
}
const grow = (value: number, growth: number) => growth === 1 ? value : Math.round(value * growth);

export type GameUnit = { profile: Profile; spec: PetSpec; source: "game" | "repo" };
/** Lý do hồ sơ chưa chạy được trong lõi game, hoặc null. */
export function gameEligibility(profile: Profile) {
  if (profile.archiveOnly) return "Hồ sơ lịch sử";
  const game = gameProfile(profile.id);
  if (game) return gameKit().kit.pets[String(game.id)] ? null : "Thiếu PetConfig trong bộ dữ liệu";
  return repoPets[profile.id] ? null : "Chưa có trong game và chưa chuyển sang lõi game";
}
export function gameUnit(profile: Profile, growth = 1): GameUnit {
  checkGrowth(growth);
  const reason = gameEligibility(profile);
  if (reason) throw new Error(`${profile.id}: ${reason}`);
  const game = gameProfile(profile.id);
  if (game) {
    const pet = gameKit().kit.pets[String(game.id)];
    const s = game.stats, types = game.types.map(t => REPO_ELEMENT[t] ?? 1);
    const element = (types[0] ?? 1) + 100 * (types[1] ?? 1);
    const attrs = [0, grow(s.hp, growth), grow(s.dam, growth), grow(s.crit, growth), grow(s.def, growth), grow(s.arm, growth), s.speed, s.hit, s.dodge, s.critX, s.tness, element, Number(pet.AI_ID), 0];
    for (let i = attrs.length; i <= 18; i++) attrs[i] = 0;
    attrs[19] = 0; attrs[20] = 1;
    return { profile, spec: { attrs, skills: (pet.skills ?? []).map(id => [id, 50] as [number, number]) }, source: "game" };
  }
  const def = repoPets[profile.id];
  const base = combatBaseline(profile);
  const st = base.stats, c = base.combat;
  return { profile, spec: def.spec({ hp: grow(st.hp!, growth), dam: grow(st.dam!, growth), crit: grow(st.crit!, growth), def: grow(st.def!, growth), arm: grow(st.arm!, growth), speed: st.speed!,
    hit: c.hit, dodge: c.dodge, critX: c.critX, tness: c.tness }), source: "repo" };
}

/** Trận 3v3 (hoặc 1v1) trong lõi game. `time` là thời điểm trận, cũng là seed RNG của game. */
export function gameBattle(left: Profile[], right: Profile[], time: number, growth = 1) {
  const l = left.map(p => gameUnit(p, growth)), r = right.map(p => gameUnit(p, growth));
  const battle = new Battle(gameKit(), l.map(u => u.spec), r.map(u => u.spec), time);
  const pets = [...battle.attacker, ...battle.defender];
  const units = [...l, ...r];
  const hooks = Object.values(repoPets).flatMap(def => {
    const own = pets.filter((_, i) => units[i].profile.id === def.id);
    return own.length ? [def.hooks(battle, own)] : [];
  });
  battle.hooks = combineHooks(hooks);
  const keys = new Map<number, string>(pets.map((p, i) => [p.toNumber(), `${i < l.length ? 0 : 1}:0:${units[i].profile.id}`]));
  return { battle, keys, pets, units };
}

export type GameOutcome = { winner: "left" | "right"; actions: number; timeout: boolean };
export function runGameBattle(left: Profile[], right: Profile[], time: number, limit = 1000,
  observe?: (battle: Battle, actor: Pet, skillId: number, keys: Map<number, string>) => void, growth = 1): GameOutcome & { battle: Battle; keys: Map<number, string> } {
  const { battle, keys } = gameBattle(left, right, time, growth);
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
  return { winner: attackerWin ? "left" : "right", actions, timeout, battle, keys };
}

function wilson(success: number, total: number, z = 1.959963984540054) {
  const p = success / total, denominator = 1 + z * z / total;
  const center = (p + z * z / (2 * total)) / denominator;
  const radius = z * Math.sqrt(p * (1 - p) / total + z * z / (4 * total * total)) / denominator;
  return [Math.max(0, center - radius), Math.min(1, center + radius)];
}

function skillNames(profile: Profile) {
  const names = new Map<number, string>();
  const byId = new Map(profile.skills.map(s => [s.id, s.name]));
  for (const row of gameSkillMap(profile.id)) if (row.game !== null && byId.has(row.project)) names.set(row.game, byId.get(row.project)!);
  return names;
}
const repoSkillNames: Record<number, string> = { 970001: "Electro Shot", 970002: "Dragon Cheer", 970003: "Breaking Swipe", 970004: "Flash Cannon", 970005: "G-Max Depletion" };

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
  const growth = checkGrowth(request.growth ?? 1);
  const counts = { left: 0, right: 0, draw: 0 };
  const totals: RunResult["meanTotals"] = {};
  for (const [side, list] of [[0, left], [1, right]] as const) for (const p of list) totals[`${side}:0:${p.id}`] = { damage: 0, harvest: 0, received: 0, actions: 0 };
  const example: SimulationSummary["example"] = { winner: "draw", events: [] };
  const names = new Map<number, string>(Object.entries(repoSkillNames).map(([k, v]) => [Number(k), v]));
  for (const p of [...left, ...right]) for (const [k, v] of skillNames(p)) names.set(k, v);
  let actions = 0, timeouts = 0;
  for (let trial = 0; trial < request.count; trial++) {
    const events: Event[] = [];
    const outcome = runGameBattle(left, right, request.seed + trial, 1000, trial === 0 ? (battle, actor, skillId, keyOf) => {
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
    } : undefined, growth);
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
    assumptions: [...gameCoreNotes, growth === 1
      ? "Chỉ số nền (k = 1): PvP thật dùng chỉ số máy chủ tính theo cấp, sao, trang bị; client không có công thức này."
      : `Hệ số phát triển k = ${growth} (giả định): HP, DAM, CRIT, DEF, ARM của mọi con nhân ${growth}; Hit, Dodge, CritX, Tness, Speed giữ nguyên. Không phải chỉ số thật của máy chủ.`,
      `Hết giới hạn lượt: ${timeouts}/${request.count} trận.`, "Sát thương trung bình gồm phần vượt quá máu còn lại (thống kê DoDamage/Damage của game)."],
    example, dataVersion: version, engineVersion: GAME_CORE_VERSION, meanTotals: totals,
  };
}
