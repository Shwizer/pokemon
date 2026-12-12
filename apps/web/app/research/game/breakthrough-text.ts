// Hiệu ứng mô tả bằng chữ của nhánh Đột phá v1.0 (gồm ô Đặc tính), đối chiếu tay với hàng cấu hình game của kỹ năng tương ứng.
// Quy tắc (pet có trong game thì giữ như game, phần Đột phá theo repo):
// 1. Đổi số của game chỉ khi số game bằng đúng số của kỹ năng gốc trong hồ sơ repo (neo); khi đó đặt bằng số của nhánh.
//    Game đã bằng số nhánh thì giữ và ghi chú; khác cả hai thì không đổi và ghi chú.
// 2. Thêm hiệu ứng mới chỉ khi có hàng game khớp cơ chế (buff/hiệu ứng có sẵn); hàng thêm là bản sao hàng game, id riêng 790001+.
// 3. Không bỏ hiệu ứng chỉ vì mô tả nhánh không nhắc; chỉ bỏ khi chữ nhánh nói rõ (ví dụ "không gây Tê như bản cơ bản").
// 4. Phần không có hàng game khớp thì không áp và ghi chú.
// Buff chỉnh tại chỗ chỉ khi mọi hiệu ứng tham chiếu id buff đó thuộc bộ kỹ năng của chính pet (kiểm tra trong tests/game-adapter.mjs);
// buff dùng chung với kỹ năng khác thì không chỉnh (bản sao id mới sẽ cộng dồn với buff gốc, khác game).
import type { Row } from "./kit.ts";

type Aim = "self" | "target" | "enemies";
export type TextOp =
  | { op: "set"; table: "effects" | "buffs"; id: number; field: string; base: number; to: number; what: string }
  | { op: "remove"; effect: number; what: string }
  | { op: "add"; id: number; like: number; aim?: Aim; set?: Row; what: string }
  | { op: "same"; what: string }
  | { op: "skip"; what: string };

// Trường mục tiêu theo hàng game mẫu: bản thân (T1/1/3/0/2), mục tiêu của kỹ năng chọn lại (T3/1/1/0/2 như 16511; TargetParameter3 = 1
// sẽ dùng mục tiêu của hiệu ứng liền trước, có thể là bản thân), toàn địch (T1/3/1/7/1).
export const AIM: Record<Aim, Row> = {
  self: { SkillSelfXTarget: 1, TargetNumber: 1, TargetParameter1: 3, TargetParameter2: 0, TargetParameter3: 2 },
  target: { SkillSelfXTarget: 3, TargetNumber: 1, TargetParameter1: 1, TargetParameter2: 0, TargetParameter3: 2 },
  enemies: { SkillSelfXTarget: 1, TargetNumber: 3, TargetParameter1: 1, TargetParameter2: 7, TargetParameter3: 1 },
};

// Hàng game mẫu: 16510 PropertyChange Nộ −99% lên mục tiêu (Zygarde Core Enforcer); 19008 PropertyChange Nộ +25% bản thân
// (Jirachi Swift, SkillHitType 5 chỉ dùng cho bản thân); 19004 PropertyChange Nộ lên địch (Jirachi Doom Desire, SkillHitType 3); 16511 Xbuff 600491 khóa hồi Nộ 3 lượt (Zygarde Glare, trạng thái Charm chặn tăng Nộ); 20718 Xbuff 600356
// Tụt Máu 3 lượt (chặn hồi/hút HP); 30831 Xbuff 600112 Hỗn loạn 2 lượt (Yveltal Night Daze).
const rageClear = (id: number): TextOp => ({ op: "add", id, like: 16510, aim: "target", what: "xóa toàn bộ Nộ mục tiêu sau đòn (bản sao 16510)" });
const rageLock = (id: number, aim: Aim = "target"): TextOp => ({ op: "add", id, like: 16511, aim, what: `khóa hồi Nộ ${aim === "enemies" ? "toàn địch" : "mục tiêu"} 3 hiệp (buff game 600491)` });
const healLock = (id: number): TextOp => ({ op: "add", id, like: 20718, aim: "target", what: "Tụt Máu 3 hiệp: không hút HP, không nhận trị liệu (buff game 600356)" });

