import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

// Lưu trữ: kiểm toán này đo công thức nghiên cứu F₀/K của engine ≤ v4.1. Engine game-2024-09-14 đã thay công thức đó,
// nên công cụ chỉ chạy đúng tại commit cfb9d11 (trước khi thay engine). Mã được giữ nguyên để đối chiếu.
throw new Error("unified-coverage-v35.mjs là kiểm toán lưu trữ của công thức F₀/K (engine ≤ v4.1). Chạy tại commit cfb9d11: git worktree add ../pokemon-v41 cfb9d11 && cd ../pokemon-v41 && node tools/unified-coverage-v35.mjs --check");

const path=new URL("../reports/combat-v3.5/",import.meta.url);
const old=new URL("../reports/combat-v3.4/coverage.json",import.meta.url);
const baseline=JSON.parse(readFileSync(old));
const testText=readFileSync(new URL("../tests/unified.mjs",import.meta.url),"utf8");
// Columns describe independently testable obligations. A stable source reference and a test
// title accompany every verified atom or modeled assumption.
const entries=`
G1|G1/G5/AR12|V activation Khi Tê liệt và đến lượt, hệ thống thử khả năng dùng skill~V calculation roll < 0,50 chặn cast; đúng mốc 0,50 vẫn cast~V interaction Đầu hiệp và hiệp cá nhân vẫn được tính nếu mất lượt
G2|v3.5 U1|V calculation Bạo kích gốc 10%, hệ số ×2,5~V priority Hệ số riêng được ưu tiên; Overclocking thay đổi riêng xác suất và hệ số~B exceptions Mức chữ “cao” và cách gộp các lớp Bền/Resonant chưa có hệ số nguồn đầy đủ
G3|G3 · scheduling|V trigger So thời điểm đến 10.000 từ Speed thực chiến~V calculation Đồng thời thì RNG có seed; fixed chỉ dùng đối chứng~V interaction Gauge đã tích không mất khi đổi Speed
G4|P3/P4/P7/P8|V interaction Thêm hiệp chạy đầu hiệp, không cộng gauge giả định~M probability Roll 40% cho Dragon Royale theo ước lượng đã ghi~B activation Nhiều nguồn “tăng lực hành động” thiếu mốc đầu, phạm vi gộp hoặc độ lớn
G5|G1/G5/AR12|V order Hết hiệu lực và nội tại đầu hiệp chạy trước kiểm tra mất lượt~V immunity Choáng, ngủ, đóng băng chặn cast khi còn hiệu lực~V interaction Hiệp thêm vẫn tính là hiệp cá nhân
G6|v3.5 audit|V resource Dùng HP thực mất, không dùng incoming hay khiên~V limit Chặn tăng khi khóa, cap ở 100, ghi cả lần bị khóa~V activation +30 khi tấn công, +50 khi kết liễu~M calculation Nội suy theo 90% maxHP là mô hình, thứ tự nhiều nguồn còn thiếu bằng chứng
G7|G7/P6/Z4|V order Miễn debuff kiểm tra ngay khi gắn trước áp bảo vệ~V immunity Buff bảo vệ giữ khi xóa thường~V interaction Guardian chặn cast, khiên khác với Guardian~B exceptions Cướp/thao tác stat phức hợp, quy tắc phản và bảo vệ riêng chưa đầy đủ mọi chiêu
G8|G2/G6/G7/G8/G9|V scope Đếm nguồn đội khởi tạo, gồm cả đã KO~V calculation CH miễn và Harvest không hưởng, đòn hợp lệ dùng 1 + 0,5n~B exceptions Chưa biết cách áp/ghép −50% Bền và Né từ nhiều nguồn
G9|v3.5 accuracy|V type Hệ gốc dùng bảng Pokémon, STAB; ∞/trung tính theo bảng nguồn~V reach Tách đánh chắc trúng, Chính xác 100%, bốn trạng thái đặc biệt và Levitate~V timing Nguồn khai báo reach xét riêng từng đích trước Guardian/khiên~M accuracy Có profile đối chứng p = accuracy − evasion, mặc định ordinary unquantified~B exceptions Chưa có tỷ lệ Né mặc định và đầy đủ ngoại lệ theo từng chiêu
G10|G10 · F0;v3.5 HP invariant|V research F₀=150, r=0,25, k=7/15; công trừ thủ theo từng thành phần~V normalization Battle Stats và chuẩn hóa K_scale theo từng thuộc tính~V limits Xuyên thủ đặt F=0, miễn cho 0 và không sàn ST dương
P1|P1/P2/P5/GA3/GA7|V calculation Miraidon +36% DAM vào CRIT, Koraidon +50% CRIT vào maxHP~V order Chụp Current ở setup, không trừ nguồn và không hồi tố~V stacking Một khoản phẳng cho từng kích hoạt, lưu khóa nguồn
P2|P1/P2/P5/GA3/GA7|V calculation Mô hình đã chốt DAM+0,5 DEF thực chiến~V typing Collision giữ loại CRIT của đòn 2 và đọc DAM~V interaction Giữ uy lực và chọn đúng phòng thủ đối ứng
P3|P3/P4/P7/P8|V scope Electric Trace chuỗi theo mục tiêu, AOE chỉ tăng đích trúng~V calculation 60%/tầng, tối đa 3~M persistence Reset đích bỏ lỡ ở lượt đánh xen giữa là diễn giải
P4|P3/P4/P7/P8|V trigger Mở lần đầu tấn công của chủ sở hữu, CD4~V scope Chỉ đối tác sống nhận lần thử thêm hiệp~V interaction Không đẩy gauge; hiệu ứng G4 có tỷ lệ mô hình được tách riêng
P5|P5 refresh;v3.5 P5 both sources|V trigger Refresh sau Nộ của đúng chủ buff~V solo Koraidon −14% ST nhận/+14 điểm Kháng bạo, Miraidon +10% Speed/ST~V pair Có đối tác sống áp lớp 70%/50% cho đúng đội~V duration Lớp nguồn trước còn tới thời hạn của từng người nhận
P6|G7/P6/Z4|V trigger Chỉ phản khi bị địch gây mất HP thực tế~V calculation 60% HP mất, đích phản xét giảm ST~V interaction Khiên hấp hết không phản; không lặp phản qua phản
P7|P3/P4/P7/P8|V activation Flash Cannon tự nhận toàn bộ phần sát thương của nó, có test tránh nhân ST nhận thường~M calculation Mặc định lấy tổng HP đích thực mất làm chi phí~B interaction Chưa xác minh thứ tự và lớp bảo vệ của tự sát thương
P8|P3/P4/P7/P8|V targets Chỉ cặp Miraidon/Koraidon~V calculation Claw +25% CRIT/ST; Tail +30% DEF/ARM~V lifecycle Vĩnh viễn, kiểm vượt 3 tầng
Z1|Z1/Z2/Z3/Z5/Z6/Z7/Z8;v3.5 Z1 solo and GA1 scope|V condition Có Zygarde mở màn cấp Aura/Z/Horde riêng cho Flare~V conversion Khoản tăng DAM của nội tại chuyển thành CRIT của Flare~V immunity Miễn debuff/giảm chỉ số; giảm 50% Băng/Rồng/Yêu~V interaction Nhận Horde theo thành phần và giữ khi nguồn gục
Z2|v3.5 Z2/Levitate|V trigger Power Construct bắt đầu khi có cả hai dạng, giữ khi Zygarde KO~V scope Đội +50% ST skill và −25% ST nhận~V exception Đội đánh trúng bốn trạng thái né đặc biệt; không đổi tỷ lệ Né thường
Z3|Z1/Z2/Z3/Z5/Z6/Z7/Z8|V approval Bind lợi không bị miễn debuff chặn, refresh khiên 30% maxHP~V modifiers +30% ST/Kháng bạo/DEF/ARM mỗi tầng~M expiry Nguồn đồng minh duy nhất trong roster; cách hết hạn từng tầng vẫn chưa có dữ kiện rõ
Z4|G7/P6/Z4|V trigger Mỗi thành phần thường đến kể cả bị khiên ăn toàn bộ~V exclusions Harvest hoặc phần ngoài đòn thường không tích~V calculation Tối đa 10 tầng, mỗi tầng +10% công phù hợp/hai thủ/ST
Z5|Z5 miễn Bind|V calculation Trừ 10 Nộ trực tiếp và −10 nếu Bind được gắn~V timing Hai nguồn tách riêng, miễn Bind giữ trừ từ chiêu
Z6|Zygarde Core|V normal Đòn CRIT Rồng uy lực 20 giữ nguyên~V bonus Đủ 3 tầng Bind thêm phần theo 200% maxHP đích, riêng với Harvest~M defense Phần HP đi qua F0 và hiệu ứng thường theo mô hình damage
Z7|Z7 Core Enforcer|V target Khiên xóa ở đích chính; buff/Nộ áp toàn địch~V protection Khiên và buff không thể xóa được giữ khi không có ngoại lệ~V effect Xóa khác xuyên; đòn có hút 100% HP mất
Z8|Z5 miễn Bind|V immunity Chặn Bind bất lợi và khoản Nộ từ Bind~V resource Trừ Nộ trực tiếp từ chiêu vẫn được xét
U1|v3.5 U1|V trigger Hai dạng cùng vào trận, đúng hai hiệp đầu người nhận~V formula +80% DAM/CRIT/Speed, giảm 80% ST~M crit +80 điểm xác suất và nhân 1,8 hệ số theo cách gộp tạm, có test trước/sau expiry
U2|U1–U7|V order Snapshot Current sau Overclocking và buff mở màn đã áp~V scope Dùng mỗi nguồn Knight đúng dạng, không trừ nguồn
U3|U1–U7|V formula 25% Speed mỗi nguồn; 60% HP và công tương ứng~V persistence Không chạy lại sau expiry của nguồn~V units Chuẩn hóa per-stat trước khi chuyển
U4|U4 solo|V trigger Điểm kiểm tra sau ba lượt của từng dạng~V partner Đồng đội tương ứng sống thì miễn cá nhân; đã chết thì +100% Speed~V scope Không cấp hiệu ứng cho nhầm đối tác
U5|U1–U7|V persistence Buff miễn tới hết trận dù đối tác chết sau điểm kiểm tra~V exclusivity Không chuyển sang Speed khi đã nhận miễn
U6|U1–U7|V opening 25 điểm Nộ khi vào trận~V single Sau nhiều hiệp không kích hoạt lại
U7|U1–U7|V scaling 3 Tinh Thể Băng chỉ nhân ×2,5 lên hai thành phần 100 uy lực~V hp Hai hit +20% maxHP caster và không nhận riêng ×2,5~V lifecycle Trừ các tầng đã dùng rồi nhận thêm một
GA1|GA1/GA2/GA4/GA5/GA6/GA8;v3.5 Z1 solo and GA1 scope|V scope Hai lớp 70% độc lập nếu phù hợp, scope đội khi có Zacian; solo 14%~V stacking Phần nhận từ hai lớp là 9%, cùng nguồn refresh~V timing Kéo 1 hiệp theo người nhận; khác nguồn khi Nộ tương ứng
GA2|GA1/GA2/GA4/GA5/GA6/GA8|V inheritance Eternatus nhận bốn nội tại, giữ buff Veteran và không nhận skill Veteran chủ động~V scope Bản sao đầu hiệp chỉ cấp cho Eternatus; giữ nguồn gốc hai vua~B activation Mốc đầu và cách ghép lần cấp lực của Sword/Shield King chưa xác nhận, copy Smashing mặc định tắt
GA3|v3.5 GA|V conversion DAM +36% CRIT từ Zacian; maxHP +25% CRIT từ Zamazenta, hai nguồn độc lập~V order Chụp Current, cộng phẳng một lần~V reflect Phản HP thực mất 60%~V mitigation Energy Charge giảm 50% Lửa/Đất/Đánh/∞, giữ khi chủ gục
GA4|GA1/GA2/GA4/GA5/GA6/GA8|V activation Ba cast có thành phần tấn công từ riêng Eternatus, không đếm mỗi đích; sau dùng reset~V scope Cả đội +25% hai công/+40 Nộ, toàn địch khóa bốn chỉ số 2 hiệp~V timing Thêm hiệp, không CD thường~M expiration Hai hiệp của buff đồng đội là mặc định đối chứng
GA5|GA5 Intrepid|V tracking Mỗi Zacian/Eternatus giữ chuỗi độc lập trên từng đích~V scaling +60% mỗi tầng, trần 3~M persistence Reset chuỗi khi bỏ đích trong cast xen giữa như P3
GA6|GA1/GA2/GA4/GA5/GA6/GA8|V persistence Các nguồn được cấp lúc mở trận giữ khi một hoặc cả hai vua gục~V condition Chỉ kế thừa từ dạng xuất hiện, không cho thêm skill chủ động~B scope Một số Pro/trang bị và tương tác danh tính chưa đủ nguồn
GA7|P1/P2/P5/GA3/GA7|V formula Mô hình DAM+0,25 DEF+0,25 ARM dùng Current~V defense Dùng loại công/thủ và uy lực theo chiêu
GA8|GA1/GA2/GA4/GA5/GA6/GA8|V activation Kiểm đầu hiệp Eternatus khi nguồn vua đã vào trận~V target Bản sao chỉ cấp tầng cho Eternatus~V lifecycle Không đẩy tầng gốc cho hai vua
AR1|AR1–AR7/AR12|V opening Primordial Light tự tăng gấp đôi khi chỉ có chính Arceus~V formula +50% DAM/CRIT, +40% Speed, bảo vệ khỏi xóa
AR2|AR1–AR7/AR12|V activation Bất tử cá nhân cấp một lần~V consumption Chặn cú chí tử một lần rồi tiêu hao~V condition Không refresh đầu lượt
AR3|AR1–AR7/AR12|V trigger Khi dùng Primal Birth~V calculation Refresh đúng 200% Current maxHP, không cộng khiên cũ~V lapse 3 hiệp người nhận, không xóa bởi thao tác thường
AR4|AR1–AR7/AR12|V trigger Sau dùng Void~V calculation +15% DAM/CRIT/DEF/ARM mỗi lần~V duration Vĩnh viễn, không trần
AR5|AR1–AR7/AR12|V category Void là Nộ, Primal Birth là thường~V eligibility Phong ấn Nộ chỉ khóa Void; slot riêng và khống chế có thể khóa Birth
AR6|AR1–AR7/AR12|V trigger Void trực tiếp kết liễu đích mang dấu~V outcome Xếp hiệp ngay, không đẩy gauge~M simultaneous Dời dấu ngay giữa AOE, thứ tự chi tiết trong game chưa được chốt
AR7|AR1–AR7/AR12|V selection Chọn hai skill khác nhau có thể gồm Nộ~V interaction Qua phản xạ và miễn rồi mới gắn~V duration Khóa đúng 3 hiệp, không giải trừ
AR8|AR8–AR11|V eligibility Đồng đội khác Mesprit thiếu Nộ và Mesprit sống có thể thay HP~V policy Lựa chọn cạnh tranh với chiêu khác; trace giữ lý do và Nộ trước
AR9|AR8–AR11|V eligibility HP Mesprit dưới giá vẫn cấp Nộ được~V outcome Chi phí có thể làm Mesprit chết
AR10|AR8–AR11|V trigger Mesprit có Pro được phép hồi sinh do phí Nộ~V outcome Một lần đúng 50% maxHP, sau đó không lặp
AR11|AR8–AR11|V formula 80% maxHP Mesprit độc lập với lượng Nộ còn thiếu~V basis Dùng Current maxHP, quy đổi nhất quán khi K_scale khác
AR12|G1/G5/AR12|V order Xóa bất tử toàn địch một lần lúc đầu lượt, kể cả mất lượt~V scope Không làm mới quyền bất tử cá nhân~V survival Phân biệt cửa sổ miễn chết và nội tại một lần
N1|N1/N2/N3/N7/N9/N10/N15|V source Catalog +20% và làm tròn theo N1, giữ class Mega/thường~V initialization Battle Stats lấy bản đã cập nhật, không thêm 20% thứ hai~V exclusions Không tự cấp CH hay tăng uy lực kỹ năng
N2|N1/N2/N3/N7/N9/N10/N15|V sources Nhật và Nguyệt là hai nguồn, Mega không tạo nguồn thứ ba~V formula Mỗi nguồn +20% hai công +10% tốc, −15% ST, −25% phần vượt trung tính~V lifecycle Hết trận, nguồn chết không xóa
N3|N1/N2/N3/N7/N9/N10/N15|V grants Bốn Pro và nguồn tương ứng vẫn tồn tại sau KO~V trigger Dusk thêm hiệp, Dawn giảm và hút, Shadow đầu hiệp, Hàm Quang phản~M cooldown CD2 và ưu tiên phản ứng cùng tick hiện dựa trên hiệp cá nhân, thiếu trace game ở ranh giới
N4|N4/N5/N6/N14|V formula 1 + 2n riêng đích, dùng n trước hit~V order Thêm tầng sau trúng, không tính vào lần hiện tại
N5|N4/N5/N6/N14|V trigger Tồn tại tầng từ dạng kia~V lifecycle Khóa 3 hiệp và bảo vệ khi gắn~V immunity Qua tuyến phản hoặc miễn
N6|N4/N5/N6/N14|V attack Nhật dùng DAM, Nguyệt dùng CRIT, mỗi đòn uy lực 50~V type Không thuộc tính và AOE~V bypass Xuyên và xóa Guardian/khiên, giữ quy tắc khiên bảo vệ
N7|N1/N2/N3/N7/N9/N10/N15|V trigger Shadow đầu mỗi lượt khi có nguồn Nguyệt, gồm Mega kế thừa~V target Toàn địch bị khóa tăng bốn chỉ số~V expiry Mỗi lượt làm mới 1 hiệp, không auto khóa vĩnh viễn
N8|N8/N11/N12/N13|V scope Hàm Quang áp lên Nhật/Nguyệt và Mega kế thừa~V route Phản CC, Bind, khóa tài nguyên loại trạng thái trước miễn~B exceptions Cướp thuộc tính, thao tác trực tiếp không đồng nghĩa debuff, cần dữ liệu ranh giới
N9|N1/N2/N3/N7/N9/N10/N15|V trigger Cả hai dạng phải qua ngưỡng <50%~V KO Dạng KO tính là dưới ngưỡng~V negative Dạng sống ≥50% ngăn kích hoạt
N10|v3.5 fields|V eligibility Ally hệ Rồng gồm Mega, không mặc định Nhật/Nguyệt~V lifecycle Thủ/uy lực field mới nhất chồng lấn, giảm khắc hệ là lớp riêng~V timing Ultra Burst kích hoạt lượt chẵn
N11|N8/N11/N12/N13|V rate Phản luôn khi có Hàm Quang, không roll~V defense +50 Bền độc lập khỏi reflect
N12|N8/N11/N12/N13|V routing Cả hai có phản thì nhánh kết thúc trước áp dụng~V guard Không đệ quy hay gắn cho bên nào
N13|N8/N11/N12/N13|V routing Sau phản xét miễn của nguồn trước khi gắn~V protection Kể cả không thể xóa vẫn bị chặn khi gắn
N14|N4/N5/N6/N14|V scope Chung cho hai dạng trên từng mục tiêu~V expiry Mỗi tầng riêng ba hiệp, tầng mới không làm mới tầng cũ~V scaling Không áp trần khi nguồn không quy định
N15|N1/N2/N3/N7/N9/N10/N15|V persistence Hai lớp Prism vẫn có sau khi Nhật hoặc Nguyệt gục~V beneficiary Mega giữ đúng nguồn đã kế thừa
`.trim().split("\n");
const sourceSkills={
  G9:"base:365, 254, 307–327, 1879–1926; breakthrough:269, 432–436",
  G7:"mechanics:34–38", P5:"base:371,408,441", Z1:"base:905–913,949–952", Z2:"base:907",
  U1:"base:159–185", GA1:"base:294,325", GA2:"base:246–260,276–294,325", GA3:"base:247,277–279,293,325",
  GA6:"base:325", AR6:"base:127,131", AR8:"base:1359", N7:"base:1884,1926",
  N8:"base:1884,1905", N10:"base:1879,1885", N11:"base:1905",
};
const statusNames={V:"Verified",M:"Model",B:"Blocked"};
const rules=entries.map(line=>{
  const [id,test,definitions]=line.split("|");
  const previous=baseline.rules.find(rule=>rule.id===id);
  assert.ok(previous,id);
  for (const entry of test.split(";")) assert.ok(testText.includes(entry),entry);
  const atoms=definitions.split("~").map((definition,index)=>{
    const [,status,dimension,description]=/^(\w) (\S+) (.+)$/.exec(definition);
    assert.ok(statusNames[status]);
    return {id:id+"."+String(index+1).padStart(2,"0"),rule:id,dimension,description,status:statusNames[status],
      source:"mechanics:"+previous.source.line+(sourceSkills[id]?"; "+sourceSkills[id]:""),
      implementation:previous.implementation,test:status==="B"?"":test};
  });
  const full=atoms.every(atom=>atom.status==="Verified");
  return {id,baseline:previous.status,status:full?"Full":"Partial",source:previous.source,atoms};
});
assert.equal(rules.length,68);
assert.equal(new Set(rules.map(row=>row.id)).size,68);
const atoms=rules.flatMap(rule=>rule.atoms);
const counts=(list,statuses)=>Object.fromEntries(statuses.map(status=>[status,list.filter(row=>row.status===status).length]));
const summary={rules:counts(rules,["Full","Partial","Missing"]),atoms:counts(atoms,["Verified","Model","Blocked"]),
  changed:rules.filter(row=>row.baseline!==row.status).map(({id,baseline,status})=>({id,from:baseline,to:status}))};
