import type { Profile } from "../../data";
import raw from "./combat-data.json" with {type:"json"};
import { validateCombatCatalog, type CombatKit, type Component, type Skill } from "./combat-schema.ts";
import { registeredCustom, registeredRoles, skillHandlers } from "./mechanic-contract.ts";

export type { Component, Skill } from "./combat-schema.ts";
const catalog=validateCombatCatalog(raw,skillHandlers,registeredRoles,registeredCustom);
const byId=new Map(catalog.kits.map(kit=>[kit.id,kit]));
export const supportedIds=catalog.kits.filter(kit=>kit.availability==="historical").map(kit=>kit.id);
export const variantChoices:Readonly<Record<string,readonly string[]>>=Object.fromEntries(catalog.kits
  .filter(({variants})=>variants?.length)
  .map(({id,variants})=>[id,[...new Set(variants!.flatMap(({replaces,move})=>[replaces,move.skill.id]))]]));

export function combatKit(id:string):CombatKit|undefined {return byId.get(id);}

export const special=(kind:Component["kind"],ratio:number,element="",extra:Partial<Component>={}):Component =>
  ({kind,ratio,attack:"crit",element,power:0,...extra});

export function skillKit(profile:Profile,variant?:string,sourceCorrections=false,phase2=false,allowPartial=false,benchmark=false):Skill[] {
  const kit=byId.get(profile.id);
  if (variant&&!variantChoices[profile.id]?.includes(variant)) throw new Error("Nhánh kỹ năng chưa được hỗ trợ.");
  if (!kit||(kit.availability==="partial"&&!allowPartial)||kit.availability!=="historical"&&!phase2) return [];
  const alternate=kit.variants?.find(choice=>choice.move.skill.id===variant);
  const choices=profile.breakthrough?.slots;
  return kit.moves.map(row=>{
    const selected=alternate?.replaces===row.skill.id?alternate.move:row;
    const source=profile.skills.find(skill=>skill.id===selected.skill.id)??
      choices?.find(slot=>slot.choices.some(skill=>skill.id===selected.skill.id))?.choices.find(skill=>skill.id===selected.skill.id);
    if (!source&&kit.availability!=="partial") throw new Error(`Thiếu kỹ năng nguồn ${selected.skill.id}`);
    const corrected=sourceCorrections?selected.corrected:undefined;
    const parts=corrected?.parts??selected.skill.parts;
    return {...selected.skill,...corrected,name:source?.name??selected.skill.name,
      parts:benchmark?[...parts]:parts.map(part=>({...part})),...(selected.effects?{effects:selected.effects}:{})};
  });
}
