// Sinh trường hợp đối chiếu thứ tự lượt cho schedule-cases.lua: 6 Speed và danh sách thay đổi giữa trận.
// Một nửa không có thay đổi (gồm nhiều ca hoà Speed), một nửa có đổi Speed / cộng trừ AP sau một số lượt.
import { writeFileSync } from "node:fs";
const out = process.argv[2] ?? ".";
const count = Number(process.argv[3] ?? 250);
let state = 20240914;
const random = () => (state = (state * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = list => list[Math.floor(random() * list.length)];
const rows = [];
for (let i = 0; i < count; i++) {
  const mode = i % 4;
  const base = pick([100, 120, 150, 200, 250, 300, 400, 500]);
  const speeds = Array.from({length: 6}, () =>
    mode === 0 ? Math.floor(50 + random() * 950) :
    mode === 1 ? pick([base, base, base * 2, base / 2, base * 1.5, base * 3]) :
    mode === 2 ? +(50 + random() * 950).toFixed(3) : pick([111, 222, 333, 444, 666, 777, 888, 999]));
  rows.push(speeds.join(" ") + "\t");
}
for (let i = 0; i < count; i++) {
  const speeds = Array.from({length: 6}, () => i % 2 ? pick([100, 150, 200, 250, 300, 400]) : Math.floor(80 + random() * 700));
  const changes = [];
  for (let k = 1; k < 50; k++) if (random() < 0.25) {
    const unit = 1 + Math.floor(random() * 6);
    if (random() < 0.5) changes.push(`${k}:${unit}:s:${Math.max(1, Math.round(speeds[unit - 1] * pick([0.5, 0.7, 0.8, 1, 1.2, 1.3, 1.5, 2])))}`);
    else changes.push(`${k}:${unit}:a:${pick([10000, 20000, 25000, 30000, 50000, -10000, 100000, 0])}`);
  }
  rows.push(speeds.join(" ") + "\t" + changes.join(";"));
}
writeFileSync(out + "/schedule-cases.tsv", rows.join("\n") + "\n");
console.log(JSON.stringify({cases: rows.length}));
