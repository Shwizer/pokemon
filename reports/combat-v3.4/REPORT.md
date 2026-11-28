# Combat Engine v3.4 — nghiệm thu diagnostic

## Trạng thái

Battle Simulator và Web Worker chạy Unified Mechanics 3v3 cho Paldea, Zygarde, Unova, Galar, Arceus và Necrozma. Bảng [coverage 68 mã](COVERAGE.md) ghi **52 Full, 16 Partial, 0 Missing ở cấp mã**. Bảng [hiệu ứng của 17 hồ sơ](EFFECTS.md) chỉ ra các kỹ năng hoặc nội tại còn thiếu toàn bộ hoặc một phần. Chế độ chạy thường, Team Optimizer và xếp hạng v3.4 đang khóa. Lưu trữ roster-1.0 và v1.7 vẫn mở theo phiên bản.

## Hợp nhất checkpoint và các audit

| Tham chiếu | Kiểm chứng trong phiên | Phần chuyển vào TypeScript |
| --- | --- | --- |
| Alpha 2 | SHA-256 `d906ec3b94e1875623970538499c6e3e5065e213be7eb15bf9dca6b2b1a6a77a`; 20 unit test đạt; hai CSV tái lập khớp byte | Checkpoint ZIP bất biến, lệnh tái lập và các ca hồi quy tách khỏi engine web |
| Alpha 3 Diagnostic | 30 unit test Python đạt, đối chiếu diff với Alpha 2 | Photon, Shadow/Neuroforce và threshold Necrozma, đếm cast/thành phần/target, CI đảo bên |
| Galar Audit | 25 unit test Python đạt, đối chiếu diff với Alpha 2 | Tách phạm vi, nguồn và tầng của Galar, Guardian Press độc lập và Cosmic |
| Galar Opening Audit | 29 unit test Python đạt, đối chiếu diff với Alpha 2 | Chụp thuộc tính sau buff mở màn, tắt Smashing bản sao mặc định, Dragon Royale và trace xếp lượt |

Cả bốn ZIP và ba hồ sơ gốc khớp SHA-256 kê trong handoff. Ba hồ sơ gốc trong repo trùng từng byte với bản handoff. Các test Python của audit đánh giá hành vi của từng tham chiếu.

| Alpha 2 | Trận | ≤3 hành động | Wipe ngay hành động đầu | Timeout | Galar thắng |
| --- | ---: | ---: | ---: | ---: | ---: |
| Smoke n=1 | 270 | 60 | 18 | 0 | 22/90 |
| Diagnostic n=100 | 27.000 | 6.249 | 1.662 | 0 | 1.856/9.000 |

Số lịch sử của Galar Audit gồm 8.928/9.000 cho cấu hình bảo thủ và 9.000/9.000 cho full. Galar Opening Audit ghi 89% trong 1.800 trận Galar–Paldea và 0 trường hợp cả ba Galar xếp lượt trước Paldea. Các số này lấy từ báo cáo tham chiếu kèm handoff; phiên hiện tại chạy unit test của hai audit, tái lập CSV của Alpha 2 và tạo trace mới từ TypeScript.

## Kiểm tra mở màn

Cấu hình seed 0, Aggressive/Aggressive, F₀=150, r=0,25, k=7/15, K_scale=K_breakthrough=1, tắt sao chép Smashing Blade, Current snapshot mặc định. Speed sau setup: Eternatus **505,4**, Zacian **406,8**, Zamazenta **399,6**, Arceus **313,6**, Miraidon **424,8**, Koraidon **417,6**. DAM Zacian **470,2**, Eternatus **734,44**. Đối chứng retroactive bật Smashing bản sao tái lập Speed Eternatus 638,4 và DAM 880,726.

| Cặp | Xếp lịch đầu trận theo trace |
| --- | --- |
| Galar–Arceus | Eternatus → Zacian → Zamazenta → Arceus |
| Galar–Paldea | Eternatus → Miraidon → Koraidon → Koraidon |

Hai trace phù hợp với hướng quan sát thực chiến đã cung cấp. Mỗi trận chỉ là một ca đặc trưng của mô hình. Trace ghi riêng `scheduled`, `cast`, `skipped`, sát thương, khiên, HP và ledger. [Trace mở màn](smoke/opening-trace.json)

## Smoke TypeScript

