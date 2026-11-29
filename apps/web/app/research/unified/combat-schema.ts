import { researchParameters } from "./research-model.ts";
import type { Ref } from "../../data";
import type { Avoidance } from "./accuracy.ts";
import type { ArtifactTechnique } from "./equipment.ts";
import type { Modifier } from "./stats.ts";

export const combatSchemaVersion=1;
export type CombatSource=Omit<Ref,"document">&{document:Ref["document"]|"gear"};
export type Component = {
  kind:"normal"|"hp-self"|"hp-target"|"harvest"|"true"|"reflect"|"dot";
  attack:"dam"|"crit"; power:number; element:string; pierce?:boolean; primaryOnly?:boolean;
  ratio?:number; bonusType?:string; weaknessBonus?:number; formula?:"koraidon"|"zamazenta"|"dam"|"mesprit";
  fixedType?:number; neutralIf?:string; minimumIf?:string;
  targetAvoidance?:readonly Avoidance[];
};
export type Skill = {
  id:string; name:string; parts:Component[]; artifact?:ArtifactTechnique;
  ult?:boolean; aoe?:boolean; guard?:"pass"|"clear"; shield?:"pass"|"clear"|"both"; cd?:number;
  effect?:string; crit?:number; critChance?:number; keepsSleep?:boolean; guaranteed?:boolean;
  accuracy?:number; reaches?:readonly Avoidance[]; bypassLevitate?:boolean; effects?:readonly Effect[];
};
export type Point="opening"|"turn-start"|"turn-end"|"before-cast"|"after-cast"|"after-target"|"incoming-component"|"ko"|"battle-ko";
export type Scope="self"|"target"|"allies"|"other-allies"|"opponents";
export type Clock="owner-turn"|"global-round";
export type Basis="own-max-hp"|"target-max-hp"|"hp-lost";
export type Verification="documented"|"confirmed"|"model"|"blocked";
type Condition={hpBelow?:number; profileId?:string; bodyType?:string; bodyTypes?:readonly string[]; ownKo?:boolean; targetAlive?:boolean; requires?:string; excludes?:string};
type Trigger = {
  at:Point; scope:Scope; chance?:number; condition?:Condition; order?:number;
  duration?:number; clock?:Clock; stack?:{mode:"replace"|"independent";max?:number};
  granularity?:"component"|"hit"|"target"|"cast"|"owner-turn"|"global-round";
};
type Operation =
  | {op:"modifier"|"stat-debuff"; values:Partial<Record<Modifier["stat"],number>>; protected?:boolean}
  | {op:"heal"|"hp-loss"|"shield"; amount:number; basis:Basis; protected?:boolean}
  | {op:"gain-rage"|"action-gauge"|"guard"|"revive"|"reflect"; amount:number}
  | {op:"status"|"debuff"; status:string; protected?:boolean}
  | {op:"immunity"; immunity:"holy-body"|"levitate"|"smart"|"machamp"}
  | {op:"dispel"; positive:boolean}
  | {op:"extra-turn"|"reset-cooldowns"}
  | {op:"convert"; from:"hp"|"dam"|"crit"|"def"|"arm"|"speed"; to:"hp"|"dam"|"crit"|"def"|"arm"|"speed"; ratio:number}
  | {op:"burn"; amount:number; stacks:number}
  | {op:"custom"; handler:string};
export type Effect = Trigger & Operation & {id:string; source:CombatSource; verification:Verification; rule?:string; ledgerTrigger?:string};
export type CombatMove={source:CombatSource; skill:Skill; corrected?:Partial<Skill>; effects?:readonly Effect[]};
export type CombatKit={
  id:string; availability:"historical"|"reference"|"partial"|"research";
  moves:readonly CombatMove[];
  variants?:readonly {replaces:string; move:CombatMove}[];
  effects?:readonly Effect[];
  traits?:readonly string[];
  bindings?: readonly {sourceId:string; kind:"move"|"effect"|"trait"; id:string; complete?:true}[];
  pros?:readonly {id:string;source:CombatSource}[];
};
export type CombatCatalog={version:typeof combatSchemaVersion;kits:readonly CombatKit[]};
type ProTemplate={effects?:readonly Effect[];traits?:readonly string[]};

