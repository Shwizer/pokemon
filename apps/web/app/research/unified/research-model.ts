import type { Config } from "./config.ts";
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
export function gameProfile(id:string):GameProfile["game"] {return data.profiles[id]?.game??null;}
export function gameSkillMap(id:string) {return data.profiles[id]?.skillMap??[];}
export function gameSkill(id:string,skillId:number) {return gameProfile(id)?.skills.find(skill=>skill.id===skillId);}

/**
 * Luật chiến đấu chung lấy từ client game (Lua, bản 14/09/2024): fight/effect.lua countDamageValue,
 * fight/pet.lua changeHP/changeHPResult/setTime, EnumConst.ConstFunc, ConstDefine.
 * Nộ của dự án dùng thang 0–100, tương ứng Sĩ khí 0–1000 của game chia 10.
 */
export const gameRules=Object.freeze({
  version:"game-2024-09-14",
  source:"Client Lua lua2024072600_SF (14/09/2024): effect.lua, pet.lua, EnumConst, ConstDefine",
  defenseFloor:.1,
  powerScale:data.rules.powerToComponent.scalePerPower,
  powerFlat:data.rules.powerToComponent.flatPerPower,
  critMultiplier:1.5,
  damageFloat:.1,
  maxAp:100_000,
  rage:{max:100,attack:20,hitTaken:1,perHpPercent:1,ko:30},
  repoStatScale:Object.freeze({...data.rules.statScaleForRepoOnly}),
  /** Hit, Dodge, CritX, Tness mặc định (‰) cho hồ sơ không có trong game: trung vị dạng người chơi trong PetConfig. */
  repoCombatDefaults:Object.freeze({hit:1300,dodge:150,critX:150,tness:150}),
});

/** Mô hình tham chiếu hiện hành: công thức sát thương của game. */
export const researchModel=Object.freeze({
  version:"reference-v41",
  rules:gameRules.version,
  verification:"trích từ client game, chưa đối chiếu máy chủ",
  source:gameRules.source,
  formula:"max(Công − Thủ, Công/10) × P3 + P4",
});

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

/** Model defaults used by the live and historical reference engines. Values preserve the frozen checkpoints. */
export const researchParameters=Object.freeze({
  version:researchModel.version, verification:researchModel.verification,
  royaleChance:.4,
  cosmicBuffTurns:2, mespritTargetOffense:.5, sunsteelSpecialPower:60,
  afterglow:{period:10,chance:.2,revive:.3}, aeroblastHpCost:.22,
  archaludonDragonGrowth:{crit:.1,speed:.1}, baseCritChance:0,
  resonantDefensePenalty:.5, cosmicUnlockAttacks:3,
  inheritedSmashing:{speed:.5,damage:.5,duration:1},
  chargeRetaliation:{def:.1,arm:.1,duration:1},
  unknown:{ordinaryAccuracy:null,ordinaryEvasion:null,highCritical:null,ultimateOrder:null},
});

