# Kiểm toán sát thương Mesprit – Arceus – Void

## Tái lập checkpoint

Checkpoint TypeScript v3.4 trong fixture có SHA-256 `851f4997614bfba82e837b63dff5313693bbbbacea7573673621fa2db9fef91b`. Chạy lại 15 cặp đội, 9 tổ hợp AI và hai chiều, seed 0. CSV 270 trận khớp từng byte. 24 ca first-wipe gồm 12 ca Arceus–Necrozma và 12 ca Arceus–Zygarde, tính cả đảo bên. [Tất cả 24 trace từ khởi tạo đến kết thúc](audit-v3.4/first-action-wipes.ndjson)

Bộ quan sát gọi chính engine checkpoint đã giải nén và giữ nguyên RNG, điều kiện cast, thứ tự xử lý, damage và HP. Code quan sát xác minh độc lập phép nhân cho mỗi thành phần Void và đối chiếu outcome, action count, timeout và wipe của từng trận với CSV lưu. Các trace ghi Initial/Current, HP, khiên, Nộ, lý do đủ điều kiện dùng Void, nguồn và đích thật, công/thủ hiệu dụng, thừa số, KO, phản ứng và ledger. Trường `accuracy.applied=false` mô tả cơ chế của v3.4. Cổng xác suất thường của v3.5 vẫn cần dữ liệu, và trace ghi `reason=unquantified` khi phù hợp.

## Phép tính trong 24 ca

1. Speed mở màn của Arceus là 313,6. Arceus vào lượt với Nộ 0, Void khả dụng qua Mesprit đang sống theo AR8–AR11. Một lần đổi Nộ lấy đúng 80% của 478 maxHP = **382,4 HP**, để Mesprit còn **95,6 HP**. Chi phí tính theo Current maxHP và độc lập với lượng Nộ thiếu. Mesprit chưa chạm điều kiện hồi sinh ở lần này.
2. Void AOE có hai thành phần DAM và CRIT, uy lực 100 mỗi thành phần. Công hiệu dụng của Arceus là **480,6** trong trace mở màn. Xuyên thủ đặt thủ hiệu dụng bằng 0 dù số DEF/ARM Current lớn hơn 0. Void nằm trong nhóm bỏ qua/xóa Guardian. Khiên hợp lệ hấp thụ sát thương.
3. Hệ ∞, phòng thủ theo đội, crit và dấu Ultimate Being là các lớp riêng. Đích CH của Zygarde không nhận hệ số Resonant của phe Arceus. Đích Necrozma nhận ×2,5 do ba nguồn CH. Ví dụ Mega chịu hệ số khắc hệ sau hai Prism là `1 + (2 − 1) × 0,75² = 1,5625` và hệ số giảm ST là `0,85²`. Một phần Void bạo kích ×1, dấu ×2 cho kết quả **1.265,9555** vào đích có **170 HP**.
4. Mỗi trận đối đầu Necrozma có ba thành phần được thực hiện, một thành phần cho mỗi KO. Mỗi trận gặp Zygarde có bốn thành phần được thực hiện. Flare còn **20,784 HP** sau phần đầu, rồi gục ở phần hai. Khi đó 144,54 HP khiên của Flare đã hấp thụ phần đầu. Đích đã KO không tiếp tục nhận thành phần thứ hai. [So sánh lại chính 24 cấu hình trên v3.5](wipe-comparison.ndjson)

## Phân loại

| Nhóm | Phát hiện và bằng chứng |
| --- | --- |
| **A. Lỗi triển khai** | Hàm Quang trước đây bỏ sót dạng Nguyệt, và trường tăng thủ/uy lực chồng lấn được cộng cùng lúc. Trace v3.4 cũng phát sự kiện KO trước damage gây KO. Hàm áp buff từng có thể nâng HP dưới 1 lên 1 ngay cả khi buff không thay đổi maxHP. v3.5 sửa phạm vi, cách chọn sân, thứ tự ghi nhận và giữ nguyên HP khi maxHP không đổi. Bộ 24 first-wipe vẫn trùng hoàn toàn sau sửa, nên các lỗi này chưa giải thích việc wipe tồn tại. Cướp DEF thiếu trong Steel Beam là ví dụ thay đổi sát thương tái lập được ngoài 24 ca. |
| **B. Cơ chế còn thiếu** | Né đặc biệt và các bảo vệ đã biết nay có xử lý riêng. Những lớp còn thiếu được lưu theo từng mã, gồm ranh giới cướp hiệu ứng, ngoại lệ kỹ năng và các cơ chế nguồn ngoài build. |
| **C. Dữ kiện chưa đủ** | Cả 24 trace áp dấu ×2 cho từng thành phần thực hiện. v3.4 chuyển dấu ngay trong cùng cast khi đích KO, và v3.5 giữ diễn giải này. Cần trace game để xác nhận thời điểm đó. Cũng chưa có xác suất Né chuẩn, cách gộp giảm Né/Bền của Resonant, hoặc replay thực chiến cho 24 cấu hình. |
| **D. Kết quả hợp lệ trong mô hình** | Phí HP AR8–AR11, Void AOE DAM+CRIT xuyên thủ và các lớp Resonant đã xác nhận đều giải thích sự xuất hiện của first-wipe mà không cần giả định lỗi. Khi giữ trạng thái trước hit và đặt dấu lẫn crit về ×1 để tính cận, 12 ca Necrozma vẫn đủ sát thương, còn 12 ca Zygarde không thỏa cận đó trên cả ba đích. Đây là phép tính số học từ snapshot trước hit, không phải một lần chạy thay thế. |

## Các trận ngắn còn lại

Mọi trận ≤3 hành động của v3.4 và v3.5 có bản ghi cho biết cặp đội, hai AI, số hành động, các lượt/lần cast và chiêu kết liễu đã thấy. Bản đối chiếu liệt kê hợp của hai nhóm ngắn. Trong v3.4, ngoài 24 Void, 96 trận ngắn kết thúc bởi Shock Wave (36), Sheer Frozen (18), Order Arrow (14), Crunch (12), Ancient Power (6), Flamethrower (6) hoặc Thousand Waves (4). Phần thay đổi ròng gồm sáu trận thuộc cặp Unova–Zygarde và 12 thuộc Unova–Necrozma. Trong bộ v3.5 có 12 trận ngắn kết thúc bởi Outrage Blade và 12 bởi Dragon Roar. Vì sửa nhiều hiệu ứng, kết quả cuối của trận có thể chịu thêm tác động từ HP, kiểm soát và RNG đã rẽ nhánh. [120 trận ngắn v3.4](audit-v3.4/short-games.ndjson) · [So sánh từng trận ngắn](short-comparison.ndjson) · [Các sai khác đầu tiên](first-divergences.ndjson)