const columns=Object.keys(atoms[0]);
const csv=columns.join(",")+"\n"+atoms.map(row=>columns.map(column=>'"'+String(row[column]).replaceAll('"','""')+'"').join(",")).join("\n")+"\n";
const markdown=[
  "# Coverage Combat Engine v3.5","",
  `**${summary.rules.Full}/68 Full**, ${summary.rules.Partial} Partial. Ma trận có **${atoms.length}** quy tắc nguyên tử, gồm ${summary.atoms.Verified} Verified, ${summary.atoms.Model} Model và ${summary.atoms.Blocked} Blocked.`,"",
  "Full yêu cầu tất cả quy tắc nguyên tử có nguồn, triển khai và test trong phạm vi của mã. Quy tắc được nguồn công bố là công thức nghiên cứu (G10/P2/GA7) được kiểm theo hợp đồng của mô hình. Mục Model ghi giả định vận hành bổ sung, giữ mã Partial. Mục Blocked ghi dữ kiện còn thiếu. Bảng [RULE_MATRIX.csv](RULE_MATRIX.csv) nêu test và vị trí nguồn theo từng quy tắc.","",
  "| Mã | v3.4 | v3.5 | Các quy tắc cần xác minh |",
  "| --- | --- | --- | --- |",
  ...rules.map(r=>`| [${r.id}](../../apps/web/public/catalog/mechanics.md#L${r.source.line}) | ${r.baseline} | ${r.status} | ${r.atoms.filter(a=>a.status!=="Verified").map(a=>a.id+" "+a.description).join("<br>")} |`),
  "",
].join("\n");
for (const [name,data] of [["coverage.json",JSON.stringify({summary,rules},null,2)+"\n"],["RULE_MATRIX.csv",csv],["COVERAGE.md",markdown]]) {
  const url=new URL(name,path);
  if (process.argv.includes("--check")) assert.equal(readFileSync(url,"utf8"),data,name);
  else writeFileSync(url,data);
}
console.log(JSON.stringify(summary));
