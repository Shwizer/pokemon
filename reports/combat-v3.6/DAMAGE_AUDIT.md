# Kiểm toán Void và các trận ngắn

## Toàn bộ 24 first-action wipe

Tái lập 24 ca từ mã v3.5 đúng commit và xác minh các dòng smoke trước khi phân tích. Mỗi bản ghi chứa trận v3.5, trận v3.6 mặc định, trận đối chứng dời dấu sau cast, và sáu thứ tự vị trí đối thủ. [Trace 24 ca, NDJSON nén](first-action-wipes.ndjson.gz)

1. Cả 24 ca Arceus có 0 Nộ, Mesprit sống và có 478 maxHP. Điều kiện AR8–AR11 cho phép thanh toán `0,8 × 478 = 382,4 HP`. Trace xác nhận Mesprit từ 478 còn 95,6 HP trước khi Void bắt đầu. Test riêng xác nhận phong ấn chặn trước trả phí, và đủ Nộ không chạm HP Mesprit.
2. **Ultimate Being là Đặc tính Creation của Arceus CH.** Không có cơ chế này trong ba hồ sơ Necrozma. Hai nguồn Prism Armor của Nhật thực và Nguyệt thực là lớp phòng thủ khác. [Hồ sơ v1.9 dòng 127](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L127) · [PvP v2.0 dòng 101–112](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L101)
3. Void có hai phần DAM và CRIT, uy lực 100 mỗi phần. Cả hai xuyên thủ. Kiểm toán tính lại mỗi thành phần từ (k=7/15), công 480,6, các lớp khắc hệ, Resonant, crit, dấu, giảm ST và điều kiện khiên. Test độc lập cho Mega Necrozma trước dấu dùng (1+(2-1)×0,75²=1,5625), (0,85²) từ hai nguồn giảm ST và Resonant (×2,5). Kết quả ở mô hình là **632,977734375** trước dấu và **1.265,95546875** sau dấu. Mega chỉ mất **170 HP** do đã gục, và phần thứ hai không chạy.
4. v3.6 giữ tối đa một lượt kế tiếp từ AR6 sau một Void. Trước đó từng KO được đẩy riêng, có thể làm Arceus đi nhiều lượt ngay cả khi chỉ dùng một chiêu. Chặn lượt thừa này không thay đổi 24 first-wipe vì chúng kết thúc trong cast đầu. Trường `ultimateBeing` ghi riêng với hệ số chiêu để kiểm xem đích nào được tăng ST.
5. Nguồn ghi chuyển dấu khi đích gục và lượt Arceus kế tiếp đến ngay nếu Void kết liễu đích có dấu. Hồ sơ không ghi rõ chiêu AOE định giá từng đích sau mỗi KO hay chốt dấu cho cả cast. Với tái định giá giữa các đích, cả 24 ca wipe. Chuyển dấu sau khi cast kết thúc còn **12/24**, đều là Necrozma. 12 ca Zygarde mất first-wipe trong đối chứng, Arceus vẫn thắng sau hai hành động. Trong sáu hoán vị vị trí địch cho mỗi cấu hình, nhánh mặc định giữ **144/144** wipe. Vì thời điểm đổi dấu còn thiếu nguồn, chưa thể xác nhận 24 wipe đều xảy ra trong game. [Kết quả từng cấu hình](comparison.json)

Mốc thời gian của dấu và lần rút RNG để chọn đích mới thay đổi cùng nhau trong đối chứng. Đó là hai hành vi tái lập của engine, chưa đủ để ước lượng xác suất thực chiến. Không sửa hệ số Void, HP, chi phí Nộ hay ngưỡng báo động trận ngắn.

## Toàn bộ thay đổi v3.4 → v3.5

Cả 270 kịch bản lịch sử được chạy lại theo đội, AI, chiều và seed 0. Có **186** kịch bản sai khác ít nhất một sự kiện lịch, cast hoặc sát thương trong phép chiếu. 84 kịch bản còn lại khớp các sự kiện đã chiếu. Tệp nén có event đến khi kết thúc cho cả 186, gồm event sai khác đầu, nguồn cơ chế khả dĩ, log khóa/miễn, sát thương và dấu. [186 đối chiếu có trace](historical-divergences.ndjson.gz)

| Nhóm | Số chuyển từ >3 sang ≤3 | Bằng chứng |
| --- | ---: | --- |
| Unova – Necrozma | 12 | Ở v3.4, Đóng băng tự gây bị Hàm Quang phản làm Black hoặc White mất lượt. Ở v3.5, miễn Đóng băng có nguồn từ White chặn cả hiệu ứng bị phản, giữ được Dragon Roar và lượt AOE nối tiếp. Bỏ riêng miễn này trong bản replay v3.5 làm **12/12** ca vượt ba hành động, thành 8 hoặc 12. |
| Unova – Zygarde | 6 | Cả hai phiên bản đều cho Black kết liễu Zygarde đầu trận. Ở v3.5, White nhận bonus Fusion Flare lên Archaludon đang Đóng băng và kết liễu ở lượt hai. Ví dụ damage vào khiên/HP tăng từ 255,9685 lên 511,9369. Sau đó Outrage Blade kết liễu Flare ở lượt ba. Bỏ riêng hệ số Fusion làm **6/6** ca lên năm hành động. Bỏ riêng hệ số Nộ và crit tăng thêm của Outrage làm **6/6** ca lên bốn hoặc bảy hành động. |

Có **0** trận chuyển ngược từ ≤3 sang >3 trong cặp v3.4–v3.5. Các phép bỏ cơ chế chỉ chạy trong công cụ kiểm toán trên checkpoint để tìm nguyên nhân. Các công thức của phiên bản phát hành không đổi theo kết quả đối chứng. 168 trận thay đổi diễn biến nhưng không đổi phân loại vẫn có trace. Khi nhiều hiệu ứng hoặc nhánh RNG đổi cùng lúc, log nêu sai khác có thể tái lập. Nó chưa chứng minh một nguyên nhân đơn lẻ cho kết quả cuối của từng trận. [Bảng chuyển loại và các phép đối chứng](comparison.json)

## v3.6 và ngưỡng điều tra

Smoke v3.6 vẫn có **138/270** trận ≤3. Chạy seed 0–99 có **11.221/27.000** trận ≤3. Ví dụ v3.6 bỏ lần chen lượt dư của Arceus trong Paldea Aggressive đối đầu Arceus Tactical. Hai phía đổi chỗ đều thấy sai khác đầu tiên từ lượt Arceus thêm sang lượt Mesprit thường. [36 sai khác mới](v36-divergences.ndjson.gz)

Ngưỡng cảnh báo 5% giữ nguyên. Tỷ lệ cao đã được kiểm tra bằng trace và đối chứng ở các điểm phát hiện. Chưa có replay game để khẳng định mức này đáng tin cho Ranking ở phạm vi chung.
