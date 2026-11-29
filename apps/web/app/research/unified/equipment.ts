import type { Skill } from "./skills.ts";

export const equipment = {
  "ITEM-01":{name:"Đồ Ăn Thừa",line:200},
  "ITEM-02":{name:"Nam Châm",line:209,elements:["Điện","Cỏ","Yêu"],power:.31},
  "ITEM-04":{name:"Metal Coat",line:225,elements:["Thép","Siêu","Thường"],power:.4,weakness:2},
  "ITEM-05":{name:"Muscle Band",line:233,attack:"dam",power:.3},
  "ITEM-06":{name:"Tro Gỗ",line:242,elements:["Lửa","Đất","Nham"],power:.4,weakness:2},
  "ITEM-07":{name:"Mystic Water",line:250,elements:["Nước","Băng","Sâu"],power:.4,weakness:2},
  "ITEM-08":{name:"Quick Claw · Thần Tốc–T",line:260},
  "ITEM-09":{name:"Kính Vạn Hoa",line:269,attack:"crit",power:.3},
  "ITEM-10":{name:"Đai Đen",line:278,elements:["Đánh","Độc","Hồn"],power:.4,weakness:2},
  "ITEM-11":{name:"Long Nha",line:286,elements:["Rồng","Bay","Ác"],power:.4,weakness:2},
  "ITEM-12":{name:"Đá C.H Đen",line:366,holder:"black-kyurem"},
  "ITEM-13":{name:"Đá C.H Sáng",line:374,holder:"white-kyurem"},
  "ITEM-16":{name:"Fierce Dragon Scale",line:398,holder:"koraidon"},
  "ITEM-17":{name:"Power-Storage Dragon Claw",line:407,holder:"miraidon"},
  "ITEM-18":{name:"Grassy Seed",line:416,holder:"source-25-68"},
  "ITEM-19":{name:"Độc Tố Thần Kinh",line:424,holder:"source-25-28"},
  "ITEM-20":{name:"Lõi Lửa",line:467,holder:"zygarde-flare"},
  "ITEM-25":{name:"Zygarde Cube",line:509,holder:"zygarde"},
  "ITEM-26":{name:"Silver Wing",line:517,holder:"source-25-19"},
  "ITEM-28":{name:"Lustrous Orb",line:533,holder:"source-25-57"},
  "ITEM-32":{name:"Kén Hủy Diệt",line:603,holder:"source-25-73"},
  "ITEM-38":{name:"Armor Steel Blade",line:654,holder:"source-25-06"},
  "ITEM-39":{name:"Energy Storage Core",line:683,holder:"eternatus"},
  "ITEM-40":{name:"Kiếm mục",line:771,holder:"zacian"},
  "ITEM-41":{name:"Khiên mục",line:780,holder:"zamazenta"},
} as const;

export const amplifiers = {
  "AMP-08":"Luyện Lửa Nóng · +15% bạo kích",
  "AMP-09":"Ngâm Nước · +15% Kháng bạo",
  "AMP-10":"Gió Bay Nhanh · +10% Né bạo",
} as const;
export type ItemId=keyof typeof equipment;
export type AmplifierId=keyof typeof amplifiers;
export type GearBuild={item:ItemId; amplifier?:AmplifierId};
export type GearBySlot=Readonly<Record<string,GearBuild>>;

export const equipmentLimits = {
  round:{status:"interpretation",source:"EQ8 và đồng hồ lượt cá nhân Unified",value:"owner-turn"},
  quickClaw:{status:"assumption",source:"D02",value:.5,enabled:false},
  actionBoost:{status:"assumption",source:"G4 · ACT-01/03",value:.4},
  tenacity:{status:"unknown",source:"§3.7 · Bền; chưa định lượng công thức sát thương bạo"},
  pairMark:{status:"interpretation",source:"P28–P29/P37",value:"battle-lifetime"},
  typedWeakness:{status:"interpretation",source:"D05/IT4",value:"named-elements-only"},
  retaliationPoison:{status:"unknown",source:"P15/IT19",ratio:.1,duration:3,cooldown:5},
  highCritical:{status:"unknown",source:"Reference v4.1, hồ sơ nền §25.8",bonus:0},
} as const;

export function itemFits(item:ItemId,profile:string) {
  const row=equipment[item];
  return Boolean(row&&(!("holder" in row)||row.holder===profile));
}
export function validateGear(profile:string,build:GearBuild) {
  if (!build||typeof build!=="object"||!Object.hasOwn(equipment,build.item)||!itemFits(build.item,profile)||
      Object.keys(build).some(key=>key!=="item"&&key!=="amplifier")||
      build.amplifier!==undefined&&!Object.hasOwn(amplifiers,build.amplifier)) {
    throw new Error(`Build đạo cụ/khuếch đại không hợp lệ cho ${profile}.`);
  }
  return build;
}

export const artifactTechniques={
  "ACT-01":{item:"ITEM-17",partner:"ACT-02",name:"Dragon Explosion",aliases:["Dragon Blast"],line:702,ready:true,
    element:"Rồng",attack:"crit",reaches:["airborne","burrowed","diving","shadow-force"]},
  "ACT-02":{item:"ITEM-16",partner:"ACT-01",name:"Dragon Flame",aliases:[],line:711,ready:false,
    element:"Rồng",attack:"dam",reaches:["airborne","burrowed","diving","shadow-force"]},
  "ACT-03":{item:"ITEM-40",partner:"ACT-04",name:"Behemoth Blade",aliases:["Beast Slash"],line:793,ready:true,
    element:"Thép",attack:"dam",reaches:["airborne","burrowed","shadow-force"]},
  "ACT-04":{item:"ITEM-41",partner:"ACT-03",name:"Behemoth Bash",aliases:["Beast Blast"],line:802,ready:false,
    element:"Thép",attack:"dam",reaches:["airborne","burrowed","shadow-force"]},
} as const;
export type ArtifactTechnique=keyof typeof artifactTechniques;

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
