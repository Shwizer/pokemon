# Pokeland Legends Lab

Mỗi tác vụ cloud chạy trong môi trường riêng. Dùng checkout hiện tại tại `/workspace/pokemon`; chỉ tạo worktree khi người dùng yêu cầu.

- Nguồn gốc trong `data/source/`. Khi một dữ kiện thay đổi, áp dụng xác nhận PvP v2.0, sau đó đến Đột phá v1.0 và hồ sơ nền v1.9. Giữ nguyên byte nguồn và đưa hiệu chỉnh vào bản ghi có phiên bản, vị trí, trạng thái xác minh và lịch sử.
- Giữ hồ sơ nguồn và danh tính thực thể riêng. Giá trị thiếu dùng null. DAM là công vật lý, CRIT là đặc công.
- Kiểm tra `PROJECT_STATUS.md`, `DATA_AUDIT.md` và `ENGINE_COVERAGE.md` trước khi thêm luật hoặc phân tích.
- Ghi rõ giả định, nguồn, giới hạn và phiên bản khi thêm cơ chế nghiên cứu. Strict chỉ mở khi có đủ dữ liệu cốt lõi. Đội hình hiện hành dùng Arceus CH Dynamax.
- Chạy `python -m unittest discover -s tests -v`, `node --test tests/engine.mjs`, `npm --prefix apps/web run typecheck` và `npm --prefix apps/web run build` khi thay đổi tương ứng. Hướng dẫn kiểm thử runtime trong `TEST_REPORT.md`.
