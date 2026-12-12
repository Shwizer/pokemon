# Giả định của Combat Engine

Các mục dưới đây ghi giả định của engine Unified, nay đã gỡ khỏi Lab và giữ làm lịch sử. Giả định của lõi trận theo game nằm trong [báo cáo lõi game](reports/combat-game-2024-09-14/REPORT.md).

## Unified Live Phase 2

Benchmark giữ F₀ = 150, r = 25%, k = 7/15 và tính từ chỉ số thực chiến. Build mặc định trống. Build đạo cụ ghi theo thành viên, đạo cụ và khuếch đại. Hiệu ứng trang bị theo lượt dùng đồng hồ cá nhân Unified. Chỉ số phẳng kèm Truyền chờ công thức quy đổi. Hàm Quang dùng trường Bền riêng và còn thiếu công thức giảm sát thương bạo. Các tham số và giả định theo từng mã nằm trong [bảng cơ chế Phase 2](reports/combat-phase2/MECHANICS.md).

## Cập nhật v3.6 diagnostic

- Hồ sơ xác nhận Void cho lượt kế tiếp khi kết liễu mục tiêu có dấu. v3.6 xếp đúng một lượt kế tiếp cho cast và giữ mô hình chuyển dấu lúc KO. Công cụ kiểm toán so với phương án chuyển dấu sau cast vì dữ liệu game chưa phân biệt hai thời điểm.
- G10, P2, GA7 được ghi là mô hình trong ma trận. Không có công thức game để thay các hệ số đang dùng. Quy tắc làm tròn, thời điểm ưu tiên một số phản ứng đồng thời, và cách cộng dồn Chính xác/Né/Bền của Resonant tiếp tục cần dữ kiện.
- Hồi quy 27.000 dùng các cấu hình 3v3 đã định nghĩa với seed 0–99. Cổng ranking và global sweep vẫn khóa. [Báo cáo v3.6](reports/combat-v3.6/REPORT.md)

## Cập nhật v3.5 diagnostic

- Giữ F₀=150, r=25%, k=7/15. Battle Stats giữ đơn vị riêng với từng K_scale. Các khoản vĩnh viễn từ snapshot Current vẫn cộng phẳng đúng một lần. Ledger v3.5 ghi cả giá trị mốc và tỷ lệ.
- Mặc định v3.5 chỉ chặn theo trạng thái né đặc biệt có nguồn và tôn trọng ngoại lệ theo từng chiêu. Đòn thường chưa có số game ghi `unquantified` và không tiêu RNG riêng. Đối chứng tùy chọn `accuracy` dùng `clamp(accuracy − evasion, 0, 1)` từ cấu hình caller. Áp roll một lần cho mỗi đích trước Hộ Vệ. “Chính xác 100%” ở Sacred Sword là số cơ sở khác với “luôn trúng”. Giảm Né/Bền từ Resonant chưa có thuật toán do thiếu quy tắc gộp.
- Đối với Eternamax và Neuroforce, các khoản tăng ST hoặc uy lực được xem là chồng lấn trong cùng nhóm sân. Hai thủ dùng nhóm độc lập theo stat. Chọn khoản còn hiệu lực được gắn/làm mới gần đây nhất và giữ các trường đang bị che để hồi phục hiệu lực của chúng nếu phù hợp. Giảm khắc hệ và tuyết được giữ riêng. Điều kiện hệ của người nhận dùng tại thời điểm cấp sân.
- Áp mốc Steel Beam 50% DEF Current trước tính damage trong một hiệp. Đích miễn giảm stat không mất DEF. Tương tác cướp stat với phản, cách refresh nhiều lần, các nguồn không có thời hạn và thứ tự nhiều debuff đồng thời vẫn cần xác nhận.
- Ngủ thường giảm một hiệp cho mỗi đích khi cast tiếp xúc thành công, kể cả đi vào khiên. Chiêu đánh mà giữ ngủ có cờ riêng. Afterglow và Safeguard dùng cửa sổ không chết theo hiệp, khác với bất tử một lần của To Ashes. Cửa sổ hiệp đầu Ho-Oh được cấp lúc mở trận. Số lần/lớp hồi sinh độc lập theo hồ sơ.
- Tách sát thương đầu vào khỏi HP thực mất. Vẫn giữ dời dấu Ultimate Being ngay khi đích KO và trước phần xử lý kế tiếp. Thời điểm chuyển dấu trong cùng AOE cần replay game để xác nhận. Giữ lựa chọn AI, chất lượng nguồn và toàn bộ cấu hình hồi quy cho smoke.
- Danh mục chi tiết, kiểm toán dấu/Nộ và các blocker nằm trong [EFFECTS.md](reports/combat-v3.5/EFFECTS.md), [DAMAGE_AUDIT.md](reports/combat-v3.5/DAMAGE_AUDIT.md) và [ACCEPTANCE.md](reports/combat-v3.5/ACCEPTANCE.md).

