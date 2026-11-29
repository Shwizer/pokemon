import type { Branch, Profile, Skill } from "../../../apps/web/app/data";
import type { BattleModel, Move } from "./engine";
import { effectiveness, normalizeElement, sameType } from "../../../apps/web/app/research/type-chart.ts";

export const ROSTER_MODEL_VERSION = "roster-1.0";
export const rosterAssumptions = [
  "Mô hình Research toàn danh sách. Dùng cùng một quy trình đọc uy lực, phạm vi, hệ, CD và loại công từ hồ sơ cho mọi Pokémon.",
  "Mỗi ô đột phá chọn nhánh có số nhỏ nhất. Các ô giữ gốc dùng đúng kỹ năng gốc. Build của từng Pokémon được ghi trong JSON.",
  "Công thức đề xuất G10: k × (uy lực/100) × công × 200/(200+thủ). Áp P1, ước lượng P2/GA7 và các thuộc tính đã cập nhật N1.",
  "Dùng G8, bảng hệ và STAB G9, bạo kích mặc định G2 và một số ngoại lệ rõ trong nguồn. Hệ chưa biết tính trung tính. Trường loại công không xác định dùng chỉ số công cao hơn.",
  "Nộ nhận 30 điểm khi đánh, 50 khi kết liễu, cộng nội suy G6 theo HP thật bị mất. Nộ yêu cầu 100 điểm.",
  "Mô hình ưu tiên phần sát thương theo uy lực. Hiệu ứng hỗ trợ, nội tại đội, thời tiết, Harvest, đòn phụ theo điều kiện, phong ấn và hồi sinh chưa được mô phỏng đầy đủ.",
  "Cùng scale, AI và danh sách đội giữ nguyên qua từng vòng tròn. Seed dùng lại cho hai lượt đảo phe của mỗi cặp. Điểm xếp hạng tính trong từng kịch bản.",
  "Cân bằng nhắm tỷ lệ HP thấp nhất; Tập trung nhắm HP tuyệt đối thấp nhất; Phòng thủ ưu tiên địch có công cao nhất.",
];

// The older profiles list ultimates in the active block without a category marker.
const ultimates = new Set([
  "white-kyurem-5","black-kyurem-5","unova-kyurem-7","zacian-6","zamazenta-6","eternatus-4",
  "miraidon-6","koraidon-7","archaludon-8","unown-12","zygarde-flare-13",
]);
const damageKind:Record<string,string[]> = {
  "arceus-2":["dam","crit"], "arceus-4":["dam","crit"], "arceus-5":["dam","crit"], "arceus-10":["dam","crit"],
  "unova-kyurem-4":["dam","crit"], "unova-kyurem-5":["dam","crit"], "unova-kyurem-6":["dam","crit"],
  "unova-kyurem-7":["dam","crit"], "zamazenta-6":["dam"], "eternatus-1":["dam","crit"],
  "eternatus-2":["dam","crit"], "eternatus-3":["dam","crit"], "eternatus-4":["dam","crit"],
  "koraidon-4":["dam","crit"], "koraidon-5":["dam","crit"], "koraidon-6":["dam","crit"], "koraidon-7":["dam","crit"],
  "mega-necrozma-2":["dam","crit"], "mega-necrozma-3":["dam"],"mega-necrozma-4":["dam"],"mega-necrozma-5":["dam","crit"],
  "source-25-36-2":["dam","crit"], "zacian-4":["dam"],
  "source-25-45-2":["crit","dam"], "source-25-45-3":["crit","dam"],
  "source-25-45-4":["crit","dam"], "source-25-45-5":["crit","dam"],
};

function modeledAttack(profile:Profile, s:Skill):{move:Move; inferredKind:boolean}|undefined {
  if (!s.power || s.power<0 || !["Đơn thể","AOE"].includes(s.target??"")) return;
  const direct = /^\s*(DAM|CRIT)\b|(?:^|[;,])\s*(DAM|CRIT)\b(?!\s*(?:phe|đồng minh))|(?:gây|tạo) (?:ST )?(DAM|CRIT)\b/.exec(s.description);
  const kind = s.damageKind ?? direct?.slice(1).find(Boolean);
  const kinds = damageKind[s.id] ?? (kind ? [kind.toLowerCase()] : [profile.stats.dam! >= profile.stats.crit! ? "dam":"crit"]);
  const critical=/bạo kích gây (\d+)% ST/i.exec(s.description);
  const element = ["source-25-10","source-25-65"].includes(profile.id) &&
    ["Diamond Storm","Rock Blast","Smack Down","Sandstorm"].includes(s.name) ? "Đá" : normalizeElement(s.type);
  const neutralAgainst = /×1 lên hệ Đất|×1 lên Đất/.test(s.description) ? ["Đất"]
    : /×1 lên Hồn/.test(s.description) ? ["Hồn"]
    : /×1 lên Yêu/.test(s.description) ? ["Yêu"] : undefined;
  return {
    move:{skillId:s.id,name:s.name,power:s.id==="arceus-10"?15:s.power,kinds,element,
      target:s.target==="AOE"?"all":"single",harvest:0,rage:s.category==="rage"||ultimates.has(s.id),
      cooldown:s.cooldown??0,critFactor:critical?Number(critical[1])/100:undefined,neutralAgainst,
      fixedEffect:s.id==="eternatus-4"?2:undefined,
      defenseWeight:["koraidon-5","koraidon-6","koraidon-7"].includes(s.id)?.5:s.id.startsWith("zamazenta-")&&/DAM\/DEF\/ARM/.test(s.description)?.25:undefined,
      specialDefenseWeight:s.id.startsWith("zamazenta-")&&/DAM\/DEF\/ARM/.test(s.description)?.25:undefined,
      pierce_defense:/bỏ qua phòng thủ|xuyên thủ|xuyên DEF/i.test(s.description)&&!/phần|kèm|thêm/i.test(s.description),
      pierce_shield:false,dispel_shield:false,ignore_guard:false,dispel_guard:false,stun:false,armor:false,
      reset_self:false,special_uses_dam:s.id==="koraidon-7"},
    inferredKind:!kind && !damageKind[s.id],
  };
}

