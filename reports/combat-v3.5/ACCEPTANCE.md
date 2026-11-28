# Trạng thái nghiệm thu v3.5

**Diagnostic.** Vẫn khóa ranking và global sweep.

| Điều kiện | Trạng thái | Bằng chứng |
| --- | --- | --- |
| Toàn bộ bộ kiểm thử bắt buộc | Đạt | [REGRESSION.md](REGRESSION.md) |
| Hồi quy chức năng cũ | Web và lưu trữ được kiểm. Sai khác cơ chế có trace, vẫn còn nhánh chưa cô lập hoàn toàn | [So sánh v3.4–v3.5](comparison.json), [sai khác sớm nhất](first-divergences.ndjson) |
| 68/68 mã Full | Chưa đạt. 50 Full, 18 Partial | [COVERAGE.md](COVERAGE.md) |
| Quy tắc chưa xác minh được giữ rõ trạng thái | 12 Model, 9 Blocked. Có mã từng Full được hạ | [RULE_MATRIX.csv](RULE_MATRIX.csv) |
| First-wipe và trận ngắn được điều tra | Tái lập 24/24 first-wipe và 120/120 trận ngắn của checkpoint. So sánh danh tính từng cấu hình ở v3.5 | [DAMAGE_AUDIT.md](DAMAGE_AUDIT.md) |
| Tỷ lệ ≤3 hành động và timeout | 51,11% trận ngắn vượt mốc 5% cần điều tra. Timeout 0/270 | [Smoke v3.5](smoke/summary.json) |
| Dữ kiện mở màn | Ca seed 0 phù hợp với hướng quan sát Galar–Arceus và Galar–Paldea | [Trace](smoke/opening-trace.json) |
| Các blocker ảnh hưởng ranking được giải quyết | Chưa đạt | [EFFECTS.md](EFFECTS.md) |

Blocker chính gồm độ tin cậy của Chính xác/Né thông thường, cách gộp Resonant với Bền/Né, một số thời hạn và tương tác cướp/khóa, nhịp chuyển dấu trong AOE, độ dài quá ngắn ở một phần smoke và thiếu trace thực chiến để xác nhận. Cả 270 trận ở từng phiên bản dùng một seed cho mỗi cặp AI và chiều.
