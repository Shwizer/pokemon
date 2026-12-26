// Tạo data/game/2024-09-14/battle-parity.json từ đặc tả (export-battles.mjs) và vết Lua (battle-trace.lua).
// Dùng: node tools/game-oracle/build-battle-fixture.mjs <spec.txt> <lua-trace.txt> [--check] [--resonance | --gear | --pro]
//       --resonance: ghi data/game/2024-09-14/resonance-parity.json (đặc tả export-battles.mjs 400 4242 --resonance).
//       --gear: ghi data/game/2024-09-14/gear-parity.json (đặc tả export-battles.mjs 400 5151 --gear).
//       --pro: ghi data/game/2024-09-14/pro-parity.json (đặc tả export-battles.mjs 400 6161 --pro).
// Mỗi trận lưu sha256 (16 ký tự hex đầu) của toàn bộ vết Lua. Trận mà game duyệt bảng khoá bằng đối tượng
// (thứ tự theo địa chỉ bộ nhớ, bản TS theo thứ tự chèn) lưu thêm độ dài đoạn đầu trùng khớp và hash của đoạn đó;
// builder chỉ chấp nhận lệch khi nhóm Result chứa nó là hoán vị cùng tập changeId, lệch khác thì dừng.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { KitIndex } from "../../apps/web/app/research/game/kit.ts";
import { parseSkills, petSpec, traceBattle } from "../../apps/web/app/research/game/trace.ts";
const resonance = process.argv.includes("--resonance"), gear = process.argv.includes("--gear"), pro = process.argv.includes("--pro");
const [specPath, tracePath, flag] = process.argv.slice(2).filter(a => !["--resonance", "--gear", "--pro"].includes(a));
const name = pro ? "pro-parity.json" : gear ? "gear-parity.json" : resonance ? "resonance-parity.json" : "battle-parity.json";
const out = new URL(`../../data/game/2024-09-14/${name}`, import.meta.url);
const kit = new KitIndex(JSON.parse(readFileSync(new URL("../../data/game/2024-09-14/battle-kit.json", import.meta.url))));
const hash = lines => createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 16);
const pets = {}, battles = [];
let cur;
for (const line of readFileSync(specPath, "utf8").split("\n")) {
  const w = line.trim().split(/\s+/);
  if (w[0] === "battle") battles.push(cur = { time: Number(w[1]), keys: w[2].split("|"), specs: [] });
  else if (w[0] === "pet") { const key = cur.keys[cur.specs.length]; pets[key] = [w[1], w[2] ?? "", Number(w[3])]; cur.specs.push(key); }
}
const lua = []; let lines;
for (const l of readFileSync(tracePath, "utf8").split("\n")) { if (!/^[BRSADEX] /.test(l)) continue; if (l.startsWith("B ")) lua.push(lines = []); else if (lines) lines.push(l); }
if (lua.length !== battles.length) throw new Error(`vết Lua có ${lua.length} trận, đặc tả có ${battles.length}`);
const groupAt = (ls, k) => {
  if (!ls[k]?.startsWith("R ")) return [ls[k]];
  const key = ls[k].split(" ")[1]; let s = k, e = k;
  while (s > 0 && ls[s - 1].startsWith("R ") && ls[s - 1].split(" ")[1] === key) s--;
  while (e + 1 < ls.length && ls[e + 1].startsWith("R ") && ls[e + 1].split(" ")[1] === key) e++;
  return ls.slice(s, e + 1);
};
const ids = g => g.map(l => l.split(" ")[3]).sort().join("|");
let full = 0, order = 0;
const rows = battles.map((b, i) => {
  const x = lua[i];
  if (x.some(l => l.startsWith("X "))) throw new Error(`trận ${i}: Lua báo lỗi`);
  const y = traceBattle(kit, { time: b.time, pets: b.keys.map(k => { const [a, s, id] = pets[k]; return petSpec(a.split(",").map(Number), parseSkills(s), 50, id); }) }).lines;
  let k = 0; while (k < x.length && x[k] === y[k]) k++;
  const row = [b.keys.join("|"), b.time, x.length, hash(x)];
  if (k === x.length && x.length === y.length) { full++; return row; }
  if (!x[k]?.startsWith("R ") || ids(groupAt(x, k)) !== ids(groupAt(y, k))) throw new Error(`trận ${i} lệch ở dòng ${k}: Lua "${x[k]}" / TS "${y[k]}"`);
  order++;
  return [...row, k, hash(x.slice(0, k))];
});
const text = JSON.stringify({
  schema: "game-battle-parity/1",
  source: { client: "lua2024072600_SF", date: "2024-09-14", oracle: "tools/game-oracle/battle-trace.lua", spec: pro ? "tools/game-oracle/export-battles.mjs 400 6161 --pro" : gear ? "tools/game-oracle/export-battles.mjs 400 5151 --gear" : resonance ? "tools/game-oracle/export-battles.mjs 400 4242 --resonance" : "tools/game-oracle/export-battles.mjs 2000 777" },
  note: `Nguyên trận PvP 3v3, kỹ năng cấp 50, AI của game${resonance ? "; pet có Cộng hưởng mang Resonant Power 900001" : ""}${gear ? "; pet mang kỹ năng trận của đạo cụ GAME_GEAR (gear.ts) theo thứ tự hồ sơ" : ""}${pro ? "; pet mang Pro của hồ sơ (pros.ts) bằng kỹ năng PRO cấp 1" : ""}. ${full} trận khớp từng dòng; ${order} trận khớp đến nhóm Result đầu tiên game duyệt theo địa chỉ bộ nhớ (cùng tập changeId, khác thứ tự).`,
  trace: "R nhóm đích changeId changeValue finalValue hitStatus | S option HP MP EnergyX AP vòng petAttr1..10 buff(id:còn:value:count) | A vòng actor time pre skill | D skill | E kết thúc thắng vòng",
  pets, rows,
}) + "\n";
if (flag === "--check") {
  if (readFileSync(out, "utf8") !== text) { console.error(`${name} lệch`); process.exit(1); }
  console.log(`${name} khớp`);
} else { writeFileSync(out, text); console.log(`${rows.length} trận: ${full} khớp hoàn toàn, ${order} lệch thứ tự băm; ${text.length} byte`); }