// A few source bullets specify several attacks together. The catalog keeps their original text.
const groupedAttacks:Record<string,[string,string,number,"Đơn thể"|"AOE"][]> = {
  "source-25-10":[["Moonblast","Yêu",100,"Đơn thể"],["Earth Power","Đất",100,"Đơn thể"],["Power Gem","Nham",100,"Đơn thể"]],
  "source-25-19":[["Future Sight","Siêu",100,"Đơn thể"],["Aeroblast","Bay",100,"Đơn thể"]],
  "source-25-27":[["Spirit Flash","Siêu",65,"AOE"],["Psycho Cut","Đánh",110,"Đơn thể"]],
};

function sourceGroupedSkills(p:Profile):Skill[] {
  return (groupedAttacks[p.id]??[]).map(([name,type,power,target],i)=>{
    const label=target==="AOE"?"Quần thể":"đơn";
    const fragment=`${name} (${type}, ${label},${power},CRIT)`;
    const lines=p.description.split("\n");
    const j=lines.findIndex(line=>line.includes(fragment));
    if (j<0) throw new Error(`Không còn tìm thấy kỹ năng ${name} trong nguồn ${p.name}.`);
    return {id:`${p.id}-grouped-${i+1}`,name,category:"active",type,target,power,damageKind:"CRIT",
      cooldown:null,metadata:fragment,description:lines[j],mentions:[],source:{...p.source,line:p.source.line+j}};
  });
}

function catalogAttacks(p:Profile) {
  const branches:Branch[] = p.breakthrough?.slots.flatMap(slot=>slot.choices.slice(0,1))??[];
  const fallback = new Set(p.breakthrough?.slots.filter(slot=>!slot.choices.length).map(slot=>slot.baseSkillId));
  const base = p.skills.filter(s=>["active","rage"].includes(s.category) && (!p.breakthrough||fallback.has(s.id)));
  const selected = [...base,...sourceGroupedSkills(p),...branches.filter(s=>s.category!=="ability")];
  const attacks = selected.flatMap(skill=>{
    const entry=modeledAttack(p,skill);
    return entry?[entry]:[];
  });
  return {attacks, source: new Map(selected.map(s=>[s.id,s.source])), branches:branches.map(s=>({id:s.id,name:s.name,source:s.source}))};
}

function random(seed:number) {
  let state=seed>>>0;
  return ()=>{
    state=(state+0x6D2B79F5)>>>0;
    let n=Math.imul(state^(state>>>15),state|1);
    n^=n+Math.imul(n^(n>>>7),n|61);
    return ((n^(n>>>14))>>>0)/2**32;
  };
}

export function buildRosterModel(profiles:Profile[]) {
  const attacks = new Map<string,Move[]>();
  const builds = profiles.map(p=>{
    if (p.archiveOnly||Object.values(p.stats).some(value=>value===null||!Number.isFinite(value)||value<=0)) {
      throw new Error(`Hồ sơ thiếu chỉ số dùng được cho benchmark: ${p.name}`);
    }
    const kit=catalogAttacks(p);
    if (!kit.attacks.length) throw new Error(`Hồ sơ thiếu tấn công có uy lực: ${p.name}`);
    const projected=kit.attacks.map(entry=>entry.move);
    const onlyUltimate=projected.every(m=>m.rage);
    if (onlyUltimate) throw new Error(`Hồ sơ thiếu đòn đánh tích Nộ: ${p.name}`);
    attacks.set(p.id,projected);
    return {id:p.id, branches:kit.branches,
      attacks:projected.map(m=>({id:m.skillId!,source:kit.source.get(m.skillId!),name:m.name,power:m.power,kinds:m.kinds,element:m.element,rage:m.rage,target:m.target,
        inferredKind:kit.attacks.some(entry=>entry.move.skillId===m.skillId&&entry.inferredKind)}))};
  });
  const model:BattleModel = {
    attacks, random,
    damage:(move,actor,target,attack,defense,scale,roll)=>{
      const element=move.element??"";
      const receiving=target.types.filter(type=>!move.neutralAgainst?.includes(type));
      const typed=move.fixedEffect??effectiveness(element,receiving);
      return scale*(move.power/100)*attack*(200/(200+(move.pierce_defense?0:defense)))
        *sameType(element,actor.types)*typed*(roll<.1?(move.critFactor??2.5):1);
    },
    rageOnDamage:(lost,hp)=>Math.min(100,100*lost/(.9*hp)),
  };
  return {model, builds};
}
