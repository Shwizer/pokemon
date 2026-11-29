import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { byId, reportDir } from "./phase3-parity.mjs";

const read=name=>JSON.parse(readFileSync(new URL(name,reportDir)));
const baseline=read("roster-level0-baseline.json");
const coverage=read("coverage.json");
const labels={
  mapped:1,"handler-unmapped":2,"handler-needed":3,"missing-parameter":4,
  "missing-trigger":5,conflict:6,"game-unverified":7,
};
const docs={
  base:"Pokeland_Legends_Ho_so_Pokemon_v1.9.md",
  breakthrough:"Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md",
  pvp:"Pokeland_Legends_Co_che_PvP_v2.0.md",
};
const sourceLines=Object.fromEntries(Object.entries(docs).map(([key,file])=>[key,
  readFileSync(new URL("../data/source/"+file,import.meta.url),"utf8").split(/\r?\n/)]));
const authorityReview={
  darkrai:[5,"TRIGGER-WINDOW","breakthrough",250,"Nguồn mới còn bỏ ngỏ thời điểm, điều kiện OR/AND cho thưởng ST và cách chọn hai mục tiêu Ngủ."],
  unown:[5,"TRIGGER-WINDOW","base",888,"Chưa chốt cơ sở và thứ tự đổi 25% ST chuẩn, tương tác với Hồn Hộ Vệ, CD và Nộ."],
  "source-25-07":[4,"DAMAGE-COEFFICIENT","breakthrough",147,"Phản Chiếu Gương chưa có lượng phản ST."],
  "source-25-18":[4,"BATTLE-STATUS","breakthrough",544,"Beast Boost chưa có tỷ lệ bay cao và số Né của lớp ba lượt."],
  "source-25-22":[4,"CRIT-HIGH","breakthrough",484,"Counter và Beatdown ghi tỷ lệ bạo khá cao, chưa định lượng."],
  "source-25-39":[4,"CRIT-HIGH","breakthrough",82,"Healing Wish chưa có trị số giảm tỷ lệ bị bạo."],
  "source-25-54":[4,"CRIT-HIGH","breakthrough",111,"Psyshock vẫn dùng nhãn bạo cao ở nhánh mới."],
  "source-25-57":[4,"CRIT-HIGH","breakthrough",407,"Original Power vẫn dùng nhãn bạo cao ở nhánh mới."],
  "source-25-58":[5,"TURN-QUEUE","breakthrough",529,"PH1 chưa chốt số lượt được cấp khi 10% Beast Boost và 30% Quiver Dance cùng thành công."],
  "source-25-61":[4,"DAMAGE-COEFFICIENT","breakthrough",378,"Raikou King chưa cho trị số miễn giảm ST theo pet Điện/Bay/Nước và lượt Tê của nhánh kích hoạt đầu."],
  "source-25-62":[4,"CRIT-HIGH","breakthrough",49,"Draco Meteor và Twister vẫn có bạo cao chưa định lượng."],
  "source-25-64":[4,"RAGE-CHANGE","breakthrough",204,"Shadow chưa có xác suất nhận thêm 20% Nộ khi tấn công."],
  "source-25-68":[4,"BATTLE-STATUS","breakthrough",171,"Gỗ Thần Thổ Địa chưa có xác suất Tê/Ngủ/Trúng Độc khi chịu đòn."],
  "source-25-73":[5,"TRIGGER-WINDOW","breakthrough",296,"Dark Pulse đột phá không ghi thời hạn Hỗn Loạn. Không dùng lỗi Dragon Rush nền cũ để chặn."],
  "source-25-74":[4,"TENACITY","breakthrough",346,"Volt Absorb có Bền nhưng thiếu công thức Bền thực chiến."],
};

function clauses(row) {
  const distinct=new Map();
  for (const effect of row.effects) {
    let state=labels[effect.state];
    if (effect.code==="PARSED-SLOT"&&!["active","rage","dynamax"].includes(row.category)) continue;
    assert.ok(state,JSON.stringify(effect));
    if (row.category==="resonance") state=1;
    const group=distinct.get(effect.quote)??{quote:effect.quote,state,codes:[]};
    group.state=Math.max(group.state,state);
    if (!group.codes.includes(effect.code)) group.codes.push(effect.code);
    distinct.set(effect.quote,group);
  }
  return [...distinct.values()];
}

