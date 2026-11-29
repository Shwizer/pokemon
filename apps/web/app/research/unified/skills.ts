import type { Avoidance } from "./accuracy.ts";
import type { ArtifactTechnique } from "./equipment.ts";
import type { Profile } from "../../data";
import { normalizeElement } from "../type-chart.ts";

export type Component = {
  kind:"normal"|"hp-self"|"hp-target"|"harvest"|"true"|"reflect"|"dot";
  attack:"dam"|"crit"; power:number; element:string; pierce?:boolean;
  ratio?:number; bonusType?:string; weaknessBonus?:number; formula?:"koraidon"|"zamazenta"|"dam"|"mesprit"; fixedType?:number; neutralIf?:string; minimumIf?:string;
};
type Overrides = {parts?:Component[]; ult?:boolean; aoe?:boolean; guard?:"pass"|"clear"; shield?:"pass"|"clear"|"both"; cd?:number; effect?:string; crit?:number; critChance?:number; keepsSleep?:boolean; guaranteed?:boolean; accuracy?:number; reaches?:readonly Avoidance[]; bypassLevitate?:boolean};
export type Skill = Omit<Overrides,"parts"> & {id:string; name:string; parts:Component[]; artifact?:ArtifactTechnique};
const normal=(power:number, element:string, attack:Component["attack"]="dam", extra:Partial<Component>={}):Component =>
  ({kind:"normal",power,element,attack,...extra});
export const special=(kind:Component["kind"],ratio:number,element="",extra:Partial<Component>={}):Component =>
  ({kind,ratio,attack:"crit",element,power:0,...extra});
