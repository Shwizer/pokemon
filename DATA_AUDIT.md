# Kiểm toán dữ liệu PvP v2.0

## Dữ liệu game 2024-09-14

`data/game/2024-09-14/game-derived-profiles.json` lưu chỉ số, hệ và thành phần sát thương cấp 50 suy ra từ PetConfig, SkillConfig và EffectConfig, kèm nguồn gốc. Kết quả khớp: 76 chính xác, 14 dạng thay thế (6 Bá Chủ, 8 bản thường), 1 không có (Archaludon). Ghép kỹ năng: 64 tốt, 12 khá, 20 yếu. Hệ: 31 khớp, 58 hồ sơ repo để trống được điền từ game, 1 khác biệt (Arceus: repo Thường, game ∞). Loài có trong game theo game; loài không có theo repo. Tệp nguồn của repo giữ nguyên byte. [Chi tiết](reports/combat-game-2024-09-14/REPORT.md)

- Phụ lục PvP v2.0 có 12 mục và 68 mã tra cứu. G4/G6 là xác nhận một phần, G10/P2/GA7 là mô hình, Z7 là suy luận.
- N1 cập nhật BST của Mega/Nhật thực/Nguyệt thực lần lượt thành 1109/958/958. Tra được chỉ số v1.9 từ hồ sơ. N5 xác nhận khóa Tuyệt Kỹ 3 hiệp và N6 sửa Photon Geyser Nguyệt thực sang CRIT.
- Bốn hồ sơ Necrozma Nhật thực, Nguyệt thực, Ultra (trước là Mega) và Unova Kyurem hiện dùng số liệu ảnh ngày 26/12/2026 (`data/game/2026-12-26/new-forms.json`), thay số N1 và v1.9. Số cũ còn trong catalog và nguồn. BST hai đội: Necrozma 3329, Unova 3545, mỗi đội 3 Cộng hưởng.
- Sáu đội tham chiếu đã đối chiếu BST và số dạng Cộng hưởng từ từng hồ sơ. Earth Devil và Ocean Devil được tra bằng tên loài mà chúng mô phỏng; hệ cơ thể cụ thể giữ theo mức chứng cứ.
- Dữ liệu hiện hành áp dụng 10 xác nhận hệ ngày 29/11/2026, gồm Quái vật lòng đất (Earth Devil) hệ Đất/Lửa và Bậc thầy ảo ảnh (Master of Illusions) hệ Ác/Độc. [Bản ghi v1.1](apps/web/app/profile-confirmations.ts)

## Hồ sơ nền và Đột phá

- Hồ sơ nguồn nền có 92 mục và 30 chương. Pokédex hiện hành có 91 mục, đều đủ chỉ số và BST khớp tổng. Arceus Sáng Thế Bá Chủ Dynamax chỉ còn trong tài liệu lịch sử.
- 18/18 hồ sơ đột phá, 90 ô và 109 nhánh, liên kết với đúng dạng. Cả ba lựa chọn ở từng ô chủ động của Dark Mewtwo X được giữ. Các ô trống dùng kỹ năng nền.
- 116 mục kiểm toán, gồm vấn đề mở và xác nhận giải quyết. Các mô tả cũ và mới vẫn truy xuất được. Tệp gốc giữ nguyên byte.
- Ví dụ xác nhận ưu tiên gồm Dark Mewtwo X hệ Hồn/Ác, Foul Play tính hệ Thường, Throat Chop hệ Ác, Crushing Claw không thuộc tính, Dark Plot gây Harvest lên toàn địch. Thu Hồi được nhận diện là Harvest.
- Dialga, Ho-Oh, Zygarde và Dark Mewtwo X nhận bộ đột phá đúng dạng. Các biến thể Primal Dialga, Dark Ho-Oh, Zygarde Flare và Mewtwo X thường có hồ sơ riêng.
- Các mô tả xác suất, điều kiện, thứ tự hiệu ứng và cơ chế chưa thực thi vẫn có thể tra cứu theo dòng nguồn. Benchmark mục 19 là dữ liệu lịch sử.

## Sửa bộ đọc hồ sơ nền

Tệp nguồn giữ nguyên byte; lỗi nằm ở `tools/catalog.py`. ID đánh số cũ không đổi, bản ghi tách thêm mang ID theo tên.

- Nhiều chiêu chung một gạch đầu dòng ("A (…), B (…): mô tả", "A (…). B (…): …") chỉ được đọc chiêu đứng ngay trước dấu hai chấm. Lấy lại 12 chiêu của 7 hồ sơ: Diancie (Moonblast, Earth Power, Power Gem), Guzzlord (Gastro Acid, Crunch), Lugia (Future Sight, Aeroblast), Mewtwo Y (Spirit Flash, Psycho Cut), Overlord Charizard X (Dragon Claw), Dark Mewtwo X (Shadow Ball), Deoxys (Giga Impact, suy luận theo nguồn). Mô tả của Thunder và Cosmic Power không còn lẫn chữ của chiêu khác.
- Dòng Pro bị cắt ở dấu chấm phẩy trong ngoặc, tạo Pro giả ở 5 hồ sơ (Ceruledge, Melmetal, Nihilego, Overlord Groudon, Zeraora). Đã ghép lại.
- "Nham" đọc là hệ Đá (9 chiêu trước đó để trống hệ); "Lửa DAM" đọc thành hệ Lửa, công vật lý (2 chiêu phụ).
- 13 hồ sơ có bảng kỹ năng không ghi chiêu nào là Nộ, nên Nộ mang nhãn kỹ năng thường. Nhãn Nộ gán theo kỹ năng SkillType 4 (1.000 sĩ khí) của pet đó trong client 2024-09-14; Archaludon theo hồ sơ (Flash Cannon). Hiện mọi hồ sơ có đúng một Nộ và ít nhất ba kỹ năng chủ động.

Báo cáo lưu trữ của roster v1 đọc bản catalog cũ đóng băng tại `tools/archive/roster-v1/catalog-2.0.json.gz`, nên kết quả lịch sử không đổi.

## Xác nhận bổ sung 29/11/2026 — v1.1

- Ocean Devil → Quái vật biển cả (Nước/Băng); Shadow Lugia (Ác/Bay); Primal Dialga (Rồng/Ác); Armor Mewtwo (Siêu/Thép); Groudon Bá Chủ (Đất/Lửa).
- Mewtwo X (Siêu/Đánh), Mewtwo Y (Siêu), Kyogre (Nước), Charizard X (Lửa/Rồng), Zoroark (Ác) được xác nhận đúng hệ tham chiếu.
- Spell of the Unown → Vua Tháp Pha Lê (Lửa/Hồn), dạng Entei độc lập với Entei CH Dynamax; giữ ID `unown`, giữ tên cũ làm bí danh nhưng không dùng Entei làm bí danh độc lập. Hồn Tâm, Crystal Onix, Lusamine Nihilego, Pummel Urshifu giữ nguyên tên.
- 53 hồ sơ có hệ trực tiếp sau xác nhận; 38 còn lại chỉ dùng hệ gốc tham chiếu ở bộ phân đội. Dữ liệu nguồn và chỉ số giữ nguyên.
