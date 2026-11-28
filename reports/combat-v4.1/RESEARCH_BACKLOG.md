# Backlog xác minh thực chiến

Trạng thái **nghiệm thu phần mềm nghiên cứu** và **độ chính xác game** được ghi độc lập. Phần mềm hiển thị các profile khác nhau, giữ mốc lịch sử và có đường nhập bằng chứng. Chưa có bộ log game đã kiểm tra đủ điều kiện để xác nhận công thức ẩn.

| Ưu tiên | Bằng chứng cần ghi | Phân biệt |
|---|---|---|
| 1 · Sát thương | Cùng kỹ năng trên ≥3 mức công/thủ đã ghi, xuyên thủ, đòn thường, AOE và đòn kép. Ghi ST từng thành phần trước/sau giáp, khiên và HP, nguyên tốc/slow motion. | F₀, k, quan hệ r, làm tròn, ST theo HP, nguyên nhân first-action wipe. |
| 1 · Cộng hưởng, Né, Bền | 0–3 nguồn và CH/BC, trước/sau KO nguồn; đếm hits, miss và crit, tách Harvest. Ghi mức Bền/thông số chính xác và chiêu ghi cao bạo. | Nhân/trừ nhiều nguồn, công thức Bền, xác suất và ngoại lệ kỹ năng. |
| 1 · Galar | Cùng build ở hai phía, ba dạng và các đội thiếu một Vua. Ghi icon/giá trị Speed/ST từng nguồn khi mở màn và sau Nộ Zacian/Eternatus, gauge và trang bị. | Phạm vi, cộng dồn và lần refresh Smashing; cấp lực, quan hệ với Guardian Press. |
| 1 · Ultimate Being | Void KO đích có dấu sớm, còn đích sau sống, ghi từng phần ST và mục tiêu dấu mới. | Chuyển ngay hay cuối AOE. |
| 2 · Necrozma | Kiểm chứng Moongeist/Sunsteel/Nộ, hai Prism, sát thương khi gắn hệ Rồng, Bền có/không Cộng hưởng. Ghi lần cả hai dạng xuống ngưỡng trong đòn kép và qua hai hiệp cá nhân. | Uy lực CRIT Sunsteel, Nộ dự kiến, thời điểm Dawn/Dusk, CD và ranh giới thiếu một dạng từ đầu. |
| 2 · Tương tác hiếm | Flash Cannon với giáp/khiên, cướp stat/buff với Hàm Quang, hết hạn Bind/Cosmic, hiệu ứng Pro/gear chưa thấy ảnh. | Thứ tự phản ứng, phạm vi và đơn vị thời gian. |

Mỗi bản ghi cần máy chủ/bản game, danh tính dạng, trang bị, cấp, bộ kỹ năng, chỉ số và mốc video. Chi tiết cỡ mẫu, tham số điều khiển và JSON được giữ từ protocol v4.0; importer v4.1 đối chiếu cả hồ sơ kết hợp. [Protocol đầy đủ](../combat-v4.0/GAME_VALIDATION_PROTOCOL.md)
