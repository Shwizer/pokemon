# Changelog v3.6 diagnostic

- Sửa pha chuẩn bị sát thương của Moonblast, Wild Charge, Electro Drift và Giga Impact của Zacian.
- Chỉ xếp một lượt ngay sau Void cho mỗi cast thỏa AR6. Có đối chứng hai cách chuyển dấu trong AOE.
- Tách hồi chiêu nội tại khỏi reset kỹ năng. Giữ phong ấn toàn địch sau đích chính gục. Tách lịch sử Photon khỏi tầng sát thương. Tẩy đúng trạng thái dương có thể giải trừ.
- Dùng chung kiểm tra khóa kỹ năng trước khi tiêu tài nguyên. Bỏ qua sát thương trên đích đã KO và kiểm tra số không hữu hạn. Ghi nguyên nhân kết thúc trận trong kết quả hồi quy.
- Kiểm toán 195 quy tắc, lập 270 đối chiếu lịch sử và chạy hồi quy 27.000 trận. Ranking, Team Optimizer và Global Sweep vẫn khóa.
