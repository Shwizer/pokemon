import { researchModel } from "./research-model.ts";
import type { Profile } from "../../data";
import { statKeys } from "./stats.ts";
import { researchEligibility } from "./coverage-tier.ts";
import { combatKit, skillKit } from "./skills.ts";
import type { GearBySlot } from "../equipment.ts";

export const LIVE_ENGINE = "4.1.0-live.3";
export const LIVE_PROFILE = researchModel.version;
export const LIVE_AI = "contextual";
export const LIVE_LIMITS = [
  `Luật chung ${researchModel.rules}: sát thương ${researchModel.formula}, ${researchModel.verification}.`,
  "Kết quả mô phỏng dùng hồ sơ tham chiếu v4.1. G10, Nộ, Chính xác/Né và một số thời điểm kích hoạt còn thiếu số đo thực chiến.",
  "Chỉ các dạng có bộ kỹ năng thực thi trong Unified được dùng. Ngay trong tập này, các hiệu ứng chưa có bằng chứng hoặc chưa triển khai vẫn có thể ảnh hưởng kết quả.",
  "Build đạo cụ là lựa chọn nghiên cứu. Chỉ số kèm Truyền, các set đầy đủ, ACT-02/04 và công thức giảm sát thương bạo của Bền còn chờ dữ liệu. Quick Claw hiện áp dụng Thần Tốc–T 40%.",
  "Deoxys dùng hệ Siêu của loài gốc. Giga Impact dùng ô Nộ dự kiến. Hệ số tăng xác suất từ mô tả bạo kích cao chưa định lượng.",
  "AI Chiến thuật xét mục tiêu, Nộ, hiệp đồng đã triển khai và hồi phục theo trạng thái hiện tại.",
] as const;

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

export function liveBattleOptions(seed:number, detailed:boolean, openingSide:0|1=0,gear?:GearBySlot) {
  return {profile:LIVE_PROFILE,policies:[LIVE_AI,LIVE_AI] as const,seed,openingSide,
    trace:detailed,benchmark:!detailed,config:{phase2:true,gear}} as const;
}

