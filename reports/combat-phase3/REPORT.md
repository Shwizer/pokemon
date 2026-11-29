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

## Bổ sung Phase 3 từ 9cacde6

Phần này là kết quả rà soát tiếp theo. Các số đo và phạm vi ở trên được giữ làm lịch sử của lần chạy trước. Thứ tự thực hiện là A → B → C → D → E → F. Các fixture đã đóng băng giữ nguyên.

### A · Kiểm tra tĩnh và nguồn thực thi

| Mục | Kết quả | Bằng chứng |
|---|---|---|
| A1 · Bắt đọc Base Stats sau khởi tạo | Có. Có test thu hồi Base Stats và lint dựa trên kiểu TypeScript. Self-test bắt ba đường đọc sai gồm alias khóa, destructuring và đọc trực tiếp qua alias. | [Lint](../../tools/phase3-lint.mjs) · [Test](../../tests/combat-schema.mjs) |
| A2 · Quét handler trùng và code cũ trong CI | Có. Lint bắt tên và thân handler trùng trong registry, các điểm gọi cũ đã chuyển và import engine lịch sử vào production. CI chạy lint với self-test. Lượt kiểm tra từ xa ở mục F xác nhận lệnh lint của mốc đầu. | [Lint](../../tools/phase3-lint.mjs) · [Workflow](../../.github/workflows/checks.yml) |
| A3 · Tham số nghiên cứu tập trung có phiên bản | Có. `reference-v41` mang trạng thái “chưa xác minh”. Giữ F₀ = 150, r = 25%, k = 7/15. Trị số mô hình dùng chung, cấu hình thử độ nhạy và giả định trang bị nằm cùng tệp. | [Tham số](../../apps/web/app/research/unified/research-model.ts) |
| A4 · Xóa nguồn định nghĩa kỹ năng cũ trong app | Có. `specs` và `phase2Specs` đã bị loại khỏi Unified. Web dùng `combat-data.json`. Mã roster-v1 được đưa vào khu lịch sử để chạy kiểm tra các snapshot cũ. | [Khai báo combat](../../apps/web/app/research/unified/combat-data.json) · [Lưu trữ lịch sử](../../tools/archive/roster-v1/README.md) |

Phạm vi kiểm tra trùng bao gồm các mẫu có thể phát hiện tĩnh. Hai thuật toán viết khác nhau nhưng tương đương về ngữ nghĩa vẫn cần rà mã. [Chi tiết trước và sau của các mục A](AUDIT-A.md)

### B · Necrozma chưa có lượt và sát thương độc lập

5.000 trận dùng AI contextual, `reference-v41`, seed gốc 1000, build trống và đảo phe theo fixture vòng tròn. Có 4.000 trận phe Necrozma chưa cast. Cả 4.000 đều có **0** sự kiện `scheduled` của phe Necrozma và kết thúc khi phe đó bị hạ. Có 2.000 trận kết thúc ngay hành động đầu. Trong 1.000 lượt chọn chiêu còn lại, không có lượt nào thiếu ô đã biết hoặc có chiêu hợp lệ bị loại.

| Lý do không cast | Số trận | % trong 4.000 | % trong 5.000 | Trace mẫu |
|---|---:|---:|---:|---|
| (a) Phe bị hạ trước lượt hành động | 4.000 | 100% | 80% | Tam Long Paldea seed 2500, Tam Long Unova seed 4500, Vương Giả Galar seed 6000. Cả ba mẫu Necrozma bên phải. |
| (b) Không đủ Nộ hoặc điều kiện hợp lệ | 0 | 0% | 0% | Tập quan sát có 0 mẫu. |
| (c) Thiếu triển khai hoặc chặn sai điều kiện | 0 | 0% | 0% | Tập quan sát có 0 mẫu. |
| (d) Nguyên nhân khác | 0 | 0% | 0% | Tập quan sát có 0 mẫu. |

Ba trace chứa log theo sự kiện, ledger, thứ tự, seed và hash. [Bảng kết quả audit](necrozma-review.json) · [Trace đầy đủ của ba trận](necrozma-no-cast-samples.json)

