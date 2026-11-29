import { readFileSync, writeFileSync } from "node:fs";
import { applyLiveProfile } from "../apps/web/app/profile-confirmations.ts";
import { equipment, itemFits } from "../apps/web/app/research/unified/equipment.ts";
import { eligibility } from "../apps/web/app/research/unified/live-model.ts";
import { skillKit, variantChoices } from "../apps/web/app/research/unified/skills.ts";

const target=new URL("../reports/combat-phase2/ROSTER.md",import.meta.url);
const {profiles}=JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json",import.meta.url)));
const current=profiles.filter(p=>!p.archiveOnly).map(applyLiveProfile);
const supported=current.filter(p=>!eligibility(p)).length;
const active=new Set(["active","rage","dynamax"]);
const specialGear=Object.keys(equipment).filter(id=>"holder" in equipment[id]);
const recordedGap=new Map(Object.entries({
  "source-25-02":"Beast Boost chưa rõ đối tượng nhận hồi, thời điểm tự trừ HP và đủ Nộ khi nhiều mục tiêu cùng bị hạ.",
  "source-25-06":"Thiếu định lượng Sân Thép, trọng số hệ Bay/Thép và kết quả combo Storm Wings. ITEM-38 đã có handler riêng.",
  "source-25-08":"Bạo kích cao của hai chiêu chưa định lượng. Giga Impact là Nộ dự kiến. Hệ Siêu suy ra từ loài gốc.",
  "source-25-19":"Thiếu lịch kích hoạt ba lượt Poseidon, xác suất bạo kích cao, mốc x2 Nộ. Future Sight/Aeroblast nằm chung dòng 1308. ITEM-26 đã có handler riêng.",
  "source-25-20":"Thiếu thứ tự Sân Độc, lần lấy stat và phạm vi chọn mục tiêu. Chưa nối ITEM-19.",
  "source-25-42":"Thiếu thứ tự chuyển đổi, cách tính hiệu ứng kế thừa theo Luster và chọn đòn bổ sung khi có Latios.",
  "source-25-43":"Thiếu cách cộng/kế thừa đồng minh Rồng/Siêu và công thức Power Split. Chưa mô phỏng cặp Latias–Latios.",
  "source-25-44":"Thiếu quy ước Sân không cộng dồn và xác suất bạo kích cao. Bộ đôi cần xử lý cùng hệ số đòn phụ của Solgaleo.",
  "source-25-48":"Fusion Flare có trị số 1%/50 lượt/2%/100 tầng bị nghi lỗi. Chưa có hệ số ghép Teravolt/Turboblaze đầy đủ.",
  "source-25-50":"Sunsteel Strike chưa có hệ số đòn phụ khi có Lunala. Chưa rõ đối tượng nhận +100% uy lực của Full Metal Body.",
  "source-25-55":"Thiếu hệ số Teravolt mở rộng cho cả phe khi có Reshiram và thời hạn Điện Áp trên một số đòn.",
  "source-25-57":"Thiếu bộ nhánh đột phá hiện hành, cơ sở chọn đồng minh Telepathy. ITEM-28 đã có handler riêng.",
  "source-25-73":"Dragon Rush ghi 1005%. Chưa xác minh thời điểm phản độc/gộp độc. YV-PRO-01 thay Machamp thường bằng Double Hit III.",
  "source-25-74":"Plasma Fists có ngưỡng tầng mâu thuẫn với trần Volt Absorb. Echo Zeraora chưa xác minh cùng định danh.",
  darkrai:"Cần giao điểm giữa Nightmare, Bad Dreams III, hai thành phần Harvest và các nhánh đột phá hiện hành.",
  unown:"Thiếu cơ sở gốc tính phần chuyển 25% ST chuẩn và tương tác Guardian. Chưa rõ ô Nộ và hồi chiêu.",
}));
const esc=value=>String(value??"—").replaceAll("|","\\|").replaceAll("\n"," ");
const list=skills=>skills.length?skills.map(skill=>`${skill.name} (${skill.id} · ${skill.source.line})`).join("; "):"—";
const skillRow=p=>{
  const skillSources=[...p.skills,...(p.breakthrough?.slots.flatMap(slot=>slot.choices)??[])];
  const known=new Set(eligibility(p)?[]:skillKit(p,undefined,true,true).map(skill=>skill.id));
  for (const branch of variantChoices[p.id]??[]) if (known.size) known.add(branch);
  const runtime=skillSources.filter(skill=>known.has(skill.id));
  const pending=skillSources.filter(skill=>!known.has(skill.id)&&active.has(skill.category));
  const passives=p.skills.filter(skill=>!active.has(skill.category));
  const gear=specialGear.filter(id=>itemFits(id,p.id)).join(", ");
  return [p.id,p.name,p.source.section,p.types.join("/")||"Chưa ánh xạ",eligibility(p)??"Live · bộ tham chiếu có giới hạn",
    list(runtime),list(pending),list(passives),gear||"—",recordedGap.get(p.id)??(known.size?
      "Kiểm toán bị động theo ma trận Unified v3.6 và phạm vi v4.1.":"Cần đối chiếu và triển khai các kỹ năng/Pro liệt kê trước khi mở Live.")].map(esc);
};
const rows=current.map(skillRow);
const output=`# Phase 2 · Coverage từng hồ sơ\n\n${supported}/${current.length} dạng chạy được theo tiêu chí Live. Cột bị động là danh mục đối chiếu theo nguồn, chưa xác nhận từng dòng đã có handler. Mã/dòng trong ngoặc giúp truy ngược catalog; chiêu nền bị nhánh đột phá thay thế vẫn được liệt kê để đối chiếu. Các phần chưa được bộ phân tích tách thành ô giữ trong tài liệu gốc ở mục tương ứng.\n\nMỗi build Live cần đủ sáu chỉ số hữu hạn dương, ba dạng khác nhau hợp lệ, các ô dùng được trong Unified và không thuộc hồ sơ lưu trữ. Bộ tham chiếu giữ các giới hạn đã công bố; dấu Live không phải chứng nhận đủ cơ chế hoặc đúng game. Xem [ma trận cơ chế Phase 2](MECHANICS.md), [ma trận 68 mã lịch sử](../combat-v3.6/COVERAGE.md), [kiểm thử build](../../tests/equipment.mjs) và [kiểm thử Live](../../tests/live-benchmark.mjs).\n\n`+
  `| ID | Tên | Mục nguồn | Hệ trên web | Trạng thái | Ô dùng được | Ô nguồn ngoài kit Live | Đặc tính/Pro cần đối chiếu | Handler đạo cụ riêng | Ghi chú |\n|${"---|".repeat(10)}\n`+
  rows.map(row=>`| ${row.join(" | ")} |`).join("\n")+"\n";
if (process.argv.includes("--check")) {
  if (readFileSync(target,"utf8")!==output) throw new Error("Coverage roster cũ. Chạy node tools/phase2-coverage.mjs.");
} else writeFileSync(target,output);
