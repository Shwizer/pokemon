import type { Point } from "./combat-schema.ts";

export const customDeclarations={
  cosmic:{at:"after-cast",source:"PvP v2.0 GA4 · hồ sơ nền v1.9 §10"},
} as const;
export const registeredCustom=new Map<string,Point>(Object.entries(customDeclarations).map(([id,value])=>[id,value.at]));
export const registeredRoles=new Set<string>([
  "adaptability","paldea-royale","galar-king","ice-field-origin","kyurem-twin","prism-form","ko-reset","firm-growth","berserk",
]);
// Named mechanics still use their ordered Battle callbacks alongside schema operations.
export const skillHandlers=new Set<string>([
  "aeroblast","ancient-power","azure-flute","birth","bite","broken-waves","calm-mind",
  "cheer","clean-enemy","close","cosmic","crunch","defend","depletion",
  "dragon-claw","drain","electro-drift","eternabeam","farewell","fierce-tail","flamethrower",
  "flare-core","flare-pulse","flash","fusion","glare","koraidon-outrage","kyurem-glaciate",
  "kyurem-infinite","kyurem-ult","mesprit-cost","moonblast","necro-afflicted","necro-seal","necro-ultimate",
  "order","outrage-blade","perish","photon","prison","psycho","purge",
  "realm","revelation-dance","roar","sacred","sacred-sword","safeguard","sheer",
  "shock-wave","steel-beam","stun","surge","swipe","veteran-shield","veteran-sword",
  "void","volt-flame","waves","weaken","wild-charge","zacian-impact","zamazenta-impact",
  "zero","zygarde-core",
]);
