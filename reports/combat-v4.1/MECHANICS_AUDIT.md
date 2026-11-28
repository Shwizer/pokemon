# Kiểm toán cơ chế v4.1

Mẫu trọng điểm dùng 32 seed, chín cặp AI có thứ tự và hai chiều. Mỗi dòng gồm 2.880 trận với năm đối thủ. Số liệu mô phỏng dùng để khoanh vùng nguyên nhân và tái lập hành vi engine. [Số liệu](focus-audit.json) · [Trace nén](focus-traces.ndjson.gz)

## Necrozma

| Đối chứng | Thắng | Không cast được chiêu | Trận ≤3 hành động | First-action wipe |
|---|---:|---:|---:|---:|
| Tham chiếu v4.0 | 0 | 1.887 | 2.337 | 483 |
| Tham chiếu v4.1 | 1 | 1.887 | 2.337 | 483 |
| v4.1, AI theo trạng thái cho Necrozma | 3 | 1.887 | 2.334 | 483 |
| v4.1, Dusk/Dawn cuối chiêu | 1 | 1.905 | 2.358 | 483 |
| v4.1, kháng bạo tương đối | 1 | 1.854 | 2.313 | 480 |
| v4.1, Overclocking tính tương đối | 1 | 1.608 | 2.046 | 453 |
| v4.0, G10 F₀=200 và k=0,6 | 5 | 1.974 | 2.499 | 651 |

- **Lỗi triển khai.** Moongeist Beam của Mega chỉ có DAM, thiếu CRIT; Sunsteel Strike bỏ mất nhánh CRIT; Light That Burns the Sky thiếu đổi hệ và thiết lập tương khắc ×2 trên đích Rồng. Sửa theo hồ sơ §27 trong v4.1. Uy lực riêng của CRIT Sunsteel không có số trong ảnh, nên dùng uy lực hiển thị 60 cho thành phần đó trong mô hình và ghi rõ giả định. Dạng dự kiến của Nộ được giữ như dữ liệu nghiên cứu. [Hồ sơ v1.9 §27](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1873)
- **Chỉ số và tốc độ.** N1 xuất đúng BST 1109/958/958, lần lượt HP 170/170/170 và Speed gốc 193/174/174. Với hai nguồn Prism đã vào trận, Speed trước lượt cá nhân là 231,6/208,8/208,8 ở đầu tư 1. Giữ loại Mega/Thường/Thường và không tự gán CH. Necrozma có đòn tấn công đầu tiên ở toàn bộ 576 trận với Zygarde, 33 với Arceus, và 0 trước Paldea, Galar hoặc Unova. Zygarde vẫn thắng cả 576 trận, nên đi trước chưa giải thích được toàn bộ bất lợi.
- **Phòng thủ.** Hai lớp Prism tồn tại sau khi nguồn gục, hệ số nhận ST thường 0,85² trước các lớp khác, và hai hiệu chỉnh phần gia tăng khắc hệ. Hàm Quang cấp +50% Bền và phản debuff xác suất 100% theo N11. Cộng hưởng đối phương tăng ST thường lên đích chưa miễn CH, giữ ngoài Harvest. Hai lớp Prism không tự tạo khiên, bất tử hoặc giáp. So sánh phép trừ/nhân Bền làm tỷ lệ bạo trên các thành phần thường mà Necrozma nhận thay đổi từ 1.592/9.917 thành 2.395/9.895, nhưng vẫn chỉ 1 trận thắng. [PvP N1–N15](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L118)
- **Dusk/Dawn.** N9 cần cả Nhật và Nguyệt dưới nửa HP, tính dạng đã gục là dưới ngưỡng. Chỉ người sống nhận tác dụng. CD Pro vẫn độc lập với reset kỹ năng. So cuối từng thành phần và cuối cast cho lần kích hoạt Dusk 494→473, Dawn 375→330. Nhánh sớm hoạt động khi có cơ hội và không bù được các lần đội hết người trước hoặc trong cast.
- **AI.** AI cũ chấm uy lực từ bộ chiêu cơ bản. Chính sách theo trạng thái xét yếu tố như tầng Photon, HP, khiên/giáp, guardian và trạng thái né đã xác định. Trong đối chứng chỉ thay AI Necrozma, số cast Photon của Nhật/Nguyệt tăng từ 248 lên 303 mà số trận hoàn toàn không cast giữ nguyên. AI mới vẫn là heuristic, dùng ước lượng sát thương không bạo và chưa dự đoán toàn bộ phản ứng, lượt tương lai, lợi ích debuff hoặc hồi sinh.
- **Matchup.** Galar và Paldea mỗi bên khiến Necrozma không cast ở 513/576 trận; Unova 396, Arceus 465. 483 lượt đầu xóa đội ở reference gồm Void và một chiêu khác của Arceus (414 và 39) cùng AOE Black/White (21 và 9). Điều kiện sát thương rơi vào cùng một cast trong các trace. Không gộp cả trường hợp đối thủ hạ đội trong ba cast thành first-action wipe. Các kết quả cực đoan còn nhạy với đầu tư, các hiệu ứng Bền, cao bạo, Chính xác/Né và thời điểm phản ứng.

