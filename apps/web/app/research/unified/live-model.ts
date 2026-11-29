import type { Catalog, Profile } from "../../data";
import { teamProblem } from "../team-constraints.ts";
import { statKeys } from "./stats.ts";
import { skillKit, supportedIds } from "./skills.ts";

export const LIVE_ENGINE = "4.1.0-live.1";
export const LIVE_PROFILE = "reference-v41";
export const LIVE_AI = "tactical";
export const DEFAULT_PAIR_GAMES = 1000;
export const DEFAULT_SEED = 1000;
export const LIVE_LIMITS = [
  "Kết quả mô phỏng dùng hồ sơ tham chiếu v4.1. G10, Nộ, Chính xác/Né và một số thời điểm kích hoạt còn thiếu số đo thực chiến.",
  "Chỉ các dạng có bộ kỹ năng thực thi trong Unified được dùng. Ngay trong tập này, các hiệu ứng chưa có bằng chứng hoặc chưa triển khai vẫn có thể ảnh hưởng kết quả.",
  "Bộ trang bị, đạo cụ, khuếch đại và các kỹ năng mở khóa chưa tham gia mô phỏng. Mô hình hiện hành chưa tách đầy đủ Bền, Kháng bạo và Né bạo theo xác nhận mới.",
  "AI Chiến thuật chọn theo trạng thái trận và sát thương dự kiến. AI còn giới hạn về phối hợp nhiều lượt.",
] as const;

export type LiveTeam = {id:string; name:string; members:string[]; locked:boolean; lockedMembers:string[]};

const supported = new Set(supportedIds);
export function eligibility(profile:Profile) {
  if (profile.archiveOnly) return "Hồ sơ lịch sử";
  if (!supported.has(profile.id)) return "Chưa có bộ kỹ năng trong Unified";
  if (statKeys.some(stat=>!Number.isFinite(profile.stats[stat])||profile.stats[stat]!<=0)) return "Thiếu chỉ số dùng được";
  try {
    if (!skillKit(profile,undefined,true).length) return "Thiếu kỹ năng dùng được";
  } catch {return "Thiếu kỹ năng nguồn trong catalog";}
  return null;
}
export function eligibleProfiles(profiles:readonly Profile[]) {
  return profiles.filter(p=>!eligibility(p));
}

export async function liveDataHash(data:Pick<Catalog,"version"|"documents"|"profiles"|"teams"|"equipmentSha256">) {
  const serialized=JSON.stringify([data.version,data.documents,data.equipmentSha256,data.profiles,data.teams]);
  const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(serialized));
  return Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,"0")).join("");
}

export function liveBattleOptions(seed:number, detailed:boolean, openingSide:0|1=0) {
  return {profile:LIVE_PROFILE,policies:[LIVE_AI,LIVE_AI] as const,seed,openingSide,
    trace:detailed,benchmark:!detailed} as const;
}

export function prepareLineups(teams:readonly LiveTeam[], roster:readonly Profile[]) {
  if (teams.length<2||teams.length!==Math.ceil(roster.length/3)) throw new Error("Số đội phải đủ để phân toàn bộ roster đủ điều kiện.");
  if (new Set(teams.map(team=>team.id)).size!==teams.length) throw new Error("Mã đội bị trùng.");
  const byId=new Map(roster.map(p=>[p.id,p]));
  const seen=new Set<string>();
  const homes=new Map<string,string>();
  const lineups=teams.map(team=>{
    if (!team.name.trim()||team.members.length!==3||team.members.some(id=>!byId.has(id))) {
      throw new Error(`Đội ${team.name||team.id} cần có tên và đủ ba thành viên dùng được.`);
    }
    const ids=[...team.members].sort();
    const key=JSON.stringify(ids);
    const profiles=ids.map(id=>byId.get(id)!);
    const problem=teamProblem(profiles);
    if (problem) throw new Error(`${team.name}: ${problem}`);
    if (seen.has(key)) throw new Error("Hai đội có cùng ba thành viên.");
    seen.add(key);
    const borrowed: {id:string;from:string}[]=[];
    for (const id of ids) {
      const from=homes.get(id);
      if (from!==undefined) borrowed.push({id,from});
      else homes.set(id,team.id);
    }
    return {id:team.id,name:team.name.trim(),ids,borrowed,profiles};
  });
  if (homes.size!==roster.length) throw new Error("Mỗi Pokémon đủ điều kiện cần có một đội chính.");
  if (lineups.filter(team=>team.borrowed.length>0).length>1) throw new Error("Chỉ một đội thiếu người được phép mượn thành viên.");
  return lineups;
}

export function lineupKey(teams:readonly LiveTeam[]) {
  return JSON.stringify(teams.map(team=>[team.id,team.name.trim(),[...team.members].sort()]));
}
