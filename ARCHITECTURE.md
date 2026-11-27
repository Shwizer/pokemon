# Kiến trúc

Next.js xuất tĩnh bằng `output: "export"`. Ứng dụng đọc JSON v1.9 và hai tài liệu Markdown từ cùng máy chủ tĩnh.

| Vị trí | Trách nhiệm |
|---|---|
| `data/source/` | Ba tài liệu nguyên byte, gồm bản nền lịch sử v1.8 |
| `tools/` | Đọc bảng nền và bảng đột phá, nhập xác nhận, xuất dữ liệu tĩnh |
| `apps/web/public/catalog/` | Bản xuất sử dụng trên hosting tĩnh |
| `apps/web/app/storage.ts` | IndexedDB, tải catalog, lưu nhánh, audit và replay |
| `apps/web/app/research/` | Engine TypeScript và Web Worker |
| `tests/` | Kiểm tra nguồn, engine và luồng trình duyệt |

Nhánh đột phá liên kết với ID của dạng và ô kỹ năng. Bảng giữ vị trí nhánh gốc, kể cả khi nhánh 1 trống. Xác nhận muộn hơn được dẫn riêng và có ưu tiên trước mô tả chép từ ảnh. Lựa chọn nhánh lưu theo từng ô.

Mỗi lần duyệt cập nhật trạng thái và lịch sử trong một giao dịch IndexedDB có kiểm tra revision. Mô phỏng theo lô tối đa 1.000 trận, có hủy worker và lưu một replay mẫu theo lần chạy. Đồng bộ nhiều thiết bị nằm ngoài kiến trúc web tĩnh hiện tại.
