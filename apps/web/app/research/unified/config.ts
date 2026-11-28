import type { Factors } from "./stats";
export const UNIFIED_VERSION="3.6.0-diagnostic";
export type Policy = "aggressive"|"tactical"|"random";
export type AccuracyProfile = {
  baseAccuracy:number; baseEvasion:number;
  bySkill?:Readonly<Record<string,number>>; byTarget?:Readonly<Record<string,number>>;
};
export type Config = {
  f0:number; r:number; maxActions:number; scale:Factors; breakthrough:Factors;
  tie:"seeded"|"fixed"; crit:"random"|"off";
  conversion:"anchored"|"retroactive"|"initial";
  accuracy?:AccuracyProfile;
  voidMarkTiming?:"on-ko"|"after-cast";
  copySmashing:boolean; openingSmashingSpeed:boolean; paldeaRoyale:boolean; cosmicBuffTurns:number;
};
export const defaults:Readonly<Config>=Object.freeze({
  f0:150,r:.25,maxActions:300,scale:Object.freeze({}),breakthrough:Object.freeze({}),
  tie:"seeded",crit:"random",conversion:"anchored",copySmashing:false,openingSmashingSpeed:true,paldeaRoyale:true,cosmicBuffTurns:2,
});
export function configuration(patch:Partial<Config>={}) {
  const config:Config={...defaults,...patch};
  if (!Number.isFinite(config.f0)||config.f0<=0||!Number.isFinite(config.r)||config.r<=0||config.r>1||
    !Number.isInteger(config.maxActions)||config.maxActions<1||config.maxActions>10000||!Number.isInteger(config.cosmicBuffTurns)||config.cosmicBuffTurns<0) throw new Error("Cấu hình diagnostic không hợp lệ.");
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
