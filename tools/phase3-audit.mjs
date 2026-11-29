import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { applyLiveProfile } from "../apps/web/app/profile-confirmations.ts";
import { skillKit, variantChoices } from "../apps/web/app/research/unified/skills.ts";
import { equipment, artifactTechniques, itemFits } from "../apps/web/app/research/unified/equipment.ts";
import { catalog, reportDir } from "./phase3-parity.mjs";

const state={
  mapped:"mapped", reusable:"handler-unmapped", missing:"handler-needed",
  parameter:"missing-parameter", timing:"missing-trigger", conflict:"conflict", unverified:"game-unverified",
};
const doc=name=>readFileSync(new URL("../data/source/"+name,import.meta.url),"utf8").split(/\r?\n/);
const docs={
  base:doc("Pokeland_Legends_Ho_so_Pokemon_v1.9.md"),
  breakthrough:doc("Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md"),
  pvp:doc("Pokeland_Legends_Co_che_PvP_v2.0.md"),
  gear:doc("Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md"),
};
const ruleGroups=[
  ["CRIT-HIGH",state.parameter,/bạo (kích )?(?:rất |cực )?cao|bạo cao/iu,"Cần xác suất cho nhãn bạo cao trên từng chiêu và cơ sở cộng xác suất."],
  ["DAMAGE-COEFFICIENT",state.parameter,/thiếu hệ số|không ghi hệ số|thiếu uy lực|chưa có công thức/iu,"Cần trị số và cơ sở của đòn hoặc nhánh cộng thêm."],
  ["RAGE-SLOT",state.unverified,/Nộ dự kiến/iu,"Cần xác nhận ô dùng Nộ. Hiện các phép thử có thể dùng ô dự kiến nếu đã ghi cấu hình."],
  ["SOURCE-CONFLICT",state.conflict,/nghi lỗi|mâu thuẫn|chữ ảnh|chưa xác nhận đồng nhất|khác trần/iu,"Cần đối chiếu ảnh gốc hoặc xác nhận sửa trị số, ngưỡng hoặc tên trong dòng dẫn."],
  ["TRIGGER-WINDOW",state.timing,/chưa rõ|chưa chốt|chưa xác nhận|chưa định lượng|chưa biết|không rõ|không ghi thời hạn|thiếu số lượt/iu,"Cần phạm vi, lịch kích hoạt, thời hạn hoặc điều kiện cụ thể trong dòng dẫn."],
  ["TENACITY",state.parameter,/\bBền\b|\bBền[, /+−]/u,"Cần công thức giảm sát thương bạo cho Bền, riêng với kháng và né bạo."],
  ["PRO-HOLY",state.reusable,/^Holy Body(?:\b|$)/iu,"Đã có miễn giảm DAM/CRIT/DEF/ARM/Speed."],
  ["PRO-LEVITATE",state.reusable,/^Levitate(?:\b|$)/iu,"Đã có kiểm tra miễn sát thương Đất và ngoại lệ xuyên."],
  ["PRO-SMART",state.reusable,/^Smart III(?:\b|$)/iu,"Đã có tăng CRIT và miễn giảm CRIT."],
  ["PRO-MACHAMP",state.reusable,/^Machamp III(?:\b|$)/iu,"Đã có tăng DAM và miễn giảm DAM."],
  ["PRO-STACKS",state.reusable,/^(Double Hit|Draco Limit|Moxie|Speed Boost) III/iu,"Có primitive tầng riêng. Cần nối nguồn PRO và so trùng alias."],
  ["HP-DAMAGE",state.missing,/ST chuẩn|HP tối đa|HP hiện tại|sinh lực|mất HP|mất \d+% HP/iu,"Chuẩn hóa chủ sở hữu HP, kênh ST, xuyên thủ và thứ tự hit trước khi nối."],
  ["HIT-EXTRA",state.missing,/đòn thêm|thêm \d+ đòn|thêm đòn|thêm \d+ lần|liên kích|đánh lại|phản đòn/iu,"Cần diễn giải điều kiện mục tiêu và chống lặp khi tạo hit mới."],
  ["DAMAGE-DOT",state.missing,/bỏng|độc|toxic|thiêu đốt/iu,"Chuẩn hóa loại DoT, nguồn, lịch tick và số tầng."],
  ["FIELD-SYNERGY",state.missing,/sân|đồng minh hệ|đồng đội hệ|khi có|nếu có|cùng hệ|toàn phe|toàn đội/iu,"Chuẩn hóa bên, hệ, điều kiện sống, nguồn và ưu tiên sân."],
  ["TURN-QUEUE",state.missing,/hành động thêm|hành động tiếp|tiếp tục hành động|đẩy lượt|lực hành động|điểm hành động/iu,"Nối vào Scheduler theo lượng gauge hoặc lượt thêm đã được xác nhận."],
  ["RAGE-CHANGE",state.missing,/Nộ|sĩ khí/iu,"Ánh xạ số Nộ, trước/sau phí và điều kiện nhận."],
  ["BATTLE-STATUS",state.missing,/miễn|ngủ|choáng|đóng băng|tê liệt|hỗn loạn|khóa|né|tàng hình|shadow force/iu,"Ánh xạ lá chắn miễn, loại CC, cơ hội và thời hạn vào state thật."],
  ["DEFENSIVE",state.missing,/chắn|hộ vệ|khiên|bảo vệ|hồi sinh|bất tử|phản/iu,"Ánh xạ Hồn Hộ Vệ, khiên, bất tử, phản đòn và thứ tự chạm."],
  ["STAT-CHANGE",state.missing,/DAM|CRIT|DEF|ARM|Speed|ST khắc|uy lực|giảm ST|tăng sát thương/iu,"Gắn phạm vi, cơ sở chỉ số thực chiến, thời hạn, lớp cộng dồn và điều kiện."],
  ["HEAL",state.missing,/hồi HP|hút|trị liệu/iu,"Ánh xạ lượng hồi, nguồn HP, kháng hồi và scope."],
];
const groups=new Map(ruleGroups.map(row=>[row[0],row]));
groups.set("CUSTOM-SOURCE",["CUSTOM-SOURCE",state.missing,null,"Cần map chính xác hiệu ứng đặc thù trong trích dẫn và kiểm thử state."]);
groups.set("PARSED-SLOT",["PARSED-SLOT",state.reusable,null,"Có primitive sát thương hoặc hồi chiêu. Cần ánh xạ cấu hình đầy đủ và nội tại."]);
groups.set("OWNERSHIP",["OWNERSHIP",state.unverified,null,"Cần giữ nhận định của hồ sơ và xác nhận ngoại lệ trong game."]);
groups.set("GEAR-INCOMPLETE",["GEAR-INCOMPLETE",state.parameter,null,"Đối chiếu các mục EQ/IT. Từng hiệu ứng và trích dẫn của trang bị có thể đọc trong bảng."]);
const mappedPassives=new Set([
  "source-25-08-1","source-25-08-5","source-25-08-6","source-25-08-7","source-25-08-8",
]);
const uncertaintyByProfile={
  "source-25-31":"Dragon Claw và Flamethrower nằm chung dòng với Fly. Ô Nộ Flare Blitz còn dự kiến.",
  "source-25-19":"Future Sight và Aeroblast nằm chung dòng 1308. Poseidon còn cần cách đếm 3 lượt.",
  "source-25-27":"Spirit Flash và Psycho Cut nằm chung nguồn. Recover thiếu hệ số trị liệu bản thân.",
  "source-25-73":"Dragon Rush ghi 1005%. Dùng hiệu chỉnh YV-PRO-01 cho ô thường.",
  "source-25-74":"Plasma Fists dùng ngưỡng 40/200, Volt Absorb tối đa 5 tầng. Round Flash ghi Echo Zeraora.",
  "source-25-50":"Sunsteel Strike thiếu hệ số đòn phụ khi có Lunala.",
  "source-25-55":"Teravolt mở rộng cho cả phe với Reshiram nhưng thiếu hệ số cộng.",
  "source-25-48":"Fusion Flare giữ các số 1%/50 lượt/2%/100 tầng nghi lỗi.",
  "source-25-67":"Extrasensory ghi 90 pet và thiếu uy lực.",
  "source-25-65":"Rock Blast yêu cầu 50 tầng dù trần trong hồ sơ 5.",
};

