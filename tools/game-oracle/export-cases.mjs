// Xuất trường hợp đối chiếu: mỗi thành phần sát thương có nguồn game × một tập mục tiêu.
// In TSV cho oracle Lua và JSON kết quả của engine dự án.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const repo = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");
const out = process.argv[2] ?? ".";
const { Unit } = await import(repo + "/apps/web/app/research/unified/unit.ts");
const { defaults } = await import(repo + "/apps/web/app/research/unified/config.ts");
const { damage } = await import(repo + "/apps/web/app/research/unified/damage.ts");
const { gameProfile, gameSkillMap } = await import(repo + "/apps/web/app/research/unified/research-model.ts");
const catalog = JSON.parse(readFileSync(repo + "/apps/web/public/catalog/2.0.json"));
const EL = {"không hệ":1,"Thường":2,"Đánh":3,"Bay":4,"Độc":5,"Đất":6,"Đá":7,"Sâu":8,"Hồn":9,"Thép":10,"Lửa":11,"Nước":12,"Cỏ":13,"Điện":14,"Siêu":15,"Băng":16,"Rồng":17,"Ác":18,"Yêu":19,"∞":21};
const config = {...defaults, damageFloat:"off"};
const profiles = catalog.profiles.filter(p => gameProfile(p.id));
// Mục tiêu: mọi hồ sơ có dữ liệu game, để phủ đủ tổ hợp hệ và chỉ số.
const targets = profiles.map(p => new Unit(p, 1, config));
const attr = u => {
  const s = k => u.stats.normalized(k);
  const [e1, e2] = [u.types[0], u.types[1]].map(t => t ? EL[t] ?? 0 : 0);
  return [s("hp"), s("dam"), s("crit"), s("def"), s("arm"), s("speed"), u.combat.hit, u.combat.dodge, u.combat.critX, u.combat.tness, e1 + 100 * e2].join(",");
};
const lua = [], ours = [];
let id = 0, unknownElement = 0;
for (const p of profiles) {
  const a = new Unit(p, 0, config);
  const game = gameProfile(p.id);
  for (const s of a.skills) {
    const pair = gameSkillMap(p.id).find(m => m.project === s.id);
    if (!pair || !["good","fair"].includes(pair.quality)) continue;
    const gs = game.skills.find(g => g.id === pair.game);
    s.parts.forEach(part => {
      if (!part.game) return;
      const index = gs.components.findIndex(c => JSON.stringify(c) === JSON.stringify(part.game));
      if (index < 0) throw new Error("không tìm thấy thành phần " + s.id);
      for (const t of targets) {
        let audit;
        const result = damage(config, a, t, part, 0, 1, 1, d => { audit = d; });
        if (EL[part.element] === undefined) unknownElement++;
        lua.push([id, gs.id, index, attr(a), attr(t), EL[part.element] ?? 0].join("\t"));
        ours.push({id, attacker:p.id, target:t.id, skill:s.id, gameSkill:gs.id, index, result,
          raw:audit.raw, condition:audit.condition, type:audit.type, other:audit.offenseBuffs*audit.mitigation*audit.elementalMitigation*audit.adaptability*audit.strongest*audit.typeBonus*audit.vulnerability});
        id++;
      }
    });
  }
}
writeFileSync(out + "/cases.tsv", lua.join("\n") + "\n");
writeFileSync(out + "/ours.json", JSON.stringify(ours));
console.log(JSON.stringify({cases:id, attackers:new Set(ours.map(o => o.attacker)).size, skills:new Set(ours.map(o => o.skill)).size, targets:targets.length, unknownElement}));
