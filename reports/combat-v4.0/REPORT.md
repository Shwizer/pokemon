# Combat Engine v4.0 · Evidence-Based Simulation & Experimental Ranking

Tích hợp vào Pokeland Legends Lab hiện có. Battle Simulator, Web Worker và công cụ dòng lệnh dùng cùng engine. Dữ liệu chạy trên web tĩnh. [Nghiệm thu phần mềm và độ chính xác game](ACCEPTANCE.md)

## Bản bàn giao

- Battle Simulator 3v3 có 17 hồ sơ, sáu đội mẫu, đầu tư riêng, một nhánh Zygarde bổ sung, AI chéo, đối chiếu cùng seed và combat log/ledger của trận mẫu từng profile. [Mechanic Profiles](MECHANIC_PROFILES.md)
- Experimental Ranking có thứ hạng theo profile, matchup, sai số mẫu, mức nhạy và thống kê sử dụng/sống sót. [Xếp hạng thử nghiệm](EXPERIMENTAL_RANKING.md) · [Phân tích độ nhạy](SENSITIVITY_ANALYSIS.md)
- Bảng đối chiếu đủ 68 mã và 195 dòng cơ chế. Kết quả hiện là 47 Full, 21 Partial; 171 Verified, 15 Model và 9 Blocked. 24 dòng có phần mở được phân loại, ghi nguồn, giải pháp và test. [Rule Matrix](RULE_MATRIX.csv)
- Trình nhập dữ liệu thực chiến có mẫu trống và công cụ so tự động. Protocol cho 24 mã nêu đội, điều kiện, dự đoán phân biệt và cỡ mẫu. [Protocol](GAME_VALIDATION_PROTOCOL.md)
- Giữ nguyên mốc Alpha 2 và v3.6. Trace nghiên cứu chứa chuỗi lượt và ledger của Galar–Arceus và Galar–Paldea. [Hồi quy](REGRESSION.md) · [Trace nén](opening-comparison.ndjson.gz) · [Changelog](CHANGELOG.md)

## Kiểm toán bằng chứng

Thứ tự tài liệu khi xung đột là PvP v2.0, Đột phá v1.0, rồi hồ sơ v1.9. Đối chiếu các lựa chọn theo lịch sử v3.6 (802b3b6), v3.5 (c43b3f4), benchmark roster (d9da339), bản migrate static (6643125) và Alpha 2 khóa SHA. Alpha 3, Galar Audit và Galar Opening Audit trong gói handoff giải thích lựa chọn mô hình ở các bản trước. Các mốc đó kiểm tra hành vi engine với các giả định đã ghi. [PvP](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md) · [Đột phá](../../data/source/Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md) · [Hồ sơ v1.9](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md)

## Dữ liệu thực chiến còn thiếu

1. **Công thức ST.** Video đòn đơn, xuyên thủ và đòn kép với ít nhất ba mức công/thủ và số ST thành phần để tách F₀, k, làm tròn và kênh HP.
2. **Chính xác, Né, Bền và Cộng hưởng.** Số trúng/hụt/bạo theo chiêu và mức Bền/Né, các nhóm 0–3 nguồn, mục tiêu CH/BC và trước/sau KO nguồn, mở rộng đến Overclocking.
3. **Ultimate Being.** Void hạ đích có dấu sớm khi còn ít nhất một đích sau sống, có video từng thành phần.
4. **Mở màn và Galar.** Speed thực chiến, gauge trước/sau cấp lực, lớp Smashing theo nguồn, Pro/trang bị, trận cùng đầu tư gặp Arceus hoặc Paldea.
5. **Tương tác ít gặp.** Flash Cannon với bảo vệ, chuyển buff/stat với Hàm Quang và Shadow, hạn Bind/Cosmic, ngưỡng/CD Dusk/Dawn.
