import { readFileSync, writeFileSync } from "node:fs";

const catalog=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const entries=`
G1|Full|Battle.start|G1/G5/AR12|Tê liệt chặn cast ở ngưỡng 50%.
G2|Partial|Battle.cast, skillKit|G2/G6/G7/G8/G9|10%, ×2,5 và hệ số riêng trong kit; còn thiếu tương tác chính xác/bền của một số chiêu.
G3|Full|schedule|G3|Giữ gauge, seed khi bằng thời điểm, tie cố định cho kiểm thử.
G4|Partial|Battle.postCast|P3/P4/P7/P8|Roll 40% cho Dragon Royale, thêm hiệp; chưa áp cho mọi nguồn tăng lực hành động.
G5|Full|Battle.step, Battle.start|G1/G5/AR12|Chạy đầu hiệp và hết hạn trước khi xét khả năng cast.
G6|Partial|Battle.hit, Battle.onKo, Unit.gain|G2/G6/G7/G8/G9|Nội suy 90% HP, Nộ theo tấn công và KO; thời điểm/bù nhiều nguồn vẫn là mô hình.
G7|Partial|Battle.dispel, Battle.routeDebuff, Battle.cast|G7/P6/Z4 và N8/N11/N12/N13|Miễn/chặn, buff được bảo vệ, khiên và Hộ Vệ tách riêng; còn thiếu ngoại lệ giải trừ từng chiêu và né.
G8|Partial|Battle.resonance, damage|G2/G6/G7/G8/G9|Đếm CH đầu trận, giữ khi KO, bỏ qua với mục tiêu CH và Harvest; Kháng bạo/Né chưa mô phỏng.
G9|Partial|damage, effectiveness, sameType|G2/G6/G7/G8/G9|Bảng hệ, STAB, ∞, tuyết và ngoại lệ đã mã hóa; chưa có đầy đủ ngoại lệ gốc của mọi chiêu.
G10|Full|coefficient, damage, initialBattleStats|G10|Công thức nghiên cứu, chuẩn hóa theo K_scale, giữ F₀/r và hệ số suy ra.
P1|Full|opening, convert|P1/P2/P5/GA3/GA7|Snapshot DAM→CRIT và CRIT→HP, cộng phẳng, giữ nguồn.
P2|Full|damage.offense, skillKit|P1/P2/P5/GA3/GA7|Công hiệu dụng dùng DAM/DEF thực chiến; Collision Course giữ loại CRIT và dùng DAM.
P3|Full|Battle.cast, Battle.componentContext|P3/P4/P7/P8|Chuỗi theo mục tiêu, AOE giữ chuỗi mục tiêu trúng, trần 3.
P4|Full|Battle.postCast|P3/P4/P7/P8|Phạm vi cặp, roll ở tấn công đầu và CD4; 40% là tham số mô hình G4.
P5|Partial|opening, Battle.start, Battle.postCast, Battle.hit|P1/P2/P5/GA3/GA7 và P5 refresh|Power Charging/Heavy Guard phân biệt đội/cá nhân, Firm, Dragon Field, Dragon Cheer, Tụ Quang; Firm theo lượt dùng phạm vi mô hình; còn thiếu ngoại lệ Spotlight.
P6|Full|Battle.hit, damage|G7/P6/Z4|Phản 60% HP thực mất, xét giảm ST của đích; khiên hấp hết không phản.
P7|Partial|Battle.postCast, Battle.sacrifice|P3/P4/P7/P8|Chi phí bằng HP thực mất từ cast; thứ tự tương tác với khiên/giảm ST cần log.
P8|Full|Battle.postCast|P3/P4/P7/P8|Hai loại buff vĩnh viễn theo cặp, tích >3 tầng.
Z1|Partial|opening, Battle.hit, Battle.bind|Z1/Z2/Z3/Z5/Z6/Z7/Z8|Kế thừa Aura, miễn debuff, kháng hệ và Horde; còn thiếu vài điều kiện Aura Break và tương tác né.
Z2|Partial|opening|Z1/Z2/Z3/Z5/Z6/Z7/Z8|Nguồn Power Construct độc lập và tồn tại khi chủ chết; đánh trúng né đặc biệt chưa chạy.
Z3|Full|Battle.bind|Z1/Z2/Z3/Z5/Z6/Z7/Z8|Bind lợi refresh khiên 30%, tăng ST/bền/hai thủ, miễn debuff vẫn nhận.
Z4|Full|Battle.hit|G7/P6/Z4|Từng hit thường, kể cả vào khiên, Harvest không cấp tầng, trần 10.
Z5|Full|Battle.postTarget, Battle.bind|Z1/Z2/Z3/Z5/Z6/Z7/Z8 và Z5 miễn Bind|Nộ trực tiếp và Nộ từ debuff độc lập.
Z6|Full|Battle.componentContext, damage|Z1/Z2/Z3/Z5/Z6/Z7/Z8|Uy lực 20 và phần 200% HP đích riêng; phần HP giữ tương tác ST thường.
Z7|Full|Battle.dispel, Battle.cast|Z7 Core Enforcer|Chỉ xóa khiên đích chính; xóa Nộ và buff thường toàn địch, giữ buff/khiên bảo vệ.
Z8|Full|Battle.routeDebuff, Battle.bind|Z1/Z2/Z3/Z5/Z6/Z7/Z8 và Z5 miễn Bind|Miễn Bind và phần Nộ thuộc Bind, còn giảm Nộ trực tiếp.
U1|Partial|opening, Battle.cast|U1–U7|Overclocking 80% hai hiệp; kiểm hết hạn Speed và snapshot, thiếu test riêng tỷ lệ/hệ số bạo.
U2|Full|opening, convert|U1–U7|Unova lấy Current đã Overclock.
U3|Full|opening, convert|U1–U7|Thêm 25% Current Speed mỗi nguồn; giữ Speed nguồn và không cập nhật khi hết buff.
U4|Full|Battle.start|U1–U7 và U4 solo|Kiểm tra sau ba hiệp, miễn cá nhân nếu đối tác sống hoặc +100% Speed.
U5|Full|Battle.start|U1–U7|Miễn vẫn giữ khi đối tác chết sau mốc.
U6|Full|opening|U1–U7|25 điểm Nộ đúng một lần đầu trận.
U7|Full|Battle.crystal, Battle.cast|U1–U7|×2,5 chỉ nhân hai hit thường, hai hit HP thực chiến độc lập.
GA1|Partial|guardian, opening, Battle.postCast|GA1/GA2/GA4/GA5/GA6/GA8|Hai Guardian Press có nguồn độc lập; ví dụ còn 9%; cần kiểm ma trận tổ hợp đội hình ngoài sáu đội.
GA2|Partial|opening, Battle.galarStart, Battle.postCast|GA1/GA2/GA4/GA5/GA6/GA8|Bốn nội tại, Veteran, phạm vi và Smashing copy tắt; chưa đủ hiệu ứng kích hoạt hành động của hai vua.
GA3|Full|opening, convert, Battle.hit, damage|P1/P2/P5/GA3/GA7 và GA3 riêng|DAM/HP Current, Energy Charge và phản 60% HP thực mất.
GA4|Partial|Battle.available, Battle.postCast|GA1/GA2/GA4/GA5/GA6/GA8|3 cast tấn công, +25%/+40 Nộ, khóa 2 hiệp và thêm lượt; thời hạn +25% chưa xác minh.
GA5|Full|Battle.cast, Battle.componentContext|GA5 Intrepid|Chuỗi riêng từng đối thủ; AOE giữ chuỗi đích tiếp tục trúng, trần 3.
GA6|Partial|Battle.galarStart, opening, Battle.onKo|GA1/GA2/GA4/GA5/GA6/GA8|Kế thừa đã mã hóa tồn tại khi cả hai vua chết; còn thiếu tương tác nội tại/Pro theo danh tính.
GA7|Full|damage.offense, skillKit|P1/P2/P5/GA3/GA7|DAM hiệu dụng cộng 25% hai thủ theo giả định.
GA8|Full|Battle.galarStart|GA1/GA2/GA4/GA5/GA6/GA8|Stack bản sao chỉ vào Eternatus, gốc vào hai vua.
AR1|Full|opening|AR1–AR7/AR12|Primordial Light +50% hai công và +40% Speed dù có một Arceus.
AR2|Full|opening, Battle.hit|AR1–AR7/AR12|Bất tử cá nhân chỉ một lần và tiêu hao khi chặn chết.
AR3|Full|Battle.postCast, Unit.protect|AR1–AR7/AR12|Làm mới khiên 200% HP có bảo vệ 3 hiệp.
AR4|Full|Battle.postCast|AR1–AR7/AR12|Void cộng vĩnh viễn 15% mỗi lần, theo số lần không giới hạn trần.
AR5|Full|Battle.available, skillKit|AR1–AR7/AR12|Primal Birth kỹ năng thường, phong ấn Nộ chỉ khóa Void.
AR6|Full|Battle.onKo|AR1–AR7/AR12|Void kết liễu đích đang mang dấu thì xếp lượt thêm ngay.
AR7|Full|Battle.postTarget, Battle.routeDebuff|AR1–AR7/AR12|Chọn hai skill, có thể gồm Nộ; bảo vệ khỏi dispel, có tuyến phản xạ/miễn.
AR8|Full|Battle.cast, Battle.available|AR8–AR11|Cấp Nộ cho đồng đội khác, riêng policy có thể không chọn.
AR9|Full|Battle.sacrifice, Battle.hit|AR8–AR11|Đồng đội được cast kể cả giá HP làm Mesprit gục.
AR10|Full|opening, Battle.hit|AR8–AR11|Pro đã chọn hồi sinh một lần ở mức 50%.
AR11|Full|Battle.cast|AR8–AR11|Chi phí 80% max HP bất kể Nộ thiếu bao nhiêu.
AR12|Full|Battle.start|G1/G5/AR12 và AR1–AR7/AR12|Xóa bất tử toàn địch trước hành động, kể cả lượt mất do khống chế.
N1|Full|opening, initialBattleStats|N1/N2/N3/N7/N9/N10/N15|Catalog đã làm tròn +20%, giữ cấp và không cấp Resonant.
N2|Full|opening, damage|N1/N2/N3/N7/N9/N10/N15|Hai nguồn giảm riêng, mỗi nguồn +20% hai công và +10% Speed.
N3|Partial|Battle.thresholds, Battle.start, opening|N1/N2/N3/N7/N9/N10/N15 và N8/N11/N12/N13|Bốn Pro có logic; bổ sung kiểm cooldown, thứ tự hồi máu và đánh giáp ngưỡng.
N4|Full|Battle.componentContext|N4/N5/N6/N14|Hệ số tuyến tính từ tầng còn hiệu lực có trước đòn.
N5|Full|Battle.postTarget, Battle.debuff|N4/N5/N6/N14|Khóa Nộ 3 hiệp nếu còn dấu từ dạng khác, qua tuyến debuff.
N6|Full|skillKit, Battle.cast|N4/N5/N6/N14|DAM/CRIT đúng dạng, uy lực 50, AOE, không hệ, bypass/xóa bảo vệ.
N7|Full|Battle.start, Unit.expire|N1/N2/N3/N7/N9/N10/N15|Shadow đầu mỗi hiệp của Moon/Mega, hiệu lực một hiệp.
N8|Full|Battle.routeDebuff|N8/N11/N12/N13|Debuff chuẩn đi chung tuyến phản xạ, thao tác tài nguyên tức thời tách riêng.
N9|Full|Battle.thresholds|N1/N2/N3/N7/N9/N10/N15|Cả hai dạng dưới 50%, dạng KO tính thỏa; dạng còn sống cần đáp ứng ngưỡng.
N10|Full|Battle.start|N1/N2/N3/N7/N9/N10/N15|Neuroforce cho Rồng gồm Mega, Ultra Burst lượt chẵn.
N11|Full|Battle.routeDebuff, opening|N8/N11/N12/N13|Phản chắc chắn; Bền đưa vào bộ tính Kháng bạo riêng.
N12|Full|Battle.routeDebuff|N8/N11/N12/N13|Hai nguồn phản cùng có thì hủy hiệu ứng.
N13|Full|Battle.routeDebuff|N8/N11/N12/N13|Miễn của nguồn chặn debuff bị phản.
N14|Full|Battle.cast, Battle.postTarget|N4/N5/N6/N14|Mỗi tầng tách hạn, thêm sau trúng, không refresh cả cụm.
N15|Full|opening|N1/N2/N3/N7/N9/N10/N15|Prism giữ khi một dạng gục, không gắn với HP chủ.
`.trim().split("\n").map(line=>line.split("|"));

