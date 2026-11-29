# Phase 3 · Hybrid Data-Driven Combat Engine

Nhánh feature/live-unified-combat bắt đầu đúng ở 1e9aa72ff514ce29738cc47449db1549d6cdac22. Engine Live là 4.1.0-live.3. Unified, Scheduler/Speed, RNG theo seed, Worker Pool, IndexedDB, Replay và static export tiếp tục phục vụ bốn phân hệ web.

## Cổng triển khai

| Cổng | Kết quả |
|---|---|
| 1 · Mốc và kiểm toán | Đóng băng trước khi sửa engine. Có 360 trận kèm hash, 853 hàng nguồn của 91 hồ sơ, 68 mã PvP và 299 hàng trang bị. Bảng máy đọc được tách bảy trạng thái và có các điểm chặn đối chiếu trực tiếp. |
| 2 · Schema và handler | Thêm schema kiểm tra lúc nạp, 19 thao tác dùng primitive Unified và callback Cosmic Power. Các nội tại phức tạp khác tiếp tục chạy trong callback có thứ tự của Unified. |
| 3 · Migration | Chuyển 18 bộ tham chiếu và 84 ô/nhánh sang schema. Bỏ các bảng hardcode specs, phase2Specs, bảng tầm đánh và bảng hiệu chỉnh riêng trong skills.ts. Cả 360 trận khớp kết quả, hash trace/ledger và trạng thái cuối. |
| 4 · Mở rộng | Ánh xạ các hiệu ứng độc lập theo lô. 73 dạng mới có phần khai báo, trong đó 8 dạng có ô chủ động thực thi thử nghiệm. Chưa có dạng Level 2. |
| 5 · Đối chứng | Đã chạy lại optimizer và hai vòng tròn tham chiếu 1.000 trận/cặp. Benchmark chính chờ đủ dạng Level 2. |

Mỗi kịch bản có 15 cặp, bốn seed và đảo phe. Fixture gồm 120 trận Live không đồ, 120 trận Live có build và nhánh Zygarde, 120 trận historical. Mỗi trường hợp chạy cả Detailed và Benchmark. [Fixture trước migration](phase2-baseline.json)

Schema xác thực nguồn, sát thương thường/hỗn hợp/HP/Harvest, thời hạn, đối tượng, điều kiện, xác suất, tầng, Nộ, khóa và callback. Khai báo chạy theo hiệp toàn trận hoặc theo hit bị chặn khi engine chưa có quy tắc tương ứng. Registry dùng các primitive có sẵn. Một số cơ chế nhiều bước như Photon Geyser, Void, Dusk/Dawn và kế thừa Galar giữ callback có thứ tự. Kiểm thử chỉ số vứt Base Stats sau khi khởi tạo để bắt đường đọc lại, cùng kiểm tra tĩnh trong CI. Tham số G10 là F₀ = 150, r = 25%, k = 7/15, chưa xác minh trong game. [Cấu hình tham chiếu](../../apps/web/app/research/unified/research-model.ts)

## Coverage

| Level | Dạng | Phạm vi |
|---|---:|---|
| 0 · Data Only | 65 | Có hồ sơ và một phần PRO/đặc tính đã khai báo. Chưa có ô chủ động thực thi. |
| 1 · Partial | 26 | 18 dạng đối chứng Phase 2 và 8 dạng mới có ô chủ động để thử nghiệm. |
| 2 · Research Ready | 0 | Chờ bộ đầy đủ và đóng điểm chặn riêng của từng dạng. |
| 3 · Specification Complete | 0 | Chờ đối chứng toàn bộ đặc tả. |
| 4 · Game Validated | 0 | Chờ log thực chiến. |

Tổng cộng có 96 ô/nhánh đã khai báo, gồm 12 ô mới của Charizard X, Hoopa, Magearna, Melmetal, Latias, Volcanion, Pikachu và WarGreymon X. Các ca tập trung gồm Bỏng và mục tiêu chính của Charizard X, bốn thành phần Double Iron Bash, phản giảm Speed, Tê liệt, lượt bổ sung và aura theo hệ. PRO dùng 15 mẫu chung với dẫn nguồn của từng dạng. Có 155 lần khai báo hiệu ứng trong ô chiêu hoặc hồ sơ, gồm các hiệu ứng được biên dịch từ PRO.

Kiểm toán ghi 196 mục thiếu tham số, 58 mục thiếu điều kiện/thời điểm, 10 mục mâu thuẫn và 74 mục chưa xác nhận trong game. Các số này là nhãn trên trích dẫn và có thể trùng giữa các dòng. Phân loại tự động hỗ trợ truy vết. Câu gộp nhiều kỹ năng vẫn cần đối chiếu thủ công theo từng phần. Coverage liệt kê điểm chặn riêng của cả 91 dạng. [Coverage từng dạng](COVERAGE.md) · [Ánh xạ JSON](coverage.json) · [Kiểm toán nguồn](data-audit.json) · [Backlog hợp nhất](BACKLOG.md)

Trang bị và đạo cụ giữ phạm vi Phase 2. ACT-01/03 dùng được trong đối chứng. ACT-02/04, công thức Bền, Quick Claw +30%, Che Chở–T và set Sấm Sét còn thiếu dữ kiện. Đột phá giữ ô, nhánh và thứ tự ưu tiên Phase 2, gồm hai nhánh Zygarde đã thử. [Cơ chế trang bị](../combat-phase2/MECHANICS.md)

