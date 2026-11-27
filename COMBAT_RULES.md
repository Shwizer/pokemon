# Quy tắc chiến đấu

| Quy tắc | Trạng thái trong Lab | Nguồn |
|---|---|---|
| Mỗi nguồn cộng hưởng tăng 50% ST thường, tuyến tính; chủ sở hữu miễn | Thực thi trong Research. Đếm chủ sở hữu còn trụ là giả định | §3, §18.1 |
| Tăng và giảm ST độc lập nhân; giảm 18% nhiều tầng gộp một nguồn | Có hàm tính, test riêng | §16.1 |
| Harvest tách riêng, chịu Giáp Nặng, mặc định chịu hộ thuẫn | Thực thi cho nhánh đã khai báo | §16.1, §18.1 |
| Giáp Nặng giới hạn mỗi thành phần ở 25% HP tối đa | Thực thi trước hộ thuẫn theo giả định nghiên cứu | §16.1 |
| Hộ thuẫn, khiên không xóa, xuyên và xóa, Hồn Hộ Vệ | Resolver và unit test; tập kỹ năng hiện có ít đường cấp phòng thủ | §18.1 |
| Sát thương chuẩn | Có phân loại trong hàm tính; chuyển đổi Awakening Power chưa thực thi | §21 |
| Thay đổi phần ST khắc hệ vượt trung tính | Có hàm và kiểm thử. Research hiện dùng tương tác hệ trung tính | §18.1 |
| Speed, Cooldown, Nộ và Choáng | Mô hình đồng hồ, CD, Nộ do đánh/kết liễu và mất lượt do choáng | §16.2, §18.2, §19.2 |

Engine dùng công thức nghiên cứu `scale × uy lực × công / (thủ + 80)`. Xuyên thủ dùng mẫu số 180. Seed phân thứ tự đồng tốc; các chiến thuật chọn theo heuristic. Dừng sau 240 hành động và ghi hòa nếu chưa phân thắng bại. Phần thưởng Nộ từ sát thương nhận, bạo kích và độ chính xác chưa được mô hình hóa. Mọi giả định nối với phiên bản model xuất hiện trong lần chạy.
