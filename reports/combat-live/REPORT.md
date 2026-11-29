# Live Combat Benchmark

## Phạm vi

Lab có bốn mục chính gồm Pokédex, Quản lý đội hình, Mô phỏng trận đấu và Benchmark & Ranking. Cơ chế chiến đấu, dữ liệu trang bị, replay đã lưu và nhập replay v1.8 vẫn truy cập được. 91 hồ sơ hoạt động và tài liệu gốc vẫn được giữ nguyên.

Unified 4.1.0-live.1 dùng đúng bộ thực thi tham chiếu v4.1 với F₀ = 150, r = 25%, k = 7/15 và AI Chiến thuật cho cả hai phe. Mô phỏng thủ công lưu trace và ledger của một trận. Benchmark và tối ưu chạy cùng Battle với chế độ thu thập gọn. Mỗi lượt cast vẫn cần các bản ghi thành phần tạm thời để xử lý phản ứng, hồi phục và các hiệu ứng nối chiêu.

| Phạm vi | Trạng thái |
|---|---|
| 17 dạng có bộ kỹ năng Unified | Đủ điều kiện cho benchmark tham chiếu. Coverage từng dạng vẫn một phần. |
| 74 dạng còn lại | Có hồ sơ trong Pokédex. Được đánh dấu thiếu bộ kỹ năng và loại khỏi benchmark. |
| Arceus Sáng Thế Bá Chủ Dynamax | Hồ sơ lịch sử, loại khỏi cả hai tập hiện hành. |
| 68 mã PvP | Mốc v3.6 ghi 47 đủ theo đặc tả phần mềm và 21 một phần. Đây là mốc hồi quy, không phải mức xác nhận trong game. |
| Trang bị, đạo cụ, khuếch đại và ACT-01–04 | Nguồn mới nhất tra được từ web. Engine live chưa áp dụng build trang bị hoặc kỹ năng cấp thêm. |
| Độ chính xác game | Chưa nghiệm thu. Không công bố ranking thực chiến hoặc sức mạnh từng Pokémon. |

17 dạng đang dùng gồm Miraidon, Koraidon, Archaludon, Zygarde, Zygarde Flare, Unova Kyurem, Black Kyurem, White Kyurem, Zacian Vua Kiếm, Zamazenta Vua Khiên, Eternatus, Arceus Sáng Thế, Mesprit, Ho-Oh và ba dạng Necrozma. Trang Quản lý đội hình liệt kê từng dạng bị loại và lý do. [Coverage hồi quy v3.6](../combat-v3.6/COVERAGE.md) · [Audit v4.1](../combat-v4.1/MECHANICS_AUDIT.md)

### Giới hạn còn phải giải quyết

- Công thức sát thương, Nộ, xác suất Chính xác/Né, các chi tiết kiểm soát và nhiều hiệu ứng cần log game để định lượng. Giữ bộ tham chiếu hiện hành để tránh thay đổi các kết quả hồi quy vô căn cứ. [Backlog thực chiến](../combat-v4.1/RESEARCH_BACKLOG.md)
- Xác nhận trang bị phân biệt Bền, Kháng bạo và Né bạo. Unified hiện chưa tách đầy đủ ba cơ chế, và nguồn chưa chốt công thức cũng như thứ tự xử lý. D02 có tỷ lệ Quick Claw 50% cho mô hình, với điều kiện/thời điểm xét chưa chốt. Các kỹ năng cấp bởi đạo cụ, cộng dồn P30/P37 và các giới hạn kế thừa P38 vẫn cần triển khai riêng. Không gán các đạo cụ mặc định cho Pokémon. [Nguồn trang bị và đạo cụ](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L813)
- AI Chiến thuật là heuristic theo trạng thái hiện tại. Chưa đối chứng được phối hợp nhiều lượt ở mọi đội và build.
- 465.000 trận là mốc tải đo với sáu đội đủ điều kiện, không phải xếp hạng của 31 đội. Với dữ liệu hiện tại, một giải mặc định có 6 đội, 15 cặp và 15.000 trận.

