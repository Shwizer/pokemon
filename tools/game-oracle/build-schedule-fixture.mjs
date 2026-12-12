// Gom kết quả schedule-cases.lua thành fixture: mỗi dòng [speeds, changes, options, times] với times là chênh lệch giữa các lượt.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const repo = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");
const dir = process.argv[2] ?? ".";
const rows = readFileSync(dir + "/schedule-oracle.tsv", "utf8").trim().split("\n").map(line => {
  const [speeds, changes, sequence] = line.split("\t");
  const steps = sequence.split(" ").map(step => step.split(":").map(Number));
  let previous = 0;
  return [speeds, changes, steps.map(([option]) => option), steps.map(([, time]) => {const delta = time - previous; previous = time; return delta;})];
});
const fixture = {
  schema: "game-schedule-parity/1",
  source: "Lua client 2024-09-14 (gói lua2024072600_SF): Battle:getNextAction/doAction, Pet:setTime/preAction, chạy bằng tools/game-oracle/schedule-cases.lua",
  note: "Pet không kỹ năng, chỉ khác Speed. changes: 'k:u:s:v' đặt Speed con u (1..6 = c1 c2 c3 t1 t2 t3) thành v sau lượt k; 'k:u:a:v' cộng AP v. options: 1..3 bên công, 11..13 bên thủ. times: thời điểm hành động, lưu dạng chênh lệch.",
  actions: rows[0][2].length,
  rows,
};
writeFileSync(repo + "/data/game/2024-09-14/schedule-parity.json", JSON.stringify(fixture));
console.log(JSON.stringify({rows: rows.length, actions: fixture.actions}));