const double=(p:number,t:string,pierce=false)=>[normal(p,t,"dam",{pierce}),normal(p,t,"crit",{pierce})];
const BOTH={guard:"clear",shield:"both"} as const;
const G={guard:"clear"} as const;
const S={shield:"clear"} as const;
const part=(p:number,t:string,attack:Component["attack"],options:Partial<Component>={})=>[normal(p,t,attack,options)];
const harvest=(p:number,t:string,r:number)=>[normal(p,t,"crit"),special("harvest",r)];
const marked=(effect:string,opts:Overrides={})=>({...opts,effect});
const specs:Record<string,[string,Overrides][]> = {
  miraidon:[
    ["miraidon-3",marked("surge",{shield:"both",parts:harvest(105,"Rồng",.35)})],
    ["miraidon-4",marked("wild-charge",{parts:harvest(105,"Điện",.35)})],
    ["miraidon-5",marked("shock-wave",{...G,parts:[normal(105,"Điện","crit",{pierce:true,neutralIf:"Đất"}),special("harvest",.35)]})],
    ["miraidon-6",marked("electro-drift",{...G,ult:true,parts:[normal(190,"Rồng","crit",{minimumIf:"Yêu"}),special("harvest",.35)]})],
    ["miraidon-7",marked("dragon-claw",{...G,parts:part(50,"∞","crit")})],
  ],
  koraidon:[
    ["koraidon-4",marked("koraidon-outrage",{shield:"both",parts:double(105,"Lửa")})],
    ["koraidon-5",marked("ancient-power",{parts:[normal(105,"Đánh","dam",{formula:"koraidon",neutralIf:"Hồn"}),normal(105,"Đánh","crit",{neutralIf:"Hồn"})]})],
    ["koraidon-6",marked("broken-waves",{...G,parts:[normal(130,"Rồng","dam",{formula:"koraidon"}),normal(130,"Rồng","crit")]})],
    ["koraidon-7",marked("stun",{...G,ult:true,parts:[normal(190,"Đánh","dam",{formula:"koraidon",minimumIf:"Hồn"}),normal(190,"Đánh","crit",{formula:"dam"})]})],
    ["koraidon-8",marked("fierce-tail",{...G,parts:part(50,"∞","dam")})],
  ],
  archaludon:[
    ["archaludon-5",{parts:harvest(80,"Điện",.15)}],["archaludon-6",marked("cheer",{cd:3})],
    ["archaludon-7",marked("swipe",{cd:3,parts:part(70,"Rồng","crit")})],
    ["archaludon-8",marked("flash",{ult:true,parts:part(180,"Thép","crit")})],
    ["archaludon-9",marked("depletion",{cd:2,parts:part(80,"Rồng","crit")})],
  ],
  "zygarde-flare":[
    ["zygarde-flare-10",marked("prison",{...G,parts:part(150,"Rồng","crit")})],
    ["zygarde-flare-11",marked("order",{shield:"both",parts:part(100,"Đất","crit",{neutralIf:"Bay"})})],
    ["zygarde-flare-12",marked("waves",{guard:"pass",parts:part(80,"Đất","crit",{neutralIf:"Bay"})})],
    ["zygarde-flare-13",marked("flare-core",{...G,ult:true,parts:part(200,"Đất","crit",{neutralIf:"Bay"})})],
    ["zygarde-flare-14",marked("flare-pulse",{cd:5,parts:part(20,"Rồng","crit")})],
  ],
  zygarde:[
    ["zygarde-bt-1-1",marked("clean-enemy",{parts:part(95,"Đất","dam",{neutralIf:"Bay"})})],
    ["zygarde-bt-2-1",{parts:part(100,"Đất","dam",{neutralIf:"Bay"}),crit:2,critChance:1}],
    ["zygarde-bt-3-2",marked("glare",{cd:1})],
    ["zygarde-bt-4-1",marked("zygarde-core",{shield:"clear",parts:part(180,"Đất","dam",{neutralIf:"Bay"})})],
  ],
  "unova-kyurem":[
    ["unova-kyurem-4",marked("volt-flame",{parts:[normal(90,"","dam",{bonusType:"Điện"}),normal(90,"","crit",{bonusType:"Lửa"})]})],
    ["unova-kyurem-5",marked("outrage-blade",{guard:"pass",critChance:.5,parts:double(80,"Rồng").map(p=>({...p,neutralIf:"Yêu"}))})],
    ["unova-kyurem-6",marked("sheer",{...G,parts:double(60,"Băng")})],
    ["unova-kyurem-7",marked("zero",{...G,ult:true,parts:[...double(100,"Băng"),
      special("hp-self",.2,"Băng",{attack:"dam",pierce:true}),special("hp-self",.2,"Băng",{pierce:true})]})],
  ],
  zacian:[
    ["zacian-3",marked("bite",{shield:"both"})],["zacian-4",marked("moonblast")],["zacian-5",marked("sacred-sword",{...G,parts:part(105,"Đánh","dam",{pierce:true,neutralIf:"Hồn"})})],
    ["zacian-6",marked("zacian-impact",{...G,ult:true})],["zacian-8",marked("veteran-sword",{...G})],
  ],
  zamazenta:[
    ["zamazenta-3",marked("crunch",{shield:"both",parts:part(105,"Ác","dam",{formula:"zamazenta"})})],
    ["zamazenta-4",marked("close",{parts:part(105,"Đánh","dam",{formula:"zamazenta",neutralIf:"Hồn"})})],
    ["zamazenta-5",marked("steel-beam",{...G,parts:part(130,"Thép","dam",{formula:"zamazenta"})})],
    ["zamazenta-6",marked("zamazenta-impact",{...G,ult:true,parts:part(190,"Đánh","dam",{formula:"zamazenta",minimumIf:"Hồn"})})],
    ["zamazenta-8",marked("veteran-shield",{...G})],
  ],
  eternatus:[
    ["eternatus-1",marked("eternabeam",{...BOTH,cd:3,parts:double(50,"Lửa")})],["eternatus-2",{...BOTH,parts:double(60,"Độc")}],
    ["eternatus-3",{...BOTH,parts:double(60,"Rồng")}],
    ["eternatus-4",{...BOTH,ult:true,parts:double(100,"Rồng").map(p=>({...p,fixedType:2}))}],
    ["eternatus-6",marked("cosmic")],
  ],
  arceus:[
    ["arceus-2",marked("realm",{...G,parts:double(80,"∞")})],["arceus-3",marked("birth",{ult:false,cd:4})],
    ["arceus-4",marked("azure-flute",{...G,parts:double(50,"∞")})],["arceus-5",marked("void",{...G,ult:true,cd:2,parts:double(100,"∞",true)})],
    ["arceus-10",marked("perish",{...G,parts:double(15,"")})],
  ],
  "source-25-24":[
    ["source-25-24-2",marked("weaken",{cd:3})],["source-25-24-3",marked("defend",{cd:4})],
    ["source-25-24-4",marked("drain",{parts:part(100,"Siêu","crit",{formula:"mesprit"})})],
    ["source-25-24-5",marked("farewell")],
    ["source-25-24-10",marked("mesprit-cost",{...G,parts:[normal(20,"Siêu","crit"),special("harvest",.5)]})],
  ],
  "source-25-15":[
    ["source-25-15-bt-1-2",marked("aeroblast")],["source-25-15-3",marked("safeguard",{cd:3})],
    ["source-25-15-bt-3-1",marked("flamethrower")],["source-25-15-bt-4-2",marked("sacred")],
  ],
  "mega-necrozma":[
    ["mega-necrozma-2",marked("necro-seal",{...BOTH,cd:3,parts:double(50,"Rồng")})],
    ["mega-necrozma-3",{...BOTH,parts:part(55,"Hồn","dam",{weaknessBonus:2})}],["mega-necrozma-4",BOTH],
    ["mega-necrozma-5",{...BOTH,parts:double(100,"Siêu")}],
  ],
  "necrozma-sun":[["necrozma-sun-2",marked("photon",{...BOTH,aoe:true,parts:part(50,"","dam")})],["necrozma-sun-3",marked("necro-afflicted",{...BOTH,parts:part(70,"Thép","dam")})],
    ["necrozma-sun-4",marked("psycho",{...BOTH,parts:part(55,"","dam")})],["necrozma-sun-5",marked("purge",{...BOTH,parts:part(150,"Thép","dam")})]],
  "necrozma-moon":[["necrozma-moon-2",marked("photon",{...BOTH,aoe:true,parts:part(50,"","crit")})],["necrozma-moon-3",marked("purge",{...BOTH,parts:part(70,"Hồn","crit")})],
    ["necrozma-moon-4",marked("psycho",{...BOTH,parts:part(55,"","crit")})],["necrozma-moon-5",marked("necro-afflicted",{...BOTH,parts:part(150,"Hồn","crit")})]],
};
for (const id of ["white-kyurem","black-kyurem"]) {
  const kind=id==="white-kyurem"?"crit":"dam";
  specs[id]=[[id+"-2",marked("roar",{crit:2,parts:part(100,"Rồng",kind)})],[id+"-3",marked("kyurem-glaciate",{crit:2,parts:part(50,"Băng",kind)})],
    [id+"-4",marked("fusion",{parts:part(90,kind==="crit"?"Lửa":"Điện",kind)})],
    [id+"-5",marked("kyurem-ult",{ult:true,crit:2,parts:part(kind==="crit"?80:90,"Băng",kind)})],
    [id+"-10",marked("kyurem-infinite",{parts:[...part(10,kind==="crit"?"Lửa":"Điện",kind),...part(10,kind==="crit"?"Lửa":"Điện",kind)]})]];
}
const allAvoidance=["airborne","burrowed","diving","shadow-force"] as const;
const accuracyBySkill:Record<string,Pick<Overrides,"guaranteed"|"accuracy"|"reaches"|"bypassLevitate">>={
  "miraidon-5":{reaches:["airborne","diving","burrowed"],guaranteed:true},
  "miraidon-6":{reaches:allAvoidance},
  "miraidon-7":{reaches:allAvoidance},
  "koraidon-6":{reaches:allAvoidance},
  "koraidon-7":{reaches:allAvoidance},
  "koraidon-8":{reaches:allAvoidance},
  "archaludon-5":{reaches:["airborne","burrowed","shadow-force"]},
  "archaludon-7":{reaches:["airborne","burrowed","shadow-force"]},
  "archaludon-8":{reaches:["airborne","burrowed","shadow-force"]},
  "archaludon-9":{reaches:allAvoidance},
  "zygarde-bt-1-1":{reaches:allAvoidance},
  "zygarde-bt-2-1":{reaches:allAvoidance,bypassLevitate:true},
  "zygarde-bt-4-1":{reaches:allAvoidance},
  "zygarde-flare-11":{bypassLevitate:true},
  "zygarde-flare-12":{reaches:["airborne","burrowed","diving"],bypassLevitate:true},
  "zygarde-flare-13":{reaches:["airborne","burrowed","diving"],bypassLevitate:true},
  "zacian-5":{reaches:["airborne","diving","burrowed"],accuracy:1},
  "zacian-6":{reaches:allAvoidance},
  "zacian-8":{reaches:allAvoidance},
  "zamazenta-5":{reaches:allAvoidance},
  "zamazenta-6":{reaches:allAvoidance},
  "zamazenta-8":{reaches:allAvoidance},
  "arceus-10":{reaches:allAvoidance},
  "source-25-15-bt-1-2":{reaches:["airborne","burrowed","diving"],guaranteed:true},
  "source-25-15-bt-3-1":{reaches:["airborne"]},
  "eternatus-1":{reaches:allAvoidance,guaranteed:true},
  "eternatus-2":{reaches:allAvoidance,guaranteed:true},
  "eternatus-3":{reaches:allAvoidance,guaranteed:true},
  "eternatus-4":{reaches:allAvoidance,guaranteed:true},
  "mega-necrozma-2":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "mega-necrozma-3":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "mega-necrozma-4":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "mega-necrozma-5":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "necrozma-sun-2":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "necrozma-sun-3":{guaranteed:true},
  "necrozma-sun-4":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "necrozma-sun-5":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "necrozma-moon-2":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "necrozma-moon-3":{guaranteed:true},
  "necrozma-moon-4":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
  "necrozma-moon-5":{reaches:["airborne","burrowed","shadow-force"],guaranteed:true},
};
export const variantChoices:Readonly<Record<string,readonly string[]>>={
  zygarde:["zygarde-bt-3-2","zygarde-bt-3-1"],
};
export const supportedIds = Object.keys(specs);
const phase2Specs:Record<string,[string,Overrides][]>={
  "source-25-08":[["source-25-08-2",{}],["source-25-08-3",marked("calm-mind")],
    ["source-25-08-4",{}],["source-25-08-giga-impact",{}]],
};
export function skillKit(profile:Profile,variant?:string,sourceCorrections=false,phase2=false):Skill[] {
  const sourceSkills=[...profile.skills,...(profile.breakthrough?.slots.flatMap(s=>s.choices)??[])];
  const defined=specs[profile.id]??(phase2?phase2Specs[profile.id]:undefined)??[];
  if (variant&&!variantChoices[profile.id]?.includes(variant)) throw new Error("Nhánh kỹ năng chưa được hỗ trợ.");
  return defined.map(([sourceId,sourceOptions])=>{
    const alternate=sourceId==="zygarde-bt-3-2"&&variant==="zygarde-bt-3-1";
    const id=alternate?variant:sourceId;
    const options=alternate?marked("revelation-dance",{parts:part(110,"Thường","dam")}):sourceOptions;
    const correction=sourceCorrections?releaseCorrections[id]:undefined;
    const s=sourceSkills.find(current=>current.id===id);
    if (!s) throw new Error(`Thiếu kỹ năng nguồn ${id}`);
    const attack=s.damageKind==="CRIT"||id.startsWith("source-25-24")?"crit":"dam";
    return {id,name:s.name,aoe:s.target==="AOE",ult:s.category==="rage",cd:s.cooldown??0,
      parts:s.power?part(s.power,normalizeElement(s.type),attack):[],...accuracyBySkill[id],...options,...correction};
  });
}


// Base v1.9 §27. Sunsteel Strike's second power is an explicit model choice.
const releaseCorrections:Record<string,Overrides>={
  "mega-necrozma-3":{parts:double(55,"Hồn").map(component=>({...component,weaknessBonus:2}))},
  "mega-necrozma-4":{parts:double(60,"Thép")},
  "mega-necrozma-5":{effect:"necro-ultimate"},
};
