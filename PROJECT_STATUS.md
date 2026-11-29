# Trạng thái Live Combat Benchmark

Web dùng Unified 4.1.0-live.2 cho mô phỏng, tối ưu và vòng tròn. Bảng điểm và ma trận được tính trên thiết bị sau khi hoàn thành benchmark. Xem [báo cáo Phase 2](reports/combat-phase2/REPORT.md).

| Phạm vi | Kết quả |
|---|---|
| Hồ sơ nền | 91 mục hiện hành từ nền v1.9, gồm Arceus Sáng Thế Cộng hưởng Dynamax |
| Hồ sơ Đột phá | v1.0, 18 dạng, 109 nhánh, truy xuất nguồn |
| PvP v2.0 | Tra cứu 68 mã theo nguồn. Cập nhật ba dạng Necrozma và sáu đội tham chiếu |
| Web | Tĩnh, nguồn JSON và Markdown, bộ tính chạy trên trình duyệt |
| Lưu trữ | Nhánh, duyệt và replay theo thiết bị. Có nhập replay tương thích v1.8 |
| Mô phỏng | 3v3 tham chiếu với 18 dạng đủ điều kiện kỹ thuật, gồm Deoxys CH. 73 dạng chưa có bộ kỹ năng sẵn sàng cho Live |
| Xếp hạng | Live Benchmark theo các đội đã chốt, mặc định 1.000 trận/cặp. Pool và IndexedDB hỗ trợ khôi phục. Chưa nghiệm thu độ chính xác game |
| Tối ưu | Sàng lọc 4 seed và đối chứng 32 seed có đảo phe, khóa thành viên và khóa đội, toàn roster đủ điều kiện hoặc giải tùy chỉnh |
| Build | Đạo cụ và khuếch đại tùy chọn. ACT-01/03 mở đúng chủ sở hữu. Cơ chế còn thiếu định lượng được ghi theo mã |
| Lịch sử | Benchmark cũ nằm ngoài static export. Công cụ kiểm thử và tệp đối chứng vẫn có trong repo |

Xem [báo cáo v3.6](reports/combat-v3.6/REPORT.md), [coverage](reports/combat-v3.6/COVERAGE.md) và [hướng dẫn triển khai](DEPLOYMENT.md).
