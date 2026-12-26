# Changelog

## game-core-2024-09-14.10

- Bốn hồ sơ chuyển sang dạng Cộng hưởng mới theo ảnh trong game 26/12/2026: Necrozma Nhật thực (1054), Nguyệt thực (1054), Ultra Necrozma (1221, trước là Mega Necrozma), Unova Kyurem (1167). Bản cũ không hiện nữa, dữ liệu gốc giữ nguyên. [Dạng Cộng hưởng mới](reports/combat-game-2024-09-14/REPORT.md#dạng-cộng-hưởng-mới-26122026)
- Đặc tính, phần thưởng của chiêu và Nộ, cùng 4 Pro của Unova chạy trong lõi. Mô phỏng có ô chọn Pro 4 khi đội có Unova Kyurem và Pro đang bật.
- Baseline sinh lại với hồ sơ hiện hành. Đội và benchmark đã lưu trong trình duyệt hết hiệu lực, cần chạy lại.

## game-core-2024-09-14.9

- Pro của hồ sơ chạy bằng kỹ năng PRO của game, cấp 1. Mặc định tắt, bật ở mục Mô phỏng. 233/249 mục Pro ghép được; 16 mục không có trong client thì không chạy và được ghi chú. [Pro theo game](reports/combat-game-2024-09-14/REPORT.md#pro-theo-game)
- Sửa lỗi: lõi truyền id 0 cho mọi pet nên hiệu ứng nhắm đích danh một con không chạy (9 hồ sơ, gồm Zacian, Zamazenta, Koraidon, Miraidon, Zygarde). Baseline đổi nhẹ. [Id pet trong trận](reports/combat-game-2024-09-14/REPORT.md#id-pet-trong-trận-sửa-ở-9)
- Dựng lại bốn bộ đối chiếu với id thật: 1.963/2.000, Resonant Power 396/400, đạo cụ 392/400, Pro 396/400 trận khớp từng dòng; còn lại chỉ khác thứ tự băm.

## game-core-2024-09-14.8

- Catalog: sửa bộ đọc hồ sơ nền, lấy lại 12 chiêu bị gộp, 5 dòng Pro bị cắt, hệ Đá ghi là "Nham" và nhãn Nộ của 13 hồ sơ. [Kiểm toán](DATA_AUDIT.md#sửa-bộ-đọc-hồ-sơ-nền)
- Đột phá: Dark Mewtwo X Skill 2 ×1,125 (trước ×1,2857), Skill 3 ×1,1429 (trước ×1).
- Đạo cụ: ITEM-39 thêm Powered Core II (`61614`); PRO của ITEM-20 và ITEM-32 dùng kỹ năng PRO của game. 400 trận có đạo cụ đối chiếu lại với mã Lua của game: 392 khớp từng dòng, 8 khác thứ tự băm.
- Tên kỹ năng: 4 ô chủ động và Nộ của mọi pet hiện tên theo hồ sơ thay cho mã game.
- Kết quả baseline 1v1 và 3v3 không đổi.

## game-core-2024-09-14.7 · gỡ Unified

- Gỡ engine Unified (`4.1.0-live.3`, chẩn đoán `5.0.0-game-diagnostic`), hai hệ số chỉ có trong repo (`adaptability`, `ice-field-origin`), các test và công cụ chỉ phục vụ Unified. Lõi trận theo game là engine duy nhất của Mô phỏng, Benchmark và Tối ưu đội hình. Mã cũ còn tại commit `b3c8026`. [Gỡ Unified](reports/combat-game-2024-09-14/REPORT.md#gỡ-unified)

## 4.1.0-live.3

- Chuyển 18 bộ tham chiếu sang schema đã validate và registry dùng chung. Tái lập 360 trận theo trace và 30.000 trận đối chứng.
- Thêm một phần nội tại/PRO cho 73 dạng và 12 ô chủ động của 8 dạng. Benchmark chính yêu cầu Level 2.
- Kiểm toán Necrozma theo trace và ghim runner Playwright Ubuntu 24.04 LTS. [Báo cáo Phase 3](reports/combat-phase3/REPORT.md)

## 4.1.0-live.2

- Thêm Deoxys CH vào Unified Live và công bố bảng coverage theo từng hồ sơ. Thêm build đạo cụ, khuếch đại và hai ô kỹ năng ACT đã đủ dữ liệu cơ sở. Tách Bền, Kháng bạo và Né bạo.
- AI xét khả năng trúng, kết liễu, Nộ, khóa chiêu, hồi phục và hiệp đồng đã thực thi. Tối ưu dùng sàng lọc 4 seed và đối chứng 32 seed trước sáu đội cố định, có đảo phe.
- Thêm chế độ giải tùy chỉnh. Checkpoint gắn với build, chính sách, phiên bản dữ liệu và chế độ. [Phạm vi, kiểm thử và benchmark](reports/combat-phase2/REPORT.md)

## 4.1.0-live.1

- Hợp nhất mô phỏng chi tiết, tối ưu và benchmark vào Unified. Thêm điều kiện theo Speed thực chiến để cân bằng quyền hòa Speed mở màn.
- Thêm vòng tròn sống với Worker Pool, checkpoint IndexedDB, bảng điểm và ma trận đối đầu. Giữ mặc định 1.000 trận mỗi cặp và dùng kết quả sau khi đủ trận.
- Tinh giản web còn bốn phân hệ. Chuyển bảng tính sẵn ra khỏi static export và giữ bộ hồi quy tại kho lưu trữ. [Báo cáo, coverage và hiệu năng](reports/combat-live/REPORT.md)

## 3.6.0-diagnostic

- Sửa buff trước đòn bị đặt nhầm nhánh, xử lý một lượt kế tiếp của Void, tách hồi chiêu nội tại và kỹ năng chủ động, sửa phong ấn/Photon/thanh tẩy.
- Kiểm thử chi phí Nộ, trường hợp HP và kết thúc trận. Tái lập đầy đủ v3.4/v3.5, truy vết 24 wipe và chạy hồi quy 270/27.000 ở v3.6.
- Giữ Ranking và Global Sweep khóa khi còn dữ liệu chưa xác minh. [Changelog chi tiết](reports/combat-v3.6/CHANGELOG.md)

## 3.5.0-diagnostic

- Tiếp tục engine v3.4 trong Battle Simulator, thêm Chính xác/Né đối chứng, trạng thái né theo nguồn và ưu tiên sân mới nhất cho thừa số chồng lấn.
- Sửa vị trí nhận Hàm Quang, bảo vệ theo hiệp, kế thừa từng vua Galar và hiệu ứng chi tiết đã xác định của Unova, Mesprit và Steel Beam.
- Thêm ledger có event ID, snapshot và thừa số sát thương. Đóng băng v3.4, tái lập 270 trận, truy vết đủ 24 first-wipe, và so sánh với smoke v3.5 theo đúng cấu hình cũ.
- Kiểm toán 68 mã thành 195 quy tắc nguyên tử và cập nhật trạng thái nghiệm thu. Ranking và global sweep vẫn khóa. [Báo cáo v3.5](reports/combat-v3.5/REPORT.md)

## 3.4.0-diagnostic

- Tích hợp Unified Mechanics vào Battle Simulator và Web Worker cho sáu đội 3v3, giữ replay IndexedDB và catalog tĩnh.
- Tách Base, Initial và Current Battle Stats. Chuyển đổi cộng phẳng theo Current, snapshot Unova sau Overclocking, scheduler 10.000 và ledger theo nguồn.
- Đối chiếu Alpha 2, Alpha 3, Galar Audit và Galar Opening Audit. Lưu checkpoint Alpha 2 bằng ZIP nguyên trạng và tái lập cả hai CSV.
- Bổ sung [coverage 68 mã](reports/combat-v3.4/COVERAGE.md), [giả định](ASSUMPTIONS.md), test, trace và báo cáo smoke. Cổng ranking và Team Optimizer v3.4 đóng trong thời gian nghiệm thu. Benchmark roster-1.0 vẫn truy cập được trong mục lưu trữ.

## 0.3.0

- Tích hợp phụ lục PvP v2.0 với 68 mã tra cứu có dẫn nguồn, ba dạng Necrozma cập nhật và sáu đội tham chiếu.
- Thực thi P1 và G8 trong Research, giữ ghi chú kiểm toán v1.9.
- Bỏ Arceus Sáng Thế Bá Chủ Dynamax khỏi danh sách và thêm xếp hạng 31 đội theo benchmark Research toàn danh sách.

## 0.2.0

- Cập nhật hồ sơ nền v1.9 và Đột phá v1.0. Thêm 109 nhánh cùng xác nhận ưu tiên và truy xuất nguồn.
- Áp dụng luật phân đội 3v3 hiện hành. Giữ benchmark lịch sử.
- Xuất web tĩnh, chuyển tính toán sang Web Worker và dữ liệu cá nhân sang IndexedDB. Thêm nhập replay v1.8.

## 0.1.0

- Nhập tài liệu v1.8 vào PostgreSQL, thông tin nguồn theo dòng và đối chiếu BST.
- Khởi tạo giao diện Pokédex, so sánh, phân tích có điều kiện, đội tham chiếu, wiki, kiểm toán và lịch sử.
- Thêm nghiên cứu 1v1, 2v2, 3v3, worker, replay, optimizer có giới hạn và benchmark lịch sử.
