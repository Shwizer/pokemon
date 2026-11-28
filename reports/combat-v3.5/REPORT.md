# Combat Engine v3.5 — Mechanic Completion & Damage Audit

Combat Engine v3.5 tiếp tục từ engine v3.4 của Battle Simulator, giữ Web Worker, catalog và replay cục bộ. Bản này chạy 3v3 diagnostic. Kết quả hiện chưa đạt nghiệm thu và cổng ranking vẫn đóng.

| Kiểm tra | v3.4 | v3.5 |
| --- | ---: | ---: |
| Mã Full | 52/68 | 50/68 |
| Mã Partial | 16 | 18 |
| Smoke, cùng đội và AI | 270 | 270 |
| Timeout | 0 | 0 |
| Hành động trung bình | 5,163 | 6,111 |
| Trung vị / phân vị 90 | 4 / 11 | 3 / 14 |
| Trận ≤3 hành động | 120 (44,44%) | 138 (51,11%) |
| First-action wipe | 24 | 24, cùng 24 cấu hình |
| Cast AOE / lượt mục tiêu AOE | 242 / 562 | 301 / 764 |
| Thành phần AOE / KO AOE | 692 / 255 | 1.005 / 302 |
| HP mất trực tiếp do AOE | 81.121,98 | 93.395,53 |
| HP mất trực tiếp do đòn đơn | 184.054,74 | 182.355,99 |

Đã hoàn thiện trong phạm vi bốn mã P5, Z1, Z2 và GA1. Kiểm toán lại hạ sáu mã từng là Full vì còn quy tắc mô hình hoặc dữ kiện thiếu. 195 quy tắc nguyên tử gồm 174 Verified, 12 Model và 9 Blocked. [Coverage 68 mã](COVERAGE.md) · [Ma trận từng quy tắc](RULE_MATRIX.csv) · [Kỹ năng và nội tại](EFFECTS.md)

Bản mới tách chính xác xác nhận theo kỹ năng, trạng thái tránh đòn đặc biệt, logic sân ưu tiên nguồn mới nhất, miễn của bộ Unova, phạm vi Hàm Quang, và các hiệu ứng riêng có nguồn của Mesprit và Zamazenta. Ledger ghi event ID, nguồn, đích, giá trị trước/sau, snapshot, khóa tầng và thời hạn. Trace mô tả cả lý do dùng Tuyệt kỹ và các thừa số sát thương.

Đã tái lập mọi trận từ checkpoint v3.4. Trong 24 first-wipe, Arceus dùng Void mở màn nhờ Mesprit tiêu hao 382,4 HP, đúng 80% maxHP. Xuyên thủ đặt DEF/ARM hiệu dụng về 0. Dấu Ultimate Being được chuyển ngay giữa các thành phần AOE trong hai engine. Nguồn chưa chốt nhịp đó. Đối chứng số học loại crit và dấu vẫn đủ sát thương tối đa hai hit trên từng đích ở 12/24 trận. [Kiểm toán sát thương và 24 trace](DAMAGE_AUDIT.md)

Galar vẫn xếp Eternatus → Zacian → Zamazenta trước Arceus ở seed 0. Khi gặp Paldea, Miraidon và Koraidon xếp lượt sau Eternatus và trước hai vua. [Trace mở màn v3.5](smoke/opening-trace.json)

- [Đối chiếu máy đọc được](comparison.json), gồm sát thương theo chiêu, hit-to-kill, AOE và thứ tự mở màn
- [Sai khác sớm nhất từng trận](first-divergences.ndjson), [trận ngắn ở hai phiên bản](short-comparison.ndjson) và [kiểm tra lại từng wipe](wipe-comparison.ndjson)
- [270 trận](smoke/games.csv), [AI và đảo bên](smoke/paired.csv), [sát thương theo chiêu](smoke/skill-metrics.csv), [hit-to-kill](smoke/hit-to-kill.csv)
- [Kết quả hồi quy và lệnh chạy](REGRESSION.md) · [Tiêu chí nghiệm thu](ACCEPTANCE.md) · [Giả định](../../ASSUMPTIONS.md)
