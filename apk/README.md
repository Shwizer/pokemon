# Lab phân tích APK bằng Python

Lab đọc APK như một ZIP, lập danh mục các mục và có thể trích xuất một tập tài nguyên tĩnh. Công cụ dùng thư viện chuẩn của Python 3.11 trở lên. Bộ kiểm thử tự tạo APK và ZIP lồng tổng hợp, nên lab chạy được khi không có APK thật.

[Công thức combat quan sát trong Pokeland World Beta 0.1.4](COMBAT_FORMULAS.md) ghi lại bằng chứng từ client phiên bản đó. Các công thức được lưu để đối chiếu với dữ liệu Pokeland Legends Lab.

## Chạy lab

Chạy từ thư mục chứa mã lab.

    python -B -m unittest discover -v
    python -B extract_apk.py path/to/input.apk --out local_output

Báo cáo JSON ghi SHA-256 của APK và tên, kích thước, phương thức nén, CRC-32 khai báo của từng mục. Chế độ mặc định chỉ lập danh mục. Có thể chỉ định một ZIP lồng bằng `--nested <tên mục ZIP>`. Thêm `--extract-data` để sao chép ảnh, âm thanh, font dưới `assets/` và `res/`, cùng các tệp localization có tên được hỗ trợ. Báo cáo ghi SHA-256 của từng tệp được trích xuất.

Thư mục đầu ra phải chưa tồn tại. Công cụ từ chối đường dẫn thoát thư mục, tên đụng nhau trên Windows, symlink, reparse point và mục vượt giới hạn dung lượng hoặc tỷ lệ giải nén. Nếu đọc hoặc ghi lỗi giữa chừng, giữ thư mục đó làm bằng chứng lỗi và dùng một thư mục mới cho lần chạy tiếp theo.

## Phạm vi đưa lên GitHub

Thư mục mã lab chứa công cụ, kiểm thử tổng hợp và tài liệu. APK, báo cáo kiểm kê sinh từ APK thật và các tài nguyên đã trích xuất nằm ngoài gói lab. Dùng APK mà bạn có quyền phân tích. Công cụ đọc dữ liệu cục bộ và không chạy mã trong APK.
