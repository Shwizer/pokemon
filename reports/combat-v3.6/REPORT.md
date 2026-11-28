# Combat Engine v3.6 diagnostic

v3.6 tiếp tục từ commit v3.5 trên GitHub và dùng chung Battle Engine trong Simulator, Web Worker và chương trình hồi quy. Trạng thái hiện tại là **chưa nghiệm thu**. Ranking, Team Optimizer và Global Sweep tiếp tục đóng. [Tiêu chí nghiệm thu](ACCEPTANCE.md)

## Thay đổi đã kiểm chứng

| Lỗi | Nguyên nhân và cách sửa | Mã và test |
| --- | --- | --- |
| Moonblast, Wild Charge, Electro Drift và Giga Impact của Zacian thiếu buff khi đánh | Handler nằm trong nhánh Depletion, một chiêu khác. Chuyển bốn handler đến pha chuẩn bị trước khi tính damage. | `Battle.beforeCast`. Test `v3.6 preparations` |
| Void có thể xếp nhiều lượt kế tiếp trong một cast | Mỗi KO trúng dấu đẩy thẳng vào hàng đợi. Một cast giữ một yêu cầu AR6, ưu tiên xếp ngay sau khi chiêu hoàn tất nếu trận còn tiếp diễn. | `Battle.cast`, `onKo`, `reassignMark`. Test `v3.6 AR6` |
| Hồi chiêu Pro bị xóa bởi reset kỹ năng | Bờm Hoàng Hôn, Cánh Bình Minh và Dragon Royale dùng cùng map với kỹ năng chủ động. Tách hồi chiêu nội tại khỏi reset chủ động. | `Unit.passiveCooldowns`, `Battle.thresholds`. Test `v3.6 passive cooldown` |
| Phong ấn toàn địch biến mất khi đích chính gục | Xử lý tập địch nằm trong handler chỉ chạy khi đích chính sống. Áp đúng một lần sau khi có đòn chạm mục tiêu. Thousand Arrows cũng tách thanh tẩy toàn địch khỏi trạng thái riêng của đích. | `Battle.resolveCast`. Test `v3.6 seal` |
| Photon mất điều kiện khóa khi hết tầng tăng ST | Cùng một bộ đếm dùng cho tiền sử trúng Photon và thời hạn tầng. Tách tiền sử đã trúng dạng kia khỏi tầng sát thương 3 hiệp. | `Battle.postTarget`. Test `v3.6 N5/N14` |
| Thanh tẩy bỏ sót buff dương có thể giải trừ | Logic cũ chỉ xử lý thuộc tính dương, bỏ qua trạng thái Giáp Nặng và các trạng thái dương tương tự. Phân biệt trạng thái dương, debuff và trạng thái di chuyển riêng. | `Battle.dispel`. Test `v3.6 G7` |
| Cast bị khóa vẫn có thể đi vào đường trả Nộ khi gọi resolver trực tiếp | Dùng chung kiểm tra phong ấn ở bước chọn và thực thi. Kiểm tra đứng trước mọi thay đổi tài nguyên. | `Battle.available`, `cast`, `payUltimate`. Test `v3.6 resource transaction` |
| Giá trị hỏng hoặc đánh lại đích đã KO làm sai HP/Nộ | Chặn số không hữu hạn và sát thương âm, đích đã gục không tạo KO hoặc Nộ lần nữa. Phân biệt hết giới hạn lượt, không còn actor lập lịch, loại một phe và KO cả hai phe. | `Battle.hit`, `heal`, `run`, `Unit.gain`, `Unit.protect`, `BattleStats.apply`. Test `v3.6 boundaries` |

## Kết quả

| Kiểm tra | v3.4 smoke | v3.5 smoke | v3.6 smoke | v3.6 hồi quy |
| --- | ---: | ---: | ---: | ---: |
| Trận | 270 | 270 | 270 | 27.000 |
| Timeout / crash quan sát được | 0 / 0 | 0 / 0 | 0 / 0 | 0 / 0 |
| Trận ≤3 hành động | 120 | 138 | 138 | 11.221 |
| First-action wipe | 24 | 24 | 24 | 2.256 |
| KO cả hai phe | — | — | 0 | 21 |
| Tỷ lệ ≤3 hành động | 44,44% | 51,11% | 51,11% | 41,56% |

So sánh 270 cặp v3.4–v3.5 có **186 khác biệt diễn biến** và 18 trận mới ≤3 hành động. Cả 18 đều có đối chứng theo cơ chế. So v3.5–v3.6 tại cùng seed có **36** cặp khác diễn biến, hai cặp đảo bên khác kết quả. Tập 24 wipe giữ nguyên theo thời điểm chuyển dấu mặc định. Mô phỏng đối chứng chuyển dấu sau cast còn 12 wipe. [Kiểm toán sát thương](DAMAGE_AUDIT.md) · [So sánh toàn bộ 270 cặp](comparison.json)

Đối chiếu 68 mã và 195 quy tắc nguyên tử ghi **47 Full, 21 Partial**. Ba mã G10, P2, GA7 được phân loại Partial vì công thức trong nguồn được ghi là mô hình nghiên cứu. Ma trận ghi từng quy tắc về Chính xác/Né, cách gộp Bền/Né của Resonant, thời điểm AOE và các hạng mục còn thiếu. [Coverage](COVERAGE.md) · [Ma trận CSV](RULE_MATRIX.csv) · [Nguồn và bằng chứng](SOURCES.md)

[Kiểm thử và lệnh tái lập](REGRESSION.md) · [Changelog v3.6](CHANGELOG.md)