export const TEXT_PATCHES: Record<string, TextOp[]> = {
  "darkrai-bt-2-1": [{ op: "same", what: "Ngủ 90%: kỹ năng game đã −100‰ trúng (≈ 90%)" }],
  "zygarde-bt-3-1": [{ op: "same", what: "xóa 50% Nộ và khóa hồi Nộ 3 hiệp: kỹ năng game đã có (16512 Nộ −50%, 16511 buff 600491)" }],
  // Dialga Telepathy: gốc +120% uy lực, +30% ST khắc chế → nhánh +150%, +50%. Buff 602187/602980 chỉ thuộc bộ kỹ năng Dialga.
  "source-25-09-bt-0-1": [
    { op: "set", table: "buffs", id: 602187, field: "EffectParameter3", base: 1.2, to: 1.5, what: "Telepathy +120% → +150% uy lực skill (buff 602187)" },
    { op: "set", table: "buffs", id: 602980, field: "EffectParameter4", base: 300, to: 500, what: "Telepathy +30% → +50% ST khắc chế (buff 602980)" },
  ],
  "source-25-15-bt-4-2": [
    { op: "skip", what: "Tro Hộ Thể 50 hiệp: buff 602406 dùng chung với Skill 2 của Ho-Oh, không chỉnh" },
    { op: "skip", what: "cháy 1% HP/6 hiệp cộng dồn 5: chưa có hàng buff game khớp" },
  ],
  // Kartana Giga Drain: gốc Magnet Bomb không hút máu → nhánh hút 20% ST (DamageVampire, P6 = tỉ lệ hút như 30837 Yveltal).
  "source-25-18-bt-4-1": [
    { op: "set", table: "effects", id: 16140, field: "EffectType", base: 1, to: 4, what: "đòn 16140 thành DamageVampire" },
    { op: "set", table: "effects", id: 16140, field: "EffectParameter6", base: 0, to: 0.2, what: "hút 20% ST thành HP" },
  ],
  // Marshadow.
  "source-25-22-bt-0-1": [{ op: "set", table: "effects", id: 12142, field: "EffectParameter3", base: 0.05, to: 0.15, what: "bản thân +5% → +15% DAM (12142)" }],
  ...Object.fromEntries(["source-25-22-bt-1-1", "source-25-22-bt-1-2"].map((id, i) => [id, [
    { op: "set", table: "effects", id: 12141, field: "EffectParameter7", base: 0, to: 49, what: "đòn 12141 mã P7 49 (RagePain): mỗi 10% Nộ bản thân +25% ST" },
    { op: "set", table: "effects", id: 12141, field: "EffectParameter8", base: 0, to: 2.5, what: "RagePain tối đa +250% ST" },
    rageClear(790001 + i),
  ] as TextOp[]])),
  ...Object.fromEntries(["source-25-22-bt-3-1", "source-25-22-bt-3-2"].map((id, i) => [id, [
    { op: "add", id: 790011 + i, like: 19008, aim: "self", set: { EffectParameter4: 300 }, what: "tự +30% Nộ (bản sao 19008, P4 300)" },
    { op: "skip", what: "+50% Nộ khi không bị tấn công trong 1 hiệp: điều kiện nằm trong kỹ năng phụ, chưa có hàng khớp" },
  ] as TextOp[]])),
  ...Object.fromEntries(["source-25-22-bt-4-1", "source-25-22-bt-4-2"].map((id, i) => [id, [
    rageClear(790021 + 3 * i), rageLock(790022 + 3 * i), healLock(790023 + 3 * i),
  ] as TextOp[]])),
  // Jirachi.
  "source-25-39-bt-0-1": [
    { op: "set", table: "buffs", id: 600580, field: "ContinueTime", base: 2, to: 300, what: "+20% CRIT 2 lượt → vĩnh viễn (buff 600580)" },
    { op: "set", table: "buffs", id: 600581, field: "ContinueTime", base: 2, to: 300, what: "+20% DAM 2 lượt → vĩnh viễn (buff 600581)" },
    { op: "skip", what: "miễn Harvest tới sau 5 lần chịu tấn công: buff 602484 dùng chung với pet khác, không chỉnh" },
  ],
  ...Object.fromEntries(["source-25-39-bt-3-1", "source-25-39-bt-3-2"].map((id, i) => [id, [
    { op: "add", id: 790031 + i, like: 19004, aim: "target", set: { EffectParameter3: 0, EffectParameter4: -200 }, what: "giảm 20% Nộ mục tiêu (bản sao 19004 Nộ lên địch, P3 0, P4 −200)" },
  ] as TextOp[]])),
  "source-25-39-bt-4-1": [rageLock(790041, "enemies")],
  "source-25-52-bt-0-1": [{ op: "set", table: "effects", id: 30727, field: "EffectParameter3", base: 0.05, to: 0.15, what: "bản thân +5% → +15% SPEED (30727)" }],
  "source-25-54-bt-0-1": [{ op: "same", what: "pet Yêu +15% ST skill: kỹ năng game đã 15%" }],
  // Palkia Telepathy: gốc 3 lượt, 1 đồng minh khác → nhánh 5 hiệp, 3 pet khác. Buff 602569–602571 chỉ thuộc bộ kỹ năng Palkia.
  "source-25-57-bt-0-1": [
    ...[602569, 602570, 602571].map(id => ({ op: "set", table: "buffs", id, field: "ContinueTime", base: 3, to: 5, what: `Telepathy 3 → 5 hiệp (buff ${id})` }) as TextOp),
    { op: "set", table: "effects", id: 20737, field: "TargetNumber", base: 1, to: 3, what: "Telepathy cho 1 → 3 đồng minh (20737; 20738/20739 theo cùng mục tiêu)" },
  ],
  "source-25-57-bt-2-1": [{ op: "remove", effect: 20727, what: "bỏ Tê liệt 30% (20727): nhánh ghi không gây Tê như bản cơ bản" }],
  "source-25-57-bt-3-1": [{ op: "remove", effect: 20718, what: "bỏ Tụt Máu (20718): nhánh ghi không gây Tụt máu như bản cơ bản" }],
  // Dark Mewtwo X.
  "source-25-64-bt-0-1": [
    { op: "set", table: "effects", id: 21826, field: "EffectParameter3", base: 0.05, to: 0.1, what: "bản thân +5% → +10% DAM (21826)" },
    { op: "skip", what: "ST khắc chế toàn phe: game 21827 là +45%, khác gốc 35% và nhánh 50%" },
  ],
  "source-25-64-bt-1-2": [
    { op: "remove", effect: 21822, what: "bỏ Tê liệt (21822): nhánh không gây Tê như bản cơ bản" },
    { op: "add", id: 790051, like: 30831, aim: "target", what: "Hỗn loạn 2 hiệp (buff game 600112)" },
  ],
  "source-25-64-bt-1-3": [{ op: "remove", effect: 21822, what: "bỏ Tê liệt (21822): nhánh không gây Tê như bản cơ bản" }],
  "source-25-64-bt-3-3": [healLock(790061), { op: "skip", what: "khóa 1 skill 3 hiệp: chưa có hàng game khớp" }],
  ...Object.fromEntries(["source-25-64-bt-2-1", "source-25-64-bt-2-2", "source-25-64-bt-2-3"].map(id => [id, [
    { op: "skip", what: "miễn ST theo hệ 2 hiệp: chưa có hàng buff game miễn ST một hệ" },
  ] as TextOp[]])),
};