type Dict=Record<string,unknown>;
const owns=(o:Dict,key:string)=>Object.hasOwn(o,key);
function requireSchema(ok:unknown,field:string):asserts ok {
  if (!ok) throw new Error(`Combat schema: ${field}`);
}
function object(value:unknown,field:string):Dict {
  requireSchema(value&&typeof value==="object"&&!Array.isArray(value),field);
  return value as Dict;
}
function exact(row:Dict,keys:readonly string[],field:string) {
  for (const key of Object.keys(row)) requireSchema(keys.includes(key),`${field}.${key} không được hỗ trợ`);
}
const literal=(value:unknown,choices:readonly string[])=>typeof value==="string"&&choices.includes(value);
const finite=(value:unknown,minimum:number,maximum=Infinity)=>typeof value==="number"&&
  Number.isFinite(value)&&value>=minimum&&value<=maximum;
const unsigned=(value:unknown)=>finite(value,0)&&Number.isInteger(value);
const identifier=(value:unknown)=>typeof value==="string"&&/^[A-Za-z0-9][A-Za-z0-9:._-]*$/.test(value);
const bool=(value:unknown)=>typeof value==="boolean";
const stats=["hp","dam","crit","def","arm","speed"];
const modifiers=[...stats,"damage","reduction","typeReduction","typeDamage","typeBonus","critChance","critFactor",
  "critResist","tenacity","critEvasion","healing","power","accuracy","evasion"];
const elements=["","không hệ","Không thuộc tính","Đá","∞","Thường","Lửa","Nước","Điện","Cỏ","Băng","Đánh","Độc","Đất","Bay","Siêu","Sâu","Nham","Hồn","Rồng","Ác","Thép","Yêu"];
const boundaries=["airborne","burrowed","diving","shadow-force"];
const kinds=["normal","hp-self","hp-target","harvest","true","reflect","dot"];
const points=["opening","turn-start","turn-end","before-cast","after-cast","after-target","incoming-component","ko","battle-ko"];
const scopes=["self","target","allies","other-allies","opponents"];

