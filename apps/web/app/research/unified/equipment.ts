import type { Skill } from "./skills.ts";
import { artifactTechniques, type ArtifactTechnique, type GearBuild } from "../equipment.ts";

export * from "../equipment.ts";
// Retain the public gear metadata export for audit and historical tooling.
export { equipmentLimits } from "./research-model.ts";

export function artifactSkill(build:GearBuild|undefined):Skill|undefined {
  if (!build) return;
  for (const id of Object.keys(artifactTechniques) as ArtifactTechnique[]) {
    const data=artifactTechniques[id];
    if (data.item===build.item&&data.ready) {
      return {id,name:data.name,aoe:true,cd:3,guard:"clear",reaches:data.reaches,artifact:id,
        parts:[{kind:"normal",attack:data.attack,element:data.element,power:120,pierce:true}]};
    }
  }
}

export function artifactMark(side:0|1,skill:ArtifactTechnique) {
  return `equipment:partner-hit:${side}:${skill}`;
}

export function artifactBonus(side:0|1,skill:ArtifactTechnique,marks:ReadonlyMap<string,number>) {
  return marks.has(artifactMark(side,artifactTechniques[skill].partner))?2:1;
}
