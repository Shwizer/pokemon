// Pro của hồ sơ repo trong lõi game. Client 2024-09-14 có Pro dưới dạng kỹ năng PRO (Releaseer 4, bảng SpeX), gắn vào pet ở cấp 1
// (client: Skill.new(id, 1); AdSkill của đạo cụ cũng gắn PRO cấp 1). Bảng ghép dưới đây theo tên, còn tên khác thì theo mô tả hiệu ứng và
// nhóm Pro đặc trưng mà client đánh số theo pet. Tên là tên trong hồ sơ repo; client có tên khác cho cùng hiệu ứng (REPORT.md#pro-theo-game).
// Pro không có trong client nằm ở PRO_MISSING: không chạy, không đoán. Số liệu và mục tiêu hiệu ứng theo client, kể cả khi khác chữ trong hồ sơ.
import type { Profile } from "../../data";
import type { KitIndex } from "./kit.ts";

/** Tên Pro trong hồ sơ repo → id kỹ năng PRO của client. */
export const PRO_SKILLS: Record<string, number> = {
  "Holy Body": 20230, "Adaptability III": 20742, "Berserk III": 20952, "Friend Guard III": 20832, "Friend Guard II": 20831, "Smart III": 20212,
  "Machamp III": 20192, "Double Hit III": 20542, "Speed Boost III": 20112, "Moonblast III": 21162, "Solar Power III": 21152,
  "Explosive Force III": 21272, "Heavy Armor": 20340, "Safeguard": 20520, "Reload III": 21292, "Focus Light III": 20982, "Leader Halo III": 20302,
  "Sniper III": 21172, "Stamina III": 20932, "Battle Armor III": 21222, "Rock Armor III": 20062, "Swarm III": 20682, "Sacrifice III": 21022,
  "Quick Feet III": 20752, "Justified III": 20872, "Shed Skin III": 20672, "Levitate": 20610, "Bad Dreams III": 20792, "Aura": 20992,
  "Magic Deity": 21043, "God of Time": 21045, "Giãn Nở": 22160, "Thánh Ấn": 22170, "Dẫn Trăng": 22180, "Slash": 22200, "Lava Resonance": 20663,
  "Storm Resonance": 22231, "Adamantium": 26350, "Keen Eye": 23980, "Mirror water stop": 23950, "Solar Beam": 26390, "Sneaking": 26370,
  "Cộng Hưởng Ảo Ảnh": 22241, "Z": 21101, "Horde Resonant": 22221, "Overclocking": 22211, "Bright Resonant": 22213, "Black Resonant": 22212,
  "Bờm Hoàng Hôn": 21111, "Hàm Quang": 21121, "Cánh Bình Minh": 21131, "Thừa Ảnh": 21141, "Ultra Burst": 22191, "Prism Armor": 22192,
  "Sword of Fairy King": 23501, "Energy Cut": 23503, "Shield of Fighting King": 23601, "Energy Charge": 23603, "Dragon Royale (Koraidon)": 23701,
  "Perfunctory": 26410, "Dragon Royale (Miraidon)": 23801, "Eyes On You": 23503, "Energy Shock": 23985, "Dynamax Origin": 23981,
  "Dynamax Mystery": 23982, "White Light X": 24219, "Dark Shadow X": 24209, "Smashing Blade X": 24229, "Guardian Press X": 24239,
  "Heavy Guard X": 26409, "Power Charging X": 24229, "Twisting Nether X": 23999, "Flurry of Fire X": 26389, "Shadow Strike X": 26369,
  "Mirror Armor X": 23979, "Heal Bell X": 24019, "Wonder Room X": 24079, "Time Control X": 24149, "Fairy Swords X": 24059, "Role Play X": 24029,
  "Perfect Conductor X": 26349, "Space Control X": 24179, "Golden Glitter X": 24159, "Seamless X": 23949, "Draco Meteor X": 24009,
  "Phụng Vũ Cửu Thiên X": 24189, "Flash Strike X": 24169, "Fantastic Dream X": 24129, "Closed Moon X": 24109, "Sunburst X": 24099,
  "Dance of Heart X": 24199, "Shock Charge X": 24139,
};
/** Pro của hồ sơ không có kỹ năng tương ứng trong client 2024-09-14. */
export const PRO_MISSING: readonly string[] = [
  "The Creator", "To Ashes", "Primordial Light X", "Resonance Gathering", "Guardian Deity Core X", "Vòng Nước", "Sóng Nước X", "Núi Lửa Phun Trào",
  "Dung Nham Nóng Chảy X", "Sức Mạnh Thần Bí", "Hộ Thần Bí Ẩn X", "Thân Thể Độc Ăn Mòn", "Ý Chí Ăn Mòn Độc Hại X", "Đồng Cỏ Xanh",
  "Ánh Sáng Thiên Nhiên X", "Bão Tố Nguyên Thủy",
];
/**
 * Pro theo hồ sơ (catalog 2.0, đã tách các mục ghi chung một dòng). Không gồm:
 * - Unova Kyurem: hồ sơ không ghi Pro.
 * - Archaludon: không có trong client; 4 Pro của nó đã nằm sẵn trong repo-pets.ts và luôn chạy.
 * - Các phần "Unknown Totem — …", "Ecological Watcher — …": thuộc Đặc tính, kỹ năng Đặc tính của game đã có.
 * Yveltal (source-25-73) theo YV-PRO-01: Liên Kích III (Double Hit III) thay Machamp III.
 */
