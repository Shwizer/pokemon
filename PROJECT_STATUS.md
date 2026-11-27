# Trạng thái nghiệm thu

| Tiêu chí | Trạng thái |
|---|---|
| Đọc bằng pipeline và đối chiếu tất cả mục nguồn; bảo toàn bản gốc | 29 mục, 92/92 hồ sơ |
| Định danh dạng độc lập | Chưa xác nhận số lượng; giữ các mục chưa rõ riêng |
| Audit, xuất dữ liệu, nguồn, import lặp lại | Có; quản trị lưu ghi chú duyệt, chưa có xử lý xung đột cấp trường và kho ảnh |
| Schema PostgreSQL và migration | Có cho catalog, audit, nguồn và run. Chưa đủ toàn bộ thực thể yêu cầu |
| Pokédex, lọc, chi tiết, so sánh | Có bảng/lưới và bộ lọc nguồn. Thiếu bộ lọc vai trò, hệ cơ thể nhiều hồ sơ |
| Individual Power Analysis và Tier List | Tín hiệu định tính và trạng thái Unranked. Chưa có rubric/điểm |
| Team Builder và Synergy | Có chọn tối đa 3 và đối chiếu bốn đội; chưa cấu hình Pro/trang bị hay nội tại tổng quát |
| Xếp hạng đội hình và Counter Analysis | Có benchmark lịch sử, đối chiếu điều kiện và dẫn kỹ năng. Thiếu đa chiều và kết luận thực nghiệm |
| Combat Engine và Ruleset | Research chạy được trên 10 hồ sơ. Strict còn bị chặn. Độ bao phủ từng phần |
| Simulator, batch, replay, optimizer | Có phiên bản giới hạn; có round robin và đổi hệ số qua CLI. Thiếu UI ma trận độ nhạy, resume từ checkpoint và chiến thuật nâng cao |
| Admin và lịch sử | Có duyệt kiểm toán, xác thực token, lịch sử và export. Thiếu biên tập và RBAC |
| Tài liệu, test, build, local deploy | Có. Xem TEST_REPORT.md và DEPLOYMENT.md |
| Production công khai | Chưa triển khai |

Mã được xây trong checkout `/workspace/pokemon`. Máy nguồn ban đầu có working tree trống và upstream chưa có `main`. Không có commit/push ở bước thiết lập này. Tệp thực hiện gồm `apps/`, `packages/`, `database/`, `data/source/`, `scripts/`, `tests/`, Dockerfiles, Compose và các tài liệu gốc repo.
