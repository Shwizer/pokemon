import type { Profile } from "../../data";
import { combatKit } from "./skills.ts";

export type CoverageLevel=0|1|2|3|4;

export function researchEligibility(profile:Profile) {
  if (profile.archiveOnly) return "Hồ sơ lịch sử.";
  const kit=combatKit(profile.id);
  if (kit?.availability!=="research") return "Chưa đạt Level 2.";
  const replacements=new Set(profile.breakthrough?.slots.filter(slot=>slot.choices.length).map(slot=>slot.baseSkillId));
  const sources=[
    ...profile.skills.filter(row=>!replacements.has(row.id)),
    ...(profile.breakthrough?.slots.flatMap(slot=>slot.choices)??[]),
  ].filter(row=>row.category!=="resonance");
  const bindings=new Map(kit.bindings?.map(binding=>[binding.sourceId,binding]));
  const selected=[...kit.moves,...(kit.variants??[]).map(entry=>entry.move)];
  const effects=[...(kit.effects??[]),...selected.flatMap(row=>row.effects??[])];
  const active=new Set(["active","rage","dynamax"]);
  const sameSource=(a:typeof profile.source,b:{document:string;line:number})=>a.document===b.document&&a.line===b.line;
  const complete=sources.every(row=>{
    const match=bindings.get(row.id);
    if (!match||["INFERRED","UNKNOWN"].includes(row.source.status)) return false;
    if (active.has(row.category)) return match.kind==="move"&&selected.some(move=>move.skill.id===match.id&&sameSource(row.source,move.source));
    if (match.kind==="effect") return effects.some(effect=>effect.id===match.id&&sameSource(row.source,effect.source));
    return match.kind==="trait"&&kit.pros?.some(pro=>sameSource(row.source,pro.source));
  });
  if (!sources.length||!complete) {
    return "Còn nguồn kỹ năng, đặc tính hoặc Pro chưa xác nhận hoặc chưa ánh xạ.";
  }
  if (!profile.types.length||Object.values(profile.stats).some(value=>value===null||!Number.isFinite(value)||value<=0)) {
    return "Thiếu hệ hoặc chỉ số đủ điều kiện.";
  }
  if (effects.some(row=>row.verification==="blocked"||row.verification==="model")) {
    return "Còn cơ chế bị chặn.";
  }
  return null;
}

export function coverageLevel(profile:Profile):CoverageLevel {
  if (profile.archiveOnly||!combatKit(profile.id)?.moves.length) return 0;
  return researchEligibility(profile)?1:2;
}

export function benchmarkRoster(profiles:readonly Profile[]) {
  return profiles.filter(profile=>coverageLevel(profile)>=2);
}