function source(value:unknown,label:string) {
  const s=object(value,label);
  requireSchema(literal(s.document,["base","breakthrough","mechanics","gear"]),label+".document");
  requireSchema(typeof s.section==="string"&&s.section.length&&finite(s.line,1)&&Number.isInteger(s.line),label+".line/section");
  requireSchema(typeof s.version==="string"&&s.version.length&&typeof s.status==="string"&&s.status.length,label+".version/status");
}
function resolveModelPower(row:Dict):Dict {
  if (!Array.isArray(row.parts)) return row;
  return {...row,parts:row.parts.map(part=>typeof part?.power==="string"&&part.power==="sunsteelSpecialPower"
    ?{...part,power:researchParameters.sunsteelSpecialPower}:part)};
}
function component(value:unknown,label:string) {
  const c=object(value,label);
  exact(c,["kind","attack","power","element","pierce","primaryOnly","ratio","bonusType","weaknessBonus","formula","fixedType","neutralIf","minimumIf","targetAvoidance"],label);
  requireSchema(literal(c.kind,kinds)&&literal(c.attack,["dam","crit"])&&literal(c.element,elements),label+".kind/attack/element");
  requireSchema(finite(c.power,0),label+".power");
  if (c.kind!=="normal") requireSchema(finite(c.ratio,0),label+".ratio");
  for (const key of ["pierce","primaryOnly"]) if (owns(c,key)) requireSchema(bool(c[key]),label+"."+key);
  if (owns(c,"targetAvoidance")) requireSchema(Array.isArray(c.targetAvoidance)&&c.targetAvoidance.length>0&&
    c.targetAvoidance.every(state=>literal(state,boundaries)),label+".targetAvoidance");
  if (owns(c,"formula")) requireSchema(literal(c.formula,["koraidon","zamazenta","dam","mesprit"]),label+".formula");
  for (const key of ["bonusType","neutralIf","minimumIf"]) if (owns(c,key)) requireSchema(literal(c[key],elements),label+"."+key);
  for (const key of ["fixedType","weaknessBonus"]) if (owns(c,key)) requireSchema(finite(c[key],0),label+"."+key);
}
export function validateSkill(value:unknown,label:string,knownCustom:ReadonlySet<string>):asserts value is Skill {
  const row=object(value,label);
  exact(row,["id","name","parts","artifact","ult","aoe","guard","shield","cd","effect","crit","critChance","keepsSleep","guaranteed","accuracy","reaches","bypassLevitate"],label);
  requireSchema(identifier(row.id)&&typeof row.name==="string"&&row.name.trim()&&Array.isArray(row.parts),label+".id/name/parts");
  row.parts.forEach((x,i)=>component(x,`${label}.parts[${i}]`));
  for (const key of ["ult","aoe","keepsSleep","guaranteed","bypassLevitate"]) if (owns(row,key)) requireSchema(bool(row[key]),label+"."+key);
  if (owns(row,"cd")) requireSchema(unsigned(row.cd),label+".cd");
  if (owns(row,"guard")) requireSchema(literal(row.guard,["pass","clear"]),label+".guard");
  if (owns(row,"shield")) requireSchema(literal(row.shield,["pass","clear","both"]),label+".shield");
  if (owns(row,"artifact")) requireSchema(literal(row.artifact,["ACT-01","ACT-02","ACT-03","ACT-04"]),label+".artifact");
  if (owns(row,"effect")) requireSchema(typeof row.effect==="string"&&knownCustom.has(row.effect),label+".effect chưa đăng ký");
  if (owns(row,"reaches")) requireSchema(Array.isArray(row.reaches)&&row.reaches.every(v=>literal(v,boundaries)),label+".reaches");
  if (owns(row,"accuracy")) requireSchema(finite(row.accuracy,0,1),label+".accuracy");
  for (const key of ["crit","critChance"]) if (owns(row,key)) requireSchema(finite(row[key],0),label+"."+key);
}
export function validateEffects(value:unknown,label:string,custom:ReadonlyMap<string,Point>):asserts value is Effect[] {
  const ops={
    modifier:["values","protected"],"stat-debuff":["values","protected"],heal:["amount","basis"],"hp-loss":["amount","basis"],shield:["amount","basis","protected"],
    "gain-rage":["amount"],"action-gauge":["amount"],guard:["amount"],revive:["amount"],reflect:["amount"],
    status:["status","protected"],debuff:["status","protected"],immunity:["immunity"],dispel:["positive"],
    "extra-turn":[],"reset-cooldowns":[],convert:["from","to","ratio"],burn:["amount","stacks"],custom:["handler"],
  };
  requireSchema(Array.isArray(value),label);
  const ids=new Set<string>();
  for (const [i,unknownRow] of value.entries()) {
    const path=label+"["+i+"]";
    const row=object(unknownRow,path);
    requireSchema(typeof row.id==="string"&&identifier(row.id)&&!ids.has(row.id),path+".id bị thiếu hoặc trùng");
    ids.add(row.id);
    requireSchema(literal(row.at,points)&&literal(row.scope,scopes),path+".at/scope");
    requireSchema(literal(row.verification,["documented","confirmed","model","blocked"]),path+".verification");
    source(row.source,path+".source");
    requireSchema(typeof row.op==="string"&&Object.hasOwn(ops,row.op),path+".op");
    exact(row,["id","source","at","scope","verification","op","chance","condition","order","duration","clock","stack","granularity","rule","ledgerTrigger",
      ...ops[row.op as keyof typeof ops]],path);
    for (const key of ["rule","ledgerTrigger"]) if (owns(row,key)) requireSchema(typeof row[key]==="string"&&row[key],path+"."+key);
    if (owns(row,"chance")) requireSchema(finite(row.chance,0,1),path+".chance");
    for (const key of ["order","duration"]) if (owns(row,key)) requireSchema(unsigned(row[key]),path+"."+key);
    if (owns(row,"clock")) requireSchema(literal(row.clock,["owner-turn","global-round"]),path+".clock");
    if (owns(row,"granularity")) requireSchema(literal(row.granularity,["component","hit","target","cast","owner-turn","global-round"]),path+".granularity");
    if (owns(row,"condition")) {
      const condition=object(row.condition,path+".condition");
      exact(condition,["hpBelow","profileId","bodyType","bodyTypes","ownKo","targetAlive","requires","excludes"],path+".condition");
      if (owns(condition,"hpBelow")) requireSchema(finite(condition.hpBelow,0,1),path+".condition.hpBelow");
      if (owns(condition,"profileId")) requireSchema(identifier(condition.profileId),path+".condition.profileId");
      if (owns(condition,"bodyType")) requireSchema(literal(condition.bodyType,elements),path+".condition.bodyType");
      if (owns(condition,"bodyTypes")) requireSchema(!owns(condition,"bodyType")&&Array.isArray(condition.bodyTypes)&&
        condition.bodyTypes.length&&condition.bodyTypes.every(type=>literal(type,elements)),path+".condition.bodyTypes");
      for (const key of ["ownKo","targetAlive"]) if (owns(condition,key)) requireSchema(bool(condition[key]),path+".condition."+key);
      for (const key of ["requires","excludes"]) if (owns(condition,key)) requireSchema(identifier(condition[key]),path+".condition."+key);
    }
    if (owns(row,"stack")) {
      const stack=object(row.stack,path+".stack");
      exact(stack,["mode","max"],path+".stack");
      requireSchema(literal(stack.mode,["replace","independent"]),path+".stack.mode");
      if (owns(stack,"max")) requireSchema(finite(stack.max,1)&&Number.isInteger(stack.max),path+".stack.max");
    }
    if (owns(row,"protected")) requireSchema(bool(row.protected),path+".protected");
    switch (row.op) {
      case "modifier":
      case "stat-debuff": {
        const values=object(row.values,path+".values");
        requireSchema(Object.keys(values).length>0,path+".values");
        for (const [stat,amount] of Object.entries(values)) {
          requireSchema((modifiers.includes(stat)||stat.startsWith("element:")&&elements.includes(stat.slice(8)))&&
            typeof amount==="number"&&Number.isFinite(amount),path+".values."+stat);
        }
        break;
      }
      case "shield":
      case "hp-loss":
      case "heal":
        requireSchema(finite(row.amount,0)&&literal(row.basis,["own-max-hp","target-max-hp","hp-lost"]),path+".amount/basis");
        break;
      case "guard":
        requireSchema(unsigned(row.amount),path+".amount");
        break;
      case "revive":
      case "reflect":
        requireSchema(finite(row.amount,0,1),path+".amount");
        break;
      case "gain-rage":
      case "action-gauge":
        requireSchema(typeof row.amount==="number"&&Number.isFinite(row.amount),path+".amount");
        break;
      case "status":
      case "debuff":
        requireSchema(identifier(row.status),path+".status");
        break;
      case "immunity":
        requireSchema(literal(row.immunity,["holy-body","levitate","smart","machamp"]),path+".immunity");
        break;
      case "dispel":
        requireSchema(bool(row.positive),path+".positive");
        break;
      case "convert":
        requireSchema(literal(row.from,stats)&&literal(row.to,stats)&&finite(row.ratio,0),path+".from/to/ratio");
        break;
      case "burn":
        requireSchema(finite(row.amount,0,1)&&unsigned(row.duration)&&finite(row.stacks,1,5)&&Number.isInteger(row.stacks),path+".burn");
        break;
      case "custom":
        requireSchema(typeof row.handler==="string"&&custom.get(row.handler)===row.at,path+".handler chưa đăng ký");
        break;
    }
    if (row.verification!=="blocked") {
      requireSchema(row.clock!=="global-round"&&row.granularity!=="global-round"&&row.granularity!=="hit",path+".clock/granularity chưa có engine");
      if (row.granularity==="component") requireSchema(row.at==="incoming-component",path+".granularity");
      if (row.granularity==="target") requireSchema(row.at==="after-target",path+".granularity");
      if (row.granularity==="cast") requireSchema(row.at==="before-cast"||row.at==="after-cast",path+".granularity");
      if (row.granularity==="owner-turn") requireSchema(row.at==="turn-start"||row.at==="turn-end",path+".granularity");
      if (owns(row,"stack")) requireSchema(row.op==="modifier"||row.op==="stat-debuff",path+".stack");
      if (row.scope==="target") requireSchema(["before-cast","after-cast","after-target","incoming-component","ko"].includes(String(row.at)),path+".scope");
    }
  }
}