const profiles=coverage.profiles.filter(profile=>baseline.ids.includes(profile.id)).map(profile=>{
  const live=byId.get(profile.id);
  const superseded=new Set(live.breakthrough?.slots.filter(slot=>slot.choices.length).map(slot=>slot.baseSkillId));
  const sources=profile.sources.filter(source=>!superseded.has(source.id)).map(row=>
    ({id:row.id,name:row.name,category:row.category,source:row.source,mechanics:clauses(row)}));
  // Versioned partial effects retain their own evidence and never mark sibling effects as mapped.
  for (const effect of profile.mechanics) {
    if (String(effect.verification)==="blocked") continue;
    sources.push({id:effect.id,name:effect.id,category:"atomic-runtime-effect",source:effect.source,
      mechanics:[{quote:sourceLines[effect.source.document]?.[effect.source.line-1]?.trim()??effect.id,
        state:1,codes:[effect.op]}]});
  }
  if (authorityReview[profile.id]) {
    const [state,code,document,line,note]=authorityReview[profile.id];
    const quote=sourceLines[document][line-1].trim();
    assert.ok(quote,profile.id);
    sources.push({id:profile.id+":source-review",name:"Điểm chặn đối chiếu",category:"source-review",
      source:{document,line,version:document==="base"?"1.9":"1.0"},
      mechanics:[{quote,state,codes:[code],note}]});
  }
  const statuses=Array.from({length:7},(_,i)=>sources.flatMap(row=>row.mechanics).filter(effect=>effect.state===i+1).length);
  const blocked=sources.flatMap(row=>row.mechanics.filter(effect=>effect.state>=4).flatMap(effect=>effect.codes
    .map(code=>({code,state:effect.state,source:row.source,entry:row.name,quote:effect.quote,note:effect.note}))));
  const actualGate=authorityReview[profile.id]?blocked.find(row=>row.note):blocked.find(row=>row.code==="RAGE-SLOT");
  if (blocked.length) assert.ok(actualGate,profile.id+" · missing reviewed blocker");
  return {id:profile.id,name:profile.name,initialLevel:0,currentLevel:profile.level,
    types:live.types,statuses,removedSourceIds:[...superseded].filter(Boolean),actualGate,
    blockers:blocked,sources};
});
assert.equal(profiles.length,65);
const totals={
  roster:profiles.length,
  readyToMapOrComplete:profiles.filter(p=>p.statuses[2]===0&&!p.actualGate).length,
  onlyHandlers:profiles.filter(p=>p.statuses[2]>0&&!p.actualGate).length,
  requiresData:profiles.filter(p=>p.actualGate).length,
  progressedToLevel1:profiles.filter(p=>p.currentLevel===1).length,
  currentLevel2Plus:profiles.filter(p=>p.currentLevel>=2).length,
};
const names=Array.from({length:7},(_,i)=>i+1).join(" | ");
const cite=source=>`[${source.document} dòng ${source.line}](../../data/source/${docs[source.document]}#L${source.line})`;
const table=profiles.map(p=>{
  const gate=p.actualGate;
  const codes=[...new Set(p.blockers.map(row=>row.code))].join(", ");
  return `| ${p.name} (${p.id}) | ${p.currentLevel} | ${p.statuses.join(" | ")} | ${gate?`${gate.code} (${gate.state}) · ${gate.note??gate.entry} · ${cite(gate.source)}`:"Đủ dữ liệu đã rà"} | ${codes} |`;
});
const doc=[
  "# Gate 4 · Đối chiếu 65 dạng Level 0 tại 9cacde6","",
  `Có **${totals.requiresData}** dạng còn điểm chặn thực sự, **${totals.onlyHandlers}** dạng chỉ thiếu handler, **${totals.readyToMapOrComplete}** dạng chỉ chờ ánh xạ hoặc đã đủ. **${totals.progressedToLevel1}** dạng bắt đầu có kỹ năng thử nghiệm, **${totals.currentLevel2Plus}** dạng đạt Level 2.`,"",
  "Cột 1–7 đếm mệnh đề nguồn có hiệu ứng. Mỗi mệnh đề giữ một trạng thái và có thể mang nhiều mã tra cứu. 1 đã ánh xạ, 2 có handler chờ ánh xạ, 3 chờ triển khai, 4 thiếu tham số, 5 thiếu điều kiện, 6 mâu thuẫn, 7 chưa xác nhận. Nội tại có thể chứa mệnh đề đã chạy và phần khác còn chờ. Những ô có nhánh đột phá được thay thế theo ưu tiên nguồn, các ô gốc còn hiệu lực được giữ. Cột điểm chặn dẫn nguồn trực tiếp. Các mã bổ sung hỗ trợ rà tiếp từng mệnh đề và có thể chứa câu nguồn gộp, tách chưa hết.","",
  "| Dạng | Level nay | "+names+" | Điểm chặn đã đối chiếu | Mã liên quan |",
  "|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|",
  ...table,"","[Chi tiết từng mệnh đề và nguồn](roster-level0-review.json) · [Backlog](BACKLOG.md)","",
].join("\n");
for (const [file,body] of [
  ["ROSTER-LEVEL0.md",doc],
  ["roster-level0-review.json",JSON.stringify({baseline:baseline.commit,labels,totals,profiles})+"\n"],
]) {
  const path=new URL(file,reportDir);
  if (process.argv.includes("--check")) assert.equal(body,readFileSync(path,"utf8"),file);
  else writeFileSync(path,body);
}
console.log(JSON.stringify(totals));
