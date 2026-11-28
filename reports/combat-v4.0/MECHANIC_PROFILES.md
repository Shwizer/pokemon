# Mechanic Profiles v4.0

Mỗi hồ sơ lưu ID, nguồn, diễn giải, mức bằng chứng, các mã bị ảnh hưởng và đúng cấu hình thay đổi trong [profiles.ts](../../apps/web/app/research/unified/profiles.ts). Không gán xác suất đúng cho hồ sơ. Hồ sơ tham chiếu dùng để đo chênh lệch có kiểm soát.

| Hồ sơ | Mức bằng chứng | Phạm vi |
|---|---|---|
| legacy-v36 | Checkpoint lịch sử | Cùng F₀/r/k, AI, nhánh, thứ tự hiệu ứng và RNG gốc. |
| reference-v40 | Mốc nghiên cứu | F₀=150, r=25%, k=7/15. Tách RNG và áp các phần đã có thêm bằng chứng trong changelog. |
| defense-200, coefficient-060, g10-source | Tham số mô hình PvP §10 | Đổi riêng F₀, riêng k, hoặc cả hai. G10.01. |
| component-floor | Diễn giải làm tròn | Lấy phần nguyên sau nhân hệ số cho mỗi thành phần thường/theo HP. G10.01. |
| royale-low, royale-high | Dải giả định PvP §10 | Proc 20% và 60% so với 40%. G4.02. |
| kora-def-low/high, zam-defense-low/high | Dải giả định PvP §10 | Tỷ lệ DEF Koraidon .25/.75 so với .5, DEF/ARM Zamazenta .125/.375 so với .25. P2.01/GA7.01. |
| mark-after-cast | Diễn giải timing | Chuyển dấu sau toàn bộ Void thay cho ngay tại KO. AR6.03. |
| resist-multiply | Diễn giải Bền | Nhân tỷ lệ bạo với phần Bền còn lại thay cho trừ trực tiếp. G2.03/G8.03. |
| resonant-additive-penalty, resonant-multiply-penalty | Diễn giải từ giảm 50% một nguồn trong hồ sơ v1.9 §3 | Chỉ thay cách ghép giảm Bền/Né ở nhiều nguồn, giữ hệ số ST tuyến tính và miễn CH. G8.03/G2.03. |
| target-chain-retain | Đối chứng cách đếm liên tiếp | Giữ tầng Electric Trace/Intrepid qua lượt xen. Mặc định reset theo mô tả. P3.03/GA5.03. |
| flash-incoming | Diễn giải lượng tự nhận | Dùng ST đầu vào đích thay cho HP đích đã mất. P7.02/P7.03. |
| cosmic-one-turn | Diễn giải hạn buff đồng đội | Buff DAM/CRIT một hiệp người nhận thay cho hai, không đổi hai hiệp khóa đối thủ. GA4.04. |
| galar-copy-smashing | Diễn giải từ GA1/GA2 và hồ sơ nền | Lớp Smashing Blade từ Eternatus, mở màn và làm mới có điều kiện. GA2.03. |
| overclock-relative | Diễn giải đơn vị +80% | +8 điểm % từ 10% bạo cơ sở thay cho +80 điểm %. U1.03. |
| bind-expiry-separate | Diễn giải thời hạn | Bind đồng minh ngoài Flare hết hạn theo tầng, giữ khiên làm mới. Z3.03. |
| necro-after-cast | Diễn giải phản ứng đồng thời | Dusk/Dawn cuối cast thay cho sau component, CD Pro vẫn độc lập. N3.03. |
| hp-component-no-defense | Diễn giải phòng thủ kênh HP | Bỏ F₀ cho thành phần thường phát sinh từ HP, giữ kênh khác. Z6.03/G10.01. |

Hồ sơ tham chiếu áp −50% Bền/Né cho đúng một nguồn Cộng hưởng khi đích chưa miễn CH. Thí nghiệm nhiều nguồn bật phép trừ tuyến tính có sàn 0 hoặc nhân từng nguồn. Bạo kích cao chỉ cấp bonus theo ID kỹ năng khi có tham số đối chứng. API nhận Chính xác và Né cơ sở, cùng tùy chọn theo skill/đích. Mặc định chưa lượng hóa né thường. Không có lượng điểm hành động phỏng đoán cho Sword/Shield King, Giga Impact hoặc Dynamax Mystery. [Bảng đối chiếu](RULE_MATRIX.csv)

Đầu tư từng Pokémon áp hệ số vào Initial Battle Stats. Kỹ năng, trạng thái, thời hạn, chuyển đổi và sát thương tiếp tục dùng Battle Stats. Simulator hỗ trợ nhánh Zygarde Glare và Revelation Dance trong ô 3. Revelation Dance giảm 50% Nộ hiện có và khóa 3 hiệp sau khi trúng theo diễn giải đã ghi. Benchmark cố định nhánh Glare để giữ roster đối chứng.

F₀ và r nhập độc lập qua engine. Khi không đặt k riêng, công thức suy ra k giữ quan hệ hồi quy r × 0,8 × (F₀+200)/F₀. Profile đổi riêng F₀ đặt k rõ ràng để tách ảnh hưởng.

## RNG

AI chọn chiêu và đích, Chính xác, bạo theo mục tiêu/thành phần, Tê, chọn dấu, Dragon Royale và các hiệu ứng khác lấy số từ seed và ngữ cảnh quyết định. Hòa Speed có luồng riêng. Hai profile dùng lại số ngẫu nhiên ở quyết định có cùng ngữ cảnh. Đổi skill, mục tiêu hoặc lượt tạo ngữ cảnh mới. Legacy dùng chuỗi RNG tuần tự ban đầu và được dùng làm mốc lịch sử.

Nguồn theo thứ tự ưu tiên áp dụng. [PvP](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L169) · [Đột phá](../../data/source/Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md#L425) · [Hồ sơ nền](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L86)
