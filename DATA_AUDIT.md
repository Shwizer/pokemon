# Kiểm toán dữ liệu v1.8

Dry-run đi qua 29 mục cấp một và 74 mục con §25. Nhập 92 mục hồ sơ và 735 mục kỹ năng/đặc tính/Pro/bị động. Tập 735 có metadata được parse khi cấu trúc câu cho phép. Mỗi mục giữ mô tả, dòng gốc và trạng thái. Có 71 trích dẫn quy tắc. Tài liệu Markdown được lưu nguyên byte với SHA-256 `350af8d9e991ecfd7fd1774dccb40d55986ef6871c10ba407cbd5282f190aa08`.

| Kiểm tra | Kết quả |
|---|---|
| Hồ sơ nguồn | 18 dòng bảng chính và 74 dòng bảng bổ sung, mỗi dòng liên kết mục mô tả |
| Chỉ số | 91 bộ đủ sáu chỉ số; cả 91 BST khớp tổng |
| Chỉ số chưa có | Arceus Bá Chủ Dynamax |
| Hệ cơ thể chưa chuẩn hóa | 74 hồ sơ bổ sung. Hệ chiêu vẫn độc lập với hệ cơ thể |
| Danh tính chờ đối chiếu | 6 hồ sơ được gắn UNKNOWN; số dạng độc lập chưa chốt |
| Cấp tạm xác định | Necrozma Nguyệt thực |
| Vấn đề | 92 mục kiểm toán lúc nhập, gồm khoảng trống trường, vấn đề danh tính và phát hiện đối chiếu |
| Benchmark v1.7 | Có bảng tổng hợp trong §19. Các tệp Python, CSV và log độc lập vắng trong checkout |

Những nhóm cần đối chiếu gồm tên Home/Ruins của Arceus, thời hạn Tụ Quang của Archaludon, cách cộng nội tại kế thừa của Eternatus, thứ tự kế thừa Unova Kyurem, tham số Photon Geyser và nguồn chuyển đổi 25% sát thương chuẩn. §26 liệt kê tám nhóm số bất thường. Các giá trị gốc được giữ để duyệt, các tham số đó chưa được đưa vào mô hình.

Suicune và Tapu Bulu dùng tên được nguồn giải thích, giữ alias thư mục gốc. Tên kỹ năng giống nhau có bản ghi theo hồ sơ, ví dụ Dragon Royale của Miraidon và Koraidon. Hiệp đồng tham chiếu có mục dẫn nguồn trong Team Builder.

Các mục chưa cấu trúc hóa gồm phần lớn điều kiện kích hoạt, thành phần damage, buff, Pro slot, đột phá và tương tác skill. Cần duyệt thủ công từng dòng khó phân tích trước khi dùng chúng để chạy máy hoặc chấm sức mạnh. Mục Audit cung cấp bản gốc, nguồn, tác động, đề xuất và trạng thái. Bộ ảnh trong RAR được tài liệu nhắc tới chưa đi kèm phiên này.
