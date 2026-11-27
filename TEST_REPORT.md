# Kiểm thử triển khai 0.1.0

| Kiểm tra | Kết quả |
|---|---|
| Đối chiếu file upload và export Markdown theo byte | Pass, SHA-256 trùng |
| Dry-run và import PostgreSQL | Pass, 29 mục, 92 hồ sơ, 735 mục kỹ năng, 92 vấn đề |
| Import lại cùng nguồn | Pass, bỏ qua lần ghi thứ hai |
| Unit tests | 11/11 pass |
| TypeScript | Pass |
| Next.js production build | Pass |
| Startup bằng scripts | Pass, Web chuyển tiếp FastAPI health thành công |
| Lô worker | 100/100 trận, lưu replay 8 sự kiện cho seed đầu, Strict trả 422 |
| Docker Compose | Pass, build với CA proxy tin cậy, database mới, import thành công, API health và worker hoạt động |
| API trên stack Docker Compose | Pass, JSON/CSV/Markdown, Strict, lô 50 trận, token quản trị, kiểm tra revision và lịch sử |
| Trình duyệt Chromium | Pass, alias, chi tiết skill, Strict, batch, bước replay, optimizer, benchmark v1.7, mobile và light mode |

## Benchmark mới

Chạy `.venv/bin/python -m packages.combat_engine.benchmark --count 100 --seed 1000`. Tổng 900 trận với Paldea, Unova và Necrozma, ba cặp, hệ số 0,4 / 0,6 / 0,9, đảo thứ tự phe theo trận. Cả ba kịch bản đều cho cùng số đếm 100–0 cho Paldea trước Unova, Paldea trước Necrozma và Unova trước Necrozma; không có hòa. Thời gian quan sát 0,16 giây. Mô hình thiếu nhiều nội tại và tương tác, vì vậy các số đếm chỉ xác nhận tính lặp lại trong tập giả định này.

Benchmark v1.7 của nguồn không chạy lại vì checkout thiếu mã, CSV và log gốc. Xếp hạng đội hình đọc các dòng thống kê lịch sử trực tiếp từ mục 19.

## Lệnh kiểm chứng

```bash
.venv/bin/python -m unittest discover -s tests -v
npm --prefix apps/web run typecheck
npm --prefix apps/web run build
LAB_URL=http://127.0.0.1:3000 python tests/api_smoke.py
```

Browser test cần package Playwright và Chromium. Chạy `node tests/browser.cjs` với `LAB_URL` trỏ vào stack đang chạy. Có thể cấu hình `NODE_PATH` và `CHROMIUM_PATH` khi môi trường cung cấp chúng sẵn. API smoke tạo lần chạy nghiên cứu trong DB được trỏ tới. Đặt `POKELAND_ADMIN_TOKEN` chỉ khi chạy thử trên DB tách riêng để kiểm tra luồng ghi lịch sử.
