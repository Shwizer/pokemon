export type Ref = {section: string; line: number; version: string; status: string};
export type Stat = "hp" | "dam" | "crit" | "def" | "arm" | "speed";
export type Skill = {id: string; name: string; category: string; metadata: string; description: string; source: Ref;
  type: string | null; target: string | null; power: number | null; damageKind: string | null; cooldown: number | null; mentions: string[]};
export type Profile = {id: string; name: string; stage: string; types: string[]; bst: number | null; stats: Record<Stat, number | null>;
  source: Ref; statsSource: Ref; aliases: string[]; skills: Skill[]; mentions: string[]; identity: string;
  soloOnly: boolean; dynamax: boolean; resonant: boolean; description: string};
export type Issue = {id: string; title: string; severity: string; source: Ref; original: string; state: string;
  proposal: string; analysisImpact: string; simulationImpact: string; note: string | null; revision: number};
export type Rule = {id: string; description: string; source: Ref};
export type Catalog = {version: string; filename: string; sha256: string; profiles: Profile[]; issues: Issue[]; rules: Rule[]; battles: number;
  engine: {version: string; assumptions: string[]; profiles: Record<string, {source: string; moves: string[]}>}};
export type Event = {turn: number; actor: string; move: string | null; rage: number; state: string | null;
  targets: {id: string; hp: number; maxHp: number; parts: {kind: string; hpDamage: number; absorbed: number}[]}[]};
export type Job = {id: string; status: string; completed: number; error?: string; created_at: string;
  request: {left: string[]; right: string[]; count: number; seed: number; scale: number; strategy: string; engineVersion: string};
  result?: {counts: Record<"left" | "right" | "draw", number>; actionsMean: number; leftWinInterval: number[];
    assumptions: string[]; example: {winner: string; events: Event[]}; dataVersion: string; engineVersion: string;
    meanTotals: Record<string, Record<string, number>>}};
export const stats: [Stat, string][] = [["hp","HP"],["dam","DAM"],["crit","CRIT"],["def","DEF"],["arm","ARM"],["speed","Speed"]];
export const tags: Record<string, string> = {harvest:"Harvest", shield:"Hộ thuẫn", armor:"Giáp Nặng", control:"Khống chế",
  healing:"Hồi phục", seal:"Phong ấn", "anti-heal":"Chống hồi phục", bypass:"Xuyên / xóa bảo vệ"};
export const categories: Record<string,string> = {ability:"Đặc tính", active:"Kỹ năng", rage:"Tuyệt kỹ", resonance:"Cộng hưởng",
  passive:"Bị động", pro:"Pro · chưa gán ô", dynamax:"Dynamax", "ability-component":"Hiệu ứng đặc tính"};
export const teams = [
  {name:"Tam Long Paldea", ids:["miraidon","koraidon","archaludon"], source:"14", summary:"Dragon Royale liên kết Miraidon và Koraidon. Aluminum Steel Alloy X đạt +60% khi đủ bộ ba, áp dụng sát thương do Pokémon hệ Rồng gây ra.", condition:"Cần đúng hai dạng Miraidon và Koraidon trong đội. Quy tắc Tụ Quang còn cần đối chiếu."},
  {name:"Tam Long Unova", ids:["black-kyurem","white-kyurem","unova-kyurem"], source:"17", summary:"Black và White cung cấp miễn Tê liệt/Đóng băng và buff chéo. Unova kế thừa chỉ số từ hai dạng Cộng hưởng.", condition:"Dragon Roar chỉ đổi thành AOE khi Kyurem còn lại hành động ngay trước. Tuyết mất khi Unova gục."},
  {name:"Tam Vương Galar", ids:["zacian","zamazenta","eternatus"], source:"18", summary:"Eternatus có nội tại kế thừa của hai Vua. Giữ đúng phạm vi của từng hiệu ứng.", condition:"Chưa xác minh cách gộp các bản sao Guardian Press X hoặc Smashing Blade X."},
  {name:"Bộ ba Necrozma", ids:["mega-necrozma","necrozma-sun","necrozma-moon"], source:"29", summary:"Mega kế thừa nội tại và Pro đặc trưng của từng dạng Nhật/Nguyệt thực xuất hiện. Kế thừa đã nhận được giữ sau khi dạng đó gục.", condition:"Photon Geyser phối hợp khi từng mục tiêu đã bị chiêu của dạng còn lại đánh trúng. Thời hạn khóa Nộ chờ xác minh."},
];
export const fold = (s:string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").replace(/đ/g,"d");
export const number = (n:number) => Intl.NumberFormat("vi-VN", {maximumFractionDigits:2}).format(n);
export async function api<T>(path:string, init?:RequestInit):Promise<T> {
  const response = await fetch("/api" + path, {...init, cache:"no-store"});
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(typeof data?.detail === "string" ? data.detail : `Yêu cầu không thành công (${response.status}).`);
  }
  return response.json();
}