## Necrozma · 5.000 trace

Mega Necrozma, Nhật thực và Nguyệt thực thua cả **5.000 trận** trong năm cặp được tái chạy, trung bình **2 hành động/trận**. Đội chưa dùng được chiêu nào trong **4.000 trận (80%)**. Có **2.000 trận (40%)** kết thúc ngay hành động đầu. Trace không ghi Dusk hay Dawn. Toàn vòng tròn Phase 2 có 12/15 cặp tuyệt đối và trung bình 5,0378 hành động/trận.

| Nhóm bằng chứng trội liên quan tới KO | Số trận | Tỷ lệ |
|---|---:|---:|
| Chỉ số hoặc nhịp lượt, nhóm còn lại sau kiểm tra hệ số | 0 | 0% |
| Khắc hệ hoặc STAB | 0 | 0% |
| Hệ số từ cơ chế chiến đấu | 5.000 | 100% |
| Nghi vấn lỗi trong các bất biến kiểm tra | 0 | 0% |

Phép phân loại chọn hệ số trội của thành phần thường có liên hệ với KO. Bỏ riêng hệ số đó trong phép đọc trace đưa thành phần xuống dưới HP đầu cast của mục tiêu. Trong nhóm có hệ số cơ chế, cộng hưởng xuất hiện ở 4.000 trận, buff sát thương ở 3.000, bạo kích ở 2.491 và hệ số riêng của chiêu ở 844. Các dấu hiệu có thể trùng nhau và vẫn cần các lượt chạy cô lập để kết luận nhân quả. Chỉ số và nhịp lượt tiếp tục ảnh hưởng diễn biến.

Đã kiểm 180.000 giá trị chỉ số khởi tạo và 17.525 thành phần theo G10, DEF/ARM, cộng hưởng, hệ số sát thương và chênh HP. Tập build trống không ghi Guardian, khiên hấp thụ, Giáp Nặng hoặc hồi sinh. Bền N11 vẫn chờ công thức trong game. Không có căn cứ sửa công thức từ các bất biến đã kiểm. [Thống kê từng cặp](necrozma-audit.json) · [Năm trace đầy đủ đại diện](necrozma-samples.json)

Để tái xuất cả 5.000 trace, chạy **node tools/phase3-necrozma.mjs --traces /tmp/necrozma-full.ndjson.gz**. Dùng **--check** để kiểm tra lại dữ liệu đã lưu.

## Benchmark và kiểm thử

Optimizer chạy 6.048 trận, sàng lọc 32 phương án và đối chứng 3. Hai vòng tròn tham chiếu chạy 15.000 trận mỗi vòng với 500 seed đối xứng/cặp, seed gốc 1000, AI contextual, build trống. Khớp từng cặp, thứ hạng và trace mẫu với Phase 2. Giải toàn roster tham chiếu có điểm Paldea 14.979, Galar 11.982, Unova 9.021, Arceus 6.018, Zygarde–Deoxys 3.000 và Necrozma 0. [Toàn roster tham chiếu](reference-dex.json) · [Sáu đội cố định](reference-fixed.json)

| Phép đo | Phần việc | Kết quả |
|---|---:|---:|
| CLI toàn roster tham chiếu | 15.000 trận | 5,895 giây · 2.545 trận/giây · RSS đỉnh 190 MiB |
| CLI sáu đội cố định | 15.000 trận | 6,069 giây · 2.472 trận/giây · RSS đỉnh 194 MiB |
| Node Benchmark 1 / 4 worker | 10.000 trận mỗi cấu hình | 2.754 / 3.950 trận/giây |
| Node Detailed 1 worker | 10.000 trận | 1.885 trận/giây |
| Static Chromium, 2 worker | 15.000 trận mỗi đường dẫn | 3.770 trận/giây ở / · 4.611 ở /pokemon/ |

- Node 132/132, Python 8/8, Alpha 2 20/20 và hồi quy v3.6 27.000 trận đạt. Build Next.js và TypeScript đạt. Node Benchmark một/bốn worker và Detailed khớp kết quả. Tiến trình đo Node đạt RSS đỉnh lũy kế 409 MiB.
- Playwright Chromium trên / và /pokemon/ đạt với desktop/mobile, dừng/tải lại checkpoint, một/nhiều worker, giải tùy chỉnh có build, replay và fallback. Job web ghim Ubuntu 24.04 LTS để cài Chromium tương thích Playwright 1.58.2.
- Phase 3 đổi định danh checkpoint. Giải từ Phase 2 cần chốt lại và chạy từ cấu hình mới trên trình duyệt. Static export đã xác minh cục bộ. Vercel cần xác minh trên môi trường triển khai.

Lệnh tái lập kiểm thử và đo gồm **node tools/phase3-parity.mjs**, **node tools/phase3-audit.mjs --check**, **node tools/phase3-coverage.mjs --check**, **node tools/phase3-lint.mjs**, **node tools/phase2-benchmark.mjs** với hoặc không có **--fixed**, và **node tools/live-benchmark-perf.mjs --counts 1000,10000 --workers 4**.
