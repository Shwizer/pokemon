# Engine theo luật game — game-2024-09-14

Engine `5.0.0-game-diagnostic` (`researchModel.rules = "game-2024-09-14"`) thay logic chung của Unified bằng luật đọc từ client game. Cơ chế riêng của từng Pokémon (nội tại, hiệu ứng đặc biệt, PvP v2.0) vẫn giữ theo repo.

Engine Unified (cả `5.0.0-game-diagnostic` lẫn `4.1.0-live.3`) đã gỡ khỏi Lab; lõi trận theo game (`game-core-2024-09-14.10`, [Nối vào Lab](#nối-vào-lab)) là engine duy nhất. Các mục mô tả Unified dưới đây giữ làm lịch sử; mã còn đủ tại commit `b3c8026`. Xem [Gỡ Unified](#gỡ-unified).

## Nguồn

| Mục | Giá trị |
|---|---|
| Bản dựng | Pokeland World beta 0.1.4 (APK) và gói `external_files` (OBB) |
| Gói Lua | `lua2024072600_SF`, thời điểm phiên bản 2024-09-14T10:05:57Z |
| Bảng đọc | PetConfig, PetSkillListConfig, SkillConfig, EffectConfig, EnumConfig, EnumConst, ElementReinforceList |
| Cấp kỹ năng | 50 |
| Cách trích | Oracle Lua 5.3 chạy bảng cấu hình của client, ngày 2026-12-10 |
| Xác minh | Lấy từ client; chưa đối chiếu với máy chủ đang vận hành |

Repo chỉ lưu thông số đã suy ra cùng nguồn gốc tại `data/game/2024-09-14/game-derived-profiles.json`. Repo không chứa mã Lua, APK hay văn bản mô tả của game.

## Ưu tiên dữ liệu

- Loài có trong game, gồm 76 khớp chính xác và 14 khớp dạng thay thế, dùng chỉ số, hệ và thành phần sát thương của game.
- Loài chỉ có trong repo (Archaludon) dùng hồ sơ repo. Chỉ số được nhân với trung vị tỉ lệ game/repo: HP 1414,179; DAM 209,531; CRIT 209,352; DEF 145,841; ARM 145,852; Tốc độ 55,734. Bốn chỉ số chiến đấu phụ lấy trung vị của 90 hồ sơ game: Hit 1300, Dodge 150, CritX 150, Tness 150.
- Dạng thay thế khi game không có đúng dạng: 6 hồ sơ dùng bản Bá Chủ, 8 hồ sơ dùng bản thường. Ví dụ, Arceus Cộng hưởng Dynamax dùng Arceus Sáng Thế Bá Chủ.
- Kỹ năng: 101 chiêu của repo được ghép tối ưu với kỹ năng game. Có 64 cặp tốt, 12 khá, 20 yếu và 5 không có thú game. Chỉ cặp tốt và khá thay thành phần sát thương thường bằng EffectConfig. Cặp yếu giữ thành phần repo nhưng vẫn tính theo công thức game.

## Luật chung đã thay

| Luật | Theo game | Trước đây |
|---|---|---|
| Sát thương nền | `max(Công − Thủ, Công/10) × P3 + P4`; DAM−DEF hoặc CRIT−ARM; P2 = 3/6/7/8 dùng HP/DEF/ARM/Tốc độ của bản thân, không trừ thủ | `K × uy lực × Công × F₀/(F₀+Thủ)` |
| Cấp 50 | P3 = uy lực/50, P4 = 15 × uy lực khi kỹ năng không có thành phần game | K = 7/15, F₀ = 150 |
| Điều kiện P7 | 34 xuyên thủ; 3 mục tiêu chịu hiệu ứng xấu; 35 có buff; 46 Bối thủy; 47 đầy máu; 48 theo tỉ lệ HP; 49 Nộ; 50 kết liễu ×2,5 | Không có |
| Thứ tự | nền → P7 → giảm sát thương của đích (nhân) → tăng sát thương của nguồn (cộng) → bạo kích → khắc hệ → dao động → lấy phần nguyên | Nhân tất cả |
| Bạo kích | Tỉ lệ = tỉ lệ kỹ năng + (CritX − Tness)/1000; hệ số = EffectParameter5 (1,5/2/2,5) + CritXDamageImprove (cộng) | Cơ sở và nhân |
| Khắc hệ | Tích hai hệ mục tiêu theo ElementReinforceList. Khi > 1 nhân tỉ lệ khắc chế 1000 + tăng − giảm, kẹp [500; 2000]. Hệ ∞ gây ×4 lên mục tiêu thường, ×2 lên mục tiêu hệ ∞ | ∞ ×2/×1, STAB |
| Dao động | ×(900 + rand(200))/1000; `config.damageFloat="off"` tắt cho đối chứng | Không có |
| Trúng | Hit − Dodge + cộng thêm, so với 1000. Tỉ lệ ≥ 1 không quay ngẫu nhiên. Mỗi thành phần sát thương game tự quay, độc lập | Không định lượng |
| Nộ (MP/10) | +20 mỗi lần ra chiêu thường; tuyệt kỹ về 0; +1 mỗi hiệu ứng sát thương nhận; +1 mỗi 1% HP mất (làm tròn lên); +30 khi hạ gục; không có trần | Nội suy G6, trần 100 |
| Thanh hành động | Max_AP 100000; về 0 sau lượt. Thời điểm hành động theo `Pet:setTime`: AP nguyên, làm tròn xuống khi đến lượt, cộng vị trí/1000 khi AP cập nhật giữa chừng, đổi Speed thì khoảng đã qua tính theo Speed mới. Hoà thì xếp bằng quicksort của Lua trên [công1, thủ1, công2, …], không ngẫu nhiên | Giữ phần dư; hoà chọn ngẫu nhiên hoặc ưu tiên bên mở màn |

Đã bỏ các hồ sơ chỉ dành cho công thức cũ: `defense-200`, `coefficient-060`, `g10-source`, `component-floor`, `kora-def-*`, `zam-defense-*`, `resist-multiply`, `hp-component-no-defense`, `release-g10`. Công thức riêng Koraidon/Zamazenta của repo cũng được bỏ, vì EffectParameter2 của game đã quyết định nguồn sát thương.

## Đối chiếu với hàm của game

`tests/game-parity.mjs` so engine với fixture `data/game/2024-09-14/damage-parity.json`. Fixture do `tools/game-oracle/` sinh ra, bằng cách gọi `countDamageValue` và `Pet:getReinforce` của game.

| Phạm vi | Kết quả |
|---|---|
| Trường hợp | 9.900 = 110 thành phần (44 kỹ năng của 15 hồ sơ) × 90 mục tiêu |
| Sát thương nền × P7 | 9.900/9.900 khớp |
| Hệ số khắc hệ (gồm tỉ lệ khắc chế) | 9.900/9.900 khớp |
| Kết quả sau lấy phần nguyên | 9.900/9.900 khớp (±1) |
| Bảng hệ đơn của repo so với ElementReinforceList | 0 ô khác biệt |

Lần đối chiếu đầu tìm ra 534 trường hợp lệch. Nguyên nhân: thành phần lấy từ game còn mang cờ của chiêu repo. `pierce` của Miraidon-5 (game P7 = 41, tức điều kiện buff đặc biệt, không phải xuyên thủ). `fixedType: 2` của Eternatus-4 (hệ ∞). `weaknessBonus: 2` của Mega Necrozma-3. Cùng với `neutralIf`/`minimumIf` của Unova Kyurem, Zacian, Zamazenta, Koraidon, Miraidon và Zygarde Flare. Nay thành phần game không mang các cờ đó: khắc hệ tính theo ElementReinforceList, và chỉ xuyên thủ khi P7 = 34.

### Thứ tự lượt

`tests/game-schedule.mjs` so `scheduler.ts` với fixture `data/game/2024-09-14/schedule-parity.json`. Fixture do `tools/game-oracle/schedule-cases.lua` sinh ra: một trận PvP thật của game (`Battle:init`, `defenderJoin`, `getNextAction`, `doAction`) với 6 pet không kỹ năng, chỉ khác Speed.

| Phạm vi | Kết quả |
|---|---|
| 250 bộ Speed (ngẫu nhiên, số lẻ, nhiều ca hoà) × 60 lượt | 250/250 khớp người hành động và thời điểm |
| 250 bộ có đổi Speed hoặc cộng/trừ AP sau một số lượt × 60 lượt | 250/250 khớp |
| Kiểm tra trước khi đưa vào fixture | 3.000 bộ khớp 3.000 |

Lần thử đầu với cách phát hiện thay đổi theo giá trị lệch 343/1.500 bộ: game gọi `setTime` mỗi lần có hiệu ứng đụng Speed hoặc AP, kể cả khi giá trị không đổi, và mỗi lần gọi lại làm tròn AP. Nay `BattleStats` và `Unit` đếm phiên bản cho Speed và AP.

### Nộ và trúng

Oracle (`Battle` thật, kỹ năng 234321 và 234320) cho thấy:

- MP không có trần: 950 → 1240 và 1500 → 1700 sau một lượt. Repo trước đây chặn ở 100. Riêng hiệu ứng `outrage-blade` của repo vẫn tính tối đa 100.
- Tuyệt kỹ: +200 rồi về 0, kể cả khi MP trên 1000.
- Mỗi hiệu ứng trúng trong kỹ năng có xác suất trúng p = (Hit − Dodge)/1000 và quay độc lập: với p = 0,7, 3.000 lần thử cho tỉ lệ trúng một thành phần 0,694 và trúng cả hai 0,478 (độc lập: 0,49). Engine nay quay riêng cho từng thành phần game; lần quay đầu dùng cho thành phần đầu tiên.

1.620 trường hợp có thêm hệ số riêng của repo: `adaptability` ×1,2 (Zacian, Miraidon, Koraidon) và `ice-field-origin` ×1,5 (Unova Kyurem). Các hệ số này nằm ngoài hàm được đối chiếu và chưa có xác nhận từ game.

### Nguyên trận (lõi trận theo game)

`apps/web/app/research/game/` là bản TS của mã trận game: `rng.ts` (LCG và quicksort Lua 5.3), `kit.ts` (đọc `battle-kit.json`), `core.ts` (`Battle`, `Pet`, `Skill`, `Effect`, buff, điều kiện, kích hoạt, `getAISkill`), `trace.ts` (vết cùng định dạng với oracle). Số liệu `data/game/2024-09-14/battle-kit.json` do `tools/game-oracle/export-kit.lua` xuất: 90 pet, 1.177 kỹ năng, 7.196 hiệu ứng, 1.202 buff, 998 dòng AI (gồm Resonant Power, đạo cụ và PRO); hàm theo cấp tính ở cấp 50, không có tên hay mô tả.

`tests/game-core.mjs` so vết của lõi TS với fixture `data/game/2024-09-14/battle-parity.json`. Fixture do `tools/game-oracle/battle-trace.lua` sinh ra: trận PvP thật của game (`Battle:init`, `defenderJoin`, `getNextAction`, `doAction`), AI của game, seed theo thời điểm trận. Vết ghi mọi Result của từng hành động và HP, MP, EnergyX, AP, chỉ số, buff của 6 con sau từng hành động.

| Phạm vi | Kết quả |
|---|---|
| 2.000 trận 3v3 ngẫu nhiên từ 90 hồ sơ có dữ liệu game (seed 777) | 1.963 khớp từng dòng đến hết trận |
| 37 trận còn lại | khớp đến nhóm Result đầu tiên mà game duyệt bảng khoá bằng đối tượng; nhóm đó cùng tập changeId, khác thứ tự |
| Kiểm tra thêm trước khi đưa vào fixture | 300 trận (seed 20240914): 297 khớp, 3 lệch thứ tự băm, 0 lệch khác |
| Kỹ năng chủ động được dùng trong 2.000 trận | 356/360 |

Lỗi tìm ra khi đối chiếu: bảng khắc hệ là mảng (hệ e ở chỉ số e−1); Lua coi 0 là đúng nên hút máu vẫn chạy với sát thương 0; hiệu ứng phản đòn giữ id/type/option của hiệu ứng gốc; kỹ năng gây hỗn loạn và buff của BeAttackingXBUFF phải được xuất kèm, vì thiếu cấu hình làm game sửa nhầm cấu hình dùng chung của buff khác.

### Id pet trong trận (sửa ở `.9`)

Hiệu ứng nhắm đích danh ("mọi Zacian, Zamazenta phe ta", TargetParameter2 = 18) so id PetConfig của pet. Tới bản `.8`, lõi tạo mọi pet với id 0 nên các hiệu ứng này không chạy. Đối chiếu không phát hiện được, vì đặc tả đưa vào Lua cũng để id 0. Từ `.9`, lõi và đặc tả truyền id thật, bốn bộ đối chiếu được dựng lại.

Kỹ năng gốc bị thiếu trước đây: Đặc tính của Zacian (`235024`), Zamazenta (`236024`), Koraidon (`239834`), Miraidon (`239934`), Zygarde (`210864`), Zygarde Flare (`234115`), Overlord Zoroark (`923154`); kỹ năng của Overlord Solgaleo (`220321`, `220322`) và Overlord Lunala (`220421`). Ở baseline 1v1, thay đổi lớn nhất là Overlord Solgaleo 7,7% → 9,4%, Overlord Keldeo 28,7% → 27,6%. Ở 3v3, Zygarde (công) thắng Arceus 48/50 thay vì 33/50, Arceus (công) thắng Zygarde 2/50 thay vì 17/50; các cặp đội khác không đổi.

## Nối vào Lab

`apps/web/app/research/game/adapter.ts` (`game-core-2024-09-14.10`) đưa hồ sơ của catalog vào lõi trận và là engine của mục Mô phỏng. Mặc định Đội A là phe công, đội B là phe thủ; ô **Phe công (đi trước khi hòa lượt)** cho Đội B làm phe công (`RunRequest.openingSide = 1`): lõi chạy trận đảo phe, kết quả, thống kê, replay và đạo cụ vẫn theo Đội A/Đội B. Phe công đứng trước trong danh sách lập lịch nên đi trước khi hòa thời điểm hành động, và thua khi hết giới hạn lượt. Đây là bản lõi game của "ưu tiên khi hòa Speed mở màn" của Unified; Unified vẫn giữ ô cũ. Trận thứ i dùng seed + i. Hết 1.000 hành động thì phe thủ thắng, giống `isAttackerWin` của game, nên không có hòa.

- Mọi hồ sơ dùng chỉ số vào trận theo [công thức dưới đây](#chỉ-số-vào-trận). Pet có trong game (90 hồ sơ) lấy Hit, Dodge, CritX, Tness, hệ, bộ kỹ năng cấp 50 và AI của game; các trường này giống fixture đối chiếu.
- Archaludon (chỉ có trong repo) thành pet của lõi: Hit/Dodge/CritX/Tness mặc định của `combatBaseline`, hệ Thép/Rồng, 5 kỹ năng và 12 buff tổng hợp (id 970001–970099, 690001–690012, 980001+, AI 99001). Hiệu ứng của repo dùng cơ chế sẵn có của game hoặc móc vào lõi (`CoreHooks`: trước/sau khi ra chiêu, khi mất HP, đầu lượt).

| Repo | Trong lõi game |
|---|---|
| Uy lực p | P3 = p/50, P4 = 15p (cùng quy ước cấp 50) |
| Hồi chiêu c | SkillCD = c + 1 (game cho dùng khi `lastActive + SkillCD ≤ lượt`) |
| Hiệu lực n lượt | ContinueTime n, tính theo lượt của con mang buff |
| Giảm sát thương −x | DamageDerate P3 = 1 − x |
| Tăng sát thương +x | DamageImprove (62) P3 = x |
| Kháng bạo 0,1 | Tness +100 |
| Thu hoạch r | EffectType 7 (Sickle) P3 = r × HP tối đa |
| Chịu đòn tối đa 25% (Heavy) | StatusChange 28 (LifeProtection), P7 = 2, P8 = 0,25 |
| Thu hút | Trạng thái 17 (Sneer) |
| Xoá hồi chiêu, AP đầy | ClearCD (52) và PropertyChange AP + 99.999 |
| Thứ tự AI | Tuyệt kỹ khi MP ≥ 1.000 → Depletion → Swipe → Cheer → Shot |

Phản đòn của Swipe, sát thương tự gây của Flash, Static Collector, Firm và Growth chạy qua móc, và dùng `changeHPResult` của game, nên giới hạn mất máu và Result trong replay giống sát thương thường. `tests/game-adapter.mjs` kiểm tra từng cơ chế này.

Kết quả batch: tỉ lệ thắng, khoảng Wilson, số hành động trung bình. Sát thương gây/nhận lấy từ thống kê DoDamage/Damage của game, nên gồm cả phần vượt quá máu còn lại. Replay trận đầu lấy Result HP của game, HP không âm, lượng mất không gồm phần vượt.

Baseline: [vòng tròn 1v1 91 hồ sơ và 3v3 giữa 6 đội của catalog](BASELINE.md), sinh bằng `node tools/game-core-baseline.mjs` (kiểm tra bằng `--check`).

### Benchmark, vòng tròn và Tối ưu đội hình

Benchmark & Ranking (đấu vòng tròn 3v3 và 1v1) và Tối ưu đội hình chạy trong lõi game. Trước đây hai mục này dùng Unified `4.1.0-live.3`. Mã: `apps/web/app/research/game/league.ts`. Lịch, checkpoint và bảng điểm ở `league/live-bench.ts`; bộ đề xuất hoán đổi ở `league/live-optimizer.ts`.

- Mỗi trận gọi `gameBattle` như mục Mô phỏng: Đột phá k = 1, không nhánh Đột phá, Cộng hưởng theo game bật, đạo cụ/khuếch đại theo build đã chốt của đội (giải 1v1 không dùng đạo cụ). Seed của trận là thời điểm trận, tức seed RNG của game. Test kiểm tra kết quả trùng `runGameBattle`.
- Roster gồm mọi hồ sơ chạy được trong lõi game (`gameEligibility`), hiện là 91/91. Giải 3v3 toàn Pokédex có 31 đội, đội cuối mượn 2 thành viên; trước đây roster Unified có 18 hồ sơ và 6 đội. Giải 1v1 có 91 đấu sĩ.
- Không có trận hòa: hết giới hạn lượt thì phe thủ thắng. Mỗi seed chạy hai trận đảo phe, nên phần lợi thế phe thủ được cân. Cột Hòa của bảng điểm luôn bằng 0.
- "Đi trước" là phe hành động đầu tiên theo bộ lập lịch của game. "Hòa Speed mở màn" là khi Speed vào trận cao nhất của hai phe bằng nhau; khi đó phe được ưu tiên là phe hành động đầu tiên. Với hai pet giống hệt nhau, game luôn cho phe công đi trước.
- Tối ưu đội hình chấm điểm bằng trận trong lõi game với các đội tham chiếu, giữ nguyên ngân sách (24.000 trận, 4 + 32 seed). Hiệp đồng của hồ sơ (`team-synergy.ts`) và độ phủ hệ vẫn được dùng, nhưng chỉ để xếp thứ tự phương án, phân hạng khi bằng điểm trận và chặn phá hiệp đồng lõi khi không có lợi rõ về điểm trận. Lõi game không mô phỏng các hiệp đồng này. Độ phủ hệ lấy từ hệ kỹ năng chủ động/Nộ trong lõi game.
- Đội đã chốt và checkpoint lưu tên engine. Bản lưu từ Unified sẽ hết hiệu lực, cần chốt lại đội và chạy lại benchmark.
- `tools/solo-benchmark.mjs` và `tools/live-benchmark-perf.mjs` dùng roster của lõi game. Bảng lưu trữ `round-robin-v41.json` vẫn là dữ liệu của test hiệp đồng (`tests/league-support.mjs`); công cụ sinh ra nó (`tools/round-robin.mjs`) đã gỡ cùng Unified.

Đo trên Node (một luồng), seed 1000, 100 trận mỗi cặp. Kết quả trận theo `game-core-2024-09-14.9`, trước khi có [dạng Cộng hưởng mới](#dạng-cộng-hưởng-mới-26122026); tốc độ đo ở bản `.6`:

| Giải | Trận | Tốc độ | Cặp thắng tuyệt đối 100–0 | Hết giới hạn lượt | Hành động TB |
| --- | --- | --- | --- | --- | --- |
| 3v3 toàn Pokédex (31 đội, 465 cặp) | 46.500 | ~2.100 trận/giây | 311/465 | 3 | 9,97 |
| 1v1 (91 đấu sĩ, 4.095 cặp) | 409.500 | ~6.600 trận/giây | 3.130/4.095 | 3.751 | 8,38 |

Nhiều cặp thắng tuyệt đối: thứ tự lượt của game không dùng RNG, và với chênh lệch chỉ số lớn thì các lần rút RNG còn lại (trúng, bạo kích, dao động, chọn của AI) không đổi được kết quả. Seed vẫn đổi diễn biến: 3v3 có 154 cặp, 1v1 có 965 cặp không thắng tuyệt đối.

Top 3v3: Tam Long Unova (100%), Vương Giả Galar (95,0%), Tam Long Paldea (90,6%), Song Thần Zygarde (89,8%), Arceus (88,3%). Top 1v1: Eternatus (100%), Arceus Sáng Thế (96,7%), Zygarde Flare (94,3%), Black Kyurem (94,2%), Koraidon (93,5%).

Tối ưu đội hình trên 31 đội tự động mất 6,9 giây (17.664 trận, sàng lọc 32 phương án, đối chứng 3). Không phương án nào vượt ngưỡng cải thiện, nên đội giữ nguyên. Trên Chromium (bản build tĩnh, 2 worker), 9.300 trận benchmark chạy khoảng 2.000 trận/giây.

## Chỉ số vào trận

Chỉ số vào trận (chưa buff) của HP, DAM, CRIT, DEF, ARM, Speed:

`round(chỉ số gốc của hồ sơ × Đột phá k × U)`

- Chỉ số gốc: hồ sơ repo (nền v1.9, chỉ số hiển thị trong game). Ví dụ Speed gốc 100, k = 1: 100 × 55,908 ≈ 5.591.
- Đột phá k: số nguyên dương, mặc định 1, mỗi hồ sơ nhập một k ở mục Mô phỏng, áp cho cả 6 chỉ số (`RunRequest.breakthrough`). Theo người dùng, k luôn nguyên dương. Dạng nhân của k là quy ước người dùng đưa ra; chưa có dữ liệu game để đối chiếu.
- U (trong trận ÷ hiển thị): HP 1.416,05 và Speed 55,908 riêng; DAM và CRIT chung U công 209,714; DEF và ARM chung U thủ 146,161.
- Hit, Dodge, CritX, Tness, hệ, AI, kỹ năng lấy từ game (Archaludon: mặc định của repo).

Cách khớp U: so PetConfig 2024 với hồ sơ v1.9 trên 90 hồ sơ có cả hai. Mỗi hồ sơ được viết thành PetConfig ≈ hồ sơ × U × m (m: hệ số riêng của hồ sơ).

| Nhóm | Số hồ sơ | Ví dụ |
|---|---:|---|
| m = 0,99–1,01 | 51 | Unova Kyurem, Dialga, Palkia, Zeraora |
| m < 0,97 | 31 | Nihilego 0,57, Mesprit 0,59, Arceus Sáng Thế 0,75, Black/White Kyurem 0,86 |
| m > 1,05 | 8 | Eternatus 1,75, Ceruledge 2,26, Armarouge 2,31, Urshifu 2,42, Darkrai 2,81, Tapu Lele 2,82 |

U là nghiệm bình phương tối thiểu trên 37 hồ sơ có mọi chỉ số lệch ≤ 1,5% so với U ban đầu (trung vị); U công khớp chung DAM và CRIT, U thủ khớp chung DEF và ARM (khớp riêng: DAM 209,70, CRIT 209,727, DEF 146,174, ARM 146,149). Với U chung, mỗi chỉ số của nhóm lệch tối đa 1,04%. Sau quy đổi, m của nhóm này nằm trong 0,993–1,007. m tương quan yếu với BST (−0,45), nhưng biên độ ±0,7% không đáng kể, nên không thêm hệ số theo BST: BST đã nằm trong chỉ số gốc. 5 hồ sơ lệch cả hình dạng (một chỉ số lệch > 25%): Miraidon, Corviknight, WarGreymon X, Overlord Armor Mewtwo, Eternatus. Kiểm tra lại (2026-12-10): cả 5 ghép đúng tên và dạng; phần lệch nằm ở chỉ số PetConfig 2024.

PetConfig quy về thang hiển thị bằng cách chia cho U công (209,714), để so cùng thang với hồ sơ:

| Hồ sơ | Hồ sơ v1.9 DAM/CRIT | PetConfig 2024 ÷ U (trong trận) | Tỉ lệ so với hồ sơ | Thành phần kỹ năng game DAM/CRIT |
|---|---|---|---|---|
| Miraidon (Cộng hưởng 23993) | 140/252 | 247/139 (51.748/29.156) | 1,76/0,55 | 0/7 |
| WarGreymon X (26615) | 105/201 | 200/156 (41.911/32.801) | 1,90/0,78 | 0/3 |
| Overlord Armor Mewtwo (23182) | 157/200 | 200/156 (41.909/32.801) | 1,27/0,78 | 0/6 |
| Corviknight (Bá Chủ 23944) | 233/121 | 104/200 (21.867/41.909) | 0,45/1,65 | 7/0 |
| Eternatus (Bá Chủ 23962) | 301/301 | 520/277 (109.010/58.079) | 1,73/0,92 | 4/4 |
| Eternatus thường (23961), đối chiếu | 301/301 | 363/363 (76.134/76.134) | 1,21/1,21 | — |
| Corviknight thường (23943), đối chiếu | 233/121 | 143/75 (29.979/15.641) | 0,61/0,62 | — |

- 18 dòng PetConfig 2024 dùng chung vài bộ chỉ số mẫu (HP 246.006; DAM/CRIT 41.909–41.912 và 32.798–32.801, 51.748/29.156, 44.460/23.690…). Ở 4 hồ sơ đầu, công cao của PetConfig ngược với loại công mà kỹ năng của chính pet đó dùng; hồ sơ v1.9 khớp với kỹ năng. Corviknight thường (23943) và Eternatus thường (23961, khớp hình dạng hồ sơ với cos 1,000) không bị lệch; hồ sơ repo là bản Bá Chủ nên vẫn dùng kit Bá Chủ.
- Kết luận: không đổi ghép dạng. Chỉ số vào trận lấy từ hồ sơ × U đã tránh được chỉ số mẫu. 2 hồ sơ dùng chỉ số mẫu nằm trong nhóm khớp U (Overlord Genesect, Overlord Master of Illusions); bỏ chúng ra, U đổi dưới 0,01%.

Hệ quả: PetConfig 2024 lệch với hồ sơ v1.9 ở 39 hồ sơ. Vòng 1v1 (90 hồ sơ, 2 seed) với PetConfig xếp đầu Eternatus, Tapu Lele, Urshifu, Ceruledge, Armarouge (nhóm m > 2). Với chỉ số gốc × U, Tapu Lele giảm từ 99% xuống 58% trận thắng, Urshifu từ 97% xuống 57%. Từ phiên bản `game-core-2024-09-14.2` dùng chỉ số gốc × U. Fixture đối chiếu nguyên trận (`battle-parity.json`) vẫn dùng PetConfig, vì nó kiểm logic trận chứ không kiểm chỉ số.

Đã thử và bỏ: hệ số k nhân đều HP, DAM, CRIT, DEF, ARM (`game-core-2024-09-14.1`). Đo trên 930 trận 1v1: tỉ lệ trận ≤ 2 hành động là 25,7% (k = 1), 24,8% (k = 10), 24,7% (k = 100). Sát thương gần như tỉ lệ với Công, nên nhân đều không đổi kết quả. Đổi riêng từng chỉ số thì có tác dụng: HP ×2 còn 12,9%, CRIT ×5 lên 64,9%. Speed nhân đều không đổi thứ tự lượt.

## Nhánh Đột phá

Phiên bản `game-core-2024-09-14.3` áp nhánh kỹ năng Đột phá v1.0 (ô Skill 1–3 và Nộ) lên kỹ năng game. Người dùng chọn nhánh ở bảng "Nhánh Đột phá" của mục Mô phỏng (`RunRequest.branches`: id hồ sơ → danh sách id nhánh, tối đa một nhánh mỗi ô). Không chọn thì kỹ năng game giữ nguyên. Mã: `apps/web/app/research/game/breakthrough.ts`.

Nguyên tắc: pet có trong game giữ kỹ năng game; nhánh chỉ đổi phần trường có cấu trúc **khác kỹ năng gốc trong hồ sơ repo** (uy lực, hệ, hồi chiêu, loại sát thương).

| Bước | Quy tắc | Căn cứ |
| --- | --- | --- |
| Ô → kỹ năng game | Chữ số cuối id kỹ năng trong bộ kỹ năng của pet: Skill 1 = 3, Skill 2 = 2, Skill 3 = 1, Nộ = 0; Đặc tính = 4 (từ `.7`, chỉ áp hiệu ứng chữ, xem dưới) | Với kỹ năng gốc repo có hệ của 18 hồ sơ: hệ khớp 67/70 ô, AoE khớp 67/70, cả hai 64/70 |
| Kỹ năng gốc repo | Skill 1–3 = kỹ năng chủ động thứ 1–3; Nộ = kỹ năng loại rage, không có thì kỹ năng chủ động thứ 4 | Từ `.8` cả 90 pet có đủ 3 kỹ năng chủ động và Nộ trong catalog: 360/360 ô có kỹ năng gốc, hệ khớp 344/353 ô có ghi hệ |
| Uy lực | Nhân EffectParameter3 và EffectParameter4 (cả giá trị cấp 1) của mọi thành phần sát thương trực tiếp trong nhóm hiệu ứng của kỹ năng, kể cả bullet sát thương, với uy lực nhánh / uy lực gốc | Repo uy lực ↔ P3 = uy lực/50 ở 33/56 cặp |
| Gốc không gây sát thương | Kỹ năng game không có thành phần sát thương: thêm thành phần P3 = uy lực/50, P4 = 15 × uy lực, đơn thể hoặc toàn địch theo nhánh. Nhánh khác tên kỹ năng gốc thì thay hẳn nhóm hiệu ứng; cùng tên thì giữ hiệu ứng cũ và thêm sát thương | Cùng quy đổi với Archaludon |
| Hệ | `Element` của kỹ năng; "Không thuộc tính" = hệ 1 (hàng khắc hệ toàn 1) | |
| Hồi chiêu | `SkillCD` = hồi chiêu repo, không có = 0 | Repo và game bằng nhau ở 334/348 ô của mọi hồ sơ có trong game |
| Loại sát thương | EffectParameter1/2: DAM = 1/4 (công vật lý), CRIT = 2/5 (đặc công), chỉ ở thành phần dùng công vật lý/đặc công | Cặp 1/4 và 2/5 chiếm 1.757/1.868 thành phần sát thương của game |

Kết quả trên 92 nhánh Skill 1–3/Nộ của 18 hồ sơ (bản `.3`): 67 nhánh có trường được áp (52 đổi uy lực theo tỉ lệ, 5 thêm thành phần sát thương, còn lại đổi hệ/hồi chiêu), 25 nhánh trùng kỹ năng gốc ở mọi trường có cấu trúc. Ghi chú của mỗi lần chạy liệt kê phần đã áp và chưa áp cho từng nhánh.

Bổ sung ở `game-core-2024-09-14.7`:

- Gốc repo không có uy lực nhưng kỹ năng game đã gây sát thương: uy lực tham chiếu của kỹ năng game = 50 × Σ P3 × số đòn (MultiDamage: P6 đòn), cùng quy đổi P3 = uy lực/50; nhân P3/P4 theo uy lực nhánh / tham chiếu. Zygarde Revelation Dance: tham chiếu 90, nhánh 110, ×1,2222.
- Vùng đánh: chỉ đổi khi nhánh khác vùng đánh của kỹ năng gốc repo, có uy lực và kỹ năng game có thành phần sát thương; khi đó đổi trường mục tiêu của các thành phần sát thương sang đơn thể/toàn địch theo nhánh. Gốc và nhánh cùng vùng đánh thì giữ của game (ví dụ Tapu Bulu: gốc repo AoE, game đơn thể, giữ game). Hiện không nhánh nào bị đổi vùng đánh: các nhánh khác vùng đánh của gốc đều đã trùng kỹ năng game hoặc không có uy lực.
- Ô Đặc tính chọn được (17 nhánh). Uy lực, hệ, hồi chiêu, loại sát thương của ô Đặc tính không áp lên kỹ năng bị động của game; chỉ áp hiệu ứng chữ theo bảng dưới. Tổng: 109 nhánh, 80 nhánh có phần được áp.

Sửa ở `game-core-2024-09-14.8`:

- Dark Mewtwo X: dòng nguồn §25.64 ghi ba chiêu chung một gạch đầu dòng và Shadow Ball kết thúc bằng dấu chấm, nên bộ đọc nguồn gộp nó vào mô tả của Thunder. Skill 2 vì vậy neo nhầm Psystrike 70 (×1,2857) và Skill 3 không có gốc (×1). Nay Skill 2 neo Shadow Ball 80 → 90 (×1,125), Skill 3 neo Psystrike 70 → 80 (×1,1429). 17 hồ sơ Đột phá còn lại không đổi. Xem [DATA_AUDIT](../../DATA_AUDIT.md#sửa-bộ-đọc-hồ-sơ-nền).
- Tên kỹ năng ở Pokédex, replay: kỹ năng game chưa có trong bảng ghép lấy tên kỹ năng gốc của ô (trước đây 75/91 hồ sơ hiện mã dạng "Kỹ năng game 230662").

### Hiệu ứng mô tả bằng chữ của nhánh

Mã: `apps/web/app/research/game/breakthrough-text.ts`. Bảng đối chiếu tay 28 nhánh giữa chữ của nhánh, chữ của kỹ năng gốc repo và hàng cấu hình game của kỹ năng tương ứng. Quy tắc:

1. Đổi một số của game chỉ khi số đó bằng đúng số của kỹ năng gốc repo (neo); khi đó đặt bằng số của nhánh. Game đã bằng số nhánh thì giữ, ghi "game đã bằng". Khác cả hai thì không đổi và ghi chú.
2. Thêm hiệu ứng chỉ khi có hàng game khớp cơ chế. Hàng thêm là bản sao hàng game (id 790001+), trường mục tiêu lấy theo hàng game mẫu.
3. Không bỏ hiệu ứng chỉ vì chữ nhánh không nhắc; chỉ bỏ khi chữ nhánh nói rõ ("không gây Tê như bản cơ bản").
4. Buff chỉ chỉnh tại chỗ khi mọi hiệu ứng tham chiếu buff đó thuộc kỹ năng của đúng một pet game (test kiểm tra trên toàn kit). Buff dùng chung thì không chỉnh, vì bản sao id mới sẽ cộng dồn với buff gốc, khác game.
5. Phần còn lại của mô tả không áp và được ghi trong ghi chú từng trận.

| Nhánh | Áp | Hàng game |
| --- | --- | --- |
| Dialga Telepathy (Đặc tính) | uy lực skill +120% → +150%; ST khắc chế +30% → +50% | buff `602187` P3 1,2 → 1,5; `602980` P4 300 → 500 |
| Marshadow Technician (Đặc tính) | bản thân DAM +5% → +15% | `12142` P3 |
| Overlord Tornadus Prankster (Đặc tính) | bản thân SPEED +5% → +15% | `30727` P3 |
| Dark Mewtwo X Shadow (Đặc tính) | bản thân DAM +5% → +10% | `21826` P3 |
| Overlord Jirachi Sao Ước (Đặc tính) | DAM/CRIT +20% 2 lượt → vĩnh viễn | buff `600580`, `600581` ContinueTime 2 → 300 |
| Palkia Telepathy (Đặc tính) | 3 → 5 hiệp; 1 → 3 đồng minh | buff `602569`–`602571` ContinueTime; `20737` TargetNumber 1 → 3 (`20738`/`20739` theo cùng mục tiêu) |
| Marshadow Spectral Thief / Revenge | mỗi 10% Nộ bản thân +25% ST, tối đa +250%; xóa Nộ mục tiêu | `12141` P7 49 (RagePain), P8 2,5; bản sao `16510` |
| Marshadow Force Palm / Shadow Punch | tự +30% Nộ | bản sao `19008`, P4 300 |
| Marshadow Nộ (2 nhánh) | xóa Nộ, khóa hồi Nộ 3 hiệp, Tụt Máu 3 hiệp | bản sao `16510`, `16511` (buff `600491`), `20718` (buff `600356`) |
| Overlord Jirachi Swift / Zen Headbutt | giảm 20% Nộ mục tiêu | bản sao `19004`, P3 0, P4 −200 |
| Overlord Jirachi Doom Desire | khóa hồi Nộ toàn địch 3 hiệp | bản sao `16511`, toàn địch |
| Kartana Giga Drain | hút 20% ST | `16140` EffectType 1 → 4 (DamageVampire), P6 0,2 |
| Palkia Original Power / Dive | bỏ Tê liệt / bỏ Tụt Máu | bỏ `20727` / `20718` khỏi nhóm hiệu ứng |
| Dark Mewtwo X Earthquake | bỏ Tê liệt; Hỗn loạn 2 hiệp | bỏ `21822`; bản sao `30831` (buff `600112`) |
| Dark Mewtwo X Flamethrower | bỏ Tê liệt | bỏ `21822` |
| Dark Mewtwo X Psycho Cut | Tụt Máu 3 hiệp | bản sao `20718` |

Game đã bằng số nhánh (giữ): Darkrai Dark Plot (Ngủ 90%: game −100‰ trúng), Zygarde Revelation Dance (xóa 50% Nộ, khóa hồi Nộ 3 hiệp), Overlord Xerneas Fairy Aura (pet Yêu +15% ST skill). Không áp, có ghi chú: Tro Hộ Thể 50 hiệp của Ho-Oh Sacred Fire (buff `602406` dùng chung với Skill 2), cháy cộng dồn của Ho-Oh, ST khắc chế của Dark Mewtwo X Shadow (game +45%, gốc 35%, nhánh 50%), miễn Harvest 5 lần của Jirachi (buff `602484` dùng chung), miễn ST theo hệ của Dark Mewtwo X Skill 2, khóa skill của Psycho Cut, +50% Nộ có điều kiện của Marshadow Skill 3.

Ngữ nghĩa trạng thái theo lõi: StatusChange P1 = 2 + mã trạng thái; buff `600491` là trạng thái 5 (Charm), lõi chặn mọi thay đổi Nộ dương khi có trạng thái này; buff `600356` là trạng thái 14 (XHP), chặn mọi kết quả HP dương. Hàng thêm nhắm mục tiêu của kỹ năng dùng TargetParameter3 = 2 (chọn lại mục tiêu, như `16511`); TargetParameter3 = 1 dùng mục tiêu của hiệu ứng liền trước, nên sau hiệu ứng nhắm bản thân sẽ rơi vào bản thân.

Kiểm tra trong trận (`game-adapter.mjs`, ép dùng kỹ năng): Marshadow Nộ có nhánh để lại mục tiêu Nộ < 100, trạng thái 5 và 14 (gốc: Nộ > 800, không trạng thái); Force Palm có nhánh nhận thêm đúng 300 Nộ; Swift có nhánh có kết quả Nộ −200 trên mục tiêu; Doom Desire có nhánh gây trạng thái 5; Earthquake gây Hỗn loạn; Tornadus có nhánh Speed vào trận cao hơn.

Kiểm tra trong trận (cùng seed, đòn đầu): Tia Băng Cực Lạnh của Suicune 95 → 110 làm sát thương tăng ×1,1579 (110/95 = 1,1579). Gầm To (110, Băng → Ác) với Overlord Jirachi tăng ×4,631 = 1,1579 × 4 (khắc hệ). Ice Beam của Pheromosa (gốc Quiver Dance không sát thương) gây 15.513–16.182 HP.

Độ dài trận (chọn nhánh uy lực cao nhất mỗi ô, k = 1):

| Thử nghiệm | Gốc | Có nhánh |
| --- | --- | --- |
| 1v1 giữa 18 hồ sơ, 5 seed (1.530 trận), cả hai bên có nhánh: hành động TB | 9,065 | 7,259 |
| — trừ Overlord Jirachi và Overlord Xerneas (nhánh đổi kỹ năng hỗ trợ thành kỹ năng sát thương) | 9.975 hành động | 9.153 (−8,2%) |
| 1v1, trận ≤ 2 hành động | 11,8% | 11,5% |
| 3v3 ngẫu nhiên từ 18 hồ sơ (400 trận): hành động TB | 15,78 | 15,69 |

Các số đo trong bảng trên làm ở `game-core-2024-09-14.3`, khi lõi chưa có Cộng hưởng. Nhánh làm trận ngắn lại rõ ở 1v1, chủ yếu do hai con kể trên; 3v3 gần như không đổi. Ho-Oh (730 → 768) và Palkia (263 → 290) có trận dài hơn. Uy lực nhánh chỉ tăng 5–45% trên một số kỹ năng, nên mức giảm nhỏ hơn nhiều so với Cộng hưởng (+50% mỗi nguồn) và đạo cụ, là phần tiếp theo.

## Cộng hưởng và đạo cụ

**Cộng hưởng theo game** (từ `game-core-2024-09-14.5`). Client 2024-09-14 có kỹ năng chung Resonant Power: `900001` (kỹ năng hào quang) tự gắn dấu "có Resonant Power" (buff `602373`) và gắn kỹ năng bị động `900002` lên chính pet qua AdSkill. `900002` gắn dấu "chưa có" (buff `602374`) lên mọi pet địch, gỡ dấu đó khỏi pet địch đã mang dấu `602373`, rồi trên pet còn mang dấu "chưa có":

- Né −500 và Kháng bạo −500 (giá trị tuyệt đối, đơn vị ‰; PropertyChange P2 = 10 và 12);
- sát thương nhận × 1,5 cho mọi hệ (DamageDerate, chỉ số ElementTotal = 62).

Mỗi nguồn áp một lần, nên các nguồn nhân dồn: hai nguồn × 2,25 và −1000; ba nguồn × 3,375 và −1500. Pet có Resonant Power miễn. Hiệu ứng là buff kéo dài 300 lượt, áp lúc vào trận nên vẫn còn khi nguồn đã chết. Kháng bạo âm làm pet đó gần như luôn bị bạo kích, vì tỉ lệ bạo kích = (tỉ lệ chiêu + CritX − Kháng bạo)/1000.

Máy chủ gắn kỹ năng này nên không có trong PetSkillList của client. Lõi gắn `900001` (cấp 50) cho mọi hồ sơ có Cộng hưởng trong catalog, gồm cả Archaludon (chỉ có trong repo). Mô tả chữ của kỹ năng trong client ghi giảm 50% Kháng bạo và Né, tăng 50% sát thương nhận, cộng dồn, pet có Resonant Power miễn; mã trừ 500‰ tuyệt đối thay vì 50% tương đối, lõi theo mã.

Kiểm chứng: `export-kit.lua` xuất thêm 2 kỹ năng, 7 hiệu ứng, 1 buff vào `battle-kit.json`. 400 trận 3v3 (`export-battles.mjs 400 4242 --resonance`) chạy bằng mã Lua của game và bằng lõi TS: 396 khớp từng dòng, 4 khác thứ tự băm, không lệch thật (`resonance-parity.json`, test trong `tests/game-core.mjs`). 2.000 trận đối chiếu cũ vẫn khớp.

Mặc định bật; tắt được bằng ô "Cộng hưởng" của mục Mô phỏng (`RunRequest.resonance`). Bản `.4` dùng luật repo (× (1 + 0,5 × số nguồn), đúng một nguồn thì Tness/Dodge × 0,5); bản này thay hoàn toàn luật đó.

Trước đây báo cáo ghi "client không có Resonant Power (`123713`), mã trận không có trang bị". Ghi như vậy là sai: lần tìm chỉ dùng id của repo. Client có cả hai, đạo cụ ở dạng kỹ năng bị động (Releaseer 6, khoảng 685 mục kỹ năng theo cấp đạo cụ) do máy chủ gắn.

### Đạo cụ theo game

Từ `game-core-2024-09-14.6`, đạo cụ và khuếch đại của repo có đúng bản trong client chạy bằng kỹ năng đạo cụ của game (Releaseer 6). Máy chủ gắn các kỹ năng này nên client không có bảng đạo cụ có tên; ghép theo số liệu và mô tả của từng kỹ năng ở cấp đạo cụ cao nhất. Mã: `GAME_GEAR` trong `apps/web/app/research/game/gear.ts`.

| Repo | Kỹ năng trận của game | Chỉ số phụ (SkillType 6) | Hiệu ứng theo mã game |
| --- | --- | --- | --- |
| ITEM-02 Nam Châm | `40909` | `49002` (DAM, CRIT +12%) | uy lực hệ Điện, Cỏ, Yêu +31% |
| ITEM-12 Đá C.H Đen | `49809`, `49811` | — | mỗi 3 lượt hồi 40% HP và buff `602367`; PRO `20230`, `20192` qua AdSkill |
| ITEM-13 Đá C.H Sáng | `49909`, `49911` | — | như ITEM-12; PRO `20230`, `20182` |
| ITEM-16 Fierce Dragon Scale | `61912` | `48503` (DEF, ARM +30%) | DEF, ARM +36%; phe ta sát thương nhận × 0,8; Dragon Flame `239825` |
| ITEM-17 Power-Storage Dragon Claw | `62012` | `49003` (DAM, CRIT +16%) | CRIT +36%, Speed +24%; Dragon Explosion `239925` |
| ITEM-25 Zygarde Cube | `49059`, `49011` | — | uy lực mọi hệ +44%; sau đòn bạo kích +8% (`49029`); PRO `20542`, `20862` |
| ITEM-26 Silver Wing | `48909`, `48911` | — | uy lực mọi hệ +44%, buff `602453`; PRO `20182`, `20212` |
| ITEM-38 Armor Steel Blade | `61512`, `61514` | — | phe ta sát thương nhận × 0,72, sát thương gây +28%; hút máu sau bạo kích (`61515`); PRO `20542`, `20862` |
| ITEM-39 Energy Storage Core | `61612`, `61614` | — | uy lực mọi hệ +44%; `61615`; PRO `20542`, `20182` |
| ITEM-40 Kiếm mục | `46529` | `49003` | DAM +36%, Speed +24%; Behemoth Blade `235025` |
| ITEM-41 Khiên mục | `46629` | `48503` | DEF, ARM +36% (mô tả chữ ghi DEF và CRIT, lõi theo mã); phe ta sát thương nhận × 0,8; Behemoth Bash `236025` |
| AMP-08 / AMP-09 / AMP-10 | `40012` / `40034` / `40045` | — | CritX +150 / Tness +150 / Dodge +100 |

Cách chạy:

- Pet mang kỹ năng trận của đạo cụ ở cấp 50, như kỹ năng pet. Không tham số nào của các kỹ năng này phụ thuộc cấp. Kỹ năng gọi qua AdSkill (PRO, Dragon Explosion…) được game gắn ở cấp 1 (`Pet:changeAttr_AdSkill`); lõi làm như game.
- `Pet:addSkill` của game chỉ nhận kỹ năng bị động, hào quang, kích hoạt, chủ động và Nộ. Kỹ năng SkillType 6 (ShowProperty) như `48503`, `49002`, `49003` vì vậy không chạy trong trận. Lõi cộng chúng vào chỉ số vào trận trước khi vào trận: chỉ số += round(chỉ số × P3 + P4). Đây là giả định rằng máy chủ cộng sẵn vào chỉ số; client không có mã cho bước này.
- `export-kit.lua` xuất thêm 33 kỹ năng, 86 hiệu ứng, 11 buff vào `battle-kit.json`; bản `.8` thêm 2 kỹ năng (`61614`, `20112`), 3 hiệu ứng, 1 buff.
- Sửa ở `.8`: bản trước ghi nhầm là client không có phần phụ của ITEM-39 và Speed Boost III. Client có cả hai: `61614` (Powered Core II) và `20112`. Client có 27 kỹ năng đạo cụ cấp PRO. Pet nào có đạo cụ riêng trong danh mục thì đã mang bản cao nhất của nó. Còn 7 pet có đạo cụ cấp PRO trong client nhưng danh mục repo chưa có đạo cụ: Mewtwo X (`46131`), Mewtwo Y (`40431`), Heatran (`40731`), WarGreymon X (`61314`), MetalGarurumon X (`61414`), Armarouge (`61714`), Ceruledge (`61814`).

Kiểm chứng: 400 trận 3v3 (`export-battles.mjs 400 5151 --gear`), hồ sơ thứ i mang kỹ năng trận của đạo cụ thứ i mod 12 và khuếch đại thứ i mod 4, không xét pet nào đeo được. Chạy bằng mã Lua của game và bằng lõi TS: 392 trận khớp từng dòng, 8 trận khác thứ tự băm, không lệch thật (`gear-parity.json`, test trong `tests/game-core.mjs`). Trong vết Lua, AI của game dùng Dragon Flame, Dragon Explosion, Behemoth Blade và Behemoth Bash; buff của Đá C.H, Silver Wing và hút máu của Armor Steel Blade đều xuất hiện. Phần chỉ số phụ SkillType 6 không có trong đối chiếu vì không chạy trong trận.

Chạy lại mã Lua trên cùng đặc tả cũ cho vết khác ở một số trận đã ghi là khác thứ tự băm: 38/2.000 và 3/400 trận. Lý do là game duyệt bảng theo địa chỉ bộ nhớ. Các trận khớp từng dòng không đổi, và lõi TS vẫn khớp phần đầu đã lưu. Tệp đối chiếu cũ giữ nguyên.

Chưa theo game:

- Đạo cụ không có bản trùng trong client 2024 vẫn theo luật repo: ITEM-01, 04–11, 18–20, 28, 32. Client có bản khác cấp hoặc khác số: Đồ Ăn Thừa tối đa 10%; ITEM-04/06/07/10/11 31% không có tăng khắc hệ; ITEM-05/09 20%; ITEM-08 19%; Palkia 44% không khiên; Yveltal 48% kèm giảm hồi máu, không độc. Không có ITEM-18, 19, 20.

Luật repo cho các đạo cụ đó (equipment.md qua `research/equipment.ts`): lõi có hook `damageFactor`, hệ số nhân vào mỗi lần mất máu do hiệu ứng, sau khắc hệ và trước dao động; không có hook thì lõi chạy như trước. Chọn ở mục Mô phỏng (`RunRequest.gear`, khóa `${phe}:${id}`).

| Loại hiệu ứng của repo | Trong lõi game |
| --- | --- |
| Chỉ số % (DAM, CRIT, DEF, ARM, Speed), bị động | round(chỉ số vào trận × (1 + tổng %)) trước khi vào trận |
| Uy lực (`power`) theo đạo cụ, theo hệ hoặc loại công của thành phần | × (1 + tổng uy lực) cho thành phần dùng công vật lý/đặc công |
| Đạo cụ hệ có `weakness: 2` | Khi khắc hệ: tỉ lệ khắc +1000‰ (kẹp 2000‰), như WeaknessDamagePromote của game |
| Tăng sát thương gây (`damage`), giảm sát thương nhận (`reduction`) | × (1 + tổng tăng) cho người đánh; × từng hệ số giảm cho người nhận |
| Hồi máu: Đồ Ăn Thừa 20% HP sau khi tung chiêu; hút 30% của Muscle Band/Kính Vạn Hoa | Kết quả HP dương của game, × hệ số hồi (Đồ Ăn Thừa +20%, ITEM-19/32 của địch −48%) |
| PRO của đạo cụ theo luật repo: ITEM-20 (Long Ngữ III, Quá Tự Tin III); ITEM-32 (Speed Boost III, Machamp III) | Mang kỹ năng PRO của game ở cấp 1: `20182` (đầu lượt CRIT +8%, 5 lượt, 5 tầng), `20862` (hạ pet: DAM, CRIT +15%); `20112` (đầu lượt Speed +12%, 3 lượt, 3 tầng), `20192`. Trước `.8` ITEM-20 và Speed Boost III dùng hook riêng, với thời hạn ngắn hơn |

Từ `.7`, phần luật repo còn lại của các đạo cụ đó:

| Đạo cụ | Trong lõi game |
| --- | --- |
| Lustrous Orb (ITEM-28): khiên 30% | Đầu trận gắn buff game `602919` (Absorb LifeUpLimit × 0,3) |
| Kén Hủy Diệt (ITEM-32): miễn giảm chỉ số | Mang kỹ năng game `20192` (PRO Machamp III, cũng có trong ITEM-12) ở cấp 1: miễn giảm DAM, DAM +16% trong trận. Bỏ +16% DAM cộng trước trận để không tính hai lần |
| Kén Hủy Diệt: Trúng độc kẻ tấn công | Mỗi lần tung chiêu làm chủ mất máu: kẻ tấn công nhận trạng thái Trúng độc (StatusChange 9, mất 10% HP tối đa mỗi lượt, 3 lượt), có kiểm tra miễn nhiễm; chờ 5 lượt của kẻ tấn công cho từng cặp chủ–kẻ tấn công |
| Đồ Ăn Thừa (ITEM-01): Bảo Vệ–T | Mỗi lần tung chiêu làm chủ mất máu: 50% nhận DEF +30% và ARM +30% (theo chỉ số gốc), 2 lượt, cộng dồn |
| Quick Claw (ITEM-08): Thần Tốc–T | Vào trận 40% nhận +100% Speed gốc, mất sau lần tung chiêu đầu tiên của pet |
| Hệ số hồi máu | Cộng vào HealImprove của game (fightAttr 7), nên nhân mọi hồi máu và hút máu, không chỉ hồi máu của đạo cụ |

Xác suất của luật repo dùng bộ sinh số riêng gieo từ thời điểm trận, không lấy số của game, nên dãy số của game không đổi. Hook `onBattleStart` chạy sau khi gắn hook (game gọi `petEnter` trong hàm dựng trận, trước khi lõi gắn hook).

Luật repo chưa áp: hiệu ứng riêng của Quick Claw (có lúc +30% Speed, miễn khống chế 6 lượt) vì nguồn chưa ghi điều kiện, thời điểm và tỉ lệ. Thời điểm theo lượt dùng lượt của pet trong game (`getPetRound`); ranh giới lượt có thể lệch một lượt so với đồng hồ lượt cá nhân của engine Unified cũ.

Độ dài trận (k = 1, không nhánh Đột phá, không đạo cụ):

| Thử nghiệm | CH tắt | CH bật (game) |
| --- | --- | --- |
| 1v1, 91 hồ sơ, mọi cặp có thứ tự, 2 seed, 16.380 trận: hành động TB | 9,201 | 8,371 |
| — trận ≤ 2 hành động | 18,0% | 23,3% |
| 1v1 chỉ cặp Cộng hưởng gặp không Cộng hưởng, 7.840 trận: hành động TB | 8,000 | 6,265 |
| — trận ≤ 2 hành động | 18,3% | 29,4% |
| 3v3 giữa 5 đội mẫu (không Necrozma), 20 seed, 400 trận: hành động TB | 8,203 | 7,723 |

Hai đội toàn Cộng hưởng thì không đổi. Ví dụ Paldea (Miraidon, Koraidon, Archaludon; 3 nguồn) gặp Galar (Zacian, Zamazenta, Eternatus; không có nguồn), 200 seed, `game-core-2024-09-14.6` (đạo cụ theo game):

| Đạo cụ | CH bật: Paldea thắng / hành động TB | CH tắt |
| --- | --- | --- |
| Không | 0/200 · 3,00 | 0/200 · 3,00 |
| Miraidon ITEM-17 + AMP-08 | 200/200 · 6,00 | 0/200 · 6,00 |
| Cả hai đội (Miraidon ITEM-17 + AMP-08, Koraidon ITEM-16 + AMP-09; Zacian ITEM-40 + AMP-08, Zamazenta ITEM-41 + AMP-09, Eternatus ITEM-39 + AMP-10) | 146/200 · 7,65 | 0/200 · 10,00 |

Bản `.5` (đạo cụ theo luật repo) đo 30 seed với Miraidon ITEM-17 + AMP-08: bật 30/30, tắt 0/30. Baseline đã sinh lại: 1v1 23,5% trận ≤ 2 hành động (bản `.4` 21,9%, chưa có Cộng hưởng 18,1%), trung bình 8,354 hành động.

### Pro theo game

Từ `game-core-2024-09-14.9`, Pro của hồ sơ chạy được bằng kỹ năng PRO của client (Releaseer 4, bảng SpeX). **Mặc định tắt**; bật bằng ô "Pro của hồ sơ" của mục Mô phỏng (`RunRequest.pro`). Benchmark, vòng tròn và Tối ưu đội hình chưa dùng Pro. Mã và bảng ghép: `apps/web/app/research/game/pros.ts`.

- Pro gắn ở cấp 1, như mã client (`Skill.new(id, 1)`) và như PRO của đạo cụ.
- 249 mục Pro của 89 hồ sơ: 233 mục ghép được với 90 kỹ năng PRO, 16 mục không có trong client. Unova Kyurem không ghi Pro. 4 Pro của Archaludon đã nằm trong bộ kỹ năng repo từ trước và luôn chạy, kể cả khi tắt Pro.
- Ghép theo tên. Tên khác thì ghép theo mô tả hiệu ứng, và với Pro đặc trưng thì theo nhóm Pro mà client đánh số theo pet: Explosive Force III = `21272`, Horde Resonant = `22221`, Magic Deity = `21043`, Thánh Ấn = `22170`, Dẫn Trăng = `22180`, Sword of Fairy King = `23501`, Shield of Fighting King = `23601`, Dragon Royale = `23701` (Koraidon) và `23801` (Miraidon), Dynamax Origin = `23981`, Dynamax Mystery = `23982`, Bờm Hoàng Hôn = `21111`, Cánh Bình Minh = `21131`, Prism Armor = `22192`, Ultra Burst = `22191`, Sunburst X = `24099`, Closed Moon X = `24109`, Fantastic Dream X = `24129`, Shock Charge X = `24139`, Flash Strike X = `24169`, Phụng Vũ Cửu Thiên X = `24189`, Dance of Heart X = `24199`.
- Yveltal theo YV-PRO-01: Double Hit III thay Machamp III. PRO19: PRO đã có từ đạo cụ thì ô thường không cộng thêm; hiện chưa build hợp lệ nào bị trùng.
- Kế thừa (Dynamax Origin của Eternatus, Prism Armor của Mega Necrozma) chạy theo hiệu ứng của client.

Không có trong client, không chạy và được ghi ở giả định của lần chạy: The Creator, To Ashes, Primordial Light X (Arceus); Resonance Gathering, Guardian Deity Core X (Zygarde Flare); Vòng Nước, Sóng Nước X (Suicune); Núi Lửa Phun Trào, Dung Nham Nóng Chảy X (Entei); Sức Mạnh Thần Bí, Hộ Thần Bí Ẩn X (Mesprit); Thân Thể Độc Ăn Mòn, Ý Chí Ăn Mòn Độc Hại X (Nihilego); Đồng Cỏ Xanh, Ánh Sáng Thiên Nhiên X (Tapu Bulu); Bão Tố Nguyên Thủy (Thundurus). Các hồ sơ này bị thiệt khi bật Pro.

Client khác chữ trong hồ sơ; lõi theo client:

| Pro | Hồ sơ | Client |
| --- | --- | --- |
| White Light X | +24% DAM, +10% Speed | +24% CRIT, +15% Speed |
| Power Charging X (Miraidon) | thành 50% cho cả đội khi có Koraidon | dùng chung kỹ năng `24229` của Zacian, chỉ nâng khi có Zamazenta; với Koraidon vẫn 10% cho bản thân |
| Eyes On You (Miraidon) | Koraidon và Miraidon cùng xóa Spotlight | dùng chung kỹ năng `23503` của Zacian: chỉ Miraidon xóa |
| Perfunctory (Koraidon) | giảm nửa Rồng, Băng, Yêu, ∞ | giảm nửa Lửa, Đất, Đánh, ∞ |
| Dragon Royale (Miraidon) | +30% DAM và CRIT | +30% CRIT |
| Dynamax Mystery | có +10% Speed | không có Speed; thêm miễn hiệu ứng bất lợi |

Kiểm chứng: 400 trận 3v3 có Pro (`export-battles.mjs 400 6161 --pro`, một phần tư số trận có đội Pro liên kết) chạy bằng Lua của game và lõi TS: 396 khớp từng dòng, 4 khác thứ tự băm; đủ 90 PRO xuất hiện (`pro-parity.json`). `export-kit.lua` xuất thêm 105 kỹ năng, 413 hiệu ứng, 81 buff; các hàng cũ của `battle-kit.json` không đổi.

Ảnh hưởng khi bật Pro cho cả hai phe (không đạo cụ, Đột phá k = 1, cùng seed với baseline):

| Đo | Tắt | Bật |
| --- | --- | --- |
| 1v1 (40.950 trận): hành động TB | 8,34 | 7,43 |
| 1v1: hết giới hạn lượt | 380 | 326 |
| 3v3 Tam Vương Galar | 80,0% | 100,0% |
| 3v3 Tam Long Paldea | 53,6% | 80,0% |
| 3v3 Tam Long Unova | 100,0% | 58,0% |
| 3v3 Arceus | 27,2% | 25,2% |
| 3v3 Song Thần Zygarde | 39,2% | 22,8% |
| 3v3 Necrozma | 0,0% | 14,0% |

3v3 là 1.500 trận giữa 6 đội của catalog. Ở 1v1, 16 hồ sơ đổi từ 10 hạng trở lên; tăng nhiều nhất là Necrozma Nhật thực (26,6% → 46,9%), giảm nhiều nhất là Overlord Tornadus (62,7% → 50,9%).

## Dạng Cộng hưởng mới (26/12/2026)

Từ `game-core-2024-09-14.10`, bốn hồ sơ dùng dạng Cộng hưởng mới theo ảnh trong game do người dùng gửi ngày 26/12/2026. Bản cũ không hiện nữa; chỉ số và mô tả cũ còn nguyên trong catalog 2.0. Id hồ sơ không đổi, nên link đội đã lưu vẫn dùng được.

| Hồ sơ | HP/DAM/CRIT/DEF/ARM/Speed | BST cũ → mới |
| --- | --- | --- |
| Necrozma Nhật thực | 187/258/128/153/136/192 | 958 → 1054 |
| Necrozma Nguyệt thực | 187/128/258/136/153/192 | 958 → 1054 |
| Ultra Necrozma (trước là Mega Necrozma) | 187/258/258/153/153/212 | 1109 → 1221 |
| Unova Kyurem | 181/220/220/178/178/190 | 1113 → 1167 |

- Bản ghi: `data/game/2026-12-26/new-forms.json`. Lớp thay hồ sơ: `applyNewForm` trong `apps/web/app/profile-confirmations.ts`. Cơ chế trận: `apps/web/app/research/game/new-forms.ts`.
- Client 2024-09-14 chưa có các dạng này. Pet vẫn chạy kỹ năng cũ của client (uy lực trong ảnh không đổi); phần mới viết thành buff theo định dạng game. **Chưa đối chiếu được với mã game của bản mới.**
- Giảm sát thương nhân dồn và tăng sát thương cộng dồn, như mã client.
- Ultra: ảnh mới không còn ghi +30% khắc chế thường trực và làm mới hồi chiêu khi có pet gục, nên lõi bỏ hai phần này; +30% khắc chế chỉ còn trong Nộ.
- Unova: DAM/CRIT mỗi lần pet Rồng tới lượt đổi từ 15% thành 10%; phần sát thương theo HP của Nộ đổi từ 20% thành 30%.
- Pro (mặc định tắt): bộ Necrozma giữ Pro cũ theo lời người dùng. Unova có 4 Pro theo ảnh; Pro 4 chọn một trong hai ở mục Mô phỏng (`RunRequest.proX`), mặc định Con Rồng Cuối Cùng X.

Giả định:

- −DEF/ARM do Nộ của ba Necrozma kéo dài 3 lượt (ảnh không ghi thời hạn).
- Mất lượt của Nguyệt thực là Choáng 1 lượt, nên pet miễn Choáng không bị.
- +20% uy lực của Ultra khi địch gục được làm mới, không cộng dồn.
- Pro 1 của Unova: "HP còn 50 trở xuống" hiểu là 50% HP.
- Âm Dương chép Pro thường của Black/White, không chép Pro X. Lực Chiến so bằng tổng chỉ số vào trận quy đổi.

Chưa mô phỏng: mức tăng bạo kích của Outrage Blade và mức tăng điểm hành động do Nộ của Unova (ảnh không ghi số); địch xóa sân Rồng của Ultra.

Tỉ lệ thắng 3v3 với các đội mẫu (200 trận mỗi cặp, đảo phe, seed 1000–1099, địch dùng hồ sơ hiện hành):

| Đội | Pro | Paldea | Unova | Galar | Necrozma | Zygarde | Arceus |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Necrozma cũ | tắt | 0% | 0% | 0% | | 0% | 0% |
| Necrozma mới | tắt | 100% | 0% | 100% | | 100% | 100% |
| Necrozma cũ | bật | 0% | 0% | 0% | | 0% | 67% |
| Necrozma mới | bật | 100% | 100% | 20% | | 100% | 100% |
| Unova cũ | tắt | 94% | | 100% | 94,5% | 100% | 100% |
| Unova mới | tắt | 100% | | 100% | 100% | 100% | 100% |
| Unova cũ | bật | 0% | | 0% | 0% | 85,5% | 100% |
| Unova mới | bật | 100% | | 0% | 0% | 100% | 100% |

Baseline đã sinh lại với hồ sơ hiện hành: chỉ các cặp có bốn hồ sơ này đổi. Trung bình 8,19 hành động (trước 8,34), 368 trận hết giới hạn lượt (trước 380).

## Giả định và giới hạn

Các mục dưới đây áp cho lõi trận theo game (`game-core-2024-09-14.10`), engine duy nhất của Lab.

- Lõi chạy kỹ năng, hiệu ứng (gồm buff, hồi máu, trạng thái), AI, SkillHitType, Nộ và bộ lập lịch theo mã trận của game; vết nguyên trận (HP, MP, EnergyX, AP, chỉ số, buff sau từng hành động) được đối chiếu qua 2.000 trận, xem [Nguyên trận](#nguyên-trận-lõi-trận-theo-game).
- Mã P7: lõi game chạy mọi mã của `countDamageValue` (4–33 mục tiêu có trạng thái, 36–45 mục tiêu có buff theo SkillEffectType, đếm tầng của SuperpositionDamage), đối chiếu qua 9.900 thành phần và 2.000 trận. Kit pet hiện dùng mã 3, 34, 36, 38, 39, 41–43, 45–50; không dùng 4–33. Giới hạn ×1 cho 4–33 và 36–45 từng có ở engine chẩn đoán Unified (đã gỡ).
- Lõi trận: game duyệt `attackBack`, `attackedXBuff`, `damageRefelect`, `immune` theo địa chỉ bộ nhớ; bản TS duyệt theo thứ tự chèn. Thứ tự Result trong nhóm đó, và có thể cả diễn biến sau nó, có thể khác game (37/2.000 trận).
- Lõi trận báo lỗi khi gặp: chọn mục tiêu đã chết, Summon, Trap, biến hình sang PetConfig khác. Kỹ năng Nộ đội, trợ chiến và sân đấu chưa chạy. Kiểm tra tĩnh kit của 90 pet: không có Summon, Xtrap, biến hình sang PetConfig hay chọn mục tiêu đã chết; không có kỹ năng Releaser 4/7 (Nộ đội, trợ chiến, sân đấu). 2.000 trận đối chiếu, 3.000 trận ngẫu nhiên có Archaludon và 41.950 trận baseline không gặp lỗi.
- Pro của hồ sơ mặc định tắt; 16 mục Pro không có trong client không chạy, xem [Pro theo game](#pro-theo-game).
- Chưa theo game: phần đạo cụ liệt kê ở [Đạo cụ theo game](#đạo-cụ-theo-game) (đạo cụ không có bản trùng trong client chạy theo luật repo; hiệu ứng riêng của Quick Claw chưa áp) và hiệu ứng chữ của Đột phá ngoài bảng đối chiếu ([Nhánh Đột phá](#nhánh-đột-phá)).
- Thứ tự hoà của bộ lập lịch dùng quicksort của Lua 5.3 (`rng.ts`). Chưa xác nhận máy khách dùng phiên bản Lua nào; với tối đa 6 phần tử, thuật toán của Lua 5.1 và 5.3 giống nhau.
- Bốn dạng Cộng hưởng mới dựa trên ảnh, chưa có mã client để đối chiếu, xem [Dạng Cộng hưởng mới](#dạng-cộng-hưởng-mới-26122026).
- Archaludon chỉ có trong repo: chạy như một pet của game với hiệu ứng quy đổi từ repo, xem [Nối vào Lab](#nối-vào-lab).
- Hiệp đồng đội của hồ sơ không có trong lõi game; Tối ưu đội hình chỉ dùng chúng để xếp thứ tự và phân hạng phương án.
- Cộng hưởng theo Resonant Power của game, xem [Cộng hưởng và đạo cụ](#cộng-hưởng-và-đạo-cụ).
- Chỉ số gốc của hồ sơ chưa gồm cấp, sao, trang bị và tính cách. Client không có công thức các phần này; người dùng nhập Đột phá k. `FightModify` chỉ áp khi màn có `RecommendFightPower`, ở đạo quán (`attackerPara[7]`), hoặc khi máy chủ gửi buff chiến trường (`attackerPara[6]`), nên PvP mặc định không áp. Hit − Dodge ≥ 1000 làm hiệu ứng luôn trúng và CritX − Tness = 0 làm mất bạo kích, trừ pet chịu Resonant Power (Kháng bạo −500 mỗi nguồn). Với k = 1, 18,1% trận 1v1 kết thúc sau tối đa 2 hành động khi chưa có Cộng hưởng, 23,5% với Resonant Power của game (PetConfig 2024, không Cộng hưởng: 25,5%).
- Giả định chưa kiểm chứng: Đột phá k nhân thẳng vào chỉ số ([Chỉ số vào trận](#chỉ-số-vào-trận)); chỉ số phụ của đạo cụ (SkillType 6) được cộng trước trận ([Đạo cụ theo game](#đạo-cụ-theo-game)).
- Chưa nhất quán: Đặc tính kiểu SkillType 6 của 4 pet (Darkrai `206034` CRIT, Speed +8%; Entei `209714` DAM +5%; Suicune `209814` CRIT +5% và Speed; Deoxys `210014` CRIT, DEF, ARM, Speed +3%) không được cộng, trong khi kỹ năng cùng kiểu của đạo cụ được cộng trước trận. Mã trận của client bỏ qua cả hai; chưa biết chỉ số trong hồ sơ đã gồm phần này hay chưa.
- Kết quả chưa được đối chiếu với trận thực trên máy chủ; dữ liệu lấy từ client 2024-09-14.

### Giới hạn của engine Unified (đã gỡ, lịch sử)

Các dòng sau mô tả engine chẩn đoán Unified `5.0.0-game-diagnostic` và không áp cho lõi game:

- Cờ khắc hệ của repo (vd. Thousand Arrows trúng hệ Bay) không còn áp dụng cho thành phần game. Nếu game cài cơ chế này qua hiệu ứng khác chưa trích xuất, mô phỏng sẽ thiếu nó.
- Chưa trích hiệu ứng ngoài sát thương của game (buff, Harvest, hồi máu…), nên các hiệu ứng đặc biệt của repo được giữ.
- 60 hồ sơ repo chưa có bộ kỹ năng vẫn chưa có kỹ năng.
- Chưa trích SkillHitType. Với chỉ số game, Hit 1000–1300 và Dodge 50–150, nên một số cặp có tỉ lệ trúng 0,85–1.
- Game cộng +10 MP cho mỗi hiệu ứng nhắm vào địch mà mục tiêu trúng, gồm cả hiệu ứng không gây sát thương (kỹ năng 234321 đặt 7 hiệu ứng, +70). Engine chỉ cộng theo thành phần sát thương, vì cần trích cách game chọn mục tiêu cho từng hiệu ứng.
- Lập lịch: nếu một con đổi Speed hai lần trong cùng một lượt, game tính khoảng đã qua theo Speed sau lần đổi đầu; engine dùng Speed cuối lượt. Thứ tự hoà dựa trên quicksort của Lua 5.3. Chưa xác nhận máy khách dùng phiên bản Lua nào; với tối đa 6 phần tử, thuật toán của Lua 5.1 và 5.3 giống nhau.
- Lượt thêm (`queue`) của repo vẫn chen trước bộ lập lịch như cũ.
- `typeDamage`/`typeReduction` của repo được hiểu là WeaknessDamagePromote/Demote. Đây là diễn giải; ví dụ Eternamax −0,9 nay bị kẹp ở 0,5.
- Không trừ thủ trong cơ chế Mesprit của repo: giữ nguyên tham số `mespritTargetOffense`.
- Bản tính toán theo EffectConfig chưa được đối chiếu với trận thực trên máy chủ.

## Kiểm thử và baseline

- `game-core.mjs` đối chiếu 400 trận có Resonant Power với vết Lua của game (`resonance-parity.json`). `game-adapter.mjs` có 1 test Cộng hưởng (dấu, Né/Kháng bạo −500 mỗi nguồn, × 1,5 nhân dồn, pet CH miễn, tắt được) và 4 test đạo cụ (chỉ số %, uy lực theo loại công/hệ, gấp đôi khắc hệ, tăng/giảm sát thương phe ta, hồi máu, lỗi đầu vào; khiên Lustrous Orb, `20192`, độc ITEM-32 và thời gian chờ, Thần Tốc–T, Bảo Vệ–T, HealImprove); các test cơ chế Archaludon tắt Cộng hưởng để kiểm riêng Archaludon.
- `game-core.mjs` đối chiếu 400 trận có Pro (`pro-parity.json`). `game-adapter.mjs` có 4 test Pro: bảng ghép khớp catalog, mặc định tắt và không gắn trùng, Pro liên kết (Eternatus–Zacian, Zacian–Zamazenta), batch.
- `new-forms.mjs` có 13 test cho bốn dạng Cộng hưởng mới: thay hồ sơ, từng hiệu ứng mới, bốn Pro của Unova, hồ sơ cũ không bị ảnh hưởng.
- `game-adapter.mjs` có 1 test phe công: Đội B làm phe công cho kết quả bằng từng trận `runGameBattle(Đội B, Đội A)` với đạo cụ đổi khóa phe, khóa thống kê và replay giữ theo Đội A/Đội B, giá trị sai báo lỗi.
- `game-adapter.mjs` có 4 test nhánh Đột phá: 109 nhánh (gồm 17 nhánh Đặc tính) chạy được và kit chung không đổi; bảng hiệu ứng chữ áp đủ, buff chỉnh tại chỗ chỉ thuộc một pet, hiệu ứng thêm/bỏ kiểm tra trong trận; tỉ lệ P3/P4, hệ, hồi chiêu, thành phần tổng hợp và sát thương đòn đầu theo tỉ lệ uy lực; ghi chú batch và lỗi đầu vào.
- Đã sửa và đạt: `tests/*.mjs` (9 tệp sau khi gỡ Unified, gồm `game-core.mjs`, `game-adapter.mjs` và `league-support.mjs`), `python -m unittest`, typecheck, production build, `tests/browser.cjs`.
- Đã sinh lại: `reports/combat-phase3/necrozma-*.json`, `reports/combat-v3.4/EFFECTS.md`, `reports/combat-v4.0/opening-comparison.ndjson.gz`, `reports/archive/catalog/{experimental-ranking-v4,round-robin-v41,team-synergy-audit-v41}.json`.
- Lưu trữ: `unified-coverage-v35.mjs` và `unified-coverage-v36.mjs` đo công thức F₀/K, báo lỗi kèm hướng dẫn chạy tại commit `cfb9d11`. Các công cụ Unified khác (gồm `audit-combat-v41.mjs`, `phase3-necrozma-review.mjs`, `check-legacy-v40.sh`, `compare-unified-smoke.mjs`) đã gỡ, xem [Gỡ Unified](#gỡ-unified).

## Gỡ Unified

Engine Unified (`apps/web/app/research/unified/`, `4.1.0-live.3` và chẩn đoán `5.0.0-game-diagnostic`) đã gỡ. Mã, test và công cụ của nó còn đủ tại commit `b3c8026`.

- Kết quả của lõi game không đổi: lõi game không dùng mã của Unified. Giải 1v1 10 trận mỗi cặp (40.950 trận) cho bảng điểm giống hệt trước và sau khi gỡ.
- Phần dùng chung chuyển ra khỏi `unified/`: `research/equipment.ts` (danh mục đạo cụ/khuếch đại, kiểm tra build, kỹ thuật đạo cụ), `research/teams.ts` (đội mẫu), `research/game/game-profiles.ts` (hồ sơ game đã ghép; Hit/Dodge/CritX/Tness mặc định của pet chỉ có trong repo, trước đây qua `combatBaseline`), `research/league/` (lịch, checkpoint, bảng điểm, pool worker, Tối ưu đội hình, hiệp đồng). Khóa hồ sơ của checkpoint giữ giá trị `reference-v41` nên checkpoint đã lưu vẫn khớp.
- Hai hệ số chỉ có trong repo, `adaptability` (×1,2 cho kỹ năng cùng hệ) và `ice-field-origin` (×1,5 kỹ năng hệ Rồng), chỉ nằm trong Unified nên gỡ theo. Bốn hồ sơ mang chúng (Miraidon, Koraidon, Zacian, Unova-Kyurem) đều có trong game, nên lõi game vẫn tính theo dữ liệu game như trước.
- Hiệp đồng đội (`league/team-synergy.ts`) giữ lại: chỉ dùng để xếp phương án trong Tối ưu đội hình và hiển thị, không đi vào trận.
- Mục Mô phỏng chỉ còn lõi game. Bỏ ô chọn Lõi trận, nhánh Skill 3 kiểu Unified, nhật ký trace/ledger và so sánh hồ sơ cơ chế. Replay Unified đã lưu trên thiết bị vẫn xem được từng lượt và được ghi "Unified (engine đã gỡ, chỉ xem lại)".
- Pokédex, trang chủ và mục Độ bao phủ mô hình lấy độ bao phủ từ lõi game (`gameEligibility`, `gameCoverage`): 91/91 hồ sơ chạy được; kỹ năng cấp 50 ghi theo tên hồ sơ repo đã ghép, kỹ năng chưa ghép ghi theo mã game. Lõi game nạp động trong `storage.ts` nên `battle-kit.json` không vào gói tải đầu.
- Test gỡ cùng Unified: `unified.mjs`, `experimental.mjs`, `research-release.mjs`, `combat-schema.mjs`, `combat-expansion.mjs`, `equipment.mjs`, `round-robin.mjs`, `game-parity.mjs`, `game-schedule.mjs`. Hai test cuối đối chiếu hàm sát thương và bộ lập lịch của Unified với game; lõi game được đối chiếu nguyên trận bằng `game-core.mjs`. Fixture `damage-parity.json` và `schedule-parity.json` giữ nguyên trong `data/game/2024-09-14/`. Test hiệp đồng và kiểm tra build đạo cụ chuyển sang `league-support.mjs`; các test Unified trong `live-benchmark.mjs` và `solo-benchmark.mjs` được bỏ.
- Công cụ gỡ cùng Unified: `audit-combat-v41.mjs`, `audit-unified-v36.mjs`, `check-legacy-v40.sh`, `compare-unified-smoke.mjs`, `experimental-v40.mjs`, `game-evidence-v40.mjs`, `phase2-benchmark.mjs`, `phase2-coverage.mjs`, `phase3-audit.mjs`, `phase3-coverage.mjs`, `phase3-lint.mjs`, `phase3-necrozma.mjs`, `phase3-necrozma-review.mjs`, `phase3-parity.mjs`, `phase3-roster-review.mjs`, `research-release-v41.mjs`, `round-robin.mjs`, `team-synergy-audit.mjs`, `unified-coverage.mjs`, `unified-diagnostic.mjs`. Báo cáo chúng sinh ra trong `reports/` giữ nguyên làm lịch sử.
- CI: bỏ các bước của công cụ đã gỡ; danh sách `node --test` bỏ test Unified và thêm `league-support.mjs`, `game-core.mjs`, `game-adapter.mjs`.
