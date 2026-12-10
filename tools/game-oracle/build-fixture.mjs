// Ghép ours.json (export-cases.mjs) với kết quả oracle Lua thành fixture đối chiếu của repo.
// Dùng: node tools/game-oracle/build-fixture.mjs <thư mục làm việc> [--date YYYY-MM-DD]
import { readFileSync, writeFileSync } from "node:fs";
const dir = process.argv[2] ?? ".";
const date = process.argv.includes("--date") ? process.argv[process.argv.indexOf("--date") + 1] : new Date().toISOString().slice(0, 10);
const ours = JSON.parse(readFileSync(dir + "/ours.json"));
const oracle = new Map(readFileSync(dir + "/oracle.tsv", "utf8").trim().split("\n").map(line => {
  const [id, base, reinforce] = line.split("\t");
  if (base === "NA") throw new Error("Oracle không tìm thấy thành phần cho trường hợp " + id);
  return [Number(id), [Number(base), Number(reinforce)]];
}));
const rows = ours.map(o => [o.attacker, o.skill, o.index, o.target, Math.round(oracle.get(o.id)[0] * 1e6) / 1e6, oracle.get(o.id)[1]]);
const fixture = {schema:"game-damage-parity/1",
  source:{luaPack:"lua2024072600_SF", luaVersionTime:"2024-09-14T10:05:57Z",
    functions:["fight/effect.lua countDamageValue","fight/pet.lua Pet:getReinforce"], skillLevel:50,
    conditions:"không bạo kích, không dao động, người đánh và mục tiêu đầy máu, MP 0, không buff; chỉ số và hệ của mục tiêu là chỉ số khởi tạo của engine",
    generated:date},
  columns:["attacker","skill","component","target","gameBase","gameReinforce"], rows};
const target = new URL("../../data/game/2024-09-14/damage-parity.json", import.meta.url);
writeFileSync(target, JSON.stringify(fixture) + "\n");
console.log(JSON.stringify({rows:rows.length, file:target.pathname}));