const effects=[
  ["Chung","Chính xác, Né, ẩn thân và tương tác đánh xuyên né","Missing","Chưa có mô hình né đủ để kiểm định các ngoại lệ của skill."],
  ["Chung","Ngủ giảm hiệp khi bị đánh; phong ấn theo các ngoại lệ độc nhất","Missing","Trạng thái chặn hành động có chỗ dùng chung, thiếu cơ chế giảm hiệp khi bị đánh và ngoại lệ."],
  ["Chung","Nhiều sân đồng thời và ưu tiên phần uy lực/thủ","Missing","Tuyết, lực Rồng và Eternamax mới có tác dụng cục bộ; chưa có quy tắc sân tổng quát."],
  ["Paldea","Dragon Blast và Dragon Flame","Missing","Nguồn gốc chưa có thông số; không tạo chiêu thay thế."],
  ["Paldea","Cướp DEF, cướp buff, cướp ST skill, Sóng Điện và Firm theo lượt","Partial","Có xóa buff trong một số chiêu; còn thiếu chuyển chỉ số/công và trigger riêng."],
  ["Paldea","Spotlight, Tụ Quang, phản của Breaking Swipe, Flash Cannon","Partial","Tụ Quang một hiệp theo hồ sơ hiệu chỉnh; ngưỡng tính và sự kiện Flash còn giả định."],
  ["Zygarde","Flare Core Enforcer đòn 100% toàn địch bổ sung, cắt tích lực","Partial","Có pha AOE sau đòn chính, không nhận hệ số Bind; còn thiếu các loại tích lực. Test Zygarde Core."],
  ["Zygarde","Holy Body, Aura Break, Bind lợi/hại và miễn né","Partial","Thời hạn/tầng Bind đã mô hình; Aura Break lên Ác/Yêu đã có, né đặc biệt chưa đủ."],
  ["Unova","Natural Gift, Teravolt/Turboblaze, Tinh Thể Băng và tuyệt kỹ liên kết","Partial","Tuyết và các phần HP đã có; thiếu boost chéo, đủ loại miễn và hiệu ứng từng kỹ năng Black/White."],
  ["Galar","Beast Slash/Beast Blast","Missing","Nguồn chưa có mô tả kỹ năng."],
  ["Galar","Moonblast, cướp chỉ số Steel Beam, lần kích hoạt Dynamax Mystery","Partial","Moonblast có buff/mark; còn thiếu cướp DEF và kích hoạt khi HP xuống dưới 50%."],
  ["Arceus","Ultimate Being, Primal Birth, Void, Perish Song","Partial","Các ID PvP có test; Azure Flute đã có reset và Nộ sau Void; dấu khi nhiều nguồn và phần chống giảm vẫn cần đối chiếu."],
  ["Arceus","Mesprit: Weaken, Defend, Drain, Farewell và đòn phụ","Partial","Cấp Nộ/chi phí/hồi sinh có test; công đòn Drain giả định, còn thiếu cơ chế chuyên biệt của từng chiêu hỗ trợ."],
  ["Arceus","Ho-Oh: Afterglow, Aeroblast 2, Safeguard nền, Flamethrower 1, Sacred Fire 2","Partial","Có Ash/Cháy và phí HP được ghi; dấu nhiều nguồn, thời điểm kết thúc bất tử và đường cong uy lực theo HP thiếu kiểm chứng."],
  ["Necrozma","Moongeist Beam đòn cộng thêm, Mirror Light, phủ sân và các chiêu riêng","Partial","Chuỗi Photon có test; đòn Moongeist bổ sung còn mâu thuẫn nguồn và chưa được bật."],
].map(([team,effect,status,notes])=>({team,effect,status,notes}));

