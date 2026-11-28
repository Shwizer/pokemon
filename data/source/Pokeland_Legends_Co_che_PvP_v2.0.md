# Pokeland Legends — Cập nhật cơ chế PvP 3v3 v2.0

**Ngày 28/11/2026 | 68/68 mã giải đáp | Phụ lục cập nhật hồ sơ nền v1.9**

## 1. Phạm vi và thứ tự áp dụng

Tài liệu này ghi lại các xác nhận cuối cùng của người dùng trong chuỗi hỏi đáp G1–G10, P1–P8, Z1–Z8, U1–U7, GA1–GA8, AR1–AR12, N1–N15. Đây là phụ lục thay thế các nhận định mâu thuẫn trong hồ sơ cũ, **không phải bản sao toàn bộ 92 hồ sơ hoặc 18 hồ sơ đột phá**. Giữ nguyên mọi dữ liệu gốc không bị sửa tại đây.

- Hồ sơ nền: [base.md v1.9](https://github.com/Shwizer/pokemon/blob/main/apps/web/public/catalog/base.md).
- Hồ sơ đột phá: [breakthrough.md v1.0](https://github.com/Shwizer/pokemon/blob/main/apps/web/public/catalog/breakthrough.md).
- Ưu tiên: xác nhận mới tại đây > xác nhận cũ tại mục 30 hồ sơ nền và mục 20–22 hồ sơ đột phá > mô tả gốc chưa bị hiệu chỉnh > giả định mô hình. Mỗi ô đột phá chỉ dùng đúng một nhánh; không cộng cả kỹ năng nền lẫn nhánh thay thế.
- DAM = công vật lý; CRIT = đặc công, **không phải tỷ lệ bạo kích**; DEF/ARM = thủ vật lý/đặc biệt; Bền = kháng bạo kích. HP tối đa dùng chỉ số sau các biến đổi hợp lệ. CH = Cộng hưởng; BC = Bá Chủ. Nộ và sĩ khí cùng một tài nguyên.
- “Xác nhận” là thông tin người dùng cung cấp, không phải kết quả kiểm chứng độc lập từ máy chủ. “Mô hình” là lựa chọn giả lập; không ghi đè dữ liệu gốc bằng giả định.
- Không sử dụng các tỷ lệ thắng benchmark lịch sử để khẳng định ranking mới. Chưa triển khai engine v2.0 và chưa chạy benchmark mới từ bộ quy tắc này.

## 2. Cơ chế chung (G1–G10)

| Mã | Trạng thái | Quy tắc hiện hành |
|---|---|---|
| G1 | Xác nhận | Tê liệt có 50% xác suất khiến Pokémon không thực hiện được kỹ năng. |
| G2 | Xác nhận theo diễn giải đã chốt | Tỷ lệ bạo kích gốc 10%; sát thương bạo kích cộng thêm 150%, tổng hệ số ×2,5. Ưu tiên hệ số riêng nếu kỹ năng ghi rõ. Thay thế các mức cộng thêm 10% và 100% trước đó. |
| G3 | Xác nhận | Hai Pokémon cùng Speed được chọn thứ tự hành động ngẫu nhiên. |
| G4 | Một phần / mô hình | “Tăng mạnh lực hành động” là tăng xác suất hành động liên tục, không phải tăng thanh hành động. Người dùng ước lượng khoảng 40%; mô hình tạm dùng xác suất 40% cho lần kích hoạt hợp lệ, không coi đây là số chính thức hay tự suy ra cơ chế cộng dồn nhiều nguồn. |
| G5 | Xác nhận | Nội tại đầu hiệp vẫn kích hoạt khi bị Choáng, Ngủ hoặc Đóng băng. Mất lượt không đồng nghĩa bỏ qua xử lý đầu hiệp. |
| G6 | Một phần / mô hình | HP mất càng nhiều thì nhận càng nhiều Nộ; mất 90% HP tối đa nhận 100% Nộ. Tạm nội suy tuyến tính theo HP thực mất, `gain = min(100, 100 × hp_lost / (0.9 × max_hp))` (điểm phần trăm Nộ). Giữ +30% Nộ khi tấn công và +50% khi kết liễu theo hồ sơ nền; các quy tắc khóa Nộ vẫn áp dụng. Chưa biết thứ tự và giới hạn chính xác của nhiều nguồn Nộ đồng thời. |
| G7 | Xác nhận | Debuff không thể giải trừ vẫn bị miễn debuff chặn ngay lúc gắn. Nếu gắn thành công thì mới áp dụng tính không thể giải trừ. Kỹ năng xóa buff thông thường không xóa buff được bảo vệ khỏi giải trừ (theo quy tắc nền). |
| G8 | Xác nhận | Resonant Power tiếp tục tồn tại khi chủ sở hữu tử trận. Đếm nguồn từ đội hình vào trận, không chỉ số chủ sở hữu còn sống. Pokémon CH miễn Resonant Power của địch; Harvest không bị khuếch đại. |
| G9 | Xác nhận | Dùng bảng tương khắc và STAB Pokémon gốc; giữ các ngoại lệ hệ, kỹ năng custom, hệ ∞ và không hệ trong hồ sơ. Không suy hệ cơ thể từ hệ của chiêu. Hệ cơ thể bất thường chưa có nguồn thì để chưa xác nhận. |
| G10 | Mô hình | Không có công thức sát thương gốc. Người dùng giao quyền tự thiết lập công thức cân bằng; dùng công thức đề xuất ở mục 10, không coi đó là cơ chế thật. |

### Quy tắc nền vẫn có hiệu lực

- Các nguồn tăng/giảm sát thương độc lập nhân lần lượt; tích tầng của một nguồn cộng tuyến tính nếu mô tả quy định. Ví dụ hai nguồn giảm 70% còn 9% sát thương. Resonant Power riêng cộng tuyến tính: 1/2/3 nguồn tương ứng ×1,5/×2/×2,5 trên mục tiêu không miễn.
- Harvest (Thu hoạch, Thu hồi, Gặt Hái, Hành Quyết, Lưỡi Hái theo hồ sơ): không chịu tăng/giảm ST thường, vẫn chịu Giáp Nặng theo thành phần, không tự xuyên khiên. Sát thương theo HP không mặc nhiên là Harvest. Giáp Nặng giới hạn mỗi thành phần hợp lệ ở 25% HP tối đa mục tiêu. Không nhầm Pro Heavy Armor tăng thủ/kháng bạo với hiệu ứng chủ động Giáp Nặng giới hạn sát thương.
- Hồn Hộ Vệ chặn một đòn; xuyên và xóa Hồn Hộ Vệ/khiên là thao tác riêng. Không tự suy xóa khiên đồng nghĩa xuyên khiên, nhất là khiên không thể xóa.
- Hệ ∞ đánh ×2 lên hệ khác, đánh ×1 lên ∞; nhận ×1 từ hệ thông thường. Không hệ/toàn hệ trung tính, trừ tương tác ∞ và ngoại lệ skill đã xác nhận. Giảm ST khắc hệ chỉ giảm phần vượt trung tính, không giảm toàn đòn.
- Hành động liên tục là một hiệp mới: xử lý đặc tính đầu hiệp, cooldown, thời hạn buff/debuff. Hiệu ứng kéo dài tính theo hiệp người nhận. Cùng tên không mặc định cộng dồn nếu chưa xác nhận. Sân cùng tồn tại; chỉ sân phù hợp mới nhất áp dụng phần buff uy lực/thủ chồng lấn.
- Ngủ thông thường bị đòn đánh giảm một hiệp, trừ chiêu ghi không đánh thức. Choáng/Đóng băng ngăn hành động; hành động ngay không tự vượt khống chế. Chảy máu/bại huyết chặn hồi máu, giữ ngoại lệ mô tả rõ chuyển hồi máu thành ST.

## 3. Tam Long Paldea (P1–P8)

| Mã | Trạng thái | Quy tắc hiện hành |
|---|---|---|
| P1 | Xác nhận | Miraidon cộng CRIT bằng 36% DAM; Koraidon cộng HP tối đa bằng 50% CRIT. Không trừ chỉ số nguồn. |
| P2 | Mô hình | Sức tấn công hiệu dụng của thành phần dựa DAM/DEF của Koraidon tạm dùng `DAM + 0.5 × DEF`; giữ nguyên loại DAM/CRIT, uy lực và quy tắc thủ mục tiêu theo từng chiêu. Collision Course có đòn CRIT tính theo DAM của Koraidon, không thay bằng CRIT gốc. Hệ số 0,5 không phải công thức game. |
| P3 | Xác nhận | Electric Trace tích +60% ST riêng trên từng mục tiêu, tối đa 3 tầng. AOE giữ tầng của mục tiêu đã bị đánh liên tiếp và tiếp tục đánh trúng. Không dùng bộ đếm chung cho toàn đội địch. Theo mô tả nền, đứt chuỗi đánh liên tiếp của mục tiêu thì reset chuỗi tương ứng; chi tiết này là diễn giải triển khai, chưa có xác nhận riêng về mục tiêu không trúng ở lượt xen giữa. |
| P4 | Xác nhận | Dragon Royale có thể kích hoạt ngay lần tấn công đầu tiên, sau đó CD4 hiệp. Dùng cơ chế tăng xác suất hành động liên tục của G4, không đẩy thanh hành động cố định. |
| P5 | Xác nhận | Khi đối tác chết, buff làm mới sau Nộ trở về mức cá nhân: Heavy Guard X giảm ST/kháng bạo 14% cho Koraidon; Power Charging X tăng ST/Speed 10% cho Miraidon. Khi đối tác còn sống, giữ mức đội 70% và 50% tương ứng theo hồ sơ. |
| P6 | Xác nhận | Koraidon phản 60% ST thực tế làm mất HP; khiên hấp thụ hết thì không phản. Phản ST vẫn chịu giảm ST hợp lệ của đích. |
| P7 | Xác nhận | Flash Cannon khiến Archaludon tự nhận 100% sát thương của chính Flash Cannon. Không phải debuff ×2 ST nhận hoặc mất khả năng giảm ST. Cách tự sát thương tương tác khiên/giảm ST chưa được nêu chi tiết. |
| P8 | Xác nhận | Dynamax Dragon Claw tăng vĩnh viễn +25% CRIT và ST skill; Dragon Dance Fierce Tail tăng vĩnh viễn +30% DEF/ARM cho cặp Miraidon/Koraidon. Cả hai tích tầng không giới hạn qua các lần dùng. |

## 4. Song Thần Zygarde (Z1–Z8)

| Mã | Trạng thái | Quy tắc hiện hành |
|---|---|---|
| Z1 | Xác nhận | Flare kế thừa đầy đủ Aura Break, Z và Horde Resonant của Zygarde khi đi cùng. Tăng DAM đổi thành tăng CRIT cho Flare. Nhận miễn debuff/giảm chỉ số, giảm 50% ST từ Băng/Rồng/Yêu và cơ chế tích tầng khi bị đánh. |
| Z2 | Xác nhận | Flare giữ nội tại đã kế thừa kể cả Zygarde tử trận. Power Construct tiếp tục duy trì +50% ST skill, giảm 25% ST nhận và đánh trúng các trạng thái né đặc biệt cho toàn đội. |
| Z3 | Xác nhận | Bind có lợi vẫn áp dụng đầy đủ lên Zygarde/Flare: làm mới khiên 30% HP tối đa và buff ST skill, kháng bạo, DEF/ARM. Miễn debuff không chặn buff có lợi. |
| Z4 | Xác nhận đã sửa | Horde Resonant tích theo từng thành phần sát thương thông thường: DAM + CRIT = 2 tầng; Harvest không tạo tầng bổ sung. Thành phần ST bị khiên hấp thụ vẫn tích tầng. Mỗi tầng +10% công tương ứng, ST gây ra, DEF/ARM; tối đa 10 tầng. Thay thế cách tính một tầng mỗi skill/đòn. |
| Z5 | Xác nhận | Thousand Waves của Flare giảm Nộ từ hai nguồn riêng: 10% từ chiêu, 10% từ Bind nếu gắn thành công; tổng 20 điểm phần trăm khi cả hai áp dụng. |
| Z6 | Xác nhận | Dragon Pulse uy lực 20 vẫn gây đòn CRIT hệ Rồng; nếu đích đủ 3 Bind thì cộng thêm thành phần ST thường CRIT hệ Rồng bằng 200% HP tối đa đích. Không thay thế đòn uy lực 20, không phải Harvest. |
| Z7 | Suy ra từ quy tắc nền | Core Enforcer đột phá xóa buff theo phạm vi mô tả; không xóa buff được bảo vệ không thể giải trừ nếu chiêu không có ngoại lệ rõ ràng. Không coi đây là câu xác nhận riêng mới. |
| Z8 | Xác nhận | Zygarde/Flare chặn hoàn toàn Bind bất lợi, kể cả mất 10% Nộ thuộc Bind. Nguồn giảm Nộ riêng của kỹ năng phải xét độc lập. |

Giữ riêng Zygarde và Flare. Zygarde đã có đột phá; nhánh Skill 3 chọn Glare hoặc Revelation Dance, không dùng đồng thời cả hai. Thousand Arrows đột phá xóa **debuff phe địch** đúng như người dùng từng xác nhận, không tự sửa thành xóa buff. Flare dùng bộ riêng ở mục 22 hồ sơ nền.

## 5. Tam Long Unova (U1–U7)

| Mã | Trạng thái | Quy tắc hiện hành |
|---|---|---|
| U1 | Xác nhận | Khi Black/White cùng ra trận, mỗi con nhận Overclocking 80% Speed, DAM, CRIT, tỷ lệ bạo kích, ST bạo kích và giảm ST nhận trong 2 hiệp đầu. Không dùng mức 20/40/60% của các giả định cũ cho đội này. |
| U2 | Xác nhận | Overclocking kích hoạt khi vào trận, sau đó Unova mới kế thừa thuộc tính Black/White; lấy giá trị tại thời điểm kích hoạt, không cập nhật hồi tố nếu không có mô tả khác. |
| U3 | Xác nhận | Unova cộng 25% Speed từ mỗi Black/White sau buff; không trừ Speed của đồng đội. HP/DAM/CRIT kế thừa giữ tỷ lệ 60% theo hồ sơ nền. |
| U4 | Xác nhận | Sau 3 hiệp của bản thân, Black/White tự nhận miễn debuff tới hết trận nếu Kyurem đồng đội còn sống. Không cấp cho đối tác. Nếu đối tác đã chết lúc kiểm tra, áp dụng +100% Speed theo mô tả nền. |
| U5 | Xác nhận | Đã nhận miễn debuff thì giữ đến hết trận, không đổi sang +100% Speed khi đối tác chết về sau. |
| U6 | Xác nhận | Strongest Dragon cấp 25% Nộ một lần khi Unova vào trận, không lặp mỗi hiệp. |
| U7 | Xác nhận | Khi đủ 3 Tinh Thể Băng, 0 Degree·Glaciate tăng 150% ST skill (×2,5) chỉ cho hai thành phần DAM/CRIT uy lực 100. Hai phần cộng thêm bằng 20% HP tối đa Unova mỗi phần không chịu riêng hệ số này; vẫn xét các tương tác khác đúng hồ sơ. |

Ví dụ kiểm tra riêng U1–U3 (chỉ dùng chỉ số gốc và Overclocking, không phải bộ chỉ số thực chiến đầy đủ): Speed mỗi Black/White = 233 × 1,8 = 419,4; Unova = 181 + 2 × 0,25 × 419,4 = 390,7. DAM kế thừa từ Black = 0,6 × 277 × 1,8 = 299,16; CRIT kế thừa từ White tương tự. Cần xét các nguồn buff khác đã kích hoạt trước thời điểm kế thừa, không tự coi ví dụ là thứ tự hoàn chỉnh.

## 6. Tam Vương Galar (GA1–GA8)

| Mã | Trạng thái | Quy tắc hiện hành |
|---|---|---|
| GA1 | Xác nhận | Nguồn buff do Eternatus kế thừa độc lập với nguồn gốc của hai Vua; ví dụ hai Guardian Press X giảm 70% cùng có hiệu lực thì giảm hiệu dụng 91%. Vẫn kiểm tra đúng phạm vi, điều kiện và thời hạn từng nguồn. |
| GA2 | Xác nhận | Eternatus hưởng đầy đủ Swords Dance, Steel Shield, Sword of Fairy King, Shield of Fighting King và buff Veteran Soldier. Phần buff cá nhân từ bản kế thừa của Eternatus không cấp thêm cho hai Vua; giữ hiệp đồng gốc Zacian/Zamazenta. Không coi skill chủ động Veteran Soldier tự động được kế thừa. |
| GA3 | Xác nhận | Eternatus kế thừa cộng DAM bằng 36% CRIT, cộng HP bằng 25% CRIT, phản 60% ST thực mất HP, Energy Charge giảm 50% ST hệ Lửa/Đất/Đánh/∞. Không trừ chỉ số nguồn theo P1. |
| GA4 | Xác nhận | Cosmic Power mở khóa sau khi Eternatus tấn công đủ 3 lần. Sau khi dùng, đặt lại bộ đếm (diễn giải triển khai của điều kiện lặp); không dùng CD hiệp thông thường. Giữ +25% DAM/CRIT và +40% Nộ toàn đội, khóa tăng bốn chỉ số toàn địch 2 hiệp, được hành động tiếp. |
| GA5 | Xác nhận | Intrepid của Zacian tương tự Electric Trace: +60% ST mỗi tầng, tối đa 3, theo từng mục tiêu. |
| GA6 | Xác nhận | Eternatus giữ toàn bộ đặc tính/Pro đã kế thừa khi hai Vua tử trận, kể cả cả hai đều chết. |
| GA7 | Mô hình | Sức tấn công hiệu dụng của chiêu Zamazenta dựa trên công/thủ tạm dùng `DAM + 0.25 × DEF + 0.25 × ARM`. Hệ số ẩn chưa được xác minh. |
| GA8 | Xác nhận | Đầu hiệp Eternatus, Swords Dance và Steel Shield bản kế thừa chỉ tích tầng cho Eternatus, không tích thêm cho hai Vua. |

Phạm vi các buff toàn đội không đồng nhất với buff cá nhân kế thừa. Đặc biệt, GA1 không có nghĩa mọi hiệu ứng bất kỳ đều tự cộng dồn nếu chưa thỏa điều kiện. Không tự áp dụng P4 sang cooldown kỹ năng khác chưa xác nhận.

## 7. Arceus Sáng Thế và Mesprit (AR1–AR12)

| Mã | Trạng thái | Quy tắc hiện hành |
|---|---|---|
| AR1 | Xác nhận | Primordial Light X tự nhân đôi dù chỉ có một Arceus: +50% DAM/CRIT và +40% Speed đầu trận, không thể xóa. |
| AR2 | Xác nhận | To Ashes cấp bất tử cho Arceus một lần mỗi trận. Không làm mới quyền này mỗi hiệp. |
| AR3 | Xác nhận | Primal Birth làm mới khiên về 200% HP tối đa, không cộng với khiên cũ. Giữ thời hạn 3 hiệp và tính không thể xóa theo hồ sơ. |
| AR4 | Xác nhận | Mỗi lần dùng Hư Vô (Void), +15% DAM/CRIT/DEF/ARM vĩnh viễn, không giới hạn tầng. |
| AR5 | Xác nhận | Primal Birth là skill thường; Hư Vô mới là Tuyệt Kỹ, nên phong ấn Nộ không chặn Primal Birth (vẫn chịu phong ấn skill riêng/khống chế nếu có). |
| AR6 | Xác nhận | Hư Vô kết liễu mục tiêu đang bị dấu ấn Ultimate Being thì Arceus hành động ngay, không chỉ tăng xác suất hay thanh hành động. |
| AR7 | Xác nhận | Perish Song có thể phong ấn cả ô Tuyệt Kỹ, chọn 2 skill ngẫu nhiên của đích trong 3 hiệp, không thể xóa sau khi gắn thành công. Vẫn chịu miễn debuff và phản xạ. |
| AR8 | Xác nhận | Đồng đội thiếu Nộ có thể tiêu hao 80% HP **tối đa** của Mesprit để dùng Tuyệt Kỹ. Áp dụng cho mọi đồng đội khác, không riêng Arceus. |
| AR9 | Xác nhận | Không yêu cầu Mesprit còn đủ 80% HP tối đa; tiêu hao vẫn thực hiện và có thể khiến nó tử trận. |
| AR10 | Xác nhận | Mesprit chết vì cấp Nộ vẫn có thể kích hoạt Pro Sức Mạnh Thần Bí đã chọn, hồi sinh một lần với 50% HP tối đa. |
| AR11 | Xác nhận | Chi phí cố định 80% HP tối đa Mesprit, không phụ thuộc đồng đội đang có bao nhiêu Nộ hoặc thiếu bao nhiêu. |
| AR12 | Xác nhận | Đầu mỗi hiệp Arceus, To Ashes xóa hiệu ứng bất tử của toàn địch một lần, kể cả khi Arceus bị khống chế. Bất tử bản thân chỉ chặn đúng một lần tử trận rồi mất; không tự làm mới. |

Ví dụ kiểm tra AR8–AR11: Mesprit 100% HP, không hồi máu, không chịu đòn, có Pro hồi sinh chưa dùng. Ba lần cấp Nộ liên tiếp: 100% → 20% → tử trận/hồi sinh 50% → tử trận. Tương ứng 3 lần cấp, nếu mỗi lần có một đồng đội thiếu Nộ đủ điều kiện dùng Nộ. Không tự gán cơ chế cấp Nộ là bắt buộc: AI phải cân nhắc chi phí và lựa chọn dùng.

## 8. Tam Thần Necrozma (N1–N15)

### 8.1. Điều chỉnh thuộc tính (N1)

Giữ nguyên cấp tiến hóa: Mega Necrozma cấp Mega; Nhật thực và Nguyệt thực cấp thường. Không gán Resonant Power. Tăng từng thuộc tính gốc 20%, làm tròn gần nhất đến số nguyên, rồi tính BST từ sáu thuộc tính đã làm tròn.

| Dạng | Hệ | HP | DAM | CRIT | DEF | ARM | Speed | BST |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Mega Necrozma | Siêu/Rồng | 170 | 234 | 234 | 139 | 139 | 193 | 1109 |
| Necrozma Nhật thực | Siêu/Thép | 170 | 234 | 116 | 139 | 125 | 174 | 958 |
| Necrozma Nguyệt thực | Siêu/Hồn | 170 | 116 | 234 | 125 | 139 | 174 | 958 |

Tổng BST mới = **3025**, cũ = 2523. Chênh 502 điểm (~19,90% sau làm tròn). Không tăng uy lực kỹ năng hoặc tỷ lệ buff thêm 20%; không áp dụng tăng chỉ số gốc này cho Pokémon khác.

### 8.2. Cơ chế đã chốt

| Mã | Trạng thái | Quy tắc hiện hành |
|---|---|---|
| N1 | Xác nhận | Cấp tiến hóa và điều chỉnh thuộc tính theo bảng 8.1. |
| N2 | Xác nhận | Chỉ hai nguồn Prism Armor gốc từ Nhật thực và Nguyệt thực; Mega hưởng cả hai cho bản thân, không tạo nguồn Prism Armor thứ ba. Mỗi nguồn +20% DAM/CRIT, +10% Speed, giảm 15% ST và giảm 25% phần ST khắc hệ theo hồ sơ. |
| N3 | Xác nhận | Mega hưởng đủ bốn Pro khi kế thừa: Hàm Quang (+50% Bền, phản debuff), Bờm Hoàng Hôn (hành động thêm khi thỏa điều kiện HP, CD2), Cánh Bình Minh (giảm 50% ST và hút 50% ST trong 1 hiệp khi thỏa điều kiện HP, CD2), Thừa Ảnh (Mega tự kích hoạt Shadow đầu hiệp). Giữ nội tại/Pro đã kế thừa khi dạng tương ứng chết; không kế thừa skill chủ động. |
| N4 | Xác nhận | Photon Geyser từ lần trúng thứ hai khi có tầng cũ còn hiệu lực tăng thêm 200% ST cho mỗi tầng hợp lệ, tức ×3 nếu còn đúng một tầng. Kết hợp quy tắc hết hạn N14. |
| N5 | Xác nhận | Photon Geyser của hai dạng đánh phối hợp vào cùng mục tiêu khóa Tuyệt Kỹ 3 hiệp, không phải 100 hiệp. Phải thỏa điều kiện đã trúng Photon Geyser của dạng còn lại; vẫn chịu miễn debuff/phản xạ. |
| N6 | Xác nhận | Photon Geyser Nhật thực dùng DAM; Photon Geyser Nguyệt thực dùng CRIT, không dùng DAM như bản dịch cũ. Cả hai uy lực 50, không thuộc tính, AOE; giữ xuyên/xóa Hồn Hộ Vệ và khiên. |
| N7 | Xác nhận | Thừa Ảnh tái kích hoạt đầu mỗi hiệp, mỗi lần duy trì tối đa 1 hiệp; khóa tăng DAM/CRIT/DEF/ARM toàn địch. Mega cũng kích hoạt theo N3; không suy thành khóa vĩnh viễn không cần kích hoạt. |
| N8 | Xác nhận | Hàm Quang phản xạ mọi debuff: Choáng, Đóng băng, Tê liệt, Bind, phong ấn Nộ và các debuff khác. |
| N9 | Xác nhận | Bờm Hoàng Hôn/Cánh Bình Minh kiểm tra cả Nhật thực và Nguyệt thực dưới 50% HP; dạng đã tử trận được tính là thỏa điều kiện dưới 50%. Dạng còn sống vẫn phải thỏa ngưỡng. |
| N10 | Xác nhận | Mega hưởng Neuroforce của chính mình vì mang hệ Rồng. Nhật thực/Nguyệt thực không mặc nhiên là hệ Rồng và không mặc nhiên hưởng sân Rồng. |
| N11 | Xác nhận | Phản xạ Hàm Quang xác suất 100%; Bền là kháng bạo kích, không phải xác suất phản/kháng debuff. |
| N12 | Xác nhận | Nếu cả nguồn gây và mục tiêu đều có phản debuff, không bên nào nhận debuff, không xảy ra phản xạ vô hạn. |
| N13 | Xác nhận | Debuff bị phản xạ vẫn bị miễn debuff của nguồn ban đầu chặn. Không có ngoại lệ xuyên miễn nhiễm chỉ vì là debuff phản xạ. |
| N14 | Xác nhận đã sửa | Mỗi lần Photon Geyser đánh trúng gắn một tầng trên mục tiêu, tồn tại 3 hiệp của mục tiêu độc lập; tầng mới không làm mới tầng cũ. Mỗi tầng còn hiệu lực cộng 200% ST cho lần trúng kế tiếp; bộ tầng chung cho cả Nhật/Nguyệt trên từng mục tiêu. Không tăng vĩnh viễn. |
| N15 | Xác nhận | Cả hai nguồn Prism Armor tiếp tục bảo vệ các Necrozma còn lại đến hết trận dù Nhật/Nguyệt tử trận. Mega cũng giữ nguồn đã kế thừa. |

### 8.3. Kiểm tra logic Photon Geyser và phản xạ

- Trước đòn Photon Geyser, đếm `n` tầng chưa hết hạn trên chính mục tiêu; hệ số riêng = `1 + 2 × n`. Sau khi đánh trúng, thêm một tầng có thời hạn riêng 3 hiệp người nhận. Không thay bằng cấp số nhân ×3 mỗi lần, không refresh toàn bộ. Không tự áp trần tầng vì chưa có mô tả trần.
- Ví dụ với mô hình hết hạn trước đòn ở hiệp thứ tư, nếu mỗi hiệp mục tiêu chỉ trúng một lần: ×1 → ×3 → ×5 → ×5 → ×5. Nếu nhiều đòn đến trong cùng hiệp mục tiêu, có thể vượt ×5. Đây là ví dụ thứ tự xử lý, không phải quy luật sát thương cố định theo số lần cast trong trận.
- Phản xạ: nếu hai bên đều phản, bỏ debuff; nếu chỉ đích phản thì thử áp debuff lên nguồn, kiểm tra miễn nhiễm, không lặp phản xạ. Nếu chỉ đích miễn debuff, không gắn. Trường hợp một đích vừa miễn vừa phản chưa có quy tắc ưu tiên riêng; mô hình phải ghi rõ lựa chọn. Không tự phản sát thương, Harvest hay xóa Nộ trực tiếp chỉ vì có Hàm Quang; phân biệt hiệu ứng debuff với thao tác tài nguyên tức thời.

## 9. Phạm vi đội hình benchmark tiếp theo

| Đội | Thành viên | BST gốc hiện hành | Số CH |
|---|---|---:|---:|
| Tam Long Paldea | Miraidon CH Dynamax / Koraidon CH Dynamax / Archaludon CH Dynamax | 3954 | 3 |
| Song Thần Zygarde | Zygarde Flare CH / Zygarde CH / Archaludon CH Dynamax | 3893 | 3 |
| Tam Long Unova | Black Kyurem CH Dynamax / White Kyurem CH Dynamax / Unova Kyurem BC | 3491 | 2 |
| Tam Vương Galar | Zacian BC Dynamax / Zamazenta BC Dynamax / Eternatus BC Dynamax | 3940 | 0 |
| Arceus Sáng Thế | Arceus CH Dynamax / Mesprit CH Dynamax / Ho-Oh CH Dynamax | 3864 | 3 |
| Tam Thần Necrozma | Mega Necrozma / Necrozma Nhật thực / Necrozma Nguyệt thực | 3025 | 0 |

6 đội, 15 cặp đối đầu khác nhau. Cho phép Archaludon xuất hiện ở hai đội ứng viên riêng (theo C6, không phải trùng trong cùng đội); mỗi đội giữ đúng cấp tiến hóa. Đội Arceus là cấu hình ứng viên đã dùng trước đó, chưa được chứng minh tối ưu toàn bộ roster. Chưa phân đội đầy đủ 92 hồ sơ. Ho-Oh và Zygarde dùng bộ đột phá hợp lệ theo nhánh đã chọn, ghi build vào kết quả mỗi kịch bản. Ceruledge và Armarouge không được ghép chung; Arceus BC chỉ lưu lịch sử.

## 10. Tham số mô hình nghiên cứu — không phải công thức game

| Tham số | Mặc định đề xuất | Kiểm tra độ nhạy |
|---|---:|---|
| Hệ số sát thương k | 0,6 | 0,4 / 0,6 / 0,8 |
| Mốc phòng thủ F0 | 200 | Có thể hiệu chuẩn bằng log thực chiến khi có |
| Hành động liên tục do “tăng mạnh lực hành động” | 40% | 20% / 40% / 60% (giả định) |
| Hệ số DEF của chiêu Koraidon (P2) | 0,5 | 0,25 / 0,5 / 0,75 (giả định) |
| Hệ số DEF và ARM của chiêu Zamazenta (GA7) | 0,25 mỗi loại | 0,125 / 0,25 / 0,375 mỗi loại (giả định) |
| Nộ khi mất HP (G6) | Nội suy tuyến tính | Kiểm tra đường cong khác nếu có dữ liệu |

Công thức G10 cho một thành phần ST thường: `D0 = k × (P/100) × A × 200/(200+F)`, trong đó P = uy lực, A = công hiệu dụng, F = thủ hiệu dụng. Thành phần xuyên thủ dùng F = 0 trong mô hình. Áp tương khắc, STAB, bạo kích, các nguồn tăng/giảm độc lập và Resonant Power; xử lý riêng sát thương theo HP, Harvest, ST chuẩn, giới hạn Giáp Nặng, khiên, bất tử và phản ST. Tránh áp hệ số uy lực lần thứ hai lên sát thương đã tính theo HP nếu skill không ghi. Chọn quy tắc cộng buff chỉ số và thứ tự các sự kiện đồng thời một cách rõ ràng, không ngầm coi là đã xác nhận.

Thiết kế benchmark: mỗi cặp cùng số trận, cùng các kịch bản, đảo hai bên, seed cố định có thể tái lập, log từng hành động và từng thành phần ST. So cả AI ưu tiên mục tiêu tập trung, đánh diện rộng và chiến thuật hỗ trợ; không kết luận từ một AI duy nhất. Báo riêng thắng/thua/hòa, thống kê số lượt, tỷ lệ sống, độ nhạy và các cơ chế chưa triển khai. Không gộp kịch bản độ nhạy thành xác suất thực chiến.

## 11. Kiểm tra engine trước khi chạy ranking mới

Các ca kiểm thử cần thực thi sau khi xây dựng engine (chưa chạy trong bản tài liệu):

- G5/G7/G8: nội tại đầu lượt vẫn hoạt động khi bị Choáng; miễn debuff chặn hiệu ứng không thể xóa; ba nguồn CH vẫn ×2,5 với BC sau khi một CH chết.
- P1/P3/P6/P7/P8: cộng chỉ số không trừ nguồn; AOE giữ Trace của đích cũ; khiên hấp thụ toàn bộ không phản; Flash Cannon tự gây ST; tích tầng phụ không trần.
- Z1–Z8: Flare giữ kế thừa khi Zygarde chết; Bind có lợi không bị miễn; DAM+CRIT tạo 2 Horde, Harvest không tạo tầng; khiên vẫn kích hoạt Horde; hai nguồn giảm Nộ; Dragon Pulse thêm đòn HP; miễn Bind bất lợi.
- U1–U7: Overclocking 80% trước kế thừa; không mất Speed nguồn; trạng thái miễn debuff không đổi khi đối tác chết sau mốc 3 hiệp; Nộ 25% chỉ một lần; phần 20% HP không nhân ×2,5.
- GA1–GA8: hai lớp giảm 70% còn 9%; Eternatus có phạm vi buff riêng; giữ kế thừa; đủ 3 lần tấn công mới Cosmic Power; không tích tầng thêm cho hai Vua từ đầu hiệp Eternatus.
- AR1–AR12: Primordial Light tự nhân đôi; khiên refresh; Primal Birth không bị khóa Nộ; Void kill mục tiêu dấu cho lượt ngay; Perish Song có thể khóa Nộ; Mesprit tiêu 80% HP tối đa dù HP thiếu, hồi sinh hợp lệ và cấp Nộ cho mọi đồng đội khác; To Ashes xóa bất tử địch và chặn tử trận bản thân đúng một lần.
- N1–N15: chỉ số tăng 20% làm tròn; chỉ hai nguồn Prism Armor, giữ sau chết; Mega hưởng Pro; Photon Geyser dùng DAM/CRIT đúng dạng, khóa Nộ 3 hiệp, các tầng hết hạn riêng; phản 100%, hai bên phản thì không gắn, miễn debuff chặn phản xạ; ngưỡng HP tính dạng chết là dưới 50%.

## 12. Giới hạn và trạng thái cập nhật

68/68 mã đã được xử lý trong tài liệu; không đồng nghĩa 68 thông số được kiểm chứng độc lập. G4/G6 còn phần ước lượng; G10, P2, GA7 là công thức mô hình; Z7 suy từ quy tắc nền. Một số thứ tự kích hoạt đồng thời, phép cộng chỉ số, tác động các chiêu chưa có mô tả (Dragon Blast, Dragon Flame, Beast Slash, Beast Blast), thuật toán AI và chi tiết xử lý khiên/bất tử vẫn cần quy ước triển khai công khai. Không đặt thêm câu hỏi về hệ số ẩn mà người dùng đã giao quyền mô hình hóa; kiểm tra độ nhạy thay thế.

Hai thông tin ngoài danh sách 68 mã: Earth Devil và Ocean Devil có hệ giống dạng Pokémon chúng mô phỏng; Earth Devil tương ứng Groudon, Ocean Devil tương ứng Kyogre. Hệ cụ thể của Earth Devil là Đất hay Đất/Lửa tùy dạng được mô phỏng; chưa tự chốt thêm dạng Nguyên Thủy nếu nguồn không ghi. Giữ nguyên ngoại lệ riêng đã có ở hồ sơ.

Bản v2.0 này là file mới để sử dụng cùng nguồn nền/đột phá. Không sửa repo, không chạy benchmark mới, không tuyên bố engine đã thực hiện các ca kiểm thử ở mục 11.
