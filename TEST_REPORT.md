# Kiểm thử

Kiểm thử engine game-2024-09-14: 10 tệp `tests/*.mjs`, 77 test (gồm `new-forms.mjs`: 13 test của bốn dạng Cộng hưởng mới; `game-adapter.mjs`: 91/91 hồ sơ chạy trong lõi game, 600 trận hỗn hợp có Archaludon, từng cơ chế của Archaludon, kết quả batch, chọn phe công, Đột phá k, 109 nhánh Đột phá (gồm Đặc tính) và bảng hiệu ứng chữ kiểm tra trong trận, Cộng hưởng, đạo cụ theo game và theo luật repo (khiên Lustrous Orb, PRO và độc của ITEM-32, Thần Tốc–T, Bảo Vệ–T); `game-core.mjs`: 2.000 trận nguyên vẹn của lõi trận TS khớp vết của game, 40 trong số đó khớp đến nhóm Result game duyệt theo địa chỉ bộ nhớ, 400 trận có Resonant Power khớp vết của game, 4 trong số đó khớp đến nhóm Result như trên, và 400 trận có kỹ năng đạo cụ của game khớp vết của game, 8 trong số đó khớp đến nhóm Result như trên), `python -m unittest`, typecheck và build đạt. Các baseline đã sinh lại và các công cụ lưu trữ được liệt kê trong [báo cáo](reports/combat-game-2024-09-14/REPORT.md#kiểm-thử-và-baseline). Test so sánh tỉ lệ sát thương có sai số ±1 vì game lấy phần nguyên. `damageFloat:"off"` tắt dao động khi đối chứng. `live-benchmark.mjs` và `solo-benchmark.mjs`: giải 3v3/1v1 và Tối ưu đội hình chạy trong lõi game (roster 91, 31 đội, trận giải trùng `runGameBattle`, không hòa, cân bằng đảo phe, checkpoint Unified hết hiệu lực); `league-support.mjs`: hiệp đồng đội mẫu và kiểm tra build đạo cụ. Engine Unified và test của nó đã gỡ ([Gỡ Unified](reports/combat-game-2024-09-14/REPORT.md#gỡ-unified)). `tests/browser.cjs` chạy Tối ưu đội hình và benchmark 9.300 trận lõi game (tạm dừng, tải lại, 1 và 2 worker, fallback một worker), giải 1v1 8.190 trận, giải tùy chỉnh có đạo cụ, 50 trận Mô phỏng bằng lõi game, 5 trận với Đội B làm phe công và 5 trận có đạo cụ rồi xem replay. Bước chờ nhãn "Sắp xếp" của Pokédex từng lỗi vì nhãn bọc cả ô chọn (tên truy cập gồm chữ các lựa chọn); ô chọn nay có `aria-label="Sắp xếp"` và toàn bộ `tests/browser.cjs` chạy đạt trên bản build tĩnh sau khi gỡ Unified. Baseline lõi game kiểm tra bằng `node tools/game-core-baseline.mjs --check`.

Xem [Phase 3, parity, audit Necrozma và hiệu năng](reports/combat-phase3/REPORT.md).

Lịch sử: [kết quả kiểm thử, vòng tròn và profiling Unified Live Phase 2](reports/combat-phase2/REPORT.md#kiểm-thử-và-tốc-độ) (engine đã gỡ). Mốc trước nằm tại [báo cáo Live Combat Benchmark](reports/combat-live/REPORT.md#kiểm-thử-và-vận-hành).

## Kiểm thử v0.3.0


Xem [kiểm thử v4.1](reports/combat-v4.1/REGRESSION.md) và [nghiệm thu nghiên cứu](reports/combat-v4.1/RELEASE.md). Xem thêm [hồi quy v4.0](reports/combat-v4.0/REGRESSION.md). Checkpoint trước đó lưu tại [hồi quy v3.6](reports/combat-v3.6/REGRESSION.md). Phần dưới đây lưu thông tin về các lần kiểm thử trước v3.4.

| Kiểm tra | Kết quả |
|---|---|
| Dữ liệu | 8/8 đạt. 68 mã PvP, nguồn nguyên byte, chỉ số Necrozma, nhóm đội tham chiếu và dữ liệu Đột phá |
| Engine | 9/9 đạt. Bao gồm đủ 91 hồ sơ, 31 đội hợp lệ, 465 cặp mỗi kịch bản, xếp hạng và đồng hạng, P1 và nguồn Resonant Power còn hiệu lực sau khi đồng đội gục theo G8 |
| TypeScript và production build | Đạt. Tệp tĩnh `catalog/2.0.json` phục vụ đúng nội dung đã xuất |
| Chromium trên bản tĩnh | Đạt. Tra mã và mở đúng dòng nguồn; chỉ số cũ/mới và Photon Geyser; đội tham chiếu; lưu nhánh, mô phỏng và replay; giữ ghi chú kiểm toán v1.9; không gọi API |

Benchmark toàn danh sách dùng mô hình `roster-1.0`. Giữ nhóm tham chiếu nếu cả ba thành viên còn trống, sau đó ưu tiên cặp hiệp đồng có nguồn và chọn thành viên bổ sung theo độ đa dạng đòn đánh, điểm yếu hệ đã biết và độ cân bằng chỉ số. Chỉ dùng lại Archaludon và Necrozma Nhật thực để hoàn tất đội cuối.

Đã chạy 167.400 trận: 465 cặp × 40 trận × 9 kịch bản. Mỗi seed từ 1000 đến 1019 được dùng cho cả hai phía của mỗi cặp. Tam Long Paldea, Arceus Sáng Thế và Tam Vương Galar dẫn đầu tổng hợp với 10.635, 10.139 và 9.498 trận thắng trên 10.800 trận mỗi đội. Kết quả sử dụng dữ liệu mô hình và đội hình đã chọn; mô phỏng còn giới hạn về kỹ năng hỗ trợ, nội tại và hệ chưa xác minh.

`node tools/benchmark.mjs --legacy --check` đã tái lập đúng bản kết quả. Chromium đã kiểm tra bảng tổng hợp, kịch bản riêng, lọc đối đầu, tìm Pokémon, mở đội cuối trong Team Builder và chuyển về benchmark v1.7.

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
node tools/benchmark.mjs --legacy --count 100 --seed 1000
```

Để chạy `tests/browser.cjs`, cần Playwright và Chromium. Đặt `LAB_URL` trỏ vào ứng dụng đang chạy. Có thể đặt `NODE_PATH`, `CHROMIUM_PATH` và `LEGACY_REPLAYS` khi dùng các tệp có sẵn trong môi trường kiểm thử.
