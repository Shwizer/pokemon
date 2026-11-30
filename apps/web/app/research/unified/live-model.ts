import { displayPokemonName } from "../../display-terms.ts";
import { researchModel } from "./research-model.ts";
import type { Catalog, Profile } from "../../data";
import { teamProblem } from "../team-constraints.ts";
import { statKeys } from "./stats.ts";
import { researchEligibility } from "./coverage-tier.ts";
import { combatKit, skillKit } from "./skills.ts";
import { validateGear, type GearBuild, type GearBySlot } from "./equipment.ts";

export const LIVE_ENGINE = "4.1.0-live.3";
export const LIVE_PROFILE = researchModel.version;
export const LIVE_AI = "contextual";
export const DEFAULT_PAIR_GAMES = 1000;
export const DEFAULT_SEED = 1000;
export const LIVE_LIMITS = [
  `F₀ = ${researchModel.f0}, r = ${researchModel.r*100}%, k = ${researchModel.kLabel} theo G10, ${researchModel.verification} trong game.`,
  "Kết quả mô phỏng dùng hồ sơ tham chiếu v4.1. G10, Nộ, Chính xác/Né và một số thời điểm kích hoạt còn thiếu số đo thực chiến.",
  "Chỉ các dạng có bộ kỹ năng thực thi trong Unified được dùng. Ngay trong tập này, các hiệu ứng chưa có bằng chứng hoặc chưa triển khai vẫn có thể ảnh hưởng kết quả.",
  "Build đạo cụ là lựa chọn nghiên cứu. Chỉ số kèm Truyền, các set đầy đủ, ACT-02/04 và công thức giảm sát thương bạo của Bền còn chờ dữ liệu. Quick Claw hiện áp dụng Thần Tốc–T 40%.",
  "Deoxys dùng hệ Siêu của loài gốc. Giga Impact dùng ô Nộ dự kiến. Hệ số tăng xác suất từ mô tả bạo kích cao chưa định lượng.",
  "AI Chiến thuật xét mục tiêu, Nộ, hiệp đồng đã triển khai và hồi phục theo trạng thái hiện tại.",
] as const;

export type TournamentMode="dex"|"custom";
export type LeagueMode=TournamentMode|"solo";
export type LiveTeam = {id:string; name:string; members:string[]; locked:boolean; lockedMembers:string[];
  gear?:Record<string,GearBuild>};

export function eligibility(profile:Profile) {
  if (profile.archiveOnly) return "Hồ sơ lịch sử";
  if (combatKit(profile.id)?.availability==="research"&&researchEligibility(profile)) return "Bộ nghiên cứu chưa qua cổng Level 2";
  try {
    if (!skillKit(profile,undefined,true,true).length) return "Chưa có bộ kỹ năng trong Unified";
  } catch {return "Thiếu kỹ năng nguồn trong catalog";}
  if (statKeys.some(stat=>!Number.isFinite(profile.stats[stat])||profile.stats[stat]!<=0)) return "Thiếu chỉ số dùng được";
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

export function liveBattleOptions(seed:number, detailed:boolean, openingSide:0|1=0,gear?:GearBySlot) {
  return {profile:LIVE_PROFILE,policies:[LIVE_AI,LIVE_AI] as const,seed,openingSide,
    trace:detailed,benchmark:!detailed,config:{phase2:true,gear}} as const;
}

export function soloTeams(roster:readonly Profile[]):LiveTeam[] {
  return [...roster].sort((a,b)=>a.id.localeCompare(b.id)).map(p=>({id:p.id,name:displayPokemonName(p.name),members:[p.id],locked:true,lockedMembers:[p.id]}));
}

export function prepareLineups(teams:readonly LiveTeam[], roster:readonly Profile[],mode:LeagueMode="dex") {
  if (teams.length<2) throw new Error("Cần ít nhất hai đối thủ.");
  const size=mode==="solo"?1:3;
  if (mode==="solo"&&teams.length!==roster.length) throw new Error("Giải solo cần tất cả Pokémon đủ điều kiện.");
  if (mode==="dex"&&teams.length!==Math.ceil(roster.length/3)) throw new Error("Số đội phải đủ để phân toàn bộ roster đủ điều kiện.");
  if (new Set(teams.map(team=>team.id)).size!==teams.length) throw new Error("Mã đội bị trùng.");
  const byId=new Map(roster.map(p=>[p.id,p]));
  const seen=new Set<string>();
  const homes=new Map<string,string>();
  const lineups=teams.map(team=>{
    if (!team.name.trim()||team.members.length!==size||team.members.some(id=>!byId.has(id))) {
      throw new Error(`Đội ${team.name||team.id} cần có tên và đủ ${size} thành viên dùng được.`);
    }
    const ids=[...team.members].sort();
    const gear=team.gear??{};
    if (mode==="solo"&&Object.keys(gear).length) throw new Error("Giải solo mặc định không sử dụng đạo cụ/khuếch đại.");
    for (const [id,entry] of Object.entries(gear)) {
      if (!ids.includes(id)) throw new Error("Đạo cụ cần thuộc thành viên đang chọn.");
      validateGear(id,entry);
    }
    const key=teamBuildKey(team);
    const profiles=ids.map(id=>byId.get(id)!);
    const problem=teamProblem(profiles);
    if (problem) throw new Error(`${team.name}: ${problem}`);
    if (seen.has(key)) throw new Error("Hai đội có cùng thành viên và cùng build.");
    seen.add(key);
    const borrowed: {id:string;from:string}[]=[];
    for (const id of mode!=="custom"?ids:[]) {
      const from=homes.get(id);
      if (from!==undefined) {
        if(mode==="solo") throw new Error("Pokémon bị trùng trong giải solo.");
        borrowed.push({id,from});
      }
      else homes.set(id,team.id);
    }
    return {id:team.id,name:team.name.trim(),ids,borrowed,profiles,gear};
  });
  if (mode!=="custom"&&homes.size!==roster.length) throw new Error("Mỗi Pokémon đủ điều kiện cần có một đội chính.");
  if (lineups.slice(0,-1).some(team=>team.borrowed.length>0)) throw new Error("Chỉ đội cuối được phép mượn thành viên.");
  return lineups;
}

export function teamBuildKey(team:Pick<LiveTeam,"members"|"gear">) {
  return JSON.stringify([...team.members].sort().map(id=>[id,team.gear?.[id]?.item??null,team.gear?.[id]?.amplifier??null]));
}

export function gearForSides(left:GearBySlot,right:GearBySlot):GearBySlot|undefined {
  const sides=[left,right].flatMap((entries,i)=>Object.entries(entries).map(([id,build])=>[i+":"+id,build]));
  return sides.length?Object.fromEntries(sides):undefined;
}

export function lineupKey(teams:readonly LiveTeam[]) {
  return JSON.stringify(teams.map(team=>[team.id,team.name.trim(),teamBuildKey(team)]));
}