// Per-form blockers reviewed against the original text or its historical PvP audit.
const ruledBlockers={
  arceus:[["TRIGGER-WINDOW","pvp",106,"AR6 chưa phân biệt cách chuyển dấu lúc KO hoặc sau cả cast Void."]],
  "unova-kyurem":[["TRIGGER-WINDOW","pvp",77,"Chưa xác minh nhịp và cách cộng hiệu ứng băng và Nộ của U6/U7 khi có nhiều thành phần."]],
  eternatus:[["TRIGGER-WINDOW","pvp",91,"GA6 còn thiếu mức cộng và phạm vi kế thừa Dynamax Origin."]],
  archaludon:[["DAMAGE-COEFFICIENT","pvp",48,"P5 còn thiếu trị số Kháng bạo của Heavy Armor và quy tắc sát thương thay thế." ]],
  zygarde:[["TRIGGER-WINDOW","pvp",59,"Z3 chưa rõ hết hạn từng tầng hay cùng mốc; cần cả ngoại lệ Flare."]],
  "mega-necrozma":[["DAMAGE-COEFFICIENT","pvp",136,"Nhánh hỗn hợp Sunsteel Strike dùng uy lực CRIT mô hình. Chưa có số xác nhận."]],
  darkrai:[["TRIGGER-WINDOW","base",850,"Nightmare khi mục tiêu kháng/miễn CC; thiếu cooldown và vị trí Nộ."]],
  unown:[["DAMAGE-COEFFICIENT","base",888,"Chưa có cơ sở tính phần 25% ST chuẩn trước hay sau các hệ số và tương tác Hồn Hộ Vệ."]],
};
const candidates=new Map();
const evidence=(owner,entry)=>({...(owner?{owner}:{}),id:entry.id,source:entry.source});
function mark(code,value,owner,entry,quote) {
  if (!candidates.has(code)) candidates.set(code,{profiles:new Set(),quotes:new Map(),states:new Set()});
  const destination=candidates.get(code);
  if (owner) destination.profiles.add(owner);
  if (!destination.quotes.has(entry.source.document+":"+entry.source.line)) {
    destination.quotes.set(entry.source.document+":"+entry.source.line,{...evidence(owner,entry),quote});
  }
  destination.states.add(value);
  return {code,state:value,quote};
}
function classify(owner,entry,linked=false) {
  const text=(entry.description??"").trim();
  const line=docs[entry.source.document]?.[entry.source.line-1];
  const chunks=text.split(/;\s+|\.\s+(?=[A-ZÀ-Ỹ0-9])/u).filter(Boolean);
  const rows=[];
  if (linked||entry.power>0) rows.push(mark("PARSED-SLOT",linked?state.mapped:state.reusable,owner,entry,
    [entry.name,entry.metadata].filter(Boolean).join(" · ")));
  for (const quote of chunks) {
    const matches=ruleGroups.filter(([,,pattern])=>pattern.test(quote));
    const hard=matches.find(([,st])=>[state.conflict,state.parameter,state.timing,state.unverified].includes(st));
    const selected=hard?[hard]:matches.length?matches:[groups.get("CUSTOM-SOURCE")];
    for (const [code,value] of selected) {
      const direct=mappedPassives.has(entry.id)||entry.category==="resonance"&&linked;
      rows.push(mark(code,direct&&!hard?state.mapped:value,owner,entry,quote));
    }
  }
  if (entry.source.status==="INFERRED"&&entry.category==="rage"&&!rows.some(row=>row.code==="RAGE-SLOT")) {
    rows.push(mark("RAGE-SLOT",state.unverified,owner,entry,line?.trim()??entry.name));
  }
  if (!rows.length) rows.push(mark("OWNERSHIP",state.unverified,owner,entry,line?.trim()??entry.name));
  return rows;
}

