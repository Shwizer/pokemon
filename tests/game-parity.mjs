// Đối chiếu engine với hàm sát thương của game (Lua 2024-09-14) qua fixture sinh bằng tools/game-oracle.
// Fixture chỉ chứa số do countDamageValue và Pet:getReinforce của game tính ra, không chứa mã game.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { defaults } from "../apps/web/app/research/unified/config.ts";
import { damage } from "../apps/web/app/research/unified/damage.ts";
import { gameSkill, gameSkillMap } from "../apps/web/app/research/unified/research-model.ts";
import { Unit } from "../apps/web/app/research/unified/unit.ts";

const read=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const catalog=read("../apps/web/public/catalog/2.0.json");
const fixture=read("../data/game/2024-09-14/damage-parity.json");
const byId=new Map(catalog.profiles.map(p=>[p.id,p]));
const config={...defaults,damageFloat:"off"};
const units=new Map();
const unit=(id,side)=>{
  const key=side+":"+id;
  if (!units.has(key)) units.set(key,new Unit(byId.get(id),side,config));
  return units.get(key);
};
function part(attacker,skillId,index) {
  const pair=gameSkillMap(attacker.id).find(row=>row.project===skillId);
  const component=gameSkill(attacker.id,pair.game).components[index];
  const found=attacker.skills.find(s=>s.id===skillId).parts.find(p=>p.game===component);
  assert.ok(found,`${skillId} thiếu thành phần game #${index}`);
  return found;
}

test("Game parity · sát thương nền × P7 và hệ số khắc hệ khớp hàm của game cho mọi thành phần đã ghép",()=>{
  assert.equal(fixture.schema,"game-damage-parity/1");
  assert.ok(fixture.rows.length>=9000);
  const mismatches=[];
  for (const [attackerId,skillId,index,targetId,gameBase,gameReinforce] of fixture.rows) {
    const a=unit(attackerId,0), t=unit(targetId,1);
    let audit;
    const result=damage(config,a,t,part(a,skillId,index),0,1,1,d=>{audit=d;});
    const base=audit.raw*audit.condition;
    // Phần nhân thêm chỉ có ở dự án (đặc tính, hệ số riêng) nằm ngoài phạm vi của hàm game được đối chiếu.
    const repoOnly=audit.adaptability*audit.strongest*audit.typeBonus*audit.vulnerability*
      audit.offenseBuffs*audit.mitigation*audit.elementalMitigation;
    const expected=Math.floor(gameBase*gameReinforce*repoOnly);
    if (Math.abs(base-gameBase)>1e-6*Math.max(1,gameBase)||Math.abs(audit.type-gameReinforce)>1e-9||Math.abs(result-expected)>1)
      mismatches.push({attackerId,skillId,index,targetId,base,gameBase,type:audit.type,gameReinforce,result,expected});
  }
  assert.deepEqual(mismatches.slice(0,5),[]);
});
