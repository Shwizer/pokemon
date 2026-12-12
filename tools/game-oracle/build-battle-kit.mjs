// Đóng gói đầu ra của export-kit.lua thành data/game/2024-09-14/battle-kit.json dạng cột (chỉ số liệu, không tên/mô tả).
// Dùng: node tools/game-oracle/build-battle-kit.mjs <kit.json từ export-kit.lua> [--check]
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { compactKit } from "../../apps/web/app/research/game/kit.ts";
const [src, flag] = process.argv.slice(2);
const out = new URL("../../data/game/2024-09-14/battle-kit.json", import.meta.url);
const bytes = readFileSync(src);
const kit = JSON.parse(bytes);
const text = JSON.stringify(compactKit(kit, {
  source: { client: "lua2024072600_SF", date: "2024-09-14", exporter: "tools/game-oracle/export-kit.lua", rawSha256: createHash("sha256").update(bytes).digest("hex") },
  note: "Số liệu kỹ năng/hiệu ứng/buff/AI của 90 pet người chơi; hàm theo cấp tính ở cấp 50, giá trị cấp 1 trong lv1. null = trường không có trong cấu hình game.",
})) + "\n";
if (flag === "--check") {
  if (readFileSync(out, "utf8") !== text) { console.error("battle-kit.json lệch với đầu ra export-kit.lua"); process.exit(1); }
  console.log("battle-kit.json khớp");
} else { writeFileSync(out, text); console.log(`${text.length} byte`); }
