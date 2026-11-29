import assert from "node:assert/strict";
import { readFileSync,writeFileSync } from "node:fs";
import raw from "../apps/web/app/research/unified/combat-data.json" with {type:"json"};
import { coverageLevel } from "../apps/web/app/research/unified/coverage-tier.ts";
import { combatKit } from "../apps/web/app/research/unified/skills.ts";
import { byId,reportDir } from "./phase3-parity.mjs";

const audit=JSON.parse(readFileSync(new URL("data-audit.json",reportDir)));
const labels=["Data Only","Partial","Research Ready","Specification Complete","Game Validated"];
const baseProblems=["conflict","missing-parameter","missing-trigger","game-unverified"];
const sourceNames={base:"Pokeland_Legends_Ho_so_Pokemon_v1.9.md",breakthrough:"Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md",
  pvp:"Pokeland_Legends_Co_che_PvP_v2.0.md",gear:"Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md"};
const profiles=audit.profiles.map(profile=>{
  const kit=combatKit(profile.id);
  const level=coverageLevel(byId.get(profile.id));
  const moves=[...(kit?.moves??[]),...(kit?.variants??[]).map(entry=>entry.move)];
  const bindings=new Map(kit?.bindings?.map(binding=>[binding.sourceId,binding]));
  const sources=profile.entries.map(entry=>({...entry,effects:entry.effects.map(effect=>{
    const binding=bindings.get(entry.id);
    const mapped=binding&&(binding.kind==="move"?effect.code==="PARSED-SLOT"||binding.complete&&!baseProblems.includes(effect.state):!baseProblems.includes(effect.state));
    return mapped?{...effect,state:"mapped",binding}:effect;
  })}));
  const queries=sources.flatMap(entry=>entry.effects.filter(effect=>effect.state!=="mapped")
    .map(effect=>({...effect,entry:entry.id,name:entry.name,source:entry.source})));
  const unique=new Map();
  for (const row of queries.sort((a,b)=>Number(baseProblems.includes(b.state))-Number(baseProblems.includes(a.state)))) {
    if (!unique.has(row.code)) unique.set(row.code,row);
  }
  const pending=[...unique.values()];
  return {id:profile.id,name:profile.name,level,reference:["historical","reference"].includes(kit?.availability),
    moves:moves.map(row=>({id:row.skill.id,name:row.skill.name,source:row.source,components:row.skill.parts.length,
      effects:row.effects?.map(effect=>({id:effect.id,op:effect.op,at:effect.at,verification:effect.verification,source:effect.source}))??[]})),
    mechanics:kit?.effects?.map(effect=>({id:effect.id,op:effect.op,at:effect.at,verification:effect.verification,source:effect.source}))??[],
    traits:kit?.traits??[],pros:kit?.pros??[],sources,pending,
  };
});
const counts=Object.fromEntries(labels.map((label,level)=>[label,profiles.filter(p=>p.level===level).length]));
const metrics={profiles:profiles.length,counts,reference:profiles.filter(p=>p.reference).length,
  partialNew:profiles.filter(p=>!p.reference&&p.level===1).length,
  stagedNew:profiles.filter(p=>!p.reference&&combatKit(p.id)).length,
  sourceSlots:profiles.reduce((sum,p)=>sum+p.moves.length,0),
  newActiveSlots:profiles.filter(p=>!p.reference).reduce((sum,p)=>sum+p.moves.length,0),
  newActiveHolders:profiles.filter(p=>!p.reference&&p.moves.length).length,
  proTemplates:Object.keys(raw.proTemplates??{}).length,
  mechanics:profiles.reduce((sum,p)=>sum+p.mechanics.length+p.moves.reduce((total,move)=>total+move.effects.length,0),0),
};
const notes={
  "CRIT-HIGH":["Tăng điểm xác suất hoặc nhân xác suất nền.","So Moongeist Beam của Deoxys với đòn cùng mục tiêu đã biết xác suất.","Cao"],
  "DAMAGE-COEFFICIENT":["Hệ số tính từ công, HP hoặc phần nhận thêm chưa có trong dòng nguồn.","So đòn phụ Sunsteel Strike khi Lunala cùng đội với khi đổi thành viên.","Cao"],
  "RAGE-SLOT":["Ô Nộ theo thứ tự nhận diện hoặc chiêu thường. Cần ảnh ô và phí Nộ.","Ghi Nộ trước/sau khi Charizard X dùng Flare Blitz.","Cao"],
  "SOURCE-CONFLICT":["Giữ dữ liệu gốc và yêu cầu nguồn xử lý xung đột. Cả hai trị số vẫn truy ngược được.","Đếm tầng Volt Absorb trước Plasma Fists của Zeraora.","Cao"],
  "TRIGGER-WINDOW":["Trước/sau tác động, một lần mỗi lượt cá nhân hoặc hiệp chung.","Ghi thời điểm phát động lại Poseidon trong ba lượt đầu.","Cao"],
  TENACITY:["Giảm sát thương bạo sau hệ số bạo hoặc chỉ giảm phần thưởng bạo.","Đo cùng đòn bạo trên Necrozma có/không có Hàm Quang.","Cao"],
  "FIELD-SYNERGY":["Xét phe/hệ trước hay sau chuyển hệ, snapshot khi mở sân hay cập nhật theo trạng thái.","Đối chiếu Eon Red và Eon Blue với đồng minh Rồng/Siêu chung hệ kép.","Cao"],
  "HIT-EXTRA":["Đòn phụ độc lập hoặc tác động cùng cast, có thể hay không tạo đòn phụ tiếp.","Ghi Air Slash của Corviknight khi có nhiều mục tiêu còn sống.","Cao"],
  "BATTLE-STATUS":["Cần mục tiêu, tỷ lệ, phạm vi miễn và thời điểm theo từng hiệu ứng.","So trạng thái trước/sau khi đánh mục tiêu có Holy Body hoặc phản debuff.","Cao"],
  "DEFENSIVE":["Hồn Hộ Vệ, khiên thường, hồi sinh và bất tử có thứ tự riêng.","So Hồn Hộ Vệ 1 đòn và khiên HP khi chịu đòn hỗn hợp.","Cao"],
  "STAT-CHANGE":["Xác định chỉ số thực chiến ban đầu hay hiện tại và nhóm cộng dồn.","Đo khi cộng buff công trước và sau sao chép chỉ số của Dialga.","Cao"],
};
const defaultDetails=["Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine.",
  "Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.","Vừa"];
