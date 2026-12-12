// Hồ sơ game đã ghép với hồ sơ repo (data/game/2024-09-14/game-derived-profiles.json): chỉ số, hệ, kỹ năng game
// và bảng ghép kỹ năng repo → kỹ năng game. Chỉ chứa số và mã đã trích, không chứa mã hay chữ của game.
import gameData from "../../../../../data/game/2024-09-14/game-derived-profiles.json" with {type:"json"};

export type GameStats = {hp:number;dam:number;crit:number;def:number;arm:number;speed:number;hit:number;dodge:number;critX:number;tness:number};
export type GameComponent = {
  effect:string; type:"dam"|"crit"; basis:string; scale:number; flat:number; critMultiplier:number;
  condition:string|null; conditionValue:number|null; extraCrit:number; target:string|null;
};
export type GameSkill = {id:number; element:string; ultimate:boolean; rageCost:number; releaser:number; skillType:number;
  cooldown:number; aoe:boolean; components:GameComponent[]};
export type GameProfile = {
  match:string|null;
  game:{id:number;name:string;alternatives:number[];types:string[];stats:GameStats;skills:GameSkill[]}|null;
  skillMap:{project:string;game:number|null;quality:"good"|"fair"|"weak"|"none"}[];
};
const data=gameData as unknown as {source:Record<string,unknown>;rules:{statScaleForRepoOnly:Record<"hp"|"dam"|"crit"|"def"|"arm"|"speed",number>;
  powerToComponent:{scalePerPower:number;flatPerPower:number}};profiles:Record<string,GameProfile>};
export const gameSource=Object.freeze(data.source);
export const gameDerivedRules=Object.freeze(data.rules);
export function gameProfile(id:string):GameProfile["game"] {return data.profiles[id]?.game??null;}
export function gameSkillMap(id:string) {return data.profiles[id]?.skillMap??[];}
export function gameSkill(id:string,skillId:number) {return gameProfile(id)?.skills.find(skill=>skill.id===skillId);}

/** Hit, Dodge, CritX, Tness mặc định (‰) cho hồ sơ không có trong game: trung vị dạng người chơi trong PetConfig. */
export const REPO_COMBAT_DEFAULTS=Object.freeze({hit:1300,dodge:150,critX:150,tness:150});
