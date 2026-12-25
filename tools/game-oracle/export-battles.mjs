// Sinh đặc tả trận 3v3 ngẫu nhiên (có seed) từ các hồ sơ có dữ liệu game, cho battle-trace.lua.
// Dùng: node tools/game-oracle/export-battles.mjs <tệp ra> [số trận=2000] [seed=777] [--resonance] [--gear] [--pro]
//       --resonance: pet có Cộng hưởng (catalog 2.0) mang thêm kỹ năng chung Resonant Power 900001, như máy chủ gắn.
//       --gear: hồ sơ thứ i trong danh sách mang kỹ năng trận của đạo cụ GAME_GEAR thứ i mod 12 (11 đạo cụ + không đạo cụ)
//               và khuếch đại thứ i mod 4 (3 khuếch đại + không), không xét pet đeo được (chỉ kiểm tra lõi chạy kỹ năng đạo cụ như game).
//       --pro: hồ sơ mang Pro của nó (pros.ts) bằng kỹ năng PRO cấp 1; cấp khác 50 ghi dạng id:cấp.
//              Một phần tư số trận có phe trái là đội có Pro liên kết với đồng đội (LINKED), để các hiệu ứng đó được chạy.
//       node tools/game-oracle/export-battles.mjs --pets <tệp ra>   (id PetConfig của các hồ sơ có dữ liệu game, cho export-kit.lua)
// Chỉ số là game.stats của hồ sơ; hệ = hệ1 + 100*hệ2 (∞ = 21); AI và kỹ năng lấy từ PetConfig (battle-kit.json).
import { readFileSync, writeFileSync } from "node:fs";
import { expandKit } from "../../apps/web/app/research/game/kit.ts";
import { GAME_GEAR } from "../../apps/web/app/research/game/gear.ts";
import { PRO_SKILLS, PROFILE_PROS } from "../../apps/web/app/research/game/pros.ts";
const data = new URL("../../data/game/2024-09-14/", import.meta.url);
const d = JSON.parse(readFileSync(new URL("game-derived-profiles.json", data)));
if (process.argv[2] === "--pets") {
  const ids = [...new Set(Object.values(d.profiles).filter(p => p.game).map(p => p.game.id))];
  writeFileSync(process.argv[3], ids.join("\n") + "\n");
  console.log(`${ids.length} pet`);
  process.exit(0);
}
const args = process.argv.slice(2).filter(a => !["--resonance", "--gear", "--pro"].includes(a)), resonance = process.argv.includes("--resonance"), gear = process.argv.includes("--gear"), pro = process.argv.includes("--pro");
const ITEMS = Object.keys(GAME_GEAR).filter(k => k.startsWith("ITEM-")), AMPS = Object.keys(GAME_GEAR).filter(k => k.startsWith("AMP-"));
const gearSkills = i => gear ? [ITEMS[i % (ITEMS.length + 1)], AMPS[i % (AMPS.length + 1)]].filter(Boolean).flatMap(k => GAME_GEAR[k].battle) : [];
const proSkills = key => pro ? (PROFILE_PROS[key] ?? []).filter(n => PRO_SKILLS[n]).map(n => `${PRO_SKILLS[n]}:1`) : [];
const LINKED = [["zacian", "zamazenta", "eternatus"], ["miraidon", "koraidon"], ["white-kyurem", "black-kyurem"], ["mega-necrozma", "necrozma-sun", "necrozma-moon"], ["source-25-44", "source-25-50"]];
const [out, count = "2000", seed0 = "777"] = args;
const resonant = new Set(JSON.parse(readFileSync(new URL("../../apps/web/public/catalog/2.0.json", import.meta.url))).profiles.filter(p => p.resonant).map(p => p.id));
const kit = expandKit(JSON.parse(readFileSync(new URL("battle-kit.json", data))));
const EL = {"không hệ":1,"Thường":2,"Đánh":3,"Bay":4,"Độc":5,"Đất":6,"Đá":7,"Sâu":8,"Hồn":9,"Thép":10,"Lửa":11,"Nước":12,"Cỏ":13,"Điện":14,"Siêu":15,"Băng":16,"Rồng":17,"Ác":18,"Yêu":19,"∞":21};
export const battlePets = () => Object.entries(d.profiles).filter(([, p]) => p.game && kit.pets[p.game.id]).map(([key, p], i) => {
  const s = p.game.stats, t = p.game.types.map(x => EL[x] ?? x), k = kit.pets[p.game.id];
  const skills = [...k.skills, ...(resonance && resonant.has(key) ? [900001] : []), ...gearSkills(i), ...proSkills(key)];
  return { key, id: p.game.id, attrs: [s.hp, s.dam, s.crit, s.def, s.arm, s.speed, s.hit, s.dodge, s.critX, s.tness, (t[0] ?? 1) + 100 * (t[1] ?? 1), k.AI_ID, 0], skills };
});
if (out) {
  const pool = battlePets();
  let x = Number(seed0) >>> 0 || 1;
  const rnd = n => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) % n; };
  const lines = [];
  for (let i = 0; i < Number(count); i++) {
    const pick = pro && i % 4 === 0 ? LINKED[i / 4 % LINKED.length].map(k => pool.find(p => p.key === k)) : []; while (pick.length < 6) { const p = pool[rnd(pool.length)]; if (!pick.includes(p)) pick.push(p); }
    lines.push(`battle ${rnd(100000)} ${pick.map(p => p.key).join("|")}`);
    for (const p of pick) lines.push(`pet ${p.attrs.join(",")} ${p.skills.join(",")} ${p.id}`);
  }
  writeFileSync(out, lines.join("\n") + "\n");
  console.log(`${pool.length} pet; ${count} trận`);
}