const esc=s=>String(s).replaceAll("|","\\|").replaceAll("\n"," ");
const citation=s=>sourceNames[s.document]?`[${s.document} dòng ${s.line}](../../data/source/${sourceNames[s.document]}#L${s.line})`:`dòng ${s.line}`;
const gearQuestions=[
  ["GEAR-TENACITY",41,["mega-necrozma","necrozma-sun","necrozma-moon"],"Công thức Bền và thứ tự áp so với lớp bạo kích.",
    "So một đòn bạo với cùng DEF/ARM có và thiếu Hàm Quang."],
  ["GEAR-PAIR-DAMAGE",835,["miraidon","koraidon","zacian","zamazenta"],"ACT-02 và ACT-04 thiếu hệ số DAM/DEF, trần và cách cộng debuff.",
    "Cùng người dùng, đổi riêng DEF để đo phần tăng của Dragon Flame hoặc Behemoth Bash."],
  ["GEAR-CLAW-WINDOW",843,[],"Quick Claw 50% là mô hình. +30% Speed thiếu cửa sổ xét và thời hạn.",
    "Ghi gauge và Speed từng lượt qua vài lần trang bị Quick Claw."],
  ["GEAR-THUNDER-HIT",856,[],"Sấm Sét thiếu target, kênh ST và số cơ hội từ một cast có AOE.",
    "Dùng chiêu hai thành phần lên ba mục tiêu. Ghi từng lần xét và đòn phụ."],
  ["GEAR-SHIELD-TURN",847,["source-25-68","source-25-28"],"Che Chở–T kích một lần. Chưa biết thời hạn và thứ tự với cứu tử.",
    "Đẩy Tapu Bulu từ trên xuống dưới nửa HP rồi đo điểm vỡ khiên."],
  ["GEAR-DISTINCT-FORM",823,["source-25-74"],"Xác minh Echo Zeraora và dạng CH có cùng danh tính trước khi gắn Round Flash.",
    "Xem đạo cụ và chỉnh riêng hai hệ số của chiêu có khắc hệ."],
];
const backlog=audit.clusters.filter(row=>row.states.some(status=>status!=="mapped")).map(row=>{
  const [interpretations,example,priority]=notes[row.code]??defaultDetails;
  return {...row,interpretations,example,priority,affected:row.profiles.length};
}).concat(gearQuestions.map(([code,line,profiles,question,example])=>({
  code,profiles,question,example,priority:"Cao",affected:profiles.length,states:["missing-parameter"],
  interpretations:"Đo biến đổi trên cùng chỉ số thực chiến, ghi build và thứ tự sự kiện.",
  sources:[{id:code,source:{document:"gear",line,version:"1.0"},quote:question}],
})));
const readable=
  "# Combat coverage Phase 3\n\nLevel 0 gồm các dạng có thể đã có PRO hoặc đặc tính riêng nhưng chưa có ô chủ động đã biên dịch. Các bộ Level 1 có ô thực thi và còn thiếu phạm vi kit. Cột ô chiến đấu chỉ đếm khai báo hoạt động; fixture 18 dạng tham chiếu giữ bộ hành vi Phase 2. Ô chưa triển khai, chiêu suy luận và các phần gộp chung trong một dòng có trích dẫn trong [kiểm toán nguồn](data-audit.json). Các mã để tra cứu ở [backlog](BACKLOG.md).\n\n"+
  "| Dạng | Level | Ô thực thi | PRO mẫu | Thiếu hoặc đang chờ |\n|---|---:|---:|---:|---|\n"+
  profiles.map(p=>{
    const pending=p.pending.filter(row=>baseProblems.includes(row.state));
    const rows=(pending.length?pending:p.pending).slice(0,3).map(row=>`${row.code} · ${esc(row.name)} · ${citation(row.source)}`);
    return `| ${esc(p.name)} (${p.id}) | ${p.level} | ${p.moves.length} | ${p.pros.length} | ${rows.join("<br>")||"Cần xác nhận đầy đủ phạm vi kit"} |`;
  }).join("\n")+"\n";
