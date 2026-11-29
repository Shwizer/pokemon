# Benchmark vòng tròn toàn bộ đội

Tài liệu lưu trữ của v4.1. Bảng đang hoạt động dùng Unified live. [Báo cáo hiện hành](../combat-live/REPORT.md)

Trong Lab, mở **Xếp hạng thử nghiệm → Vòng tròn toàn bộ đội**. Mặc định mở phân đội ưu tiên bổ trợ. Chọn **Toàn bộ tổ hợp** để xem hạng vòng tròn, số trận, thắng, hòa, thua và điểm của 680 đội. Các kết quả sáu đội mốc và thay thành viên nằm trong **Các nghiên cứu đối chứng**.

- Toàn bộ 680 tổ hợp 3v3 hợp lệ từ 17 dạng đã hỗ trợ. Mỗi đội gặp 679 đối thủ, hai trận mỗi cặp và đảo bên ở trận thứ hai. Tổng cộng 230.860 cặp, 461.720 trận và 1.358 trận mỗi đội.
- Thắng 3 điểm, hòa 1, thua 0. Đội bằng điểm đồng hạng. Vị trí sau nhóm đồng hạng tính theo số đội đứng trước.
- Dùng tham chiếu v4.1, AI Chiến thuật cho hai bên, seed 0 và đầu tư mặc định. Mẫu này không đo mức biến động qua AI, seed hoặc hồ sơ khác. Ranking chính thức vẫn khóa.
- Có 2.395 trận hòa, gồm 359 trận chạm giới hạn 300 hành động. Mỗi trận đó tính 1 điểm cho mỗi đội.

| Hạng | Đội | Thắng | Hòa | Thua | Điểm |
|---:|---|---:|---:|---:|---:|
| 1 | Koraidon · Miraidon · Mesprit | 1.353 | 0 | 5 | 4.059 |
| 2 | Arceus Sáng Thế · Koraidon · Miraidon | 1.338 | 0 | 20 | 4.014 |
| 2 | Koraidon · Miraidon · Zygarde Flare | 1.338 | 0 | 20 | 4.014 |
| 4 | Miraidon · Koraidon · Archaludon | 1.334 | 0 | 24 | 4.002 |
| 644 | Mega Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực | 133 | 0 | 1.225 | 399 |

Kiểm tra lại bảng mặc định bằng `node tools/round-robin.mjs --check`. Để thử hồ sơ hoặc seed khác, ghi vào tệp riêng, ví dụ `node tools/round-robin.mjs --profile release-g10 --seed 42 --out /tmp/round-robin-g10.json`. Tệp bảng có mã băm catalog, cài đặt, số trận và kết quả đủ 680 đội. [Bảng điểm JSON](../../reports/archive/catalog/round-robin-v41.json)


## Phân đội chỉ theo điểm

Chọn tổ hợp có điểm cao nhất trong số các đội có đủ ba Pokémon chưa được xếp. Đánh dấu cả ba đã có đội rồi chọn tiếp. Khi không đủ ba thành viên mới, ưu tiên dùng nhiều Pokémon chưa có đội nhất và lấy điểm để chọn đội trong nhóm này. Các đội bằng điểm dùng thứ tự ổn định từ bảng vòng tròn.

| Đội | Thành viên | Điểm vòng tròn |
|---:|---|---:|
| 1 | Koraidon · Miraidon · Mesprit | 4.059 |
| 2 | Arceus Sáng Thế · Zacian Vua Kiếm · Zamazenta Vua Khiên | 3.944 |
| 3 | Unova Kyurem · Black Kyurem · White Kyurem | 3.909 |
| 4 | Zygarde · Zygarde Flare · Archaludon | 3.492 |
| 5 | Eternatus · Necrozma Nhật thực · Ho-Oh | 986 |
| 6 | Arceus Sáng Thế (mượn từ đội 2) · Mega Necrozma · Necrozma Nguyệt thực | 2.302 |

Số đội là thứ tự chọn. Đội 6 chứa hai Pokémon còn lại và một thành viên mượn. Tổng cộng 17 Pokémon có đội, với một lượt mượn để đủ sáu đội 3v3.


## Phân đội ưu tiên bổ trợ