Bản tính G9/G10 riêng đọc Current Battle Stats ngay trước hit, modifier đang có hiệu lực, khai báo thành phần đã chuẩn hóa và hệ số riêng của cast. Nó tính lại công, thủ, tương khắc, STAB, RNG bạo, cộng hưởng và từng lớp tăng/giảm. Kết quả khớp **17.525/17.525 thành phần ST thường**, với **0** lệch kết quả và **0** lệch theo lớp tại ngưỡng tương đối 10⁻¹⁰. Sai số tuyệt đối lớn nhất khoảng 9,1 × 10⁻¹³. Phạm vi phép tính là kênh thường trong kịch bản build trống. Thời điểm tạo thành phần, hệ số riêng của từng kỹ năng, cách áp modifier và hành vi Bền trong game vẫn cần bằng chứng riêng. [Phép tính](../../tools/phase3-damage-spec.mjs) · [Lệnh tái lập](../../tools/phase3-necrozma-review.mjs)

**Lỗi combat phát hiện có căn cứ và đã sửa trong audit Necrozma: 0.** Không có fixture sát thương hoặc kết quả được cập nhật. Hai đợt ở mục C bổ sung các cơ chế mới cho roster thử nghiệm.

### C · Gate 4 và coverage mới

Cả 65 dạng Level 0 tại `9cacde6` đều còn ít nhất một điểm chặn thực sự ở trạng thái 4–7. **0** dạng chỉ thiếu handler và **0** dạng chỉ chờ ánh xạ. Bảng đã tách ô đột phá hiện hành khỏi ô nền hết hiệu lực. Các điểm chặn gồm ô Nộ chưa xác nhận, hệ số phản ST của Suicune, xác suất bạo của Marshadow, số lượt cấp khi hai nguồn Pheromosa cùng kích hoạt và tỷ lệ khống chế của Tapu Bulu. Từng dạng có điểm chặn đã đối chiếu, mã tra cứu và đường dẫn tới mệnh đề nguồn. [Bảng 65 dạng và bảy trạng thái](ROSTER-LEVEL0.md) · [Chi tiết máy đọc được](roster-level0-review.json) · [Backlog](BACKLOG.md)

- Lô kỹ năng đưa Celebi, Pheromosa, Dark Mewtwo X, Tapu Koko và Tapu Lele lên Level 1. Ánh xạ tám ô/nhánh gồm Synthesis, Ice Beam, Invisible Kick, ba nhánh miễn sát thương theo hệ của Dark Mewtwo X, Guardian và Giant Guard. Điều kiện Harvest đọc trạng thái né của từng mục tiêu. Thiếu CD trong dòng nguồn của các chiêu thường được giữ theo quy ước cấu hình đối chứng, với phạm vi thử nghiệm từng ô.
- Lô đặc tính và PRO ánh xạ các phần độc lập theo nguồn ưu tiên. Closed Moon và Sunburst cấp đúng buff cho Lunala/Solgaleo và bên nhận tương ứng. Tapu Bulu dùng HP/DAM từ Đột phá và cấp Nộ mở màn đúng cho đồng minh Cỏ. Các hiệu ứng có điểm chặn vẫn mở trong backlog. [Test tương tác và phạm vi](../../tests/combat-expansion.mjs) · [Khai báo và dẫn nguồn](../../apps/web/app/research/unified/combat-data.json)

| Coverage sau rà soát | Số dạng |
|---|---:|
| Level 0 · Data Only | 60 |
| Level 1 · Partial | 31 |
| Level 2 · Research Ready | 0 |
| Level 3 · Specification Complete | 0 |
| Level 4 · Game Validated | 0 |

18 dạng tham chiếu giữ nguyên. 13 dạng khác có chiêu thử nghiệm. Tổng khai báo là **104 ô/nhánh**, **205 hiệu ứng** tính cả PRO đã biên dịch và **15 PRO mẫu**. Bộ công cụ trang bị, đạo cụ và các cổng xác minh đột phá vẫn theo phạm vi Phase 2. [Coverage mới từng dạng](COVERAGE.md) · [Trang bị và đạo cụ](../combat-phase2/MECHANICS.md)

### D · Đo lại 10.000 trận trên cùng máy

Hai cây mã dùng chung máy AMD EPYC 9V45, giới hạn 4 CPU, Node 24.22.3, Benchmark Mode, seed 1000, AI contextual và build trống. Phép đo tính cả thời gian khởi động worker. So sánh thông lượng theo trung vị thời gian của năm lượt chạy luân phiên sau tối ưu.