export const PROFILE_PROS: Record<string, readonly string[]> = {
  "arceus": ["Holy Body", "The Creator", "To Ashes", "Primordial Light X"],
  "white-kyurem": ["Overclocking", "Bright Resonant", "Explosive Force III", "White Light X"],
  "black-kyurem": ["Overclocking", "Black Resonant", "Explosive Force III", "Dark Shadow X"],
  "zacian": ["Sword of Fairy King", "Adaptability III", "Energy Cut", "Smashing Blade X"],
  "zamazenta": ["Shield of Fighting King", "Friend Guard III", "Energy Charge", "Guardian Press X"],
  "eternatus": ["Energy Shock", "Dynamax Origin", "Dynamax Mystery", "Twisting Nether X"],
  "miraidon": ["Dragon Royale (Miraidon)", "Adaptability III", "Eyes On You", "Power Charging X"],
  "koraidon": ["Dragon Royale (Koraidon)", "Adaptability III", "Perfunctory", "Heavy Guard X"],
  "darkrai": ["Holy Body", "Bad Dreams III"],
  "unown": ["Holy Body", "Adaptability III"],
  "zygarde-flare": ["Holy Body", "Heavy Armor", "Resonance Gathering", "Guardian Deity Core X"],
  "zygarde": ["Z", "Horde Resonant"],
  "mega-necrozma": ["Prism Armor", "Ultra Burst"],
  "necrozma-sun": ["Bờm Hoàng Hôn", "Hàm Quang"],
  "necrozma-moon": ["Cánh Bình Minh", "Thừa Ảnh"],
  "source-25-01": ["Holy Body", "Solar Beam", "Explosive Force III", "Flurry of Fire X"],
  "source-25-02": ["Smart III", "Adaptability III"],
  "source-25-03": ["Holy Body", "Giãn Nở"],
  "source-25-04": ["Safeguard", "Friend Guard III", "Reload III", "Heal Bell X"],
  "source-25-05": ["Holy Body", "Sneaking", "Explosive Force III", "Shadow Strike X"],
  "source-25-06": ["Keen Eye", "Berserk III", "Moonblast III", "Mirror Armor X"],
  "source-25-07": ["Holy Body", "Shed Skin III", "Vòng Nước", "Sóng Nước X"],
  "source-25-08": ["Holy Body", "Levitate", "Moonblast III", "Wonder Room X"],
  "source-25-09": ["Holy Body", "Berserk III", "Moonblast III", "Time Control X"],
  "source-25-10": ["Heavy Armor", "Stamina III", "Explosive Force III", "Fairy Swords X"],
  "source-25-11": ["Holy Body", "Adaptability III", "Núi Lửa Phun Trào", "Dung Nham Nóng Chảy X"],
  "source-25-12": ["Holy Body", "Adaptability III"],
  "source-25-13": ["Heavy Armor", "Thánh Ấn"],
  "source-25-14": ["Holy Body", "Lava Resonance", "Battle Armor III"],
  "source-25-15": ["Holy Body", "Adaptability III", "Solar Power III", "Phụng Vũ Cửu Thiên X"],
  "source-25-16": ["Aura", "Magic Deity"],
  "source-25-17": ["Holy Body", "Adaptability III"],
  "source-25-18": ["Holy Body", "Slash", "Solar Power III", "Flash Strike X"],
  "source-25-19": ["Holy Body", "Storm Resonance"],
  "source-25-20": ["Holy Body", "Friend Guard III"],
  "source-25-21": ["Holy Body", "Adaptability III"],
  "source-25-22": ["Holy Body", "Adaptability III", "Explosive Force III", "Role Play X"],
  "source-25-23": ["Heavy Armor", "Adamantium", "Reload III", "Perfect Conductor X"],
  "source-25-24": ["Holy Body", "Friend Guard III", "Sức Mạnh Thần Bí", "Hộ Thần Bí Ẩn X"],
  "source-25-25": ["Holy Body", "Berserk III"],
  "source-25-26": ["Holy Body", "Adaptability III"],
  "source-25-27": ["Holy Body", "Adaptability III"],
  "source-25-28": ["Holy Body", "Levitate", "Thân Thể Độc Ăn Mòn", "Ý Chí Ăn Mòn Độc Hại X"],
  "source-25-29": ["Safeguard", "Adaptability III"],
  "source-25-30": ["Holy Body", "Adaptability III"],
  "source-25-31": ["Smart III", "Berserk III"],
  "source-25-32": ["Safeguard", "Friend Guard III", "Reload III", "Fantastic Dream X"],
  "source-25-33": ["Focus Light III", "Heavy Armor"],
  "source-25-34": ["Holy Body", "Adaptability III"],
  "source-25-35": ["Heavy Armor", "Adaptability III"],
  "source-25-36": ["Holy Body", "Swarm III"],
  "source-25-37": ["Speed Boost III", "Adaptability III"],
  "source-25-38": ["Rock Armor III", "Adaptability III"],
  "source-25-39": ["Safeguard", "Stamina III"],
  "source-25-40": ["Holy Body", "Sacrifice III"],
  "source-25-41": ["Friend Guard III", "Focus Light III"],
  "source-25-42": ["Safeguard", "Friend Guard III"],
  "source-25-43": ["Safeguard", "Friend Guard III"],
  "source-25-44": ["Smart III", "Dẫn Trăng", "Explosive Force III", "Closed Moon X"],
  "source-25-45": ["Holy Body", "Berserk III"],
  "source-25-46": ["Friend Guard III", "Focus Light III"],
  "source-25-47": ["Smart III", "God of Time"],
  "source-25-48": ["Smart III", "Berserk III"],
  "source-25-49": ["Smart III", "Adaptability III"],
  "source-25-50": ["Machamp III", "Adaptability III", "Explosive Force III", "Sunburst X"],
  "source-25-51": ["Speed Boost III", "Friend Guard III"],
  "source-25-52": ["Holy Body", "Adaptability III"],
  "source-25-53": ["Holy Body", "Berserk III"],
  "source-25-54": ["Safeguard", "Quick Feet III"],
  "source-25-55": ["Machamp III", "Berserk III"],
  "source-25-56": ["Smart III", "Friend Guard III"],
  "source-25-57": ["Smart III", "Berserk III", "Moonblast III", "Space Control X"],
  "source-25-58": ["Speed Boost III", "Adaptability III", "Moonblast III", "Dance of Heart X"],
  "source-25-59": ["Speed Boost III", "Berserk III", "Moonblast III", "Golden Glitter X"],
  "source-25-60": ["Machamp III", "Mirror water stop", "Solar Power III", "Seamless X"],
  "source-25-61": ["Smart III", "Berserk III"],
  "source-25-62": ["Holy Body", "Adaptability III", "Explosive Force III", "Draco Meteor X"],
  "source-25-63": ["Holy Body", "Justified III"],
  "source-25-64": ["Holy Body", "Adaptability III"],
  "source-25-65": ["Heavy Armor", "Friend Guard III"],
  "source-25-66": ["Smart III", "Friend Guard II"],
  "source-25-67": ["Leader Halo III", "Adaptability III"],
  "source-25-68": ["Friend Guard III", "Đồng Cỏ Xanh", "Ánh Sáng Thiên Nhiên X", "Adaptability III"],
  "source-25-69": ["Bão Tố Nguyên Thủy", "Berserk III", "Sniper III", "Shock Charge X"],
  "source-25-70": ["Leader Halo III", "Berserk III", "Sniper III", "Flash Strike X"],
  "source-25-71": ["Smart III", "Berserk III"],
  "source-25-72": ["Leader Halo III", "Berserk III"],
  "source-25-73": ["Double Hit III", "Berserk III"],
  "source-25-74": ["Holy Body", "Cộng Hưởng Ảo Ảnh"],
};