## Kiến trúc và quyết định

| Trước | Sau |
|---|---|
| Simulator Unified và bảng toàn Pokédex tính bằng roster-1.0 | Simulator, tối ưu và benchmark đều dùng Unified. |
| Web tải bảng mặc định và kết quả vét cạn được xuất sẵn | Bảng chỉ xuất hiện sau khi hoàn thành giải trong IndexedDB tương thích. |
| Một worker cho giải, dừng thì chạy lại | Pool nhận batch theo nhu cầu, lưu checkpoint giao dịch, tạm dừng, tiếp tục và khôi phục sau khi tải lại. |
| Nhiều trang nghiên cứu trùng chức năng | Bốn mục chính. Dữ liệu và CLI cần tái lập nằm trong kho lưu trữ nhà phát triển, ngoài static export. |

- Mỗi cặp A–B sinh đúng một lần. Mỗi seed dùng cho hai trận với đội đổi bên. Quyền ưu tiên hòa Speed mở màn dành cho bên trái, nên mỗi đội có một quyền trong mỗi cặp đối xứng. Scheduler chỉ dùng quyền này nếu hai phe có người cùng Speed thực chiến ở nhóm đến lượt đầu. Hành động ưu tiên trong queue, người nhanh hơn và RNG của các lượt sau vẫn giữ nguyên. Kết quả ghi riêng đội thực sự đi trước và số lần quyền ưu tiên được dùng.
- Lịch cấp việc bằng chỉ số batch, tối đa 100 trận/batch. Chỉ lưu chỉ số batch đã xong và các tổng nguyên theo cặp. Batch được nhập một lần trong giao dịch. Nếu bị tắt trang, chỉ các batch chưa commit được thực thi lại. Khóa checkpoint gồm SHA-256 dữ liệu Pokémon, tài liệu cơ chế, trang bị, phiên bản Unified, AI, seed, cấu hình và danh sách đội chốt. Thay tên, hệ, đội hoặc engine làm vô hiệu kết quả cũ.
- Gợi ý ban đầu ưu tiên nhóm có hiệp đồng nguồn. Bộ tối ưu thử hoán đổi tối đa 16 ứng viên mỗi vòng trong hai vòng, đo hai seed đảo phe trước tập đối thủ chuẩn cố định. Nhóm seed đối chứng tách dải seed benchmark. Mục tiêu ưu tiên nâng điểm đội yếu nhất trước tập chuẩn, tiếp theo là tổng điểm trước tập đó, rồi hiệp đồng có căn cứ. Đây là tìm kiếm cục bộ có giới hạn. Tên, thành viên và các khóa do người dùng sửa trước khi chốt.
- Gợi ý pool chừa một luồng và mặc định tối đa bốn worker. Có thể chỉnh 1–8 worker. Khi khởi tạo pool đa worker thất bại, dùng một worker với checkpoint đã ghi. Không dùng GPU, WASM, máy chủ mô phỏng hoặc API ngoài.
- Cấu hình giới hạn 2–10.000 trận mỗi cặp, số chẵn. Hòa khi hết giới hạn hành động vẫn ghi riêng trong ma trận. Ranking hiện tỷ lệ thắng trên tất cả trận, thắng 3 điểm, hòa 1, thua 0 và giữ đồng hạng.

### Tệp chính

