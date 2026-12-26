// Baseline vòng tròn 1v1 trên lõi trận theo game (apps/web/app/research/game/).
// Mỗi cặp có thứ tự (A công, B thủ) chạy SEEDS trận với seed 0..SEEDS-1; mỗi cặp không thứ tự vì vậy có 2×SEEDS trận.
// Ghi reports/combat-game-2024-09-14/baseline-1v1.json và BASELINE.md. `--check` so lại với tệp đã ghi, không ghi đè.
import { readFileSync, writeFileSync } from "node:fs";
import { applyLiveProfile } from "../apps/web/app/profile-confirmations.ts";
import { GAME_CORE_VERSION, runGameBattle } from "../apps/web/app/research/game/adapter.ts";

const SEEDS = 5, LIMIT = 1000;
const root = new URL("../", import.meta.url);
const catalog = JSON.parse(readFileSync(new URL("apps/web/public/catalog/2.0.json", root)));
const out = new URL("reports/combat-game-2024-09-14/", root);
const profiles = catalog.profiles.map(applyLiveProfile); // hồ sơ đang hiển thị, gồm các dạng mới 26/12/2026
const n = profiles.length;
const win = Array.from({ length: n }, () => new Array(n).fill(0)); // win[a][d]: số trận A (công) thắng D (thủ)
let battles = 0, actionsSum = 0, timeouts = 0, short = 0;
for (let a = 0; a < n; a++) for (let d = 0; d < n; d++) {
  if (a === d) continue;
  for (let seed = 0; seed < SEEDS; seed++) {
    const r = runGameBattle([profiles[a]], [profiles[d]], seed, LIMIT);
    battles++; actionsSum += r.actions; if (r.timeout) timeouts++; if (r.actions <= 2) short++;
    if (r.winner === "left") win[a][d]++;
  }
}
const rows = profiles.map((p, i) => {
  let atk = 0, def = 0;
  for (let j = 0; j < n; j++) if (j !== i) { atk += win[i][j]; def += SEEDS - win[j][i]; }
  const games = (n - 1) * SEEDS;
  return { id: p.id, name: p.name ?? p.id, attackWins: atk, defenseWins: def, wins: atk + def, games: 2 * games };
}).sort((x, y) => y.wins - x.wins || x.id.localeCompare(y.id));
let attackerWins = 0;
for (let a = 0; a < n; a++) for (let d = 0; d < n; d++) if (a !== d) attackerWins += win[a][d];
// 3v3 giữa các đội có tài liệu trong catalog (đội Arceus dùng hồ sơ Arceus Sáng Thế Cộng hưởng Dynamax).
const TEAM_SEEDS = 50;
const byId = new Map(profiles.map(p => [p.id, p]));
const teams = catalog.teams;
const teamWin = teams.map(() => teams.map(() => 0));
let teamTimeouts = 0;
for (let a = 0; a < teams.length; a++) for (let d = 0; d < teams.length; d++) {
  if (a === d) continue;
  for (let seed = 0; seed < TEAM_SEEDS; seed++) {
    const r = runGameBattle(teams[a].ids.map(id => byId.get(id)), teams[d].ids.map(id => byId.get(id)), seed, LIMIT);
    if (r.winner === "left") teamWin[a][d]++;
    if (r.timeout) teamTimeouts++;
  }
}
const summary = { engine: GAME_CORE_VERSION, dataVersion: catalog.version ?? null, seeds: SEEDS, limit: LIMIT, profiles: n, battles,
  attackerWins, timeouts, battlesWithAtMost2Actions: short, meanActions: Number((actionsSum / battles).toFixed(4)) };
const json = JSON.stringify({ summary, profiles: profiles.map(p => p.id), win,
  teams: { seeds: TEAM_SEEDS, timeouts: teamTimeouts, ids: teams.map(t => t.id), win: teamWin } }) + "\n";