const profiles=catalog.profiles.filter(p=>!p.archiveOnly).map(applyLiveProfile).map(p=>{
  const kit=skillKit(p,undefined,true,true);
  const executed=new Set([...kit.map(skill=>skill.id),...(kit.length?variantChoices[p.id]??[]:[])]);
  const skills=[...p.skills,...(p.breakthrough?.slots.flatMap(slot=>slot.choices)??[])];
  const entries=skills.map(entry=>({
    id:entry.id,name:entry.name,category:entry.category,source:entry.source,
    effects:classify(p.id,entry,executed.has(entry.id)||mappedPassives.has(entry.id)||entry.category==="resonance"&&kit.length>0),
  }));
  const starts=p.source.line-1;
  const loose=[];
  if (p.source.section.startsWith("25.")) {
    for (let i=starts+1;i<docs.base.length&&!/^#{2,3} /.test(docs.base[i]);i++) {
      const quote=docs.base[i];
      if (!quote.startsWith("- ")||entries.some(entry=>entry.source.document==="base"&&entry.source.line===i+1)) continue;
      const entry={id:p.id+":source:"+String(i+1),name:"Dòng nguồn bổ sung",category:"source-line",source:{...p.source,line:i+1},description:quote};
      loose.push({id:entry.id,name:entry.name,category:entry.category,source:entry.source,effects:classify(p.id,entry)});
    }
  }
  const rulingRows=(ruledBlockers[p.id]??[]).map(([code,document,line,note])=>{
    const source={document,line,section:p.source.section,version:document==="pvp"?"2.0":"1.9"};
    const entry={id:p.id+":ruling:"+line,name:"Điểm chặn đã rà",category:"source-review",source};
    const status=groups.get(code)[1];
    return {...entry,effects:[mark(code,status,p.id,entry,note+" "+docs[document][line-1].trim())]};
  });
  return {id:p.id,name:p.name,types:p.types,referenceKit:executed.size,source:p.source,entries:[...entries,...loose,...rulingRows],
    gear:Object.keys(equipment).filter(id=>"holder" in equipment[id]&&itemFits(id,p.id)),
    ...(uncertaintyByProfile[p.id]?{review:uncertaintyByProfile[p.id]}:{})};
});
const rules=docs.pvp.flatMap((line,i)=>{
  const match=/^\| ([A-Z]+\d+) \|/.exec(line);
  if (!match) return [];
  const source={document:"pvp",line:i+1,version:"2.0"};
  return [{id:match[1],source,quote:line}];
});
const gear=[];
let gearId;
for (const [i,line] of docs.gear.entries()) {
  if (/^#{2,4} /.test(line)) {
    gearId=line.match(/^#{2,4} ((?:ITEM|SET|ACT)-\d+)/)?.[1];
    continue;
  }
  const row=line.match(/^\| ((?:AMP|TSK|EXSK|CSK|PRO|EQ|IT)-?\d+) \|/);
  if ((!gearId||(!line.startsWith("- ")&&!line.startsWith("**")))&&!row) continue;
  const id=row?.[1]??gearId;
  const source={document:"gear",line:i+1,version:"1.0"};
  const entry={id,source,name:id,category:"equipment",description:line};
  const effects=classify(undefined,entry);
  const rawKnown=id in equipment||id in artifactTechniques;
  if (!rawKnown&&effects.every(effect=>effect.state===state.reusable||effect.state===state.missing)) {
    effects.push(mark("GEAR-INCOMPLETE",state.parameter,undefined,entry,line));
  }
  gear.push({id,source,...(rawKnown?{phase2Handler:true}:{}),effects});
}
const checks=profiles.flatMap(p=>p.entries.flatMap(entry=>entry.effects)).concat(gear.flatMap(row=>row.effects));
const counts=Object.fromEntries(Object.values(state).map(value=>[value,checks.filter(row=>row.state===value).length]));
const clusters=[...candidates].map(([code,{profiles,quotes,states}])=>({
  code,question:groups.get(code)[3],profiles:[...profiles].sort(),states:[...states],
  sources:[...quotes.values()].slice(0,8),
})).sort((a,b)=>a.code.localeCompare(b.code));
const json={
  scope:"Phase 2 baseline. Automated inventory + conservative triage. Effect mappings outside linked slots and listed PROs require review.",
  priority:["confirmed original source","PvP 2.0","breakthrough 1.0","base 1.9"],
  documentLines:Object.fromEntries(Object.entries(docs).map(([key,lines])=>[key,lines.length])),
  counts,profiles,rules,gear,clusters,
};
const path=new URL("data-audit.json",reportDir);
if (process.argv.includes("--check")) assert.deepEqual(json,JSON.parse(readFileSync(path,"utf8")));
else {
  writeFileSync(path,JSON.stringify(json)+"\n");
}
console.log(JSON.stringify({profiles:profiles.length,sourceEntries:profiles.reduce((n,p)=>n+p.entries.length,0),rules:rules.length,gear:gear.length,counts}));
