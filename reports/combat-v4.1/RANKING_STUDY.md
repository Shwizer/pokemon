# Xếp hạng và đội hình thử nghiệm v4.1

Tài liệu lưu trữ của v4.1. Bảng đang hoạt động dùng Unified live. [Báo cáo hiện hành](../combat-live/REPORT.md)

Bộ dữ liệu có **1.060.992 trận** giữa các cấu hình nghiên cứu. Bảng ứng dụng trình bày thứ hạng riêng của từng cấu hình cùng khoảng từ các profile đã thử. Tất cả đội và matchup đều được đánh dấu thiếu dữ liệu xác minh trong game. [Dữ liệu tái lập](../../reports/archive/catalog/research-ranking-v41.json)

| Khảo sát | Đội | Seed | Phạm vi |
|---|---:|---:|---|
| Vòng tròn lịch sử v4.0 | 6 | 32 | Snapshot gốc giữ và tái lập từng byte. |
| Vòng tròn v4.1 | 6 | 64, từ 0 đến 63 | 9 cặp AI theo thứ tự, đảo bên, 4 profile. 69.120 trận. |
| Sàng lọc đội hỗn hợp | 254/680 | 12, từ 0 đến 11 | Tất cả tổ hợp thay một người từ sáu đội, cộng các tổ hợp cần cho so sánh hiệp đồng. Mỗi đội gặp cùng sáu đối thủ và ba cặp AI, đảo bên. |
| Kiểm tra lại | 12 | 96, từ 128 đến 223 | Hợp các đội mốc và nhóm năm đầu từng profile, thêm ứng viên sát ngưỡng có khoảng mẫu chồng lấn. Dùng seed mới. |
| Thay người và hiệp đồng | 252 cặp thay, 3 phép hiệp đồng | 12, từ 0 đến 11 | Giữ đối thủ, AI, seed và vị trí trong đội. Tính chênh lệch theo khối seed. |

## Phạm vi và phép đo

- Roster 17 dạng có skill kit v4.1, cho phép đồng thời các dạng được xác nhận như ba Necrozma, ba Kyurem và Zygarde/Flare. Mỗi dạng xuất hiện tối đa một lần mỗi đội. Loại hồ sơ lưu trữ, giữ Arceus CH Dynamax. Hai bên có thể dùng cùng dạng khi đối chứng. Đội khảo sát giữ Pro và chiêu đã được hỗ trợ, hệ số đầu tư 1, cùng cờ Cộng hưởng từ hồ sơ. Không suy từ ID loài sang danh tính dạng khác. Không mô phỏng Beast Slash/Blast hoặc Pro/trang bị chưa có mô tả.
- Vòng tròn giữ ba AI cũ để đối chiếu. Sàng lọc và kiểm tra lại dùng Chiến thuật/Chiến thuật, Theo trạng thái/Tấn công, Ngẫu nhiên/Chiến thuật. Với mỗi cặp, chính sách đi cùng đội khi đảo bên. Phép chấm có một đối thủ trùng lineup khi ứng viên là đội mốc. Hạng theo từng cặp AI được xuất riêng để kiểm tra độ nhạy. Tỷ lệ thắng giữ hòa trong mẫu số.
- Đội hỗn hợp được sắp theo mã dạng để xác định thứ tự duy nhất; sáu đội mốc giữ thứ tự nguồn. Khi đo thay người, thành viên mới vào đúng ô người đi. Một số thứ tự khác thứ tự sàng lọc, nên chạy lại theo đúng ô trước khi tính chênh lệch. Phép hiệp đồng 2×2 giữ một thành viên và hai vị trí, đối chiếu bốn cấu hình; chênh lệch điều kiện nằm trong −200 đến +200 điểm phần trăm.
- Gộp số liệu mỗi seed thành khối trước khi tính khoảng 95%. Khoảng tham số mô tả các profile đã thử. Khoảng lấy mẫu có cận bảo thủ ở biên 0/1, không dùng để tuyên bố ý nghĩa thống kê toàn bảng. Hạng kế nhau vẫn có thể chồng khoảng; nhóm được kiểm tra lại cũng không đại diện cho đội chưa vào vòng đó.
- Bốn cấu hình nghiên cứu gồm mốc giữ F₀/r/k, G10 + Bền/Cộng hưởng theo phép nhân, timing cuối chiêu + Overclocking tương đối, và Smashing kế thừa + Cosmic ngắn. Giả định được nêu trong UI và trong mã. [Hồ sơ cơ chế](../../apps/web/app/research/unified/profiles.ts)

## Đọc kết quả

Vòng tròn sáu đội cho Paldea dẫn ở ba hồ sơ; Galar dẫn ở hồ sơ Smashing kế thừa + Cosmic ngắn. Trong 12 đội kiểm tra lại, Miraidon–Koraidon–Mesprit đứng đầu ba hồ sơ; Galar đứng đầu hồ sơ kế thừa. Theo trạng thái/Tấn công, cùng lineup Miraidon–Koraidon–Mesprit có thể đứng hạng 5 trong tham chiếu, so với hạng 1 ở Chiến thuật/Chiến thuật. Hai đội đầu tham chiếu có khoảng mẫu chồng lấn nhẹ, nên độ chắc của thứ tự riêng trong mẫu còn hạn chế ngay cả sau 96 seed.

Đối chứng thay một người trong Tam Thần Necrozma cho thấy thay Mega hoặc Nguyệt bằng Arceus có thể tăng khoảng 11,57 điểm % trong cùng roster đối thủ ở tham chiếu. Hai phép thay đồng hạng này không xác định giá trị riêng của Mega, Nguyệt hoặc Arceus. Tương tác giữa Nhật/Nguyệt, hai Vua hoặc cặp Paldea cũng phụ thuộc người thứ ba và sáu đối thủ. Chỉ công bố thống kê cá thể theo đúng đối chứng, không xếp hạng Pokémon riêng.

Tổng cộng 13 trận chạm giới hạn 300 hành động (0,00123%), được tính hòa. Tái lập riêng từng trường hợp xác nhận tất cả dừng vì giới hạn hành động, không phải lỗi tiến trình. Mười một trận Zacian–Zamazenta–Flare gặp Unova còn tiếp diễn tại 1.000 hành động do vòng hồi phục/khiên, khống chế và tốc độ bất cân xứng giữa hai người sống cuối. Hai trận Miraidon–Koraidon–Flare gặp Unova kết thúc ở hành động 415 khi kiểm riêng với giới hạn cao. Giữ giới hạn chung để so sánh công bằng và bảo vệ tài nguyên.

## Bản sử dụng trên web

- **Tối ưu đội thử nghiệm** giữ từ 0–3 thành viên, chọn đối thủ, AI và tối đa ba hồ sơ. UI báo số tổ hợp thỏa điều kiện và số trận trước chạy.
- **Quét đội hình thử nghiệm** chạy đủ 680 đội ở cấu hình mặc định, 8.160 trận. Nếu yêu cầu nhiều hơn 12.000 trận, hệ thống báo số đội tối đa hoặc cho người dùng giảm các chiều khảo sát. Khi chọn ít đội hơn số tổ hợp, lấy mẫu theo seed. Kết quả hiện nhóm 30 đầu và tải toàn bộ JSON.
- **So sánh đội hình** dùng cùng đối thủ, AI, chiều và seed; trả về điểm riêng từng đội và chênh B−A với khoảng mẫu. **So sánh Pokémon** tiếp tục tra Base Stats và nguồn từng hồ sơ.