export function validateCombatCatalog(value:unknown,skillNames:ReadonlySet<string>,roles:ReadonlySet<string>,custom:ReadonlyMap<string,Point>):CombatCatalog {
  const root=object(value,"catalog");
  exact(root,["version","kits","proTemplates"],"catalog");
  requireSchema(root.version===combatSchemaVersion&&Array.isArray(root.kits),"version/kits");
  const templates=new Map<string,ProTemplate>();
  if (owns(root,"proTemplates")) {
    for (const [id,unknownTemplate] of Object.entries(object(root.proTemplates,"proTemplates"))) {
      const label="proTemplates."+id;
      const template=object(unknownTemplate,label);
      requireSchema(identifier(id),label+".id");
      exact(template,["effects","traits"],label);
      if (owns(template,"effects")) validateEffects(template.effects,label+".effects",custom);
      if (owns(template,"traits")) requireSchema(Array.isArray(template.traits)&&template.traits.every(role=>roles.has(role)),label+".traits");
      requireSchema(Array.isArray(template.effects)&&template.effects.length||Array.isArray(template.traits)&&template.traits.length,label+" rỗng");
      templates.set(id,template as ProTemplate);
    }
  }
  const compiled:CombatKit[]=[];
  const profiles=new Set();
  const globalMoves=new Set();
  for (const unknownKit of root.kits) {
    const kit=object(unknownKit,"kit");
    requireSchema(typeof kit.id==="string"&&identifier(kit.id)&&!profiles.has(kit.id),"kit.id bị thiếu hoặc trùng");
    const id=kit.id;
    profiles.add(id);
    exact(kit,["id","availability","moves","variants","effects","traits","bindings","pros"],id);
    requireSchema(literal(kit.availability,["historical","reference","partial","research"])&&Array.isArray(kit.moves),id+".availability/moves");
    requireSchema(kit.moves.length>0||kit.availability==="partial",id+".moves");
    if (owns(kit,"traits")) {
      requireSchema(Array.isArray(kit.traits)&&kit.traits.every(value=>roles.has(value))&&new Set(kit.traits).size===kit.traits.length,id+".traits");
    }
    if (owns(kit,"effects")) validateEffects(kit.effects,id+".effects",custom);
    const allEffects=[...((kit.effects??[]) as Effect[])];
    const allTraits=new Set((kit.traits??[]) as string[]);
    if (owns(kit,"pros")) {
      requireSchema(Array.isArray(kit.pros),id+".pros");
      const applied=new Set();
      for (const value of kit.pros) {
        const pro=object(value,id+".pro");
        exact(pro,["id","source"],id+".pro");
        requireSchema(typeof pro.id==="string"&&templates.has(pro.id)&&!applied.has(pro.id),id+".pro.id");
        source(pro.source,id+".pro.source");
        applied.add(pro.id);
        const template=templates.get(pro.id)!;
        allEffects.push(...(template.effects??[]).map(effect=>({...effect,source:pro.source as CombatSource})));
        for (const trait of template.traits??[]) allTraits.add(trait);
      }
      if (allEffects.length) validateEffects(allEffects,id+".compiledEffects",custom);
    }
    const skillIds=new Set<string>();
    const effectIds=new Set<string>();
    for (const effect of allEffects) if (effect.verification!=="blocked") effectIds.add(effect.id);
    function move(value:unknown,label:string) {
      const row=object(value,label);
      exact(row,["source","skill","corrected","effects"],label);
      source(row.source,label+".source");
      const skill=resolveModelPower(object(row.skill,label+".skill"));
      validateSkill(skill,label+".skill",skillNames);
      const compiledSkill={...skill,parts:skill.parts.map(part=>Object.freeze({...part}))};
      let corrected:Partial<Skill>|undefined;
      requireSchema(!globalMoves.has(skill.id),label+".skill.id bị trùng");
      globalMoves.add(skill.id);
      skillIds.add(skill.id);
      if (owns(row,"corrected")) {
        const patch=resolveModelPower(object(row.corrected,label+".corrected"));
        requireSchema(!owns(patch,"name")&&!owns(patch,"id"),label+".corrected không được đổi danh tính");
        validateSkill({...skill,...patch},label+".corrected",skillNames);
        corrected=owns(patch,"parts")?{...patch,parts:(patch.parts as Component[]).map(part=>Object.freeze({...part}))}:patch;
      }
      if (owns(row,"effects")) {
        const effects=row.effects;
        validateEffects(effects,label+".effects",custom);
        for (const effect of effects) if (effect.verification!=="blocked") effectIds.add(effect.id);
      }
      return {...row as CombatMove,skill:compiledSkill,
        ...(Array.isArray(row.effects)?{effects:Object.freeze([...row.effects])}:{}),...(corrected?{corrected}:{})};
    }
    const moves=kit.moves.map((row,i)=>move(row,`${id}.moves[${i}]`));
    const variants: {replaces:string;move:CombatMove}[]=[];
    if (owns(kit,"variants")) {
      requireSchema(Array.isArray(kit.variants),id+".variants");
      for (const candidate of kit.variants) {
        const variant=object(candidate,id+".variant");
        exact(variant,["replaces","move"],id+".variant");
        requireSchema(typeof variant.replaces==="string"&&moves.some(v=>v.skill.id===variant.replaces),id+".variant.replaces");
        variants.push({replaces:variant.replaces,move:move(variant.move,id+".variant.move")});
      }
    }
    if (owns(kit,"bindings")||kit.availability==="research") {
      const rows=kit.bindings;
      requireSchema(Array.isArray(rows)&&rows.length>0,id+".bindings");
      const ids=new Set<string>();
      for (const [index,value] of rows.entries()) {
        const path=id+".bindings["+index+"]";
        const row=object(value,path);
        exact(row,["sourceId","kind","id","complete"],path);
        if (owns(row,"complete")) requireSchema(row.kind==="move"&&row.complete===true,path+".complete");
        requireSchema(typeof row.sourceId==="string"&&identifier(row.sourceId)&&!ids.has(row.sourceId),path+".sourceId");
        ids.add(row.sourceId);
        requireSchema(typeof row.id==="string"&&
          (row.kind==="move"&&skillIds.has(row.id)||row.kind==="effect"&&effectIds.has(row.id)||
            row.kind==="trait"&&allTraits.has(row.id)),path+".id chưa ánh xạ");
      }
    }
    compiled.push({...kit as CombatKit,moves,...(variants.length?{variants}:{}),...(allEffects.length?{effects:Object.freeze(allEffects)}:{}),
      ...(allTraits.size?{traits:[...allTraits]}:{})});
  }
  return {version:combatSchemaVersion,kits:compiled};
}
