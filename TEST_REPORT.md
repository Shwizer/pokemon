# Kiểm thử v0.2.0

| Kiểm tra | Kết quả |
|---|---|
| Kiểm thử Python cho dữ liệu | 6/6 đạt. Đối chiếu nguyên byte hai tệp và vị trí nguồn, 92 hồ sơ, 18 hồ sơ đột phá, 109 nhánh, BST và các xác nhận ưu tiên |
| Kiểm thử engine TypeScript bằng Node | 4/4 đạt. Luật ghép đội, lớp sát thương, giữ seed tái lập, giới hạn batch và optimizer |
| npm ci, kiểm tra kiểu, next build --webpack | Đạt. Build xuất HTML, JSON, Markdown và JavaScript của worker ra `out/` |
| Docker Compose web tĩnh | Build, khởi động, phục vụ catalog đúng byte và kiểm thử Chromium đạt |
| Chromium trên output tĩnh | Đạt. Chặn toàn bộ đường dẫn API. Kiểm tra tra cứu alias, chọn nhánh và tải lại, xác nhận ưu tiên, luật ghép đội, Strict bị chặn, mô phỏng 3v3, replay qua tải lại, optimizer, benchmark cũ, ghi chú audit, giao diện di động và chế độ sáng |
| Nhập replay v1.8 | Đạt. Nhập 2 replay từ bản sao lưu và lần nhập thứ hai thêm 0 mục |
| Benchmark CLI | Chạy 900 trận nghiên cứu với 3 hệ số và 3 cặp. Thống kê cũ ở mục 19 giữ ở trạng thái lịch sử |

Lúc test tệp tĩnh, các tiến trình FastAPI và PostgreSQL cũ đã dừng. Bản sao lưu v1.8 và volume gốc được giữ.

```bash
python -m unittest discover -s tests -v
node --test tests/engine.mjs
npm --prefix apps/web run typecheck
npm --prefix apps/web run build
node tools/benchmark.mjs --count 100 --seed 1000
```

Để chạy `tests/browser.cjs`, cần Playwright và Chromium. Đặt `LAB_URL` trỏ vào ứng dụng đang chạy. Có thể đặt `NODE_PATH`, `CHROMIUM_PATH` và `LEGACY_REPLAYS` khi dùng các tệp có sẵn trong môi trường kiểm thử.
