# Hồi quy Combat Engine v3.5

| Bộ kiểm thử | Kết quả |
| --- | --- |
| Node `tests/engine.mjs` và `tests/unified.mjs` | 46/46 đạt. Có 12 ca mới kiểm Chính xác/Né, sân, trạng thái, chuyển DEF, hai hướng làm mới P5, audit và ngoại lệ nguồn. |
| Catalog Python | 8/8 đạt. |
| TypeScript và build Next.js | Đạt. |
| Playwright | Đạt. Kiểm giao diện diagnostic, kết quả Web Worker với engine gọi trực tiếp trên cùng request, replay IndexedDB, gate, nhập dữ liệu cũ và giao diện di động. |
| Alpha 2 | 20/20 unit test. Smoke 270 và baseline 27.000 trận đều tái lập CSV khớp byte. |
| Checkpoint v3.4 | 270/270 dòng khớp CSV. Kiểm chứng riêng 120 trận ngắn và xuất đủ 24 trace first-wipe. |
| Smoke v3.5 | 270 trận đúng cấu hình v3.4. CSV và các báo cáo đối chiếu có thể sinh lại. |
| Báo cáo roster-1.0 lưu trữ | Kiểm tra tái lập đạt. |

Alpha 2 baseline ghi **6.249 trận ≤3 hành động, 1.662 first-wipe, 0 timeout, Galar thắng 1.856/9.000**. Alpha 2 smoke ghi **60 trận ≤3, 18 first-wipe, 0 timeout**. Fixture Alpha 2 giữ nguyên SHA-256 `d906ec3b94e1875623970538499c6e3e5065e213be7eb15bf9dca6b2b1a6a77a`.

## Thay đổi kỳ vọng có căn cứ

- Ca phản xạ trước đây chọn Necrozma Nguyệt thực làm nguồn không phản. Hồ sơ `base:1905` ghi hiệu ứng Hàm Quang cho cả Nhật thực và Nguyệt thực. Ca cập nhật kiểm ba người nhận, thêm nguồn không có Hàm Quang và giữ trường hợp đối thủ cũng phản. Ca crit dùng một khoản xác suất kiểm thử rõ ràng để vẫn thử được ngưỡng qua lớp Bền mới của Nguyệt thực.
- Phép thử trước đây ghép kiểm mức xác suất crit với nhiều thuộc tính nguồn. Bản kiểm U1 mới thử ngưỡng cùng một RNG trước và sau hết hai hiệp Overclocking. Phạm vi gauge, Current snapshot, miễn debuff, Nộ và skill AOE ở các test cũ vẫn được giữ.
- Fixture benchmark v3.4 bất biến. Trong smoke mới, 186/270 trận có khác biệt ở lịch, cast hoặc damage. Có 92 trận đổi số hành động và 25 trận đổi bên thắng. Tệp [first-divergences.ndjson](first-divergences.ndjson) lưu sai khác sớm nhất và các nhóm quy tắc liên quan. Liên hệ định danh kỹ năng trong tệp là chỉ dẫn truy vết. Khi có nhiều cơ chế cùng thay đổi, chưa có quy kết nhân quả đơn lẻ cho kết quả cuối.
- Ví dụ trực tiếp với cùng seed, Paldea Aggressive vs Galar Random, sai khác đầu tiên là Steel Beam lên Miraidon tăng từ khoảng **95,1128** lên **135,7214** damage. Test cô lập xác nhận 50% DEF Current bị chuyển từ đích sang người dùng trong một hiệp theo `base:288`. Với Paldea Random vs Galar Aggressive, sai khác đầu cũng ở Steel Beam, và trận chuyển từ Paldea thắng sau 12 lượt sang Galar thắng sau 10 lượt. [So sánh máy đọc được](comparison.json)
- Trận ngắn tăng ròng ở hai cặp có Unova. Các phần đã sửa có gồm Outrage Blade đọc Nộ, độ miễn Băng/Tê liệt, buff khắc hệ và các hit liên kết. Trong smoke của seed 0, thứ tự định tính Galar–Arceus và Galar–Paldea vẫn giữ. [Trace mở màn](smoke/opening-trace.json)

## Lệnh tái lập

```bash
node --test tests/engine.mjs tests/unified.mjs
python -m unittest discover -s tests -v
bash tools/alpha2-checkpoint.sh
node tools/audit-v34.mjs
node tools/unified-coverage-v35.mjs --check
node tools/unified-diagnostic.mjs --diagnostic --n 1
node tools/compare-unified-smoke.mjs
node tools/benchmark.mjs --legacy --check
npm --prefix apps/web run typecheck
NEXT_TELEMETRY_DISABLED=1 npm --prefix apps/web run build
npm --prefix apps/web start
```

Với Playwright và Chromium có sẵn, chạy `LAB_URL=http://127.0.0.1:3000 node tests/browser.cjs`. Có thể truyền `CHROMIUM_PATH` và `LEGACY_REPLAYS` để kiểm binary hệ thống và JSON replay v1.8.
