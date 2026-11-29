import type { Config } from "./config.ts";

/** Shared live/reference parameters pending in-game calibration (PvP v2.0 §10, G10). */
export const researchModel=Object.freeze({
  version:"reference-v41",
  verification:"chưa xác minh",
  source:"Cơ chế PvP v2.0 §10 · G10",
  f0:150,
  r:.25,
  k:7/15,
  kLabel:"7/15",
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
  royaleChance:.4, koraDef:.5, zamDefense:.25, rageHpFraction:.9,
  cosmicBuffTurns:2, mespritTargetOffense:.5, sunsteelSpecialPower:60,
  afterglow:{period:10,chance:.2,revive:.3}, aeroblastHpCost:.22,
  archaludonDragonGrowth:{crit:.1,speed:.1}, baseCritChance:.1, baseCriticalMultiplier:2.5,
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
    assumptions:"Giữ cơ chế checkpoint và tách RNG theo ngữ cảnh. F₀=150, r=25%, k=7/15. Áp mức giảm Bền/Né đã ghi cho đúng một nguồn Cộng hưởng. Xác suất Né thường và bonus bạo kích cao chưa lượng hoá.",
    affected:[], config:{randomMode:"paired"}},
  "defense-200": {label:"Phòng thủ · F₀=200", status:"source-hypothesis", source:pvp+" §10 G10",
    assumptions:"Đổi F₀ và giữ k cố định để đo riêng ảnh hưởng phòng thủ.", affected:["G10.01"], config:{f0:200,damageK:researchModel.k}},
  "coefficient-060": {label:"Sát thương · k=0,6", status:"source-hypothesis", source:pvp+" §10 G10",
    assumptions:"Dùng k=0,6. Giữ F₀=150.", affected:["G10.01"], config:{damageK:.6}},
  "g10-source": {label:"Sát thương · G10 nguồn", status:"source-hypothesis", source:pvp+" §10 G10",
    assumptions:"Dùng đồng thời F₀=200 và k=0,6 như công thức mẫu. Đây là thử nghiệm tương tác hai tham số.",
    affected:["G10.01"], config:{f0:200,damageK:.6}},
  "component-floor": {label:"Làm tròn từng thành phần", status:"implementation-hypothesis", source:checkpoint+" · G10.01",
    assumptions:"Lấy phần nguyên sau phép nhân của thành phần thường và theo HP. Giữ các kênh Harvest, chuẩn, DOT và phản sát thương.",
    affected:["G10.01"], config:{rounding:"floor-component"}},
  "royale-low": {label:"Dragon Royale · 20%", status:"source-hypothesis", source:pvp+" §10 G4",
    assumptions:"Thử đầu dưới của dải xác suất trong tài liệu.", affected:["G4.02"], config:{royaleChance:.2}},
  "royale-high": {label:"Dragon Royale · 60%", status:"source-hypothesis", source:pvp+" §10 G4",
    assumptions:"Thử đầu trên của dải xác suất trong tài liệu.", affected:["G4.02"], config:{royaleChance:.6}},
  "kora-def-low": {label:"Koraidon · 25% DEF", status:"source-hypothesis", source:pvp+" §10 P2",
    assumptions:"Dùng 25% DEF thực chiến trong công thức công hiệu dụng.", affected:["P2.01"], config:{koraDef:.25}},
  "kora-def-high": {label:"Koraidon · 75% DEF", status:"source-hypothesis", source:pvp+" §10 P2",
    assumptions:"Dùng 75% DEF thực chiến trong công thức công hiệu dụng.", affected:["P2.01"], config:{koraDef:.75}},
  "zam-defense-low": {label:"Zamazenta · 12,5% DEF/ARM", status:"source-hypothesis", source:pvp+" §10 GA7",
    assumptions:"Dùng 12,5% DEF và 12,5% ARM thực chiến.", affected:["GA7.01"], config:{zamDefense:.125}},
  "zam-defense-high": {label:"Zamazenta · 37,5% DEF/ARM", status:"source-hypothesis", source:pvp+" §10 GA7",
    assumptions:"Dùng 37,5% DEF và 37,5% ARM thực chiến.", affected:["GA7.01"], config:{zamDefense:.375}},
  "mark-after-cast": {label:"Ultimate Being · chuyển dấu cuối chiêu", status:"implementation-hypothesis", source:pvp+" AR6 · Hồ sơ v1.9, mục Arceus",
    assumptions:"Chuyển dấu sau toàn bộ chiêu đánh hạ thay vì ngay sau thành phần gây KO.", affected:["AR6.03"], config:{voidMarkTiming:"after-cast"}},
  "resist-multiply": {label:"Bền · giảm tỷ lệ tương đối", status:"implementation-hypothesis", source:pvp+" N3/N11 · Hồ sơ v1.9, các Pro Bền",
    assumptions:"Áp tổng Bền theo tỷ lệ tương đối của xác suất bạo kích thay vì trừ điểm phần trăm. Giữ nguyên nguồn Bền và các mức đã ghi.",
    affected:["G2.03","G8.03"], config:{critResistMode:"multiply"}},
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
  "hp-component-no-defense": {label:"ST theo HP · không áp F₀", status:"implementation-hypothesis", source:pvp+" Z6 · §10 G10",
    assumptions:"Giữ ST theo HP ở kênh thường, thử bỏ riêng hệ số phòng thủ cho các thành phần HP phụ.",
    affected:["Z6.03","G10.01"], config:{hpComponentUsesDefense:false}},
  "reference-v41": {label:"Tham chiếu v4.1",status:"reference",source:"Hồ sơ v1.9 §27–29 · PvP v2.0",
    assumptions:"Giữ F₀=150, r=25%, k=7/15. Áp mô tả kỹ năng Mega Necrozma; uy lực CRIT thứ hai của Sunsteel Strike dùng 60 theo mô hình.",
    affected:["N3","N10"],config:{sourceCorrections:true}},
  "release-g10": {label:"G10 + Bền tương đối",status:"source-hypothesis",source:pvp+" §10 · Hồ sơ v1.9 §3",
    assumptions:"F₀=200, k=0,6; Bền giảm tương đối và nhiều nguồn Cộng hưởng làm giảm Bền/Né theo phép nhân.",
    affected:["G10.01","G8.03"],config:{sourceCorrections:true,f0:200,damageK:.6,critResistMode:"multiply",resonantPenalty:"multiply"}},
  "release-timing": {label:"Phản ứng cuối chiêu + Overclocking tương đối",status:"implementation-hypothesis",source:pvp+" N3/N9, AR6, U1",
    assumptions:"Dusk/Dawn và dấu Void xử lý cuối chiêu. Overclocking tăng 80% từ tỷ lệ bạo cơ sở.",
    affected:["N3.03","AR6.03","U1.03"],config:{sourceCorrections:true,thresholdTiming:"after-cast",voidMarkTiming:"after-cast",overclockChanceMode:"base-relative"}},
  "release-inheritance": {label:"Kế thừa Smashing + thời hạn Cosmic ngắn",status:"implementation-hypothesis",source:pvp+" GA1/GA2/GA4 · Hồ sơ v1.9 §8/§10",
    assumptions:"Eternatus có lớp Smashing độc lập, làm mới khi Zacian dùng Nộ. Buff công Cosmic một lượt người nhận.",
    affected:["GA2.03","GA4.04"],config:{sourceCorrections:true,copySmashing:true,smashingRefresh:"zacian",cosmicBuffTurns:1}},
} as const satisfies Record<string,MechanicProfile>;