## Ghi chép từ v3.4 diagnostic

## Nguồn và mức độ xác nhận

Áp dụng yêu cầu bàn giao hiện hành trước, rồi PvP v2.0, mục 30 hồ sơ nền và mục 20–22 hồ sơ đột phá, mô tả gốc còn hiệu lực và cuối cùng là giả định mô hình. Catalog v2.0 hiện hành có 91 mục chơi được sau khi loại Arceus BC Dynamax khỏi danh sách. Sáu đội diagnostic dùng đúng 17 hồ sơ hiện hành. Bảng [coverage](reports/combat-v3.4/COVERAGE.md) ghi mã, dòng nguồn, hàm, test và phần chưa kiểm chứng. Ba tài liệu nguồn trong repository giữ nguyên.

| Mức | Áp dụng |
| --- | --- |
| Xác nhận | Tỷ lệ 36%/50%/25% chuyển đổi, V3.4 chọn snapshot không hồi tố, quy tắc KO, điều kiện kế thừa, hệ số/miễn Resonant, riêng N1 đã áp +20% vào catalog. |
| Diễn giải triển khai | Buff thuộc tính theo % cộng trên Initial, chuyển đổi và kế thừa cộng phẳng vào Current. Nguồn độc lập nhân hệ số sát thương. Một hiệp nhận ở mở màn còn hiệu lực đến đầu lượt thứ hai của người nhận. Phản xạ debuff kiểm tra đích phản, sau đó là miễn của nguồn. |
| Giả định mô hình | Công thức F₀/r/k, công hiệu dụng P2/GA7, G4 40%, G6 nội suy Nộ, policy AI, một số thời điểm/hệ số còn thiếu. |

## Cấu hình nghiên cứu

