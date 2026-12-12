import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

// Lưu trữ: kiểm toán này đo công thức nghiên cứu F₀/K của engine ≤ v4.1. Engine game-2024-09-14 đã thay công thức đó,
// nên công cụ chỉ chạy đúng tại commit cfb9d11 (trước khi thay engine). Mã được giữ nguyên để đối chiếu.
throw new Error("unified-coverage-v36.mjs là kiểm toán lưu trữ của công thức F₀/K (engine ≤ v4.1). Chạy tại commit cfb9d11: git worktree add ../pokemon-v41 cfb9d11 && cd ../pokemon-v41 && node tools/unified-coverage-v36.mjs --check");

const folder=new URL("../reports/combat-v3.6/",import.meta.url);
const read=relative=>readFileSync(new URL(relative,folder),"utf8");
const baseline=JSON.parse(read("../combat-v3.5/coverage.json"));
const source=read("../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md").split("\n");
const tests=read("../../tests/unified.mjs");
const fixes={
  G3:{interaction:["Verified","v3.6 boundaries","Gauge giữ phần vượt, lượt lập lịch dừng khi mọi Speed bằng 0 thay vì tiếp tục vòng lặp."]},
  G7:{interaction:["Verified","v3.6 G7","Tẩy theo đúng cực tính, giữ bảo vệ và trạng thái né có đường xử lý riêng."]},
  G10:{research:["Model","G10 · F0;v3.6 boundaries","Công thức F₀/r/k được kiểm độc lập, chưa có công thức hay quy tắc làm tròn của game."]},
  P2:{calculation:["Model","P1/P2/P5/GA3/GA7","DAM + 0,5 DEF là mô hình đã ghi rõ, thiếu hệ số game."]},
  GA7:{formula:["Model","P1/P2/P5/GA3/GA7","DAM + 0,25 DEF + 0,25 ARM là mô hình đã ghi rõ, thiếu hệ số game."]},
  GA6:{persistence:["Verified","GA1/GA2/GA4/GA5/GA6/GA8;v3.6 seal","Kế thừa tồn tại khi hai vua gục. Seal của Eternabeam tới địch còn sống sau khi mục tiêu chính gục."]},
  AR6:{outcome:["Verified","v3.6 AR6","Xếp một lượt kế tiếp ngay sau Void nếu có KO mục tiêu mang dấu, tối đa một yêu cầu trong một cast."],
    simultaneous:["Model","v3.6 AR6","Hai cách thời điểm hạch toán dấu on-ko và after-cast có trace đối chứng, nguồn chưa phân biệt."]},
  AR8:{eligibility:["Verified","AR8–AR11;v3.6 resource transaction","Kỹ năng phải hợp lệ khi chọn, Mesprit sống và đứng khác caster nếu Nộ chưa đủ. Phí HP được xử lý trước cast."]},
  N3:{cooldown:["Model","v3.6 passive cooldown","Hồi chiêu Pro độc lập với hồi chiêu skill chủ động. Thứ tự các Pro đồng thời và biên 2 hiệp chưa có replay game."]},
  N5:{trigger:["Verified","N4/N5/N6/N14;v3.6 N5/N14","Nhớ mục tiêu từng trúng dạng kia (base:1900,1921). Hết tầng N14 chỉ ngừng nhân sát thương."]},
  N14:{expiry:["Verified","v3.6 N5/N14","Tầng riêng ba hiệp. Sau hết tầng, hệ số sát thương trở lại 1."]},
};
const implementation={
  G3:"scheduler.schedule, Battle.run",
  G7:"Battle.dispel, Battle.routeDebuff, Battle.hit",
  G10:"config.coefficient, damage.damage, Battle.hit, BattleStats.apply",
  P2:"damage.offense, Battle.componentContext",
  GA6:"opening.opening, Battle.resolveCast",
  GA7:"damage.offense, Battle.stealDefense",
  AR6:"Battle.cast, Battle.onKo, Battle.reassignMark",
  AR8:"Battle.available, Battle.payUltimate",
  N3:"Battle.thresholds, Battle.onKo, Unit.passiveCooldowns",
  N5:"Battle.postTarget",
  N14:"Battle.resolveCast, Battle.postTarget",
};
const rules=baseline.rules.map(rule=>{
  assert.ok(source[rule.source.line-1]?.includes(`| ${rule.id} |`),rule.id);
  const atoms=rule.atoms.map(atom=>{
    const edit=fixes[rule.id]?.[atom.dimension];
    const row=edit?{...atom,status:edit[0],test:edit[1],description:edit[2],implementation:implementation[rule.id]}:atom;
    for (const label of row.test.split(";").filter(Boolean)) assert.ok(tests.includes(label),`${row.id} ${label}`);
    assert.ok(row.source&&row.implementation,row.id);
    return {...row,v35Status:atom.status};
  });
  return {...rule,baseline:rule.status,status:atoms.every(a=>a.status==="Verified")?"Full":"Partial",atoms};
});
const atoms=rules.flatMap(r=>r.atoms);
assert.equal(rules.length,68);
assert.equal(atoms.length,195);
assert.equal(new Set(atoms.map(a=>a.id)).size,195);
const count=(rows,labels)=>Object.fromEntries(labels.map(label=>[label,rows.filter(r=>r.status===label).length]));
const summary={rules:count(rules,["Full","Partial","Missing"]),atoms:count(atoms,["Verified","Model","Blocked"]),
  changed:rules.filter(r=>r.baseline!==r.status).map(({id,baseline,status})=>({id,from:baseline,to:status}))};
function csv(rows) {
  const keys=Object.keys(rows[0]);
  return keys.join(",")+"\n"+rows.map(row=>keys.map(k=>'"'+String(row[k]).replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
}
const coverage=[
  "# Coverage Combat Engine v3.6","",
  `**${summary.rules.Full}/68 Full**, ${summary.rules.Partial} Partial. Toàn bộ 195 quy tắc nguyên tử có nguồn và vị trí thực thi. Quy tắc chưa xác nhận được tách riêng trong ma trận.`,"",
  "| Mã | v3.5 | v3.6 | Phần cần dữ liệu |","| --- | --- | --- | --- |",
  ...rules.map(r=>`| [${r.id}](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L${r.source.line}) | ${r.baseline} | ${r.status} | ${r.atoms.filter(a=>a.status!=="Verified").map(a=>a.id+" "+a.description).join("<br>")} |`),"",
].join("\n");
for (const [name,bytes] of [["RULE_MATRIX.csv",csv(atoms)],["coverage.json",JSON.stringify({summary,rules},null,2)+"\n"],["COVERAGE.md",coverage]]) {
  if (process.argv.includes("--check")) assert.equal(read(name),bytes,name);
  else writeFileSync(new URL(name,folder),bytes);
}
console.log(JSON.stringify(summary));
