import { researchModel, researchParameters } from "./research-model.ts";
import type { Factors } from "./stats";
import type { GearBySlot } from "./equipment.ts";
export const UNIFIED_VERSION="3.6.0-diagnostic";
export type Policy = "aggressive"|"tactical"|"random"|"contextual";
export type AccuracyProfile = {
  baseAccuracy:number; baseEvasion:number;
  bySkill?:Readonly<Record<string,number>>; byTarget?:Readonly<Record<string,number>>;
};
export type Config = {
  f0:number; r:number; maxActions:number; scale:Factors; breakthrough:Factors;
  tie:"seeded"|"fixed"; crit:"random"|"off";
  conversion:"anchored"|"retroactive"|"initial";
  accuracy?:AccuracyProfile; builds?:Readonly<Record<string,number>>; variants?:Readonly<Record<string,string>>;
  randomMode:"legacy"|"paired"; damageK?:number; rounding:"fractional"|"floor-component";
  royaleChance:number; koraDef:number; zamDefense:number; rageHpFraction:number;
  highCritBonus?:Readonly<Record<string,number>>;
  critResistMode:"subtract"|"multiply"; resonantPenalty:"legacy"|"single"|"additive"|"multiply";
  friendlyBindExpiry:"together"|"separate"; overclockChanceMode:"points"|"base-relative";
  thresholdTiming:"after-component"|"after-cast"; hpComponentUsesDefense:boolean;
  consecutiveFocus:boolean; flashSelfDamage:"hp-loss"|"incoming";
  voidMarkTiming?:"on-ko"|"after-cast";
  sourceCorrections?:boolean; smashingRefresh?:"owner"|"zacian";
  copySmashing:boolean; openingSmashingSpeed:boolean; paldeaRoyale:boolean; cosmicBuffTurns:number;
  gear?:GearBySlot;
  phase2?:boolean;
  allowPartial?:boolean;
};
export const defaults:Readonly<Config>=Object.freeze({
  f0:researchModel.f0,r:researchModel.r,maxActions:300,scale:Object.freeze({}),breakthrough:Object.freeze({}),
  randomMode:"legacy",rounding:"fractional",royaleChance:researchParameters.royaleChance,koraDef:researchParameters.koraDef,zamDefense:researchParameters.zamDefense,rageHpFraction:researchParameters.rageHpFraction,
  friendlyBindExpiry:"together",overclockChanceMode:"points",critResistMode:"subtract",resonantPenalty:"legacy",thresholdTiming:"after-component",hpComponentUsesDefense:true,consecutiveFocus:true,flashSelfDamage:"hp-loss",
  tie:"seeded",crit:"random",conversion:"anchored",copySmashing:false,openingSmashingSpeed:true,paldeaRoyale:true,cosmicBuffTurns:researchParameters.cosmicBuffTurns,
});
export function configuration(patch:Partial<Config>={}) {
  const config:Config={...defaults,...patch};
  if (!Number.isFinite(config.f0)||config.f0<=0||!Number.isFinite(config.r)||config.r<=0||config.r>1||
    !Number.isInteger(config.maxActions)||config.maxActions<1||config.maxActions>10000||!Number.isInteger(config.cosmicBuffTurns)||config.cosmicBuffTurns<0) throw new Error("Cấu hình diagnostic không hợp lệ.");
  if ([config.royaleChance,config.koraDef,config.zamDefense,config.rageHpFraction,
      ...Object.values(config.highCritBonus??{})].some(value=>!Number.isFinite(value)||value<0||value>1)||
      config.rageHpFraction===0||(config.damageK!==undefined&&(!Number.isFinite(config.damageK)||config.damageK<=0))) {
    throw new Error("Tham số mô hình không hợp lệ.");
  }
  if (Object.values(config.builds??{}).some(value=>!Number.isFinite(value)||value<.1||value>10)) {
    throw new Error("Hệ số đầu tư cần nằm trong [0,1; 10].");
  }
  if (config.voidMarkTiming!==undefined&&!["on-ko","after-cast"].includes(config.voidMarkTiming)) {
    throw new Error("Thời điểm chuyển dấu đối chứng không hợp lệ.");
  }
  if (config.accuracy) {
    const {baseAccuracy,baseEvasion,bySkill,byTarget}=config.accuracy;
    const values=[baseAccuracy,baseEvasion,...Object.values(bySkill??{}),...Object.values(byTarget??{})];
    if (values.some(value=>!Number.isFinite(value)||value<0||value>1)) throw new Error("Xác suất đối chứng cần nằm trong [0, 1].");
  }
  return config;
}
export function coefficient(f0:number,r:number) {return r*.8*(f0+200)/f0;}
export function generator(seed:number) {
  let state=seed>>>0;
  return ()=>{
    state=(state+0x6D2B79F5)>>>0;
    let n=Math.imul(state^(state>>>15),state|1);
    n^=n+Math.imul(n^(n>>>7),n|61);
    return ((n^(n>>>14))>>>0)/2**32;
  };
}

/** A fresh generator for each independent decision context. */
export function contextualGenerator(seed:number, context:readonly (string|number)[]) {
  let hash=(2166136261^seed)>>>0;
  const key=JSON.stringify(context);
  for (let i=0;i<key.length;i++) hash=Math.imul(hash^key.charCodeAt(i),16777619);
  return generator(hash>>>0);
}
export function resonantFactor(sources:number, defenderResonant:boolean) {
  return defenderResonant?1:1+.5*sources;
}
export function resonantDefenseFactor(config:Config,sources:number,defenderResonant:boolean) {
  if (!sources||defenderResonant||config.resonantPenalty==="legacy") return 1;
  if (config.resonantPenalty==="single") return sources===1?researchParameters.resonantDefensePenalty:1;
  return config.resonantPenalty==="multiply"?researchParameters.resonantDefensePenalty**sources:Math.max(0,1-researchParameters.resonantDefensePenalty*sources);
}
export function criticalChance(config:Config,rate:number,resist:number) {
  return Math.max(0,Math.min(1,config.critResistMode==="multiply"?rate*Math.max(0,1-resist):rate-resist));
}
export function roundComponent(config:Config,value:number) {
  return Math.max(0,config.rounding==="floor-component"?Math.floor(value):value);
}
export function damageCoefficient(config:Config) {
  return config.damageK??coefficient(config.f0,config.r);
}
export function regularDamage(k:number,power:number,attack:number,f0:number,defense:number) {
  return k*power/100*attack*(f0/(f0+defense));
}
