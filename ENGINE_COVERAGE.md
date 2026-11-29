# Độ bao phủ engine

Unified live dùng 17 dạng có bộ kỹ năng thực thi một phần. 74 dạng còn lại trong Pokédex hiện hành được loại khỏi mô phỏng và benchmark, có lý do trên web. Cơ chế đủ trong game chưa được chứng minh. Trang bị, đạo cụ, khuếch đại và các xác nhận mới về Bền, Kháng bạo, Né bạo còn thiếu triển khai. [Phạm vi Live Benchmark](reports/combat-live/REPORT.md)

## Các mốc lịch sử

Unified Mechanics v3.6 phục vụ diagnostic cho 17 hồ sơ. Xem [đối chiếu 68 mã và các hiệu ứng còn thiếu](reports/combat-v3.6/COVERAGE.md), [giả định](ASSUMPTIONS.md) và [kết quả nghiệm thu](reports/combat-v3.6/REPORT.md).

Các phần sau ghi phạm vi của engine và báo cáo lưu trữ trước v3.4.

Web Worker chạy 23 nhánh thực thi một phần trên 10 hồ sơ, bao gồm Arceus Cộng hưởng trong 3v3. Danh sách kỹ năng ở `apps/web/app/research/moves.json`.

Engine dùng chỉ số cập nhật N1, cộng CRIT/HP tối đa lúc vào trận theo P1, và giữ nguồn Resonant Power khi chủ sở hữu gục theo G8. Công thức sát thương cơ sở vẫn là mô hình cũ. Công thức đề xuất G10, nội suy Nộ G6, Photon Geyser và các nội tại đội mới đang ở phần tra cứu. Seed tái lập trong cùng phiên bản engine. Máy phát số giả ngẫu nhiên trong bản trình duyệt tạo thứ tự đồng tốc khác so với bản Python. Replay ghi rõ phiên bản dữ liệu và engine.

Battle Simulator tương tác chưa mô phỏng 109 nhánh đột phá, loại hệ/STAB, nhiều buff/debuff, thời tiết, Pro, trang bị, hiệu ứng hiệp đồng riêng và hồi sinh. Strict Mode bị chặn vì thiếu công thức cơ sở được xác minh.

## Benchmark toàn danh sách

Mô hình `roster-1.0` dùng 323 kỹ năng có uy lực từ hồ sơ, gồm các nhánh nguồn được chọn theo thứ tự ô. Mỗi Pokémon dùng một nhánh mỗi ô và các kỹ năng gốc ở ô không có đột phá. Các đoạn gộp kỹ năng của Diancie, Lugia và Mewtwo Y được liên kết lại với đúng dòng nguồn. Hai chiêu chưa có loại công rõ dùng chỉ số công cao hơn. Hồ sơ của 58 Pokémon còn thiếu hệ cơ thể và được tính hệ trung tính khi cần.

Áp dụng công thức đề xuất G10, các quy tắc P1/G8/G9/N1, bạo kích cơ sở G2 và nội suy Nộ G6. P2/GA7 dùng hệ số mô hình. Hiệu ứng Harvest, hồi sinh, thời tiết, nhiều nội tại và hỗ trợ/buff vẫn nằm ngoài phạm vi benchmark. Bảng mô phỏng có thể nhạy với những giới hạn này. Battle Simulator tương tác tiếp tục dùng bộ Research 23 kỹ năng trên 10 hồ sơ.