const source=catalog.rules.filter(r=>/^(G|P|Z|U|GA|AR|N)\d+$/.test(r.code??""));
if (source.length!==68||entries.length!==68||new Set(entries.map(row=>row[0])).size!==68) throw new Error("Cần 68 ID khác nhau.");
const tests=readFileSync(new URL("../tests/unified.mjs",import.meta.url),"utf8");
const rules=source.map(item=>{
  const entry=entries.find(row=>row[0]===item.code);
  if (!entry) throw new Error("Thiếu "+item.code);
  const [id,status,implementation,test,notes]=entry;
  for (const label of test.split(" và ")) if (!tests.includes(label)) throw new Error("Thiếu test "+label);
  return {id,source:item.source,sourceStatus:item.source.status,status,implementation,test,notes};
});
const statuses=["Full","Partial","Missing"];
const count=rows=>Object.fromEntries(statuses.map(status=>[status,rows.filter(row=>row.status===status).length]));
const summary={rules:count(rules),effects:count(effects)};
const root=new URL("../reports/combat-v3.4/",import.meta.url);
const raw=JSON.stringify({summary,rules,effects},null,2)+"\n";
const md=[
  "# Coverage cơ chế Combat Engine v3.4",
  "",
  "Full nghĩa là phạm vi của mã PvP được mô phỏng và kiểm tra ở mức được ghi trong bảng. Cột nguồn cho biết trạng thái quy tắc trong PvP v2.0, kể cả quy tắc được thống nhất là mô hình. Bảng hiệu ứng bổ sung ghi những phần còn thiếu ngoài phạm vi hẹp của từng mã.",
  "",
  `Mã PvP: **${summary.rules.Full} Full, ${summary.rules.Partial} Partial, ${summary.rules.Missing} Missing**. Nhóm hiệu ứng cần theo dõi bên dưới: **${summary.effects.Partial} Partial, ${summary.effects.Missing} Missing**.`,
  "",
  "| ID | Nguồn PvP | Trạng thái | Mã | Test | Phạm vi |",
  "| --- | --- | --- | --- | --- | --- |",
  ...rules.map(r=>`| ${r.id} | [dòng ${r.source.line}](../../apps/web/public/catalog/mechanics.md#L${r.source.line}) | ${r.status} | ${r.implementation} | ${r.test} | ${r.notes} |`),
  "",
  "## Hiệu ứng ngoài phạm vi kiểm thử đầy đủ",
  "",
  "| Đội | Hiệu ứng | Trạng thái | Phần cần xử lý |",
  "| --- | --- | --- | --- |",
  ...effects.map(r=>`| ${r.team} | ${r.effect} | ${r.status} | ${r.notes} |`),
  "",
  "Các hàm nêu trong bảng nằm trong [engine Unified](../../apps/web/app/research/unified/). Ca kiểm thử nằm trong [tests/unified.mjs](../../tests/unified.mjs).",
  "",
].join("\n");
for (const [name,content] of [["coverage.json",raw],["COVERAGE.md",md]]) {
  const url=new URL(name,root);
  if (process.argv.includes("--check")) {
    if (readFileSync(url,"utf8")!==content) throw new Error("Coverage thay đổi: "+name);
  } else writeFileSync(url,content);
}