- [Battle](../../apps/web/app/research/unified/battle.ts), [scheduler](../../apps/web/app/research/unified/scheduler.ts), [cấu hình live](../../apps/web/app/research/unified/live-model.ts).
- [Vòng tròn và tổng hợp](../../apps/web/app/research/unified/live-bench.ts), [pool](../../apps/web/app/research/unified/live-pool.ts), [worker](../../apps/web/app/research/unified/live-worker.ts).
- [Tối ưu](../../apps/web/app/research/unified/live-optimizer.ts), [đội hình](../../apps/web/app/live-team-view.tsx), [ranking và ma trận](../../apps/web/app/live-benchmark-view.tsx).
- [Lưu trữ và checkpoint](../../apps/web/app/storage.ts), [kiểm thử Node](../../tests/live-benchmark.mjs), [Playwright](../../tests/browser.cjs).
- Bảy tệp JSON nghiên cứu được chuyển nguyên byte sang [kho benchmark](../archive/catalog). Các trang roster-1.0, xếp hạng chuẩn bị sẵn, vét cạn và tier cá thể đã được bỏ khỏi ứng dụng. Engine roster-1.0 chỉ còn phục vụ tái lập di sản bằng CLI.

## Đo hiệu năng

Đo trên Codex Linux, Node 24, quota cgroup 4 CPU. Cùng danh sách sáu đội, AI và seed. Thời gian đo gồm khởi tạo worker và trao đổi batch. Node Worker Threads dùng cùng hàm xử lý batch với Web Worker, còn thời gian Chromium dưới đây bao gồm lưu IndexedDB và khôi phục. RSS là đỉnh tích lũy của cả tiến trình Node trong lần đo, không phải RSS riêng từng worker. Chi phí sao chép thông điệp không được đo riêng.

| Số trận | Benchmark 1 worker | Benchmark 4 worker | Detailed 1 worker |
|---:|---:|---:|---:|
| 1.000 | 0,692 s · 1.445 trận/s | 0,563 s · 1.776 trận/s | 0,752 s · 1.330 trận/s |
| 10.000 | 3,810 s · 2.625 trận/s | 1,964 s · 5.091 trận/s | 5,564 s · 1.797 trận/s |
| 100.000 | 31,628 s · 3.162 trận/s | 12,440 s · 8.038 trận/s | 58,178 s · 1.719 trận/s |
| 465.000 | — | 47,508 s · 9.788 trận/s | — |

Ở 100.000 trận, khởi tạo lần lượt mất 55 ms, 165 ms và 66 ms. Tổng thời gian xử lý các batch trong worker lần lượt là 31,347 s, 48,045 s và 57,751 s. RSS tích lũy đạt 601 MiB, lần chạy 465.000 riêng đạt 795 MiB. Tổng thắng/thua/hòa, số hành động, timeout và đi trước khớp giữa các chế độ ở ba mốc đối chứng. Chromium hai worker chạy 15.000 trận trong 3,052 s hoạt động, khoảng 4.915 trận/s ở đường dẫn gốc. Lần đo dưới `/pokemon` đạt 3,987 s, khoảng 3.762 trận/s. Đây là số đo môi trường thử nghiệm, tốc độ thực tế tùy thiết bị.

```bash
node tools/live-benchmark-perf.mjs
node tools/live-benchmark-perf.mjs --counts 465000 --multi-only
```

## Kiểm thử và vận hành

- 100 test Node và 8 test Python đạt. Hồi quy Alpha 2 và v3.6 khớp snapshot 270 và 27.000 trận. Kiểm tra 500 seed đối xứng cho hai đội giống nhau đạt 500 quyền ưu tiên mỗi đội.
- Playwright chạy 15.000 trận, tạm dừng giữa chừng, tải lại, tiếp tục, kiểm tra ma trận, hủy, đổi dữ liệu và chạy cùng seed trên một/hai worker. Replay chi tiết và nhập replay cũ vẫn hoạt động.
- Chromium qua bản tĩnh ở đường dẫn gốc và `/pokemon`, gồm Worker Pool, fallback một worker, IndexedDB và khung mobile 390 px. Cấu hình Vercel dùng project root `apps/web`, lệnh `npm run build` và output `out`. Triển khai trên tài khoản Vercel chưa được xác minh. [Hướng dẫn](../../DEPLOYMENT.md)
