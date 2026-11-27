export type DocumentKind = "base" | "breakthrough";
export type Ref = {document: DocumentKind; section: string; line: number; version: string; status: string};
export type Stat = "hp" | "dam" | "crit" | "def" | "arm" | "speed";
export type Skill = {id: string; name: string; category: string; metadata: string; description: string; source: Ref;
  type: string | null; target: string | null; power: number | null; damageKind: string | null; cooldown: number | null; mentions: string[]; resolutions?:Rule[]};
export type Profile = {id: string; name: string; stage: string; types: string[]; bst: number | null; stats: Record<Stat, number | null>;
  source: Ref; statsSource: Ref; aliases: string[]; skills: Skill[]; mentions: string[]; identity: string;
  archiveOnly: boolean; dynamax: boolean; resonant: boolean; description: string; typeSource: Ref | null;
  breakthrough?: {title: string; source: Ref; slots: BreakthroughSlot[]}};
export type Branch = Skill & {branch: number; resolutions: Rule[]};
export type BreakthroughSlot = {label:string; choices:Branch[]; baseSkillId:string|null; source:Ref};
export type Issue = {id: string; title: string; severity: string; source: Ref; original: string; state: string;
  proposal: string; analysisImpact: string; simulationImpact: string; note: string | null; revision: number; resolution?:Rule};
export type Rule = {id: string; description: string; source: Ref; resolution?:Rule};
export type Section = {id:string; title:string; body:string; source:Ref};
export type Catalog = {version: string; file: string; sha256: string; profiles: Profile[]; issues: Issue[]; rules: Rule[]; battles: number;
  documents: Record<DocumentKind,{filename:string;version:string;sha256:string}>; sections: Section[]; breakthroughSections: Section[];
  engine: {version: string; assumptions: string[]; profiles: Record<string, {source: string; moves: string[]}>}};
export type Event = {turn: number; actor: string; move: string | null; rage: number; state: string | null;
  targets: {id: string; hp: number; maxHp: number; parts: {kind: string; hpDamage: number; absorbed: number}[]}[]};
export type RunRequest = {left: string[]; right: string[]; count: number; seed: number; scale: number;
  strategy: "balanced"|"defensive"|"focus"; mode:"research"|"strict"};
export type RunResult = {counts: Record<"left" | "right" | "draw", number>; actionsMean: number; leftWinInterval: number[];
  assumptions: string[]; example: {winner: string; events: Event[]}; dataVersion: string; engineVersion: string;
  meanTotals: Record<string, Record<string, number>>};
export type Job = {id: string; status: "RUNNING"|"COMPLETED"|"FAILED"|"CANCELLED"; completed: number; error?: string;
  created_at: string; request: RunRequest & {engineVersion:string}; result?: RunResult};
export type Optimization = {candidates:number; trialsPerTeam:number; version:string; engineVersion:string; seed:number; scale:number;
  leaders:{ids:string[];wins:number;draws:number;losses:number}[]};
export const stats: [Stat, string][] = [["hp","HP"],["dam","DAM"],["crit","CRIT"],["def","DEF"],["arm","ARM"],["speed","Speed"]];
export const tags: Record<string, string> = {harvest:"Harvest", shield:"Hộ thuẫn", armor:"Giáp Nặng", control:"Khống chế",
  healing:"Hồi phục", seal:"Phong ấn", "anti-heal":"Chống hồi phục", bypass:"Xuyên / xóa bảo vệ"};
export const categories: Record<string,string> = {ability:"Đặc tính", active:"Kỹ năng", rage:"Tuyệt kỹ", resonance:"Cộng hưởng",
  passive:"Bị động", pro:"Pro · chưa gán ô", dynamax:"Dynamax", "ability-component":"Hiệu ứng đặc tính"};
export const teams = [
  {name:"Tam Long Paldea", ids:["miraidon","koraidon","archaludon"], source:"14", summary:"Dragon Royale liên kết Miraidon và Koraidon. Aluminum Steel Alloy X đạt +60% khi đủ bộ ba, áp dụng sát thương do Pokémon hệ Rồng gây ra.", condition:"Cần đúng hai dạng Miraidon và Koraidon trong đội. Quy tắc Tụ Quang còn cần đối chiếu."},
  {name:"Tam Long Unova", ids:["black-kyurem","white-kyurem","unova-kyurem"], source:"17", currentRule:"20", summary:"Black và White cung cấp miễn Tê liệt/Đóng băng và buff chéo. Unova kế thừa chỉ số từ hai dạng Cộng hưởng.", condition:"Dragon Roar chỉ đổi thành AOE khi Kyurem còn lại hành động ngay trước. Với hiệu ứng sân, dùng quy tắc hiện hành C4 trong tài liệu Đột phá v1.0."},
  {name:"Tam Vương Galar", ids:["zacian","zamazenta","eternatus"], source:"18", summary:"Eternatus có nội tại kế thừa của hai Vua. Giữ đúng phạm vi của từng hiệu ứng.", condition:"Chưa xác minh cách gộp các bản sao Guardian Press X hoặc Smashing Blade X."},
  {name:"Bộ ba Necrozma", ids:["mega-necrozma","necrozma-sun","necrozma-moon"], source:"29", summary:"Mega kế thừa nội tại và Pro đặc trưng của từng dạng Nhật/Nguyệt thực xuất hiện. Kế thừa đã nhận được giữ sau khi dạng đó gục.", condition:"Photon Geyser phối hợp khi từng mục tiêu đã bị chiêu của dạng còn lại đánh trúng. Thời hạn khóa Nộ chờ xác minh."},
];
export const fold = (s:string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d");
export const number = (n:number) => Intl.NumberFormat("vi-VN", {maximumFractionDigits:2}).format(n);
export const DATA_VERSION = "1.9";
const prefix = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const catalogUrl = `${prefix}/catalog/${DATA_VERSION}.json`;
export const sourceUrl = (kind:DocumentKind) => `${prefix}/catalog/${kind}.md`;