- F₀ = 150 và r = 25%, từ đó suy ra k = 7/15. K_scale mặc định 1 cho từng chỉ số, chỉ đổi đơn vị. K_breakthrough mặc định 1 và tăng sức mạnh nếu thay giá trị. HP hiện tại và maxHP là hai đại lượng riêng. Các công thức sát thương, chuyển đổi và scheduler đưa chỉ số về đơn vị chung.
- Mặc định ngẫu nhiên có seed, hòa thời điểm 10.000 chọn ngẫu nhiên. Chế độ đối chứng có tie cố định, tắt crit, tắt Dragon Royale/Speed Smashing mở màn, bật Smashing Blade kế thừa và so snapshot Current mặc định với snapshot Initial hoặc cách nhân khoản chuyển đổi với buff mở màn của lịch sử.
- Thời hạn +25% DAM/CRIT của Cosmic Power tạm là 2 hiệp. Một kỹ năng tấn công được cast chỉ đếm một lần cho Cosmic, kể cả nhiều mục tiêu hoặc bị Hộ Vệ chặn. Lượt bị khống chế và kỹ năng hỗ trợ không đếm.
- Sức công hiệu dụng tạm dùng DAM + 0,5 × DEF của Koraidon, DAM + 0,25 × DEF + 0,25 × ARM của Zamazenta. Công đòn Drain của Mesprit tạm dùng 0,5 × (DAM + CRIT) của mục tiêu tại lúc tính. Nhánh Flash Cannon tự trừ lượng HP thực mất trên đích và xử lý như phí HP. Tụ Quang kích hoạt theo HP thực mất cho từng thành phần trong khoảng từ lúc bật tới trước lượt Archaludon tiếp theo. Firm cộng tăng tốc/tấn công trước lượt của đồng minh Rồng khác và làm mới buff thủ độc lập sau cast địch.
- Kháng bạo thông thường sử dụng điểm phần trăm, cộng từ nguồn dương/trừ giảm rồi chặn xác suất ở [0,1]. Overclocking +80% được diễn giải là +80 điểm phần trăm xác suất và nhân 1,8 hệ số đòn bạo kích. Phần giảm Kháng bạo và Né của Resonant được ghi nhận trong coverage, chưa tính vì thiếu quy tắc gộp. Phần tăng ST Resonant vẫn hoạt động khi có chủ chết và bỏ qua đích CH.
- Kiểm tra U4 ở đầu hiệp thứ tư của từng Black/White. N2 nhân hai lớp giảm ST 15% và hai lớp giảm phần khắc hệ 25%. Người nhận có khiên bảo vệ còn hiệu lực giữ khiên đó nếu nhận khiên thường. Sau một hit làm chết và hồi sinh, các thành phần tiếp theo trong cùng pha sát thương dừng. Guard bắt đầu từ hiệu ứng nguồn đã triển khai.
- Ho-Oh dùng Afterglow 1, Aeroblast 2, Safeguard nền, Flamethrower 1 và Sacred Fire 2. Zygarde dùng Thousand Arrows 1, Thousand Waves 1, Glare 2, Core Enforcer 1 và Aura Break nền. Tệp summary ghi ID kỹ năng thực thi. Các nhánh lưu trong Pokédex là lựa chọn tra cứu của người dùng.
- Aggressive ưu tiên sát thương dự kiến; Tactical cộng điểm cho hỗ trợ, kết liễu và cân nhắc chi phí HP của Mesprit; Random chọn trong các tùy chọn hợp lệ. Seed đảo bên dùng lại với policy đi theo đội. Seed giống nhau hỗ trợ so sánh cặp; khi cấu trúc cast khác, các luồng RNG có thể tách.
- Galar mở màn dùng dữ kiện định tính để so trace. Chưa có replay/dữ liệu đầu tư để đo MAE, độ lệch tương đối hay tần suất ngoài game.

## Những phần còn cần giải quyết

Ưu tiên độ chính xác và phạm vi nguồn cho cả sáu đội. Xem [coverage](reports/combat-v3.4/COVERAGE.md) và [danh mục kỹ năng/nội tại](reports/combat-v3.4/EFFECTS.md).

| Nhóm | Phần cần giải quyết |
| --- | --- |
| Chung | Mô hình Chính xác/Né/ẩn thân, miễn và xuyên né theo chiêu, ngủ bị đánh giảm hiệp, ưu tiên sân cùng tồn tại, và toàn bộ quy tắc thao tác cướp/giải trừ. |
| Paldea | Dragon Blast/Dragon Flame thiếu dữ liệu. Cướp DEF/ST, ngoại lệ Spotlight/Tụ Quang, tương tác tự nhận ST Flash còn cần kiểm thử riêng. |
| Zygarde | Xác nhận cơ chế né và Levitate, thời hạn mỗi tầng Bind khi nhiều nguồn, xóa tích lực từ Core Enforcer. |
| Unova | Bổ sung đúng điều kiện miễn Băng/Tê liệt, sân/nội tại Teravolt/Turboblaze, khóa và tăng cường theo cặp ở từng kỹ năng Black/White. |
| Galar | Beast Slash/Beast Blast thiếu dữ liệu. Cần ma trận scope khi thay thành viên, cướp DEF của Steel Beam, buff theo danh tính, các trigger hành động của hai vua và hồi phục khi Dynamax Mystery xuống ngưỡng HP. |
| Arceus | Hiệu ứng chuyên biệt của Mesprit, mô hình dấu/Cháy và thời hạn hồi sinh Afterglow, công tăng theo HP thấp của Sacred Fire. Kiểm tra độc lập thứ tự buff/dấu với phép ngắt khiên và bất tử. |
| Necrozma | Kết hợp sân với Neuroforce, tương tác riêng các chiêu ngoài Photon, tỷ lệ/điều kiện phần thêm Moongeist Beam và kiểm thử cooldown Bờm/Cánh. |