const { teamIds }=await import("../apps/web/app/research/unified/opening.ts");
const { skillKit }=await import("../apps/web/app/research/unified/skills.ts");
const profileIds=[...new Set(Object.values(teamIds).flat())];
const catalogProfiles=catalog.profiles.filter(profile=>profileIds.includes(profile.id));
const verified=new Set(`miraidon-2 miraidon-7 koraidon-2 koraidon-8 archaludon-3 archaludon-4 zygarde-1 zygarde-2
zygarde-3 zygarde-flare-8 unova-kyurem-2 zacian-2 zamazenta-10 arceus-9 necrozma-sun-2 necrozma-moon-2
necrozma-sun-7 necrozma-moon-7`.split(/\s+/));
const partialPassive=new Set(`miraidon-1 miraidon-8 miraidon-9 miraidon-10 miraidon-11 koraidon-1 koraidon-3 koraidon-9
koraidon-10 koraidon-11 koraidon-12 archaludon-1 archaludon-2 zygarde-flare-1 zygarde-flare-2 zygarde-flare-3
zygarde-flare-4 zygarde-flare-5 zygarde-flare-6 zygarde-flare-7 unova-kyurem-1 unova-kyurem-3 black-kyurem-1
black-kyurem-6 black-kyurem-7 white-kyurem-1 white-kyurem-6 white-kyurem-7 zacian-1 zacian-7 zacian-9 zacian-10
zacian-11 zamazenta-1 zamazenta-2 zamazenta-7 zamazenta-9 zamazenta-11 eternatus-5 eternatus-7 eternatus-8
eternatus-9 arceus-1 arceus-6 arceus-7 arceus-8 source-25-24-6 source-25-24-7 source-25-24-8 source-25-15-bt-0-1
mega-necrozma-1 mega-necrozma-6 mega-necrozma-7 necrozma-sun-1 necrozma-sun-6 necrozma-moon-1 necrozma-moon-6`.split(/\s+/));
const inventory=catalogProfiles.flatMap(profile=>{
  const kit=new Map(skillKit(profile).map(skill=>[skill.id,skill]));
  const abilities=profile.breakthrough?.slots.find(slot=>slot.label==="Đặc tính");
  const afterglow=profile.id==="source-25-15"?abilities?.choices.find(choice=>choice.branch===1):undefined;
  const all=[...profile.skills.filter(skill=>!afterglow||skill.id!=="source-25-15-1"),
    ...(profile.breakthrough?.slots.flatMap(slot=>slot.choices.filter(choice=>kit.has(choice.id)||choice===afterglow))??[])];
  return all.flatMap(skill=>{
    const active=kit.get(skill.id);
    const slot=profile.breakthrough?.slots.find(s=>s.baseSkillId===skill.id);
    if (!active&&slot?.choices.some(choice=>kit.has(choice.id))) return [];
    const status=verified.has(skill.id)?"Full":active||partialPassive.has(skill.id)||skill===afterglow||skill.category==="resonance"?"Partial":"Missing";
    return [{id:skill.id,profile:profile.id,pokemon:profile.name,name:skill.name,source:skill.source,status,
      details:active?[...active.parts.map(part=>part.kind==="normal"?`${part.attack.toUpperCase()} ${part.power}`:`${part.kind} ${part.ratio}`),
        active.effect??""].filter(Boolean).join(", ")||"Kỹ năng hỗ trợ":
        status==="Missing"?"Hiệu ứng nguồn chưa có logic tương ứng.":
        skill.category==="resonance"?"Hệ số ST có test G8; Kháng bạo/Né chưa có thuật toán.":"Logic trong opening.ts hoặc Battle.start; chi tiết theo bảng 68 mã."}];
  });
});
const inventoryFile=new URL("EFFECTS.md",root);
const inventoryMd=[
  "# Hiệu ứng của 17 hồ sơ v3.4",
  "",
  "Mỗi dòng liên kết một hiệu ứng/kỹ năng được catalog định danh với trạng thái triển khai. Các nhánh trong build được liệt kê theo nguồn đột phá. Full dùng cho phạm vi đã kiểm chứng của dòng. Partial gồm đòn hoặc nội tại còn thiếu trigger, điều kiện, phạm vi hoặc test. Missing ghi hiệu ứng chưa có logic tương ứng. Các tương tác chung và cơ chế chưa có tên trong catalog được liệt kê trong [coverage](COVERAGE.md).",
  "",
  ...catalogProfiles.flatMap(profile=>[
    `## ${profile.name}`,"",
    "| Kỹ năng hoặc nội tại | Nguồn | Trạng thái | Chi tiết |",
    "| --- | --- | --- | --- |",
    ...inventory.filter(row=>row.profile===profile.id).map(row=>
      `| ${row.name.replaceAll("|","\\|")} | [${row.source.document}:${row.source.line}](../../apps/web/public/catalog/${row.source.document}.md#L${row.source.line}) | ${row.status} | ${row.details} |`),"",
  ]),
].join("\n");
if (process.argv.includes("--check")) {
  if (readFileSync(inventoryFile,"utf8")!==inventoryMd) throw new Error("Danh mục hiệu ứng thay đổi.");
} else writeFileSync(inventoryFile,inventoryMd);
