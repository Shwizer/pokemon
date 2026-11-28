# Hồi quy v3.6

| Kiểm thử đã thực hiện | Kết quả |
| --- | --- |
| Toàn bộ Node tests | **55/55** đạt, gồm chín ca v3.6 mới. Test cũ giữ nguyên kỳ vọng hành vi. Kiểm tra nhãn phiên bản cập nhật lên v3.6. |
| Python danh mục | **8/8** đạt. |
| TypeScript, static build, Playwright Chromium | Đạt. Playwright lấy kết quả Worker từ replay lưu trong IndexedDB, kiểm với engine trực tiếp cùng request, đồng thời kiểm cổng xếp hạng, replay cũ và giao diện di động. |
| Alpha 2 270/27.000 | **20/20** unit test Alpha 2. Hai tệp CSV hồi quy khớp byte. |
| TypeScript v3.6 smoke 270 | Seed 0 trên 15 cặp đội, 9 tổ hợp AI và 2 chiều. 0 timeout. Kiểm tra lại Galar xếp ba người trước Arceus và Paldea chen Miraidon, Koraidon trước hai vua. |
| TypeScript v3.6 hồi quy 27.000 | Seed 0–99 cho cùng 270 cấu hình, F₀=150, r=0,25, k=7/15. 26.979 loại một phe, 21 KO cả hai phe, 0 timeout, 0 crash. |
| Kiểm tra seed và đối chiếu | Lặp lại hồi quy 27.000 cho tệp nén và các bảng kết quả giống từng byte. Đối chiếu cả 270 tập khóa v3.4, v3.5, v3.6. |
| Legacy roster-1.0 | Kiểm tra tệp benchmark lưu trữ khớp. |

Alpha 2 smoke ghi 60 trận ngắn và 18 first-wipe. Alpha 2 hồi quy ghi 6.249 trận ngắn, 1.662 first-wipe, Galar thắng 1.856/9.000. Mỗi bộ có 0 timeout.

Các test v3.6 kiểm giá trị mong đợi độc lập ở phí 80% HP, mô hình damage của Void trên Mega có hai Prism, nguồn tỷ lệ trước đòn và lịch kéo dài sau một cast. Có ca âm cho Nộ khóa, dấu hết tầng ở N5/N14, HP không hữu hạn, đánh lại đích KO, cả đội Speed bằng 0 và giới hạn hành động.

## Lệnh tái lập

```bash
node --test tests/*.mjs
python -m unittest discover -s tests -v
npm --prefix apps/web run typecheck
NEXT_TELEMETRY_DISABLED=1 npm --prefix apps/web run build
npm --prefix apps/web start
bash tools/alpha2-checkpoint.sh
node tools/unified-coverage-v36.mjs --check
node tools/unified-diagnostic.mjs --diagnostic
node tools/unified-diagnostic.mjs --diagnostic --regression --n 100
node tools/audit-unified-v36.mjs
node tools/benchmark.mjs --legacy --check
```

Chạy Playwright bằng `LAB_URL=http://127.0.0.1:3000 node tests/browser.cjs`. Có thể truyền đường dẫn Chromium hệ thống qua `CHROMIUM_PATH` và fixture replay cũ qua `LEGACY_REPLAYS`.

[270 trận và cấu hình](smoke/summary.json) · [27.000 dòng CSV nén](regression/games.csv.gz) · [Cấu hình, seed và mã băm của hồi quy](regression/summary.json) · [So sánh các checkpoint](comparison.json)