Seed 0, 15 cặp đội × 9 cặp AI có thứ tự × 2 chiều = **270 trận**. Có **0 timeout**, **120 trận ≤3 hành động (44,44%)**, **24 first-wipe (8,89%)**. Tỷ lệ trận ngắn vượt ngưỡng điều tra 5%. Mọi first-wipe đều là Void của Arceus vào đội Zygarde hoặc Necrozma khi Mesprit trả 382,4 HP trong ca đại diện (80% của 478 maxHP). Void có hai thành phần xuyên thủ. Trận với Necrozma trong trace đại diện có 1.266 HP sát thương tới mỗi đích có 170 HP, gục ở thành phần đầu. Ở trace Zygarde, một thành phần trên Flare gây khoảng 605,6 ST trước khiên, bị khiên hấp 144,54, để lại khoảng 20,8 HP; thành phần thứ hai kết liễu. Các số này dùng để chẩn đoán tương tác Nộ, xuyên thủ, lớp khiên và Resonant. Không dùng hiệu chỉnh tham số để xóa first-wipe. Cần hoàn thiện các lớp cơ chế còn thiếu trước khi đánh giá tính hợp lý ngoài game.

| Phạm vi | Số cast tấn công | Lượt mục tiêu | Thành phần | HP mất trên đích | HP khiên hấp thụ | KO | KO từ đầy HP |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| AOE | 242 | 562 | 692 | 81.121,98 | 13.309,91 | 255 | 180 |
| Đơn | 984 | 984 | 1.274 | 184.054,74 | 21.008,35 | 590 | 401 |

HP mất và số thành phần tổng hợp từ đúng bản ghi theo kỹ năng. Phản, DOT và phí HP tách khỏi bảng sát thương trực tiếp. Khi một cast có hơn một pha trên cùng đích, cột mục tiêu tính đích một lần và tệp hit-to-kill giữ trường pha. Khoảng tin cậy 95% dùng hai khoảng Wilson hai phía cho cặp dấu bất đồng, kết hợp bảo thủ theo Bonferroni. Với một seed/cặp, chưa có nhóm CI loại trừ 0. Random có trong tất cả tổ hợp chéo và tách khỏi so sánh Aggressive–Tactical.

- [Cấu hình, checksum, build và bộ đếm](smoke/summary.json)
- [270 trận](smoke/games.csv), [135 nhóm đảo bên](smoke/paired.csv), [đối chứng chính sách AI](smoke/policy-comparison.csv)
- [Bộ đếm theo kỹ năng](smoke/skill-metrics.csv) và [hit-to-kill theo chiêu, mục tiêu, pha](smoke/hit-to-kill.csv)
- [24 trace đại diện cho trận ngắn, gồm bốn mẫu first-wipe theo matchup có hướng](smoke/short-traces.ndjson)

Diagnostic n=100 của Unified (27.000 trận) và quét diện rộng (4.050.000 trận) chưa qua cổng, nên chưa có kết quả để tính Kendall tau-b hoặc công bố ranking chính thức. [Giả định và vấn đề cần giải quyết](../../ASSUMPTIONS.md)

## Lệnh tái lập

Node 24, Python 3.12 để đối chiếu catalog, thêm Playwright và Chromium cho web.

```bash
bash tools/alpha2-checkpoint.sh
python -m unittest discover -s tests -v
node --test tests/engine.mjs tests/unified.mjs
node tools/unified-coverage.mjs --check
node tools/unified-diagnostic.mjs --diagnostic --n 1
node tools/benchmark.mjs --legacy --check
npm --prefix apps/web run typecheck
NEXT_TELEMETRY_DISABLED=1 npm --prefix apps/web run build
npm --prefix apps/web start
```

Catalog Python **8/8** đạt. Node **34/34** đạt, gồm chín ca engine/roster lưu trữ và 25 ca Unified. Typecheck, build tĩnh, kiểm tra benchmark lưu trữ và Playwright trên bản tĩnh đều đạt. Browser test chạy diagnostic và replay qua Web Worker/IndexedDB, kiểm cổng xếp hạng và optimizer, tra cứu/tài liệu, nhập replay v1.8, màn hình di động và không có request API. Chạy browser test qua `LAB_URL=http://127.0.0.1:3000 node tests/browser.cjs`. Dùng `LEGACY_REPLAYS` trỏ tới JSON v1.8 khi có fixture.