| Worker | 1e9aa72 | Engine tại f8dd85d | Chênh thông lượng | RSS đỉnh mốc / sau sửa |
|---|---:|---:|---:|---:|
| 1 | 3.537 ms · 2.827 trận/s | 3.584 ms · 2.790 trận/s | −1,31% | 182 / 194 MiB |
| 4 | 2.176 ms · 4.596 trận/s | 2.202 ms · 4.541 trận/s | −1,18% | 431 / 425 MiB |

Lần đo sơ bộ trước tối ưu cho một worker giảm 5,65%. CPU profile worker đo được phần đáng kể ở áp modifier, chuẩn hóa chỉ số và biên dịch kit. Registry lập sẵn danh sách hiệu ứng theo điểm kích hoạt để bỏ lọc/sắp xếp lặp trong lượt và hit. Benchmark dùng lại các thành phần bất biến. Độ lệch sau tối ưu dưới 5% ở cả hai cấu hình. Tổng kết quả mọi phép đo khớp giữa hai commit và hai số worker. Tất cả **360 fixture** Detailed/Benchmark và hash trace/ledger cũng khớp. [Dữ liệu từng phép đo và mẫu CPU](performance-review.json) · [Parity](../../tools/phase3-parity.mjs)

### E · Giải tham chiếu trên web

Ngay trên trang Benchmark & Ranking, giải hiển thị **Giải tham chiếu · 18 dạng Level 1**, benchmark chính đang khóa và số hồ sơ Level 2 là 0. UI ghi rõ `reference-v41`, F₀/r/k, giả định Nộ, thiếu xác suất Chính xác/Né thường, build tùy chọn và hai trận đảo phe mỗi seed. [Giao diện](../../apps/web/app/live-benchmark-view.tsx) · [Kiểm thử trình duyệt](../../tests/browser.cjs)

Optimizer và hai vòng tròn tham chiếu chạy lại đủ **30.000 trận**. Kết quả từng cặp, điểm, thứ hạng, trace mẫu, thứ tự đội và các thông tin cấu hình khớp fixture. Không mở benchmark chính. [Giải roster tham chiếu](reference-dex.json) · [Sáu đội cố định](reference-fixed.json)

### F · CI và kiểm thử

Lượt Checks #64 trên PR #9, commit `9cacde6`, hoàn tất thành công. GitHub hiển thị cả `catalog` và `web` đã qua. Đây là lần chạy trên nhánh được xác minh trước lần bàn giao bổ sung. API Actions trả 403 qua môi trường hiện tại. Trạng thái lấy từ trang Actions HTML thực tế. [Lượt Checks #64](https://github.com/Shwizer/pokemon/actions/runs/46256650300) · [catalog](https://github.com/Shwizer/pokemon/actions/runs/46256650300/job/141326671186) · [web](https://github.com/Shwizer/pokemon/actions/runs/46256650300/job/141326671305)

Bản bổ sung xác minh cục bộ **137/137 Node**, **8/8 Python**, **20/20 Alpha 2** kèm fixture 27.000 trận, checkpoint v3.6 27.000 trận, TypeScript và static build. Chromium qua desktop/mobile tại `/` và `/pokemon/`, mỗi đường dẫn chạy 15.000 trận qua Web Worker, gồm dừng và tiếp tục, một/nhiều worker, phương án fallback, giải custom có trang bị và replay. [Workflow](../../.github/workflows/checks.yml) · [Kịch bản Playwright](../../tests/browser.cjs)

Để xem CI của commit bổ sung trên GitHub, lọc nhánh `feature/live-unified-combat` trong Checks hoặc mở tab Checks của PR #9. Chọn lượt ứng với SHA muốn xác minh. Mở job `catalog` để xem Python và Alpha 2. Mở job `web` để xem lint tự kiểm, parity, hai audit mới, build và bước Playwright trên Ubuntu 24.04. [Checks](https://github.com/Shwizer/pokemon/actions/workflows/checks.yml?query=branch%3Afeature%2Flive-unified-combat) · [PR #9](https://github.com/Shwizer/pokemon/pull/9)