const pct = (a, b) => (100 * a / b).toFixed(1).replace(".", ",");
const num = x => x.toLocaleString("de-DE");
let rank = 0;
const table = rows.map((r, i) => {
  if (i === 0 || r.wins !== rows[i - 1].wins) rank = i + 1;
  return `| ${rank} | ${r.name} | ${num(r.wins)}/${num(r.games)} | ${pct(r.wins, r.games)}% | ${pct(r.attackWins, r.games / 2)}% | ${pct(r.defenseWins, r.games / 2)}% |`;
}).join("\n");
const md = `# Baseline 1v1 trên lõi trận theo game

Sinh bằng \`node tools/game-core-baseline.mjs\`; kiểm tra lại bằng \`node tools/game-core-baseline.mjs --check\`. Ma trận đầy đủ ở \`baseline-1v1.json\` (\`win[a][d]\` = số trận hồ sơ a làm phe công thắng hồ sơ d làm phe thủ).

| Mục | Giá trị |
|---|---|
| Lõi | \`${summary.engine}\` |
| Hồ sơ | ${n} (90 có dữ liệu game, Archaludon theo repo) |
| Trận | ${num(battles)} = ${n}×${n - 1} cặp có thứ tự × ${SEEDS} seed (0–${SEEDS - 1}) |
| Phe công thắng | ${num(attackerWins)} (${pct(attackerWins, battles)}%) |
| Hết giới hạn ${LIMIT} hành động (phe thủ thắng) | ${num(timeouts)} |
| Trận kết thúc sau ≤ 2 hành động | ${num(short)} (${pct(short, battles)}%) |
| Số hành động trung bình | ${summary.meanActions.toString().replace(".", ",")} |

Chỉ số vào trận = round(chỉ số gốc của hồ sơ × U), Đột phá k = 1 (xem REPORT.md, mục Chỉ số vào trận). Hit, Dodge, CritX, Tness, hệ, AI và kỹ năng cấp 50 lấy từ game. Cộng hưởng bật (mặc định của lõi: kỹ năng game Resonant Power); không đạo cụ, không nhánh Đột phá. Chỉ số gốc chưa gồm cấp, sao, trang bị; Hit − Dodge ≥ 1000 nên hiệu ứng luôn trúng; CritX − Tness = 0 nên không bạo kích, trừ khi Resonant Power phe địch giảm Kháng bạo (−500‰ mỗi nguồn) của pet không Cộng hưởng. Bảng này đo kit và AI của game trên chỉ số gốc, không phải xếp hạng PvP thực tế.

| Hạng | Hồ sơ | Thắng | Tỉ lệ | Khi công | Khi thủ |
|---:|---|---:|---:|---:|---:|
${table}

## 3v3 giữa các đội trong catalog

Mỗi cặp đội có thứ tự chạy ${TEAM_SEEDS} seed (0–${TEAM_SEEDS - 1}). Ô = số trận đội ở hàng (phe công) thắng đội ở cột (phe thủ). Hết giới hạn: ${num(teamTimeouts)} trận.

| Công \\ Thủ | ${teams.map(t => t.name).join(" | ")} | Tổng thắng |
|---|${teams.map(() => "---:").join("|")}|---:|
${teams.map((t, a) => {
  const total = teams.reduce((s, _, d) => s + (a === d ? 0 : teamWin[a][d] + TEAM_SEEDS - teamWin[d][a]), 0);
  return `| ${t.name} (${t.ids.map(id => byId.get(id).name).join(" · ")}) | ${teams.map((_, d) => a === d ? "—" : teamWin[a][d]).join(" | ")} | ${num(total)}/${num(2 * (teams.length - 1) * TEAM_SEEDS)} |`;
}).join("\n")}
`;

if (process.argv.includes("--check")) {
  const same = readFileSync(new URL("baseline-1v1.json", out), "utf8") === json && readFileSync(new URL("BASELINE.md", out), "utf8") === md;
  console.log(same ? "baseline khớp" : "baseline KHÁC tệp đã ghi");
  process.exit(same ? 0 : 1);
}
writeFileSync(new URL("baseline-1v1.json", out), json);
writeFileSync(new URL("BASELINE.md", out), md);
console.log(JSON.stringify(summary));
