# Độ bao phủ engine v0.2.0

Web Worker chạy 23 nhánh thực thi một phần trên 10 hồ sơ, bao gồm Arceus Cộng hưởng trong 3v3. Danh sách kỹ năng ở `apps/web/app/research/moves.json`.

Engine dùng giả định về công thức cơ sở, đồng hồ Speed và thứ tự khiên. Seed tái lập trong cùng phiên bản engine. Máy phát số giả ngẫu nhiên trong bản trình duyệt tạo thứ tự đồng tốc khác so với bản Python. Replay ghi rõ phiên bản dữ liệu và engine.

Chưa mô phỏng 109 nhánh đột phá, loại hệ/STAB, nhiều buff/debuff, thời tiết, Pro, trang bị, hiệu ứng hiệp đồng riêng và hồi sinh. Strict Mode bị chặn vì thiếu công thức cơ sở được xác minh.
