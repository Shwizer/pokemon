# Kiến trúc

Next.js xuất tĩnh bằng `output: "export"`. Ứng dụng đọc JSON v2.0 và tài liệu Markdown từ cùng máy chủ tĩnh.

| Vị trí | Trách nhiệm |
|---|---|
| `data/source/` | Tài liệu nguyên byte, gồm bản nền lịch sử v1.8 và nguồn trang bị |
| `tools/` | Đọc bảng nền, bảng đột phá và phụ lục PvP, xuất dữ liệu tĩnh |
| `apps/web/public/catalog/` | Bản xuất sử dụng trên hosting tĩnh |
| `apps/web/app/storage.ts` | Tải catalog, lưu đội hình, checkpoint, nhánh đã chọn và replay bằng IndexedDB |
| `apps/web/app/research/unified/` | Unified Battle và worker chi tiết |
| `apps/web/app/research/game/` | Lõi trận theo game (TS port), adapter hồ sơ → pet, đạo cụ, nhánh Đột phá, trận giải |
| `apps/web/app/research/league/` | Lịch, checkpoint, bảng điểm, pool worker của Benchmark và Tối ưu đội hình, hiệp đồng đội |
| `apps/web/app/research/equipment.ts`, `teams.ts` | Danh mục đạo cụ/khuếch đại và kiểm tra build; đội mẫu |
| `reports/archive/catalog/` | JSON benchmark lịch sử phục vụ công cụ nhà phát triển |
| `tests/` | Kiểm tra nguồn, engine và luồng trình duyệt |

Nhánh đột phá liên kết với ID của dạng và ô kỹ năng. Bảng giữ vị trí nhánh gốc, kể cả khi nhánh 1 trống. Xác nhận muộn hơn được dẫn riêng và có ưu tiên trước mô tả chép từ ảnh. Lựa chọn nhánh lưu theo từng ô.

Chế độ chi tiết lưu từng sự kiện trận 3v3. Chế độ benchmark chạy cùng Battle, chỉ trả thống kê theo batch. Mỗi batch được cộng và đánh dấu hoàn thành trong một giao dịch IndexedDB. Tổng hợp ranking và ma trận khi đủ số trận cho mọi cặp. Đội hình và checkpoint gắn với dữ liệu hiện hành và phiên bản engine. [Báo cáo triển khai](reports/combat-live/REPORT.md)