const readableBacklog=
  "# Backlog combat Phase 3\n\nMỗi mã nhóm các điểm cần xử lý chung. Hàng đợi gồm việc triển khai đã có nguồn và câu hỏi cần thêm dữ liệu. Số hồ sơ có thể giao nhau giữa các mã. [Danh sách hồ sơ, trích dẫn và trạng thái đầy đủ](coverage.json) · [Kiểm toán chi tiết theo dòng](data-audit.json)\n\n"+
  backlog.map(row=>{
    const quote=row.sources[0];
    return `## ${row.code} · ${row.affected} hồ sơ · ưu tiên ${row.priority.toLowerCase()}\n\n${row.question} ${row.interpretations} ${row.example}\n\n`+
      `Ảnh hưởng đến ${row.profiles.length?`các dạng ${row.profiles.slice(0,7).join(", ")}${row.profiles.length>7?" và các dạng liệt kê trong coverage.json":""}`:"phần build trang bị"}. Trích nguồn “${quote.quote.slice(0,180)}” ${citation(quote.source)}.\n`;
  }).join("\n");
for (const [filename,contents] of [
  ["coverage.json",JSON.stringify({metrics,profiles,backlog})+"\n"],
  ["COVERAGE.md",readable],
  ["BACKLOG.md",readableBacklog],
]) {
  const url=new URL(filename,reportDir);
  if (process.argv.includes("--check")) assert.equal(readFileSync(url,"utf8"),contents,`Đã đổi coverage Phase 3: ${filename}`);
  else writeFileSync(url,contents);
}
console.log(JSON.stringify(metrics));
