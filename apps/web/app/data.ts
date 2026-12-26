import type { GearBySlot } from "./research/equipment";

export type DocumentKind = "base" | "breakthrough" | "mechanics";
/** "update": bản ghi cập nhật từ ảnh trong game, không có tài liệu nguồn để mở. */
export type Ref = {document: DocumentKind | "update"; section: string; line: number; version: string; status: string};
export type Stat = "hp" | "dam" | "crit" | "def" | "arm" | "speed";
export type Skill = {id: string; name: string; category: string; metadata: string; description: string; source: Ref;
  type: string | null; target: string | null; power: number | null; damageKind: string | null; cooldown: number | null; mentions: string[]; resolutions?:Rule[]};
export type Profile = {id: string; name: string; stage: string; types: string[]; bst: number | null; stats: Record<Stat, number | null>;
  source: Ref; statsSource: Ref; aliases: string[]; skills: Skill[]; mentions: string[]; identity: string;
  archiveOnly: boolean; dynamax: boolean; resonant: boolean; description: string; typeSource: Ref | null;
  confirmation?: {version:string; date:string; status:"USER_CONFIRMED"; previousName:string; previousTypes:string[]};
  previousStats?: {values:Profile["stats"]; bst:number; source:Ref}; stageSource?:Ref; mechanicsRules?:Rule[];
  /** Phiên bản dạng mới (data/game/2026-12-26/new-forms.json) đang thay hồ sơ gốc. */
  form?:string;
  breakthrough?: {title: string; source: Ref; slots: BreakthroughSlot[]}};
export type Branch = Skill & {branch: number; resolutions: Rule[]};
export type BreakthroughSlot = {label:string; choices:Branch[]; baseSkillId:string|null; source:Ref};
export type Issue = {id: string; title: string; severity: string; source: Ref; original: string; state: string;
  proposal: string; analysisImpact: string; simulationImpact: string; note: string | null; revision: number; resolution?:Rule};
export type Rule = {id: string; code?:string; description: string; source: Ref; resolution?:Rule};
export type Section = {id:string; title:string; body:string; source:Ref};
export type Catalog = {version: string; file: string; sha256: string; profiles: Profile[]; issues: Issue[]; rules: Rule[]; battles: number;
  equipmentSha256?:string;
  documents: Record<DocumentKind,{filename:string;version:string;sha256:string}>; sections: Section[]; breakthroughSections: Section[]; mechanicsSections: Section[]; teams:TeamPreset[];
  /** Độ bao phủ của lõi game: hồ sơ chạy được (nguồn kỹ năng, kỹ năng cấp 50) và lý do của hồ sơ chưa chạy được. */
  engine: {version: string; assumptions: string[]; profiles: Record<string, {source: string; origin: "game"|"repo"; moves: string[]}>; excluded: Record<string, string>}};
export type Event = {turn: number; actor: string; move: string | null; rage: number; state: string | null;
  targets: {id: string; hp: number; maxHp: number; parts: {kind: string; hpDamage: number; absorbed: number}[]}[]};
export type RunRequest = {left: string[]; right: string[]; count: number; seed: number; scale: number;
  strategy: "balanced"|"defensive"|"focus"|"contextual"; rightStrategy?: RunRequest["strategy"];
  gear?:GearBySlot; openingSide?:0|1;
  mode:"research"|"strict"|"diagnostic";
  /** Lõi trận: "game-core" = mã trận của game (research/game). "unified" chỉ còn ở lần chạy cũ đã lưu (engine Unified đã gỡ). */
  engine?:"unified"|"game-core";
  /** Lõi game: hệ số Đột phá k (số nguyên dương, mặc định 1) theo id hồ sơ, áp cho cả 6 chỉ số;
   * chỉ số vào trận = round(chỉ số gốc × k × U). */
  breakthrough?:Record<string,number>; branches?:Record<string,string[]>; resonance?:boolean;
  /** Pro của hồ sơ bằng kỹ năng PRO của client (mặc định tắt). */
  pro?:boolean;
  /** Pro 4 của Unova Kyurem Cộng hưởng, chọn một trong hai (new-forms.ts UNOVA_X); bỏ trống = Con Rồng Cuối Cùng X. */
  proX?:string};
export type SimulationSummary = {counts: Record<"left" | "right" | "draw", number>; actionsMean: number; leftWinInterval: number[];
  assumptions: string[]; example: {winner: string; events: Event[]}; dataVersion: string; engineVersion: string;
  meanTotals: Record<string, Record<string, number>>};
export type RunResult = SimulationSummary;
export type Job = {id: string; status: "RUNNING"|"COMPLETED"|"FAILED"|"CANCELLED"; completed: number; error?: string;
  created_at: string; request: RunRequest & {engineVersion:string}; result?: RunResult};
export type Optimization = {candidates:number; trialsPerTeam:number; version:string; engineVersion:string; seed:number; scale:number;
  leaders:{ids:string[];wins:number;draws:number;losses:number}[]};
export const stats: [Stat, string][] = [["hp","HP"],["dam","DAM"],["crit","CRIT"],["def","DEF"],["arm","ARM"],["speed","Speed"]];
export const tags: Record<string, string> = {harvest:"Harvest", shield:"Hộ thuẫn", armor:"Giáp Nặng", control:"Khống chế",
  healing:"Hồi phục", seal:"Phong ấn", "anti-heal":"Chống hồi phục", bypass:"Xuyên / xóa bảo vệ"};
export const categories: Record<string,string> = {ability:"Đặc tính", active:"Kỹ năng", rage:"Tuyệt kỹ", resonance:"Cộng hưởng",
  passive:"Bị động", pro:"Pro · chưa gán ô", dynamax:"Dynamax", "ability-component":"Hiệu ứng đặc tính"};
export type TeamPreset = {id:string; name:string; ids:string[]; bst:number; resonant:number; source:Ref; rules:Rule[]};
export const ruleStatus: Record<string,string> = {USER_CONFIRMED:"Xác nhận", PARTIAL_MODEL:"Một phần / mô hình",
  MODEL:"Mô hình đề xuất", INFERRED:"Suy luận", DOCUMENTED:"Tài liệu", UNKNOWN:"Chưa xác minh"};
export const fold = (s:string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d");
export const number = (n:number) => Intl.NumberFormat("vi-VN", {maximumFractionDigits:2}).format(n);
export const DATA_VERSION = "2.0";
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const catalogUrl = `${prefix}/catalog/${DATA_VERSION}.json`;
export const equipmentSourceUrl = `${prefix}/catalog/equipment.md`;
export const equipmentHashUrl = `${prefix}/catalog/equipment.sha256`;
export const sourceUrl = (kind:DocumentKind) => `${prefix}/catalog/${kind}.md`;
