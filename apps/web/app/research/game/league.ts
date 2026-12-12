// Trận của Benchmark (đấu vòng tròn 3v3 và 1v1) và Tối ưu đội hình trong lõi game.
// Mỗi trận = gameBattle của adapter.ts với Đột phá k = 1, không nhánh Đột phá, Cộng hưởng theo game (bật), đạo cụ theo build của đội.
// Đội trái là phe công, đội phải là phe thủ; hết giới hạn lượt thì phe thủ thắng như PvP của game, nên không có trận hòa.
// Giải đảo phe mỗi seed (live-bench.ts) để cân phần lợi thế này.
import type { Profile } from "../../data";
import type { GearBySlot } from "../unified/equipment.ts";
import { GAME_CORE_VERSION, gameBattle, gameCoreNotes, gameEligibility, gameKit, gameUnit } from "./adapter.ts";

export const LEAGUE_ENGINE = GAME_CORE_VERSION;
export const LEAGUE_POLICY = "game-ai";
export const LEAGUE_ACTION_LIMIT = 1000;
export const leagueNotes = [
  ...gameCoreNotes,
  "Benchmark và Tối ưu đội hình: Đột phá k = 1, không chọn nhánh Đột phá, Cộng hưởng theo game bật, đạo cụ/khuếch đại theo build đã chốt của đội.",
  "Không có trận hòa: hết giới hạn lượt của game thì phe phải (phe thủ) thắng. Mỗi seed chạy hai trận đảo phe; số trận hết giới hạn lượt ghi riêng.",
  "Thứ tự hành động và xử lý hòa Speed theo bộ lập lịch của game (không dùng RNG). \"Hòa Speed mở màn\" = Speed vào trận cao nhất của hai phe bằng nhau; được ưu tiên = phe hành động đầu tiên.",
];

/** Lý do hồ sơ chưa dùng được trong giải, hoặc null. */
export const leagueEligibility = gameEligibility;
export function leagueRoster(profiles: readonly Profile[]) {
  return profiles.filter(p => !leagueEligibility(p));
}

export type LeagueGame = { winner: "left" | "right"; actions: number; timeout: boolean; first: 0 | 1 | null; tie: boolean };
/** Một trận giải trong lõi game; `seed` là thời điểm trận (seed RNG của game). `gear` theo khóa `${phe}:${id}`. */
export function runLeagueGame(left: readonly Profile[], right: readonly Profile[], seed: number, gear?: GearBySlot): LeagueGame {
  const { battle } = gameBattle([...left], [...right], seed >>> 0, {}, {}, { gear: gear ?? {}, resonance: true });
  const speed = (side: 0 | 1) => Math.max(...(side ? battle.defender : battle.attacker).map(p => p.petAttr[6]));
  const tie = speed(0) === speed(1);
  let actions = 0, first: 0 | 1 | null = null;
  while (actions < LEAGUE_ACTION_LIMIT && battle.getNextAction()) {
    const actor = battle.actorList[0];
    if (!actor) break;
    if (first === null) first = battle.attacker.includes(actor) ? 0 : 1;
    battle.doAction(0);
    actions++;
  }
  if (!battle.isEnd()) throw new Error("Trận vượt giới hạn hành động của bộ chạy");
  const timeout = battle.attacker.some(p => p.isAlive()) && battle.defender.some(p => p.isAlive());
  return { winner: battle.isAttackerWin() ? "left" : "right", actions, timeout, first, tie };
}

/** Hệ của các kỹ năng chủ động/Nộ của pet trong lõi game (dùng để xếp thứ tự phương án của Tối ưu, không ảnh hưởng điểm). */
export function leagueSkillElements(profile: Profile) {
  const kit = gameKit();
  return gameUnit(profile).spec.skills.flatMap(([id]) => {
    const s = kit.skill(id);
    return s && (s.SkillType === 1 || s.SkillType === 4) ? [Number(s.Element)] : [];
  });
}