const AD_SKILL = 47; // EffectType AdSkill: gắn thêm kỹ năng EffectParameter3
/** PRO mà các kỹ năng (đạo cụ) mang vào: chính nó, hoặc kỹ năng nó gắn qua AdSkill. */
function grantedBy(kit: KitIndex, skills: [number, number][]) {
  const out = new Set(skills.map(([id]) => id));
  for (const [id] of skills) for (const e of kit.effectGroup(Number(kit.skill(id)?.SkillEffectGroupID)) ?? []) {
    const effect = kit.effect(e)!;
    if (effect.EffectType === AD_SKILL) out.add(Number(effect.EffectParameter3));
  }
  return out;
}
export type ProPlan = { skills: [number, number][]; applied: string[]; duplicate: string[]; missing: string[] };
/** Pro của hồ sơ khi vào trận. PRO19: PRO cùng loại đã có từ đạo cụ thì ô thường không cộng thêm. */
export function profilePros(kit: KitIndex, profile: Profile, gearSkills: [number, number][] = [], copied: readonly string[] = []): ProPlan {
  const plan: ProPlan = { skills: [], applied: [], duplicate: [], missing: [] };
  const granted = grantedBy(kit, gearSkills);
  for (const name of [...(PROFILE_PROS[profile.id] ?? []), ...copied]) {
    const id = PRO_SKILLS[name];
    if (id === undefined) plan.missing.push(name);
    else if (granted.has(id)) plan.duplicate.push(name);
    else { plan.applied.push(name); plan.skills.push([id, 1]); }
  }
  return plan;
}
export function proNotes(plans: { profile: Profile; plan: ProPlan }[]) {
  const line = (key: "applied" | "duplicate" | "missing") => plans.filter(x => x.plan[key].length).map(x => `${x.profile.name}: ${x.plan[key].join(", ")}`).join("; ");
  const applied = line("applied"), duplicate = line("duplicate"), missing = line("missing");
  return ["Pro bật (kỹ năng PRO của client, cấp 1): " + (applied || "không có") + ".",
    ...(duplicate ? [`Pro trùng với PRO của đạo cụ, không cộng thêm: ${duplicate}.`] : []),
    ...(missing ? [`Pro không có trong client 2024-09-14, không chạy: ${missing}.`] : [])];
}
