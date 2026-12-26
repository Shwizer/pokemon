# Trạng thái Live Combat Benchmark

Logic chung của engine nay theo game (bản Lua 2024-09-14). Phần sau là mốc trước khi thay luật. Xem [báo cáo game-2024-09-14](reports/combat-game-2024-09-14/REPORT.md). Kiểm toán công thức F₀/K chạy tại commit `cfb9d11`.

Mục Mô phỏng dùng lõi trận theo game `game-core-2024-09-14.10` cho cả 91 hồ sơ: AI và kỹ năng của game, chỉ số vào trận = chỉ số gốc hồ sơ × Đột phá k (người dùng nhập) × U, nhánh Đột phá chọn được cho 18 hồ sơ, gồm ô Đặc tính và hiệu ứng chữ theo bảng đối chiếu ([Nhánh Đột phá](reports/combat-game-2024-09-14/REPORT.md#nhánh-đột-phá)), Cộng hưởng (mặc định bật) theo kỹ năng Resonant Power của game, đạo cụ có bản trùng trong client theo kỹ năng đạo cụ của game, còn lại theo luật repo ([Đạo cụ theo game](reports/combat-game-2024-09-14/REPORT.md#đạo-cụ-theo-game)); Pro của hồ sơ theo kỹ năng PRO của game, mặc định tắt ([Pro theo game](reports/combat-game-2024-09-14/REPORT.md#pro-theo-game)); Archaludon theo repo. Xem [Nối vào Lab](reports/combat-game-2024-09-14/REPORT.md#nối-vào-lab) và [baseline](reports/combat-game-2024-09-14/BASELINE.md). Benchmark & Ranking (vòng tròn 3v3 và 1v1, 91 hồ sơ) và Tối ưu đội hình cũng chạy trong lõi game ([Benchmark, vòng tròn và Tối ưu đội hình](reports/combat-game-2024-09-14/REPORT.md#benchmark-vòng-tròn-và-tối-ưu-đội-hình)). Engine Unified (4.1.0-live.3 và chẩn đoán 5.0.0-game-diagnostic) đã gỡ cùng hai hệ số chỉ có trong repo (`adaptability` ×1,2, `ice-field-origin` ×1,5) và các test, công cụ chỉ phục vụ Unified; mã còn đủ trong lịch sử git tại commit `b3c8026`. Replay Unified đã lưu trên thiết bị vẫn xem lại được. Bảng điểm và ma trận được tính trên thiết bị sau khi hoàn thành benchmark.

| Phạm vi | Kết quả |
|---|---|
| Hồ sơ nền | 91 mục hiện hành từ nền v1.9, gồm Arceus Sáng Thế Cộng hưởng Dynamax |
| Hồ sơ Đột phá | v1.0, 18 dạng, 109 nhánh, truy xuất nguồn |
| Dạng mới 26/12/2026 | Bốn dạng Cộng hưởng thay bản cũ: Necrozma Nhật thực, Nguyệt thực, Ultra Necrozma, Unova Kyurem. [Chi tiết](reports/combat-game-2024-09-14/REPORT.md#dạng-cộng-hưởng-mới-26122026) |
| PvP v2.0 | Tra cứu 68 mã theo nguồn. Cập nhật ba dạng Necrozma và sáu đội tham chiếu |
| Web | Tĩnh, nguồn JSON và Markdown, bộ tính chạy trên trình duyệt |
| Lưu trữ | Nhánh, duyệt và replay theo thiết bị. Có nhập replay tương thích v1.8 |
| Mô phỏng | Lõi trận theo game cho 91/91 hồ sơ: 90 theo kit game, Archaludon theo hồ sơ repo. Phân cấp Level 0/1/2 thuộc engine Unified đã gỡ |
| Xếp hạng | Benchmark & Ranking trong lõi game: vòng tròn 3v3 theo các đội đã chốt và 1v1 toàn roster, mặc định 1.000 trận/cặp. Pool và IndexedDB hỗ trợ khôi phục |
| Tối ưu | Sàng lọc 4 seed và đối chứng 32 seed có đảo phe, khóa thành viên và khóa đội, toàn roster đủ điều kiện hoặc giải tùy chỉnh |
| Build | Đạo cụ và khuếch đại tùy chọn. 11 đạo cụ và 3 khuếch đại có bản trùng trong client chạy theo kỹ năng game, còn lại theo luật repo. Cơ chế còn thiếu định lượng được ghi theo mã |
| Lịch sử | Benchmark cũ nằm ngoài static export. Báo cáo cũ giữ trong `reports/`; engine Unified cùng test và công cụ của nó còn tại commit `b3c8026` |

Xem [báo cáo lõi game](reports/combat-game-2024-09-14/REPORT.md), [baseline](reports/combat-game-2024-09-14/BASELINE.md) và [hướng dẫn triển khai](DEPLOYMENT.md). Báo cáo Unified cũ: [v3.6](reports/combat-v3.6/REPORT.md), [coverage v3.6](reports/combat-v3.6/COVERAGE.md).
