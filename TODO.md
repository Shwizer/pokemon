# Backlog

Lõi trận theo game (`game-core-2024-09-14.10`) là engine duy nhất của Lab. Pet có trong game chạy theo kit, AI và luật của game. Pet chỉ có trong repo (Archaludon) và cơ chế game không có thì chạy theo repo. Giới hạn chi tiết: [Giả định và giới hạn](reports/combat-game-2024-09-14/REPORT.md#giả-định-và-giới-hạn).

## Lõi trận

1. Hiệu ứng chữ của nhánh Đột phá ngoài bảng đối chiếu. Bảng hiện có 28 nhánh (`breakthrough-text.ts`). Duyệt các nhánh còn lại theo cùng quy tắc neo số gốc repo, và xem lại các mục đang ghi "không áp": Tro Hộ Thể và cháy cộng dồn của Ho-Oh, sát thương khắc chế của Dark Mewtwo X. Mỗi nhánh thêm vào cần một test trong trận.
2. Độ nhạy của xếp hạng theo các giả định chưa kiểm chứng. Chạy lại baseline với từng phương án: dạng nhân của Đột phá k, chỉ số phụ đạo cụ (SkillType 6) cộng hay không cộng trước trận, đạo cụ theo luật repo bật hay tắt. Hồ sơ nào đổi thứ hạng theo phương án thì đánh dấu là không ổn định.
3. Đạo cụ không có bản trùng trong client 2024 (ITEM-01, 04–11, 18–20, 28, 32) vẫn theo luật repo. Ghép lại theo game nếu có client mới. Phần đang bị chặn: hiệu ứng riêng của Quick Claw (nguồn chưa ghi điều kiện, thời điểm, tỉ lệ).
4. Cơ chế lõi chưa chạy: Summon, Trap, biến hình sang PetConfig khác, chọn mục tiêu đã chết, Nộ đội, trợ chiến, sân đấu. Kit của 90 pet hiện tại không dùng các cơ chế này; chỉ làm khi dữ liệu mới cần.
5. Thứ tự Result của các bảng game duyệt theo địa chỉ bộ nhớ (`attackBack`, `attackedXBuff`, `damageRefelect`, `immune`) khác game ở 37/2.000 trận đối chiếu. Thứ tự này phụ thuộc bộ nhớ nên không tái lập được trong game; chỉ xem lại khi tìm được quy luật.

## Đề xuất cho các phần chưa rõ

Các mục này chưa làm và chưa được duyệt. Mỗi chế độ mới tắt mặc định, nên kết quả hiện tại không đổi cho tới khi người dùng bật.

- **Chế độ nâng cấp Z (Bá Chủ) / R (Cộng hưởng).** Theo người dùng: phải nhấn mới chuyển, đa số dùng một lần, một số pet có bí thuật hồi lại. Client 2024 có bộ kỹ năng nâng cấp (mã gốc + 700000) cho 79/90 pet nhưng không có thao tác chuyển trong trận. Đề xuất: nội dung kỹ năng theo client; bật thì lần tung Nộ đầu tiên dùng bản nâng cấp rồi hết lượt nhấn. Giả định "một lần nhấn = một chiêu" suy từ việc có bí thuật hồi lại, chưa kiểm chứng. Bí thuật để trống tới khi có danh sách pet.
- **Dynamax.** Coi là cơ chế riêng, tách khỏi Z/R: 19 pet trong client có kỹ năng Dynamax tốn 3 EnergyX và dùng lại được. Đề xuất: chạy đúng luật tự kích hoạt của client (từ lượt 2, khi đủ EnergyX).
- **Pro: phần còn lại.** Pro theo game đã có, mặc định tắt ([Pro theo game](reports/combat-game-2024-09-14/REPORT.md#pro-theo-game)). Còn: quyết định có bật mặc định và đưa vào Benchmark, Tối ưu đội hình hay không; 16 mục Pro không có trong client (Arceus, Zygarde Flare, Suicune, Entei, Mesprit, Nihilego, Tapu Bulu, Thundurus), đề xuất viết theo luật repo như Archaludon nếu bật mặc định.
- **Chỉ số phụ SkillType 6.** Đặc tính của Darkrai, Entei, Suicune, Deoxys đang bị bỏ qua, đạo cụ cùng kiểu thì được cộng trước trận. Đề xuất: cộng cả hai trước trận, chung một công tắc với mục 2.
- **Đạo cụ có trong client, chưa có trong danh mục.** Mewtwo X, Mewtwo Y, Heatran, WarGreymon X, MetalGarurumon X, Armarouge, Ceruledge. Đề xuất: thêm 7 đạo cụ riêng theo kỹ năng của client; tên hiển thị cần người dùng xác nhận vì client không có bảng tên.

## Dữ liệu

6. Chỉ số vào trận: client không có công thức cấp, sao, trang bị và tính cách. Đột phá k nhân thẳng vào chỉ số và chỉ số phụ đạo cụ cộng trước trận là giả định. Chỉ kiểm chứng được bằng số liệu trận thật do người dùng cung cấp; không liên lạc máy chủ game.
7. Archaludon chỉ có trong repo, chạy bằng hiệu ứng quy đổi. Khi có client chứa Archaludon thì chuyển sang kit của game.
   Bốn dạng Cộng hưởng mới cũng vậy: khi có client mới thì thay phần viết theo ảnh bằng kit của game và đối chiếu lại; các số ảnh không ghi nằm ở [Dạng Cộng hưởng mới](reports/combat-game-2024-09-14/REPORT.md#dạng-cộng-hưởng-mới-26122026).
8. Gắn đầy đủ species/form và quan hệ tiến hóa sau khi đối chiếu danh tính; giữ ID hồ sơ ổn định.
9. Strict Mode chưa mở. Theo `AGENTS.md`, Strict chỉ mở khi có đủ dữ liệu cốt lõi; cần định nghĩa "đủ dữ liệu" cho lõi game, vì phân cấp Level 0/1/2 cũ đã gỡ cùng Unified.

## Sản phẩm và vận hành

10. Thiết kế rubric xếp hạng đa chiều. Snapshot có phiên bản đã có ở baseline lõi game (`tools/game-core-baseline.mjs --check`).
11. Mở rộng quản trị biên tập có bản nháp, diff, publish/rollback và auth nhiều vai trò.
12. Kiểm tra tải, hoàn thiện bảo mật và tự động hóa triển khai công khai.

## Đã xong hoặc không còn áp dụng

Đối chiếu với backlog trước khi chuyển sang lõi game:

- Cấu trúc hóa 109 nhánh Đột phá: uy lực, hệ, hồi chiêu, loại sát thương, vùng đánh và ô Đặc tính đã áp lên kỹ năng game cho 18 hồ sơ; phần hiệu ứng chữ còn lại chuyển sang mục 1.
- Log thực nghiệm cho công thức cơ sở, Nộ, hệ, timing và Giáp Nặng: lấy từ mã trận của client và đối chiếu với hàm game (9.900 ca sát thương) và nguyên trận (2.000 trận). Heavy của Archaludon dùng trạng thái LifeProtection của game. Đối chiếu với máy chủ thuộc mục 6.
- Trạng thái, nội tại, Harvest và hỗ trợ của Paldea, Unova, Galar, Necrozma, Song Thần Zygarde và đội Arceus: các pet này có trong game nên chạy theo kỹ năng, nội tại và AI trong kit game, không theo mô tả của repo, trừ Archaludon (mục 7). Phần kiểm định độ nhạy chuyển sang mục 2.
- Tier theo mức đủ dữ liệu: phân cấp Level 0/1/2 thuộc engine Unified, đã gỡ.
