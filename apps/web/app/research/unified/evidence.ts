import { configuration, criticalChance, damageCoefficient, regularDamage, resonantDefenseFactor, resonantFactor, roundComponent } from "./config.ts";
import { wilson } from "./batch.ts";
import { experimentalProfiles, profileConfig, releaseProfiles } from "./profiles.ts";

export const evidenceProfiles=[...releaseProfiles,...experimentalProfiles];

export const unresolvedRules = [
  "G2.03","G4.02","G4.03","G6.04","G7.04","G8.03","G9.04","G9.05","G10.01","P2.01",
  "P3.03","P7.02","P7.03","Z3.03","Z6.03","U1.03","GA2.03","GA4.04","GA5.03","GA6.03",
  "GA7.01","AR6.03","N3.03","N8.03",
] as const;

type ObjectData = Record<string,unknown>;
function object(value:unknown,label:string):ObjectData {
  if (!value||typeof value!=="object"||Array.isArray(value)) throw new Error(`${label} cần là một object.`);
  return value as ObjectData;
}
function line(value:unknown,key:string) {
  if (typeof value!=="string"||!value.trim()||value.length>4000) throw new Error(`${key} cần văn bản từ 1 đến 4000 ký tự.`);
  return value;
}
function number(value:unknown,key:string,min=0,max=1e12) {
  if (typeof value!=="number"||!Number.isFinite(value)||value<min||value>max) throw new Error(`${key} cần nằm trong [${min}, ${max}].`);
  return value;
}
function integer(value:unknown,key:string,min=0,max=1e7) {
  const n=number(value,key,min,max);
  if (!Number.isInteger(n)) throw new Error(`${key} cần số nguyên.`);
  return n;
}
function boolean(value:unknown,key:string) {
  if (typeof value!=="boolean") throw new Error(`${key} cần true hoặc false.`);
  return value;
}
function choice<T extends string>(value:unknown,key:string,options:readonly T[]):T {
  if (typeof value!=="string"||!options.includes(value as T)) throw new Error(`${key} chấp nhận ${options.join(", ")}.`);
  return value as T;
}

export function importGameEvidence(payload:unknown) {
  const file=object(payload,"Tệp");
  if (file.schema!==1||!Array.isArray(file.records)||file.records.length>1000) throw new Error("Dùng schema 1 với tối đa 1000 records.");
  const ids=new Set<string>();
  const records=file.records.map((value,index)=>{
    const row=object(value,`records[${index}]`);
    const id=line(row.id,"id");
    if (ids.has(id)) throw new Error(`ID trùng: ${id}`);
    ids.add(id);
    const rule=choice(row.rule,"rule",unresolvedRules);
    const type=choice(row.type,"type",["damage","resonant-ratio","accuracy","critical","royale","mark","cosmic","manual"] as const);
    const allowed:Record<typeof type,readonly string[]>={
      damage:["G10.01","P2.01","GA7.01","Z6.03"],
      "resonant-ratio":["G8.03"], accuracy:["G8.03","G9.04","G9.05"], critical:["G2.03","G8.03","U1.03"],
      royale:["G4.02"],mark:["AR6.03"],cosmic:["GA4.04"],manual:unresolvedRules,
    };
    if (!allowed[type].includes(rule)) throw new Error(`Mẫu ${type} chưa đối chiếu ${rule}.`);
    const source=line(row.source,"source");
    const context=object(row.context,"context");
    for (const field of ["gameVersion","teams","statsAndGear","conditions","skill","capture"] as const) line(context[field],`context.${field}`);
    const observed=object(row.observed,"observed");
    const input=object(row.input??{},"input");
    let observation:number|string;
    let interval:number[]|undefined;
    let predict:(id:typeof experimentalProfiles[number])=>number|string|null;
    if (type==="damage") {
      observation=number(observed.damage,"damage");
      const form=choice(input.formula,"formula",["regular","koraidon","zamazenta","hp-component"] as const);
      const attack=form==="hp-component"?0:number(input.attack,"attack");
      const defense=number(input.defense,"defense");
      const power=form==="hp-component"?0:number(input.power,"power");
      const postFactor=number(input.postFactor,"postFactor",0,1000);
      const hpBase=form==="hp-component"?number(input.hpBase,"hpBase"):0;
      const ownDef=form==="koraidon"||form==="zamazenta"?number(input.ownDef,"ownDef"):0;
      const ownArm=form==="zamazenta"?number(input.ownArm,"ownArm"):0;
      predict=id=>{
        const c=configuration(profileConfig(id));
        let offense=attack;
        if (form==="koraidon") offense+=c.koraDef*ownDef;
        if (form==="zamazenta") offense+=c.zamDefense*(ownDef+ownArm);
        const raw=form==="hp-component"?hpBase*(c.hpComponentUsesDefense?c.f0/(c.f0+defense):1):
          regularDamage(damageCoefficient(c),power,offense,c.f0,defense);
        return roundComponent(c,raw*postFactor);
      };
    } else if (type==="resonant-ratio") {
      observation=number(observed.ratio,"ratio",0,100);
      const sources=integer(input.sources,"sources",0,3);
      const immune=boolean(input.defenderResonant,"defenderResonant");
      predict=()=>resonantFactor(sources,immune);
    } else if (type==="accuracy"||type==="royale"||type==="critical") {
      const trials=integer(observed.trials,"trials",1);
      const hits=integer(observed.successes,"successes",0,trials);
      observation=hits/trials;
      interval=wilson(hits,trials);
      if (type==="royale") {
        predict=id=>configuration(profileConfig(id)).royaleChance;
      } else {
        const sources=integer(input.sources,"sources",0,3);
        const immune=boolean(input.defenderResonant,"defenderResonant");
        // Supply independently calibrated controls. A null base leaves the prediction unavailable.
        const rate=input.rate===null?null:number(input.rate,"rate",0,1);
        const defense=input.defense===null?null:number(input.defense,"defense",0,1);
        predict=id=>{
          const config=configuration(profileConfig(id));
          if (rate===null||defense===null) return null;
          const adjusted=defense*resonantDefenseFactor(config,sources,immune);
          return type==="accuracy"?Math.max(0,Math.min(1,rate-adjusted)):criticalChance(config,rate,adjusted);
        };
      }
    } else if (type==="mark") {
      observation=choice(observed.timing,"timing",["on-ko","after-cast","indeterminate"] as const);
      predict=id=>configuration(profileConfig(id)).voidMarkTiming??"on-ko";
    } else if (type==="cosmic") {
      observation=integer(observed.recipientTurns,"recipientTurns",0,100);
      predict=id=>configuration(profileConfig(id)).cosmicBuffTurns;
    } else {
      observation=line(observed.notes,"notes");
      predict=()=>null;
    }
    const predictions=evidenceProfiles.map(profile=>{
      const predicted=predict(profile);
      const delta=typeof predicted==="number"&&typeof observation==="number"?predicted-observation:null;
      const informative=predicted!==null&&observation!=="indeterminate";
      const withinSampling95=typeof predicted==="number"&&interval?predicted>=interval[0]&&predicted<=interval[1]:null;
      return {profile,predicted,delta,withinSampling95,matchesCategory:informative&&typeof predicted==="string"?predicted===observation:null};
    });
    return {id,source,context,rule,type,observation,sampling95:interval??null,predictions};
  });
  return {schema:1,records,verifiedRules:[],
    note:"Đối chiếu theo điều kiện người dùng nhập. Cần kiểm tra video, biến kiểm soát và cỡ mẫu trước khi xác minh luật."};
}
