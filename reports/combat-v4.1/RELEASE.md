# Combat Engine v4.1 · Bản nghiên cứu

Battle Simulator, xếp hạng, tối ưu đội, quét đội hình và so sánh đội hình dùng chung Battle trong Web Worker. Có replay, nhật ký, hệ số sát thương, modifier ledger và đối chiếu dữ liệu thực chiến. Web xuất tĩnh. Bộ dữ liệu xếp hạng chỉ tải khi mở trang tương ứng.

## Nghiệm thu

- **Phần mềm nghiên cứu** chạy desktop/mobile, vượt qua kiểm thử Worker/Node, bộ lọc, giới hạn sweep, so sánh đội, tải báo cáo và cảnh báo. [Kiểm thử](REGRESSION.md)
- **Độ chính xác game** còn thiếu đối chứng kiểm soát cho Bền, Chính xác/Né, công thức sát thương, mốc dấu, các dạng của Necrozma và Smashing Blade. Khoảng lấy mẫu ở UI chỉ bao phủ các trận mô phỏng và roster chọn. [Backlog xác minh](RESEARCH_BACKLOG.md)
- **Ranking, Team Optimizer và Global Sweep chính thức** đang khóa theo nghiệm thu độ chính xác game. 68 mã vẫn đối chiếu theo v4.0, 47 Full/21 Partial. Phần bổ sung nguồn của ba skill Mega Necrozma có test riêng. Bảng v4.0, dữ liệu nguồn, replay cũ và Alpha 2 giữ nguyên byte. [Kiểm toán](MECHANICS_AUDIT.md) · [Bảng 68 mã](../combat-v4.0/RULE_MATRIX.csv)
- **Tích hợp main** cần PR, CI thành công và thỏa điều kiện bảo vệ nhánh. Repo có hướng dẫn triển khai static và Docker; workflow hiện có là kiểm thử. Xác minh host đang hoạt động cần thông tin cấu hình triển khai của repository. [Actions](https://github.com/Shwizer/pokemon/actions/workflows/checks.yml) · [Triển khai static](../../DEPLOYMENT.md)

## Báo cáo nghiên cứu

Kỹ năng Mega được đối chiếu với hồ sơ nguồn. AI theo trạng thái được cung cấp bên cạnh các chính sách cũ. Cải thiện kỹ năng hoặc AI không làm Tam Thần Necrozma mạnh ngang các đội mốc trong nghiên cứu. Các phép thay roster, 2×2 và nhóm kiểm tra lại cho biết vị trí nào phụ thuộc profile hoặc AI. [Xếp hạng và phương pháp](RANKING_STUDY.md) · [Số liệu kiểm toán](focus-audit.json) · [Trace nén](focus-traces.ndjson.gz)