## Galar và Smashing Blade

Dynamax Origin mô tả kế thừa các đặc tính/bị động, loại trừ chiêu trang bị. GA1 xác nhận tính độc lập với ví dụ Guardian Press, còn nguồn Smashing sao chép có phạm vi toàn đội và mốc làm mới chưa có trace game để xác nhận. Tham chiếu chỉ dùng hiệu ứng Zacian theo nguồn. Hồ sơ kết hợp bật lớp riêng của Eternatus rồi làm mới khi Zacian Nộ, ghi là giả thuyết. So riêng trên Galar, không thay đội, AI hay seed.

| Thiết lập | Thắng trên 2.880 | Thắng Paldea trên 576 | Trận ≤3 hành động |
|---|---:|---:|---:|
| v4.1 không có lớp sao chép | 2.098 | 268 | 546 |
| Có lớp sao chép, làm mới theo chủ hiệu ứng | 2.502 | 534 | 1.452 |
| Có lớp sao chép, làm mới theo Nộ Zacian | 2.499 | 534 | 1.452 |

Lớp riêng thêm +50% Speed gốc và một hệ số sát thương ×1,5 khi điều kiện hai Vua thỏa mãn. Ledger ghi riêng từng nguồn và kiểm tra lúc mở màn/refresh. Không suy ra cơ chế từ mức tăng win rate. [PvP GA1–GA8](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L82) · [Hồ sơ v1.9 §8–10](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L244)

## G10 và trận ngắn

Giữ mốc F₀=150, r=25%, k=7/15. Với uy lực 100, công 200, thủ 200 và không có lớp khác, mốc này cho 40 sát thương. Đặt riêng F₀=200 và giữ k cho 46,67; đặt riêng k=0,6 cho 51,43; dùng cả hai cho 60. Khi k được suy thông qua r, đổi r từ .25 thành .20 làm 40 còn 32; khi k đặt riêng, r không đổi phép nhân đó. Bảng thử F₀ với k cố định cho thấy tăng F₀ làm yếu hệ số chặn của thủ dương. Đòn xuyên vẫn dùng F=0. Hồi quy giữ sát thương AOE, Cộng hưởng, Harvest, xuyên và thành phần kép theo từng kênh.

Trong mẫu Necrozma, F₀=200 riêng hoặc k=0,6 riêng đều làm số lượt đầu xóa đội tăng từ 483 lên 651 theo v4.0. Kết quả đó cần ghi nhận là độ nhạy của giả định, kể cả khi profile có cải thiện vài matchup. Mốc tham chiếu không chọn theo độ dài trận hay mục tiêu cân bằng. [Công thức nguồn §10](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L169)
