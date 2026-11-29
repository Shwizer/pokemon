import { artifactMark, artifactTechniques, equipment, equipmentLimits } from "./equipment.ts";
import type { Skill } from "./skills.ts";
import { GAUGE_THRESHOLD } from "./scheduler.ts";
import { buff, type Unit } from "./unit.ts";

type Heal=(target:Unit,amount:number)=>void;
type Decision=(event:string,unit:Unit)=>number;

export function openEquipment(units:Unit[],decision:Decision) {
  for (const u of units) {
    if (!u.gear) continue;
    const {item,amplifier}=u.gear;
    const self=(values:Parameters<typeof buff>[2]["values"],key:string=item)=>buff(u,u,{rule:item,key,values,protected:true});
    const ownSide=units.filter(target=>target.side===u.side);
    switch (item) {
      case "ITEM-01":
        self({healing:.2});
        break;
      case "ITEM-08":
        if (decision("TSK-05",u)<.4) buff(u,u,{rule:"TSK-05",key:item,values:{speed:1},duration:1,protected:true});
        break;
      case "ITEM-02":
      case "ITEM-04":
      case "ITEM-06":
      case "ITEM-07":
      case "ITEM-10":
      case "ITEM-11":
        self({dam:.12,crit:.12},"TSK-02");
        break;
      case "ITEM-12":
      case "ITEM-13":
        u.statuses.set("stat-immune",{rule:"PRO-01",source:u.key,expires:Infinity,protected:true});
        u.stats.immuneDecrease=true;
        break;
      case "ITEM-16":
      case "ITEM-41":
        self(item==="ITEM-16"?{def:.36,arm:.36}:{def:.36,crit:.36});
        self({def:.3,arm:.3},"CSK-01");
        for (const ally of ownSide) buff(ally,u,{rule:item,key:item,values:{reduction:-.2},protected:true,scope:"allies"});
        break;
      case "ITEM-17":
      case "ITEM-40":
        self(item==="ITEM-17"?{crit:.36,speed:.24}:{dam:.36,speed:.24});
        self({dam:.16,crit:.16},"CSK-02");
        break;
      case "ITEM-18":
      case "ITEM-19": {
        const type=item==="ITEM-18"?"Cỏ":"Độc";
        const values=item==="ITEM-18"?{power:.32,def:.32,arm:.32}:{power:.48};
        for (const ally of ownSide.filter(target=>target===u||target.types.includes(type))) {
          buff(ally,u,{rule:item,key:item,values,protected:true,scope:"matching-type-or-holder"});
        }
        if (item==="ITEM-19") suppressHealing(u,units,"P17");
        break;
      }
      case "ITEM-20": {
        const partner=ownSide.find(target=>target.id==="zygarde");
        self({power:partner?1:.5});
        if (partner) buff(partner,u,{rule:"P05",key:item,values:{power:.5},protected:true,scope:"paired-zygarde"});
        break;
      }
      case "ITEM-25": self({power:.44});break;
      case "ITEM-26":
        self({power:.44});
        buff(u,u,{rule:"P13",key:"silver-wing-first-two",values:{power:.44},duration:2,protected:true});
        self({crit:.16},"PRO-06");
        u.stats.immuneCritDecrease=true;
        break;
      case "ITEM-28":
        self({power:.52});
        self({def:.2,arm:.2},"TSK-07");
        u.protect(.3,Infinity);
        break;
      case "ITEM-32":
        self({power:.48,dam:.16});
        u.stats.immuneDamDecrease=true;
        suppressHealing(u,units,"P15");
        break;
      case "ITEM-38":
        for (const ally of ownSide) buff(ally,u,{rule:"P08",key:item,values:{damage:.28,reduction:-.28},protected:true,scope:"allies"});
        break;
      case "ITEM-39": self({power:.44});break;
    }
    if (amplifier==="AMP-08") self({critChance:.15},amplifier);
    if (amplifier==="AMP-09") self({critResist:.15},amplifier);
    if (amplifier==="AMP-10") self({critEvasion:.10},amplifier);
  }
}

function suppressHealing(u:Unit,units:Unit[],rule:string) {
  for (const enemy of units.filter(target=>target.side!==u.side)) {
    buff(enemy,u,{rule,key:rule,values:{healing:-.48},protected:true,scope:"opponents"});
  }
}