const pvp = "PvP v2.0";
const checkpoint = "v3.6 diagnostic · 802b3b6";
type MechanicProfile = {
  label: string;
  status: "historical" | "reference" | "source-hypothesis" | "implementation-hypothesis";
  source: string;
  assumptions: string;
  affected: readonly string[];
  config: Readonly<Partial<Config>>;
};
export const mechanicProfiles = {
  "legacy-v36": {label:"Legacy Diagnostic v3.6", status:"historical", source:checkpoint,
    assumptions:"Cấu hình và chuỗi RNG gốc của checkpoint.", affected:[], config:{}},
  "reference-v40": {label:"Tham chiếu v4.0", status:"reference", source:checkpoint,
    assumptions:"Luật chung theo client game 14/09/2024 và tách RNG theo ngữ cảnh. Áp mức giảm Bền/Né đã ghi cho đúng một nguồn Cộng hưởng.",
    affected:[], config:{randomMode:"paired"}},
  "royale-low": {label:"Dragon Royale · 20%", status:"source-hypothesis", source:pvp+" §10 G4",
    assumptions:"Thử đầu dưới của dải xác suất trong tài liệu.", affected:["G4.02"], config:{royaleChance:.2}},
  "royale-high": {label:"Dragon Royale · 60%", status:"source-hypothesis", source:pvp+" §10 G4",
    assumptions:"Thử đầu trên của dải xác suất trong tài liệu.", affected:["G4.02"], config:{royaleChance:.6}},
  "mark-after-cast": {label:"Ultimate Being · chuyển dấu cuối chiêu", status:"implementation-hypothesis", source:pvp+" AR6 · Hồ sơ v1.9, mục Arceus",
    assumptions:"Chuyển dấu sau toàn bộ chiêu đánh hạ thay vì ngay sau thành phần gây KO.", affected:["AR6.03"], config:{voidMarkTiming:"after-cast"}},
  "target-chain-retain": {label:"Chuỗi theo từng đích · giữ qua lượt xen", status:"implementation-hypothesis", source:pvp+" P3/GA5",
    assumptions:"Thử giữ tầng của đích bị bỏ qua trong lượt xen, đối chứng với reset khi không trúng liên tiếp.",
    affected:["P3.03","GA5.03"], config:{consecutiveFocus:false}},
  "flash-incoming": {label:"Flash Cannon · sát thương trước bảo vệ đích", status:"implementation-hypothesis", source:pvp+" P7",
    assumptions:"Chi phí tự nhận dùng tổng sát thương chiêu trước Giáp Nặng/khiên của đích. Giữ cách xử lý tự nhận hiện có.",
    affected:["P7.02","P7.03"], config:{flashSelfDamage:"incoming"}},
  "cosmic-one-turn": {label:"Cosmic Power · một hiệp người nhận", status:"implementation-hypothesis", source:pvp+" GA4",
    assumptions:"Đối chứng một hiệp người nhận với mặc định mô hình hai hiệp. Văn bản chưa cho thời hạn.",
    affected:["GA4.04"], config:{cosmicBuffTurns:1}},
  "resonant-additive-penalty": {label:"Cộng hưởng · trừ các nguồn Bền/Né", status:"implementation-hypothesis", source:"Hồ sơ v1.9 §3 · PvP v2.0 G8",
    assumptions:"Thử nhân Bền và Né gốc với max(0, 1−0,5n). Phần cộng sát thương giữ tuyến tính theo xác nhận.",
    affected:["G8.03","G2.03"], config:{resonantPenalty:"additive"}},
  "resonant-multiply-penalty": {label:"Cộng hưởng · nhân các nguồn Bền/Né", status:"implementation-hypothesis", source:"Hồ sơ v1.9 §3 · PvP v2.0 G8",
    assumptions:"Thử nhân Bền và Né gốc với 0,5^n. Phần cộng sát thương giữ tuyến tính theo xác nhận.",
    affected:["G8.03","G2.03"], config:{resonantPenalty:"multiply"}},
  "galar-copy-smashing": {label:"Galar · Smashing Blade kế thừa độc lập", status:"implementation-hypothesis", source:pvp+" GA1/GA2 · Hồ sơ v1.9 §8/§10",
    assumptions:"Cho phép một lớp Smashing Blade từ Eternatus theo quy tắc kế thừa độc lập. Điều kiện mở đầu và làm mới còn cần trace game.",
    affected:["GA2.03"], config:{copySmashing:true}},
  "overclock-relative": {label:"Overclocking · tăng 80% tỷ lệ bạo cơ sở", status:"implementation-hypothesis", source:pvp+" U1/G2",
    assumptions:"Tăng tỷ lệ cơ sở 10% theo hệ số 1,8 (+8 điểm %) thay vì cộng 80 điểm %. Giữ cách xử lý ST bạo kích và các buff còn lại.",
    affected:["U1.03"], config:{overclockChanceMode:"base-relative"}},
  "bind-expiry-separate": {label:"Bind · đếm hạn từng tầng", status:"implementation-hypothesis", source:pvp+" Z3 · Hồ sơ v1.9 §22",
    assumptions:"Đồng minh ngoài Flare giữ thời hạn từng tầng. Ở trần 5, lần mới thay tầng cũ nhất. Khiên vẫn chỉ làm mới.",
    affected:["Z3.03"], config:{friendlyBindExpiry:"separate"}},
  "necro-after-cast": {label:"Necrozma · phản ứng sau chiêu", status:"implementation-hypothesis", source:pvp+" N3/N9",
    assumptions:"Kiểm tra ngưỡng Dusk/Dawn sau toàn bộ chiêu thay cho sau mỗi thành phần.",
    affected:["N3.03"], config:{thresholdTiming:"after-cast"}},
  "reference-v41": {label:"Tham chiếu v4.1",status:"reference",source:"Hồ sơ v1.9 §27–29 · PvP v2.0",
    assumptions:"Luật chung theo client game 14/09/2024. Áp mô tả kỹ năng Mega Necrozma; uy lực CRIT thứ hai của Sunsteel Strike dùng 60 theo mô hình.",
    affected:["N3","N10"],config:{sourceCorrections:true}},
  "release-timing": {label:"Phản ứng cuối chiêu + Overclocking tương đối",status:"implementation-hypothesis",source:pvp+" N3/N9, AR6, U1",
    assumptions:"Dusk/Dawn và dấu Void xử lý cuối chiêu. Overclocking tăng 80% từ tỷ lệ bạo cơ sở.",
    affected:["N3.03","AR6.03","U1.03"],config:{sourceCorrections:true,thresholdTiming:"after-cast",voidMarkTiming:"after-cast",overclockChanceMode:"base-relative"}},
  "release-inheritance": {label:"Kế thừa Smashing + thời hạn Cosmic ngắn",status:"implementation-hypothesis",source:pvp+" GA1/GA2/GA4 · Hồ sơ v1.9 §8/§10",
    assumptions:"Eternatus có lớp Smashing độc lập, làm mới khi Zacian dùng Nộ. Buff công Cosmic một lượt người nhận.",
    affected:["GA2.03","GA4.04"],config:{sourceCorrections:true,copySmashing:true,smashingRefresh:"zacian",cosmicBuffTurns:1}},
} as const satisfies Record<string,MechanicProfile>;
