# Experimental Ranking v4.0

Trong Lab chọn **Experimental Ranking**. Bảng mặc định hiển thị riêng profile tham chiếu, cho đổi profile, xem dải thứ hạng và tỷ lệ thắng, lọc matchup theo đội, và đối chiếu cùng seed. Bảng dưới đây ghi kết quả cho một profile và dải các profile đã thử. Ranking và Global Sweep chính thức dùng cửa nghiệm thu riêng.

| Đội | Hạng tham chiếu | Thắng tham chiếu | Khoảng mẫu 95% | Khoảng hạng | Khoảng thắng qua profile |
|---|---:|---:|---:|---:|---:|
| Paldea | 1 | 87.19% | 85.59% – 88.79% | 1 – 2 | 77.92% – 90.00% |
| Galar | 2 | 72.85% | 70.59% – 75.10% | 1 – 2 | 70.52% – 86.88% |
| Unova | 3 | 64.17% | 62.08% – 66.25% | 3 – 3 | 58.09% – 64.44% |
| Arceus | 4 | 48.30% | 47.00% – 49.60% | 4 – 4 | 47.60% – 52.22% |
| Zygarde | 5 | 26.98% | 25.71% – 28.25% | 5 – 5 | 25.90% – 29.41% |
| Necrozma | 6 | 0.00% | 0.00% – 10.89% | 6 – 6 | 0.00% – 0.17% |

Paldea đứng đầu 22 profile và Galar đứng đầu 1. Mỗi profile có 2,880 trận mỗi đội. Thắng chia cho số trận gồm cả hòa. Hạng đồng điểm dùng cùng thứ hạng. Các matchup, AI đối đầu và tỷ lệ ở từng bên nằm trong JSON.

Khoảng mẫu 95% dùng trung bình và sai số chuẩn theo 32 khối seed. Nếu toàn bộ khối cùng ở biên 0 hay 1, dùng cận bảo thủ theo xác suất có sự kiện trong một khối. Trường hợp phương sai bằng 0 ngoài biên dùng cận Hoeffding. Các khoảng là thống kê mô phỏng, chưa hiệu chỉnh đa so sánh. Khoảng qua profile ghi min–max của các giả thuyết đã thử, chưa bao gồm các cơ chế thiếu dữ liệu hoặc ngoài khoảng chọn.

Tất cả đội và matchup thiếu xác minh game. Kết quả Necrozma gần 0% trong bộ này là tín hiệu để kiểm tra mô hình, nhất là ranh giới Dusk/Dawn, Bền, khóa stat và phản thao tác. Roster cố định chỉ cho thống kê sử dụng/sống sót, chưa đủ tách hiệu ứng từng Pokémon. Chưa công bố hạng cá thể.

[JSON theo từng hồ sơ](../../apps/web/public/catalog/experimental-ranking-v4.json) · [Độ nhạy và matchup](SENSITIVITY_ANALYSIS.md) · [Nghiệm thu](ACCEPTANCE.md)