export function beginEquipmentTurn(u:Unit,heal:Heal) {
  const item=u.gear?.item;
  if (!item) return;
  if ((item==="ITEM-12"||item==="ITEM-13")&&u.turn%3===0) {
    heal(u,.4*u.maxHp);
    buff(u,u,{rule:item==="ITEM-12"?"P10":"P11",key:"mode-change",values:{power:.44},
      duration:2,protected:true,trigger:"turn-start"});
  }
  const stats=item==="ITEM-39"?{dam:.08,crit:.08}:item==="ITEM-25"||item==="ITEM-12"||item==="ITEM-38"?{dam:.08}:
    item==="ITEM-13"||item==="ITEM-20"||item==="ITEM-26"?{crit:.08}:undefined;
  if (stats) buff(u,u,{rule:"PRO-02/03",key:`equipment-pro-turn-${u.turn%5}`,values:stats,duration:4,trigger:"turn-start"});
  if (item==="ITEM-32") buff(u,u,{rule:"ITEM-32",key:`speed-boost-${u.turn%3}`,values:{speed:.12},duration:2,trigger:"turn-start"});
}

export function endEquipmentTurn(u:Unit,heal:Heal) {
  if (u.gear?.item==="ITEM-01") heal(u,.2*u.maxHp);
}

export function growOnEquipmentKo(source:Unit) {
  const item=source.gear?.item;
  if (item!=="ITEM-20"&&item!=="ITEM-25"&&item!=="ITEM-38") return;
  const n=source.bump("equipment-moxie");
  buff(source,source,{rule:"PRO-05",key:"equipment-moxie",values:{dam:.15*n,crit:.15*n},trigger:"own-ko"});
}

export function equipmentDefense(target:Unit, landedComponents:number,roll:()=>number) {
  // The source specifies per attack. The DAM/CRIT composite boundary is still unresolved.
  if (target.gear?.item!=="ITEM-01"||!target.alive||landedComponents!==1||roll()>=.5) return false;
  const sequence=target.bump("equipment-guard-t");
  buff(target,target,{rule:"T02",key:`guard-t-${sequence}`,values:{def:.3,arm:.3},duration:2,trigger:"incoming-attack"});
  return true;
}

export function noteArtifactHit(source:Unit,target:Unit,skill:Skill) {
  if (skill.artifact&&source.gear?.item===artifactTechniques[skill.artifact].item&&source.side!==target.side) {
    target.marks.set(artifactMark(source.side,skill.artifact),1);
  }
}

export function finishArtifactCast(source:Unit,skill:Skill,ko:boolean) {
  if (ko&&(skill.artifact==="ACT-01"||skill.artifact==="ACT-03")) {
    source.gauge+=equipmentLimits.actionBoost.value*GAUGE_THRESHOLD;
  }
}

export function equipmentCritGrowth(source:Unit,criticalComponents:number) {
  if (!source.alive||source.gear?.item!=="ITEM-25"||criticalComponents!==1) return;
  const n=source.bump("equipment-crit-growth");
  buff(source,source,{rule:"P12",key:"equipment-crit-growth",values:{power:.08*n},protected:true,trigger:"after-attack"});
}

export function equipmentLifesteal(source:Unit,damCritical:boolean,loss:number,allies:Unit[],heal:Heal) {
  if (!source.alive) return;
  if (loss>0&&source.has("equipment-dam-lifesteal")) heal(source,.6*loss);
  if (loss>0&&(source.gear?.item==="ITEM-05"||source.gear?.item==="ITEM-09")) heal(source,.3*loss);
  if (!damCritical||source.has("equipment-dam-lifesteal")) return;
  const corviknight=allies.find(unit=>unit.gear?.item==="ITEM-38");
  if (!corviknight) return;
  source.statuses.set("equipment-dam-lifesteal",
    {rule:"P08",source:corviknight.key,expires:source.turn+3,protected:false});
}

export function equipmentPower(unit:Unit,component:Skill["parts"][number]) {
  const item=unit.gear&&equipment[unit.gear.item];
  if (!item||!("power" in item)||component.kind!=="normal") return;
  if ("attack" in item?item.attack===component.attack:(item.elements as readonly string[]).includes(component.element)) return item;
}
