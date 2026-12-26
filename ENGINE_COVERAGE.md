# Độ bao phủ engine

## Luật game game-2024-09-14

Engine chẩn đoán Unified `5.0.0-game-diagnostic` đã gỡ khỏi Lab (mã còn đủ trong lịch sử git tại commit `b3c8026`). Khi còn, engine này dùng luật chung đọc từ client game: sát thương `max(Công − Thủ, Công/10) × P3 + P4`, điều kiện P7, bạo kích cộng, khắc hệ theo ElementReinforceList, dao động ±10%, Nộ theo MP và Max_AP 100000. 90/91 hồ sơ dùng chỉ số và hệ của game. Archaludon dùng chỉ số repo đã quy đổi theo trung vị. 76 kỹ năng ghép tốt hoặc khá dùng thành phần EffectConfig. Cơ chế riêng của repo vẫn giữ. [Báo cáo, giả định và giới hạn](reports/combat-game-2024-09-14/REPORT.md)

Lõi trận theo game (`game-core-2024-09-14.10`) chạy 91/91 hồ sơ. 90 pet dùng kit và AI của game, 1.963/2.000 trận khớp từng dòng với vết của game. Archaludon là pet tổng hợp mang hiệu ứng của repo. Chỉ số vào trận = chỉ số gốc × Đột phá k × U. Nhánh Đột phá (Đặc tính, Skill 1–3, Nộ) áp lên kỹ năng game phần uy lực, hệ, hồi chiêu, loại sát thương khác gốc, và hiệu ứng chữ của 28 nhánh theo bảng đối chiếu với hàng game (neo số gốc repo); phần mô tả còn lại chưa áp. Mã P7 4–33 và 36–45 chạy đủ trong lõi game. Cộng hưởng (mặc định bật) dùng kỹ năng chung Resonant Power của game (900001/900002; 400 trận có Resonant Power khớp vết Lua của game). Đạo cụ có bản trùng trong client (ITEM-02, 12, 13, 16, 17, 25, 26, 38, 39, 40, 41, AMP-08–10) chạy bằng kỹ năng đạo cụ của game (400 trận có kỹ năng đạo cụ khớp vết Lua của game; chỉ số phụ SkillType 6 cộng trước trận theo giả định); đạo cụ còn lại theo luật repo, gồm khiên Lustrous Orb (buff game), PRO của game cho ITEM-20 và ITEM-32, độc của ITEM-32, Bảo Vệ–T, Thần Tốc–T; chưa áp hiệu ứng riêng của Quick Claw. Pro của hồ sơ (mặc định tắt) dùng kỹ năng PRO của game: 233/249 mục, 16 mục không có trong client không chạy ([Pro theo game](reports/combat-game-2024-09-14/REPORT.md#pro-theo-game)). [Nối vào Lab](reports/combat-game-2024-09-14/REPORT.md#nối-vào-lab) · [Nhánh Đột phá](reports/combat-game-2024-09-14/REPORT.md#nhánh-đột-phá) · [Cộng hưởng và đạo cụ](reports/combat-game-2024-09-14/REPORT.md#cộng-hưởng-và-đạo-cụ) · [Đạo cụ theo game](reports/combat-game-2024-09-14/REPORT.md#đạo-cụ-theo-game). Benchmark (vòng tròn 3v3 và 1v1) và Tối ưu đội hình cũng chạy trong lõi game: [Benchmark, vòng tròn và Tối ưu đội hình](reports/combat-game-2024-09-14/REPORT.md#benchmark-vòng-tròn-và-tối-ưu-đội-hình) Bốn dạng Cộng hưởng mới 26/12/2026 chạy kit cũ của client cộng phần mới theo ảnh; phần này chưa có mã game để đối chiếu ([chi tiết](reports/combat-game-2024-09-14/REPORT.md#dạng-cộng-hưởng-mới-26122026)).

Lịch sử: Unified Live Phase 3 (đã gỡ) chuyển 18 bộ Phase 2 sang schema và thử thêm 12 ô chủ động của 8 dạng. Khi đó phân cấp có 65 Level 0, 26 Level 1 và chưa có Level 2; phân cấp này gỡ cùng Unified. [Coverage từng hồ sơ](reports/combat-phase3/COVERAGE.md) · [Backlog cơ chế](reports/combat-phase3/BACKLOG.md) · [Phạm vi đạo cụ](reports/combat-phase2/MECHANICS.md)

## Các mốc lịch sử

Unified Mechanics v3.6 (đã gỡ) phục vụ diagnostic cho 17 hồ sơ. Xem [đối chiếu 68 mã và các hiệu ứng còn thiếu](reports/combat-v3.6/COVERAGE.md), [giả định](ASSUMPTIONS.md) và [kết quả nghiệm thu](reports/combat-v3.6/REPORT.md).

Các phần sau ghi phạm vi của engine và báo cáo lưu trữ trước v3.4.

Web Worker chạy 23 nhánh thực thi một phần trên 10 hồ sơ, bao gồm Arceus Cộng hưởng trong 3v3. Danh sách kỹ năng ở `apps/web/app/research/moves.json`.

Engine dùng chỉ số cập nhật N1, cộng CRIT/HP tối đa lúc vào trận theo P1, và giữ nguồn Resonant Power khi chủ sở hữu gục theo G8. Công thức sát thương cơ sở vẫn là mô hình cũ. Công thức đề xuất G10, nội suy Nộ G6, Photon Geyser và các nội tại đội mới đang ở phần tra cứu. Seed tái lập trong cùng phiên bản engine. Máy phát số giả ngẫu nhiên trong bản trình duyệt tạo thứ tự đồng tốc khác so với bản Python. Replay ghi rõ phiên bản dữ liệu và engine.

Battle Simulator tương tác chưa mô phỏng 109 nhánh đột phá, loại hệ/STAB, nhiều buff/debuff, thời tiết, Pro, trang bị, hiệu ứng hiệp đồng riêng và hồi sinh. Strict Mode bị chặn vì thiếu công thức cơ sở được xác minh.

## Benchmark toàn danh sách (lưu trữ, roster-1.0)

Mô hình `roster-1.0` dùng 323 kỹ năng có uy lực từ hồ sơ, gồm các nhánh nguồn được chọn theo thứ tự ô. Mỗi Pokémon dùng một nhánh mỗi ô và các kỹ năng gốc ở ô không có đột phá. Các đoạn gộp kỹ năng của Diancie, Lugia và Mewtwo Y được liên kết lại với đúng dòng nguồn. Hai chiêu chưa có loại công rõ dùng chỉ số công cao hơn. Hồ sơ của 58 Pokémon còn thiếu hệ cơ thể và được tính hệ trung tính khi cần.

Áp dụng công thức đề xuất G10, các quy tắc P1/G8/G9/N1, bạo kích cơ sở G2 và nội suy Nộ G6. P2/GA7 dùng hệ số mô hình. Hiệu ứng Harvest, hồi sinh, thời tiết, nhiều nội tại và hỗ trợ/buff vẫn nằm ngoài phạm vi benchmark. Bảng mô phỏng có thể nhạy với những giới hạn này. Battle Simulator tương tác tiếp tục dùng bộ Research 23 kỹ năng trên 10 hồ sơ.
