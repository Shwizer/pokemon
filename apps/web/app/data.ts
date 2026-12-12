import type { Config } from "./research/unified/config";
import type { TraceEvent } from "./research/unified/battle";
import type { ProfileId } from "./research/unified/profiles";
import type { LedgerEvent } from "./research/unified/stats";
import type { GearBySlot } from "./research/unified/equipment";

export type DocumentKind = "base" | "breakthrough" | "mechanics";
export type Ref = {document: DocumentKind; section: string; line: number; version: string; status: string};
export type Stat = "hp" | "dam" | "crit" | "def" | "arm" | "speed";
export type Skill = {id: string; name: string; category: string; metadata: string; description: string; source: Ref;
  type: string | null; target: string | null; power: number | null; damageKind: string | null; cooldown: number | null; mentions: string[]; resolutions?:Rule[]};
export type Profile = {id: string; name: string; stage: string; types: string[]; bst: number | null; stats: Record<Stat, number | null>;
  source: Ref; statsSource: Ref; aliases: string[]; skills: Skill[]; mentions: string[]; identity: string;
  archiveOnly: boolean; dynamax: boolean; resonant: boolean; description: string; typeSource: Ref | null;
  confirmation?: {version:string; date:string; status:"USER_CONFIRMED"; previousName:string; previousTypes:string[]};
  previousStats?: {values:Profile["stats"]; bst:number; source:Ref}; stageSource?:Ref; mechanicsRules?:Rule[];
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
  engine: {version: string; assumptions: string[]; profiles: Record<string, {source: string; moves: string[]}>}};
export type Event = {turn: number; actor: string; move: string | null; rage: number; state: string | null;
  targets: {id: string; hp: number; maxHp: number; parts: {kind: string; hpDamage: number; absorbed: number}[]}[]};
export type RunRequest = {left: string[]; right: string[]; count: number; seed: number; scale: number;
  strategy: "balanced"|"defensive"|"focus"|"contextual"; rightStrategy?: RunRequest["strategy"];
  profile?:ProfileId; compareProfile?:ProfileId; builds?:Record<string,number>; variants?:Record<string,string>;
  gear?:GearBySlot;
  calibration?:Pick<Config,"accuracy"|"highCritBonus">; openingSide?:0|1;
  mode:"research"|"strict"|"diagnostic";
  /** Lõi trận: "game-core" = mã trận của game (research/game), mặc định "unified" = engine của repo. */
  engine?:"unified"|"game-core";
  /** Lõi game: hệ số Đột phá k (số nguyên dương, mặc định 1) theo id hồ sơ, áp cho cả 6 chỉ số;
   * chỉ số vào trận = round(chỉ số gốc × k × U). */
  breakthrough?:Record<string,number>; branches?:Record<string,string[]>; resonance?:boolean};
export type SimulationSummary = {counts: Record<"left" | "right" | "draw", number>; actionsMean: number; leftWinInterval: number[];
  assumptions: string[]; example: {winner: string; events: Event[]; trace?:TraceEvent[]; ledger?:(LedgerEvent & {eventId:number;action:number;time:number})[]}; dataVersion: string; engineVersion: string;
  meanTotals: Record<string, Record<string, number>>};
export type RunResult = SimulationSummary & {
  profile?:ProfileId;
  comparison?:{profile:ProfileId; summary:SimulationSummary; changedWinners:number};
};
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