Mỗi Pokémon có một đội chính. Tìm cách chia hợp lệ cho toàn bộ roster với đúng một lượt mượn. Ưu tiên số nhóm có tương tác phụ thuộc vào đồng đội cụ thể, sau đó số nhóm hỗ trợ đã ghi trong quy tắc, cuối cùng là tổng điểm vòng tròn. Bảng điểm và engine giữ nguyên. Danh mục hiện tại bao phủ Paldea, Unova, Galar, Necrozma, hai Zygarde và các hỗ trợ đã nêu, chưa bao phủ mọi tương tác có thể có trong engine.

| Đội | Thành viên | Điểm vòng tròn | Bổ trợ trong bộ kỹ năng |
|---:|---|---:|---|
| 1 | Miraidon · Koraidon · Archaludon | 4.002 | P4–P5. Dragon Royale và Alloy tăng hiệu lực khi đủ bộ. |
| 2 | Zacian Vua Kiếm · Zamazenta Vua Khiên · Eternatus | 3.927 | GA1–GA3, GA6, GA8. Hai Vua bổ trợ nhau, Eternatus kế thừa nội tại. |
| 3 | Arceus Sáng Thế · Mesprit · Ho-Oh | 3.915 | AR8–AR11. Mesprit trả HP để đồng minh dùng Nộ. Cơ chế cũng dùng được ở các đội khác. |
| 4 | Unova Kyurem · Black Kyurem · White Kyurem | 3.909 | U1–U3. Black/White kích Overclocking và Unova kế thừa thuộc tính. |
| 5 | Mega Necrozma · Necrozma Nhật thực · Necrozma Nguyệt thực | 399 | N2–N6, N9, N14–N15. Hai nguồn Prism Armor, Pro kế thừa, Photon Geyser nối tầng và Dusk/Dawn. |
| 6 | Zygarde · Zygarde Flare · Archaludon (mượn từ đội 1) | 3.492 | Z1–Z3 và P5. Cặp Zygarde kích Power Construct, Archaludon hỗ trợ cả hai đồng minh Rồng. |

### Đối chứng khi thay một thành viên

Giữ vị trí và hai thành viên đầu như ghi trong từng mẫu. Mỗi tổ hợp chơi 2.304 trận với sáu đối thủ tham chiếu, ba cặp AI, cả hai chiều và 64 seed 256–319. Khoảng 95% tính theo chênh lệch ghép cặp theo seed. Mốc của từng nhóm là dòng đầu tiên.

| Hai thành viên giữ nguyên | Thành viên thứ ba | Điểm vòng tròn | Thắng trong mẫu | Chênh lệch thắng so với mốc |
|---|---|---:|---:|---:|
| Miraidon · Koraidon | Archaludon | 4.002 | 1.875/2.304 | Mốc |
| Miraidon · Koraidon | Mega Necrozma | 3.990 | 1.447/2.304 | −18,58 điểm %, khoảng −19,62 đến −17,53 |
| Miraidon · Koraidon | Mesprit | 4.059 | 1.926/2.304 | +2,21 điểm %, khoảng +0,80 đến +3,63 |
| Necrozma Nhật thực · Necrozma Nguyệt thực | Mega Necrozma | 399 | 285/2.304 | Mốc |
| Necrozma Nhật thực · Necrozma Nguyệt thực | Arceus Sáng Thế | 2.471 | 400/2.304 | +4,99 điểm %, khoảng +4,13 đến +5,85 |
| Necrozma Nhật thực · Necrozma Nguyệt thực | Archaludon | 396 | 90/2.304 | −8,46 điểm %, khoảng −9,21 đến −7,72 |

Điểm 3.990 của đội Miraidon–Koraidon–Mega là kết quả của cả đội. Khi giữ nguyên cặp đó và đổi riêng thành viên thứ ba, Mega kém hơn Archaludon trong mẫu này. Mega vẫn có Neuroforce hỗ trợ đồng minh hệ Rồng. Tam Thần giữ các tương tác riêng của Mega, Nhật và Nguyệt. Khi chỉ xét thắng, mẫu thay Mega bằng Arceus có kết quả cao hơn. Quy tắc ưu tiên bổ trợ giữ Tam Thần để sử dụng đầy đủ bộ cơ chế, đồng thời bảng **Chỉ theo điểm** vẫn cho phép chọn theo mục tiêu thắng.

Kiểm tra lại bằng `node tools/team-synergy-audit.mjs --check`. Phần đối chứng có trong bảng phân đội của Lab. [Dữ liệu đối chứng](../../reports/archive/catalog/team-synergy-audit-v41.json) · [Quy tắc PvP](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md) · [Hồ sơ Zygarde Flare](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L895)
