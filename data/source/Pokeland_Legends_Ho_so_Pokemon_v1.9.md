# Pokeland Legends — Cơ sở dữ liệu Pokémon và PvP 3v3

**Bản 1.9 — Cập nhật quy tắc và liên kết hồ sơ đột phá | 28/11/2026**  
Nguồn: ảnh thuộc tính, ảnh mô tả kỹ năng, hồ sơ Miraidon, Koraidon, Archaludon, Darkrai, Spell of the Unown, Zygarde Flare và Zygarde dạng văn bản và các quy tắc do người dùng cung cấp trong các lượt trao đổi ngày 26–27/11/2026.  
Phạm vi: **14 Pokémon, 15 dạng nền có dữ liệu kỹ năng** (Arceus có cả Bá Chủ và Cộng hưởng), cùng **74 hồ sơ ảnh bổ sung** ở mục 25 (663 ảnh từ RAR, gồm cả ảnh trùng/ngoài hồ sơ, và 2 ảnh bổ sung sau đó). Thêm 3 hồ sơ Necrozma ở mục 27–29. Tổng 92 mục dạng/hồ sơ, chưa khẳng định số dạng độc lập do còn danh tính cần đối chiếu. Tài liệu ghi lại dữ liệu nguồn; mục 19 bổ sung benchmark mô phỏng Python riêng biệt. Không phải kết quả PvP thực chiến hay công thức trích xuất từ mã game.

> **Cách sử dụng hai file:** Đây là hồ sơ nền, giữ đầy đủ 92 mục dạng/hồ sơ và benchmark lịch sử. Bộ kỹ năng đột phá hiện hành của 18 pet nằm trong file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`. Khi một ô có đột phá, dùng đúng một nhánh đã chọn trong file đột phá thay cho kỹ năng gốc; ô không đột phá dùng bộ nền. Quy tắc mới tại mục 30 được ưu tiên hơn quy tắc lịch sử. Khi phân đội chỉ lấy Arceus Sáng Thế CH Dynamax, không lấy thêm bản BC Dynamax; cả hai hồ sơ nền vẫn được giữ để đối chiếu. Không có benchmark hoặc phân đội toàn cục mới trong lần xuất này.

## Mục lục

1. Quy ước và nguyên tắc tính toán
2. Bảng thuộc tính
3. Nội tại chung Resonant Power
4. Arceus Sáng Thế — Bá Chủ và Cộng hưởng Dynamax
5. White Kyurem — Cộng hưởng Dynamax
6. Black Kyurem — Cộng hưởng Dynamax
7. Unova Kyurem — Bá Chủ
8. Zacian Vua Kiếm — Bá Chủ Dynamax
9. Zamazenta Vua Khiên — Bá Chủ Dynamax
10. Eternatus — Bá Chủ Dynamax
11. Miraidon — Cộng hưởng Dynamax
12. Koraidon — Cộng hưởng Dynamax
13. Archaludon — Cộng hưởng Dynamax
14. Hệ, hiệp đồng và so sánh đội hình
15. Các điểm chưa xác minh
16. Quy tắc chiến đấu được người dùng xác nhận (v1.4)
17. Bổ sung cơ chế và điều kiện PvP (v1.5)
18. Hiệu chỉnh cơ chế chiến đấu (v1.6)
19. Benchmark đấu vòng tròn 3v3 (v1.7)
20. Darkrai — Cộng hưởng
21. Spell of the Unown — dạng Entei Cộng hưởng
22. Zygarde Flare — Cộng hưởng
23. Zygarde — Cộng hưởng
24. Cấu trúc bộ kỹ năng và các ô Pro (27/11/2026)
25. Hồ sơ ảnh bổ sung từ bổ sung.rar (74 thư mục)
26. Các điểm cần xác minh từ đợt bổ sung
27. Mega Necrozma — hồ sơ bổ sung
28. Necrozma Nhật thực — hồ sơ bổ sung
29. Necrozma Nguyệt thực — hồ sơ bổ sung và hiệp đồng bộ ba Necrozma
30. Quy tắc hiện hành, đột phá và ràng buộc phân đội (28/11/2026)

## 1. Quy ước và nguyên tắc tính toán

- Phân biệt đặc tính, 3 skill chính, 1 kỹ năng Nộ, nội tại Cộng hưởng, các ô Pro và skill phụ Dynamax theo cấu trúc được người dùng bổ sung tại mục 24. Hai Pro đầu là kỹ năng bị động có thể tẩy riêng; lựa chọn do người dùng quyết định. Không coi Pro được chọn là đặc tính cố hữu của Pokémon.

- PvP tối đa **3v3**. Khi xếp đội hiện hành, đưa Arceus Sáng Thế CH Dynamax vào 3v3; không đưa bản BC Dynamax vào tập phân đội. Các phân tích solo và benchmark cũ vẫn là dữ liệu lịch sử. So sánh cùng mức đầu tư, giữ đúng cấp tiến hóa, không mặc định các pet Bá Chủ đã Cộng hưởng.
- BC = Bá Chủ; CH = Cộng hưởng; DAM = công vật lý; CRIT = đặc công; DEF = thủ vật lý; ARM = thủ đặc biệt; ST = sát thương; Speed = tốc độ; BST = tổng 6 chỉ số cơ bản; AOE = toàn thể; Nộ = tài nguyên kỹ năng theo game.
- Uy lực ghi trong ảnh là uy lực từng đòn được mô tả; tổng uy lực kép chỉ là phép cộng danh nghĩa, không phải sát thương thực tế. Với đòn kép, tính từng thành phần DAM/CRIT theo phòng thủ và hệ tương ứng.
- **Giảm sát thương:** người dùng xác nhận tính lần lượt qua các tầng, không cộng thẳng. Mô hình cho nguồn độc lập: `D = D0 × ∏(1 - r_i)`. Ví dụ hai nguồn giảm 70%: còn `0,3 × 0,3 = 9%`, giảm hiệu dụng 91%.
- **Tăng sát thương:** người dùng xác nhận các nguồn độc lập tính nhân qua từng tầng: `D = D0 × ∏(1 + a_i)`. Hai nguồn độc lập tăng 50% cho ×2,25; riêng các bản sao Resonant Power gộp tuyến tính (hai bản sao ×2).
- **Buff chỉ số:** tạm cộng tuyến tính trên chỉ số gốc khi mô phỏng; chưa biết công thức chính thức. Không mặc định tất cả buff thuộc cùng nhóm.
- Buff giảm ST 18% tích tầng được người dùng xác nhận gộp thành một nguồn: 18%, 36%, 54% tương ứng 1, 2, 3 tầng. Không nhân 0,82 ba lần. Không tự mở rộng kết luận này sang mọi loại buff chưa được xác nhận.
- Mô hình khái quát: `D = Σ(D_cơ_sở_từng_đòn × hệ × hệ_số_bạo_kích × ∏tăng_ST × ∏giảm_ST) + thành_phần_đặc_biệt`, nếu quy tắc game cho phép. Harvest (Gặt Hái) không chịu tăng/giảm ST; vẫn chịu giới hạn Giáp Nặng theo từng thành phần. Công thức D cơ sở từ công/thủ, bạo kích, các thành phần ST theo HP không ghi Harvest và thứ tự hiệu ứng còn thiếu.
- Tính hệ, ST cùng hệ (STAB), khắc hệ và các nội tại thay đổi điểm yếu. Người dùng xác nhận hệ cơ thể giống Pokémon gốc; phân biệt hệ cơ thể và hệ chiêu custom. Giảm ST khắc hệ chỉ giảm phần ST tăng thêm do khắc hệ, không giảm cả đòn (mục 17).
- Xuyên phòng thủ bỏ qua phòng thủ nhưng vẫn chịu giảm ST; xuyên khiên cho phép đánh vào HP dù khiên không thể xóa; xuyên và xóa là hai thao tác khác nhau. Bỏ qua Linh Hồn Hộ Vệ khác bỏ qua khiên. Miễn nhiễm giảm chỉ số khác miễn nhiễm debuff và khác khóa tăng chỉ số. Cướp buff đồng nghĩa xóa buff khỏi địch và lấy về; buff không thể xóa thì không thể cướp.
- **ST chuẩn (Awakening Power):** bỏ qua phòng thủ, giảm ST, khắc hệ, hộ thuẫn và Giáp Nặng; chuyển 25% ST thông thường, không chuyển Harvest. Chưa xác nhận cơ sở tính 25%, các tương tác khác như Linh Hồn Hộ Vệ và bạo kích. Xem mục 21.
- **Bind/Bound:** cùng một debuff, không phải CC; khiên từ Bind đồng minh làm mới thay vì cộng dồn. Sĩ khí đồng nghĩa Nộ. Xem mục 22.
- **Ngủ:** CC có số lượt, không tự hồi HP; bị đánh giảm 1 lượt Ngủ, trừ kỹ năng ghi không đánh thức mục tiêu (cách diễn giải ưu tiên: không làm giảm lượt Ngủ do đòn đánh đó). Xem xác nhận tại mục 20; chưa rõ cách đếm với nhiều thành phần ST trong cùng một skill.
- Tách dữ liệu gốc khỏi giả thuyết. Không tự đặt tỉ lệ thắng, trần buff, thời hạn, thứ tự hành động, điều kiện Nộ hoặc cooldown nếu ảnh không ghi.

## 2. Bảng thuộc tính

| Pokémon | Dạng | HP | DAM | CRIT | DEF | ARM | Speed | BST | Ảnh thuộc tính (HHMMSS) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Arceus Sáng Thế | CH Dynamax | 224 | 267 | 267 | 224 | 224 | 224 | 1430 | 125114 |
| White Kyurem | CH Dynamax | 191 | 170 | 277 | 148 | 170 | 233 | 1189 | 124824 |
| Black Kyurem | CH Dynamax | 191 | 277 | 170 | 170 | 148 | 233 | 1189 | 124914 |
| Unova Kyurem | BC | 172 | 210 | 210 | 170 | 170 | 181 | 1113 | 124752 |
| Zacian Vua Kiếm | BC Dynamax | 203 | 287 | 190 | 168 | 168 | 226 | 1242 | 130717 |
| Zamazenta Vua Khiên | BC Dynamax | 203 | 246 | 131 | 219 | 219 | 222 | 1240 | 200848 |
| Eternatus | BC Dynamax | 212 | 301 | 301 | 189 | 189 | 266 | 1458 | 131436 |
| Miraidon | CH Dynamax | 211 | 140 | 252 | 175 | 175 | 236 | 1189 | Văn bản người dùng |
| Koraidon | CH Dynamax | 211 | 256 | 137 | 229 | 229 | 232 | 1294 | Văn bản người dùng |
| Archaludon | CH Dynamax | 399 | 168 | 217 | 238 | 238 | 211 | 1471 | Văn bản người dùng |
| Darkrai | CH | 164 | 127 | 182 | 146 | 164 | 228 | 1011 | Văn bản người dùng |
| Spell of the Unown | Entei CH | 136 | 218 | 146 | 146 | 127 | 182 | 955 | Văn bản người dùng |
| Zygarde Flare | CH | 219 | 134 | 253 | 243 | 259 | 219 | 1327 | Văn bản người dùng |
| Zygarde | CH | 182 | 210 | 109 | 212 | 200 | 182 | 1095 | Văn bản người dùng |
| Mega Necrozma | Mega | 142 | 195 | 195 | 116 | 116 | 161 | 925 | 171138 |
| Necrozma Nhật thực | Thường | 142 | 195 | 97 | 116 | 104 | 145 | 799 | 171355 |
| Necrozma Nguyệt thực | Thường (tạm xác định) | 142 | 97 | 195 | 104 | 116 | 145 | 799 | 172259 |
| Arceus Sáng Thế | BC Dynamax | — | — | — | — | — | — | — | Chưa cung cấp |

Ảnh nguồn: các mã 12xxxx/13xxxx ứng với `image(20261126-HHMMSS).png`; mã 20xxxx ứng với `Screenshot 2026-11-26 HHMMSS.png`. Đây là tên ảnh gốc trong cuộc trò chuyện, không phải đường dẫn đính kèm trong file MD. BST được tính bằng tổng sáu thuộc tính, không tính buff.

## 3. Resonant Power — Sức Mạnh Cộng Hưởng

Nguồn: `123713`, Lv.1. Người dùng xác nhận đây là nội tại chung của toàn bộ pet từ Cộng hưởng trở lên.

- Giảm 50% Kháng bạo và Né tránh của toàn bộ địch.
- Khiến chúng nhận thêm 50% sát thương.
- Hiệu ứng có cộng dồn.
- Không tác dụng lên Pokémon sở hữu cùng Sức Mạnh Cộng Hưởng; Pokémon này miễn nhiễm Sức Mạnh Cộng Hưởng của địch.
- Trong 3v3, tối đa 3 chủ sở hữu mỗi phe. Không tính lợi thế nội tại chung khi so sức mạnh riêng của các pet CH đồng cấp; vẫn tính khi so đội hình lệch cấp.

| Số nguồn | Hệ số ST thường mục tiêu BC nhận | Trạng thái |
|---:|---:|---|
| 0 | ×1 | Không có nguồn |
| 1 | ×1,5 | Theo mô tả |
| 2 | ×2 | Người dùng xác nhận |
| 3 | ×2,5 | Người dùng xác nhận (+150% ST gốc) |

Harvest không được khuếch đại bởi Resonant Power. Chưa rõ cách cộng dồn giảm Kháng bạo/Né tránh và hiệu ứng Resonant Power cụ thể khi chủ sở hữu gục.

## 4. Arceus Sáng Thế (Creator Arceus)

### 4.1. Bá Chủ Dynamax — bộ chính Lv.100

Nguồn: `123043`, `123054`, `123112`, `123122`, `123134`.

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Arceus (Đặc tính) | ∞ / bị động | Khi vào trận +30% DAM, CRIT, DEF, ARM; khiên 200% HP tối đa trong 3 lượt. Buff chỉ số không thể xóa, không cộng dồn New Birth. Cá Thể Tối Thượng: khi vào trận đánh dấu ngẫu nhiên một địch, mục tiêu nhận +50% ST từ Arceus; khi gục, chuyển dấu sang địch ngẫu nhiên còn sống. |
| Hall of Origin | ∞ / đơn thể / 80 | Xóa mọi buff mục tiêu, chuyển dấu sang nó, gây DAM và CRIT cùng uy lực; nếu đã dùng New Birth trong trận, thêm cặp đòn DAM/CRIT với 50% uy lực. |
| Newborn (mô tả gọi New Birth) | ∞ / bản thân / 0 | +50% bốn chỉ số công thủ, khiên 200% HP tối đa trong 3 lượt; buff chỉ số không thể xóa. Xóa mọi debuff bản thân; xóa Linh Hồn Hộ Vệ, bay, lặn, độn thổ, Shadow Force toàn địch. Lần đầu dùng: nhận 100% Nộ, +30% DAM/CRIT vĩnh viễn, miễn nhiễm mọi debuff 1 lượt. Hồi chiêu 4 lượt. |
| Azure Flute | ∞ / toàn thể / 50 | DAM rồi CRIT cùng uy lực. Nếu đã dùng Ruins trong trận: nhận 50% Nộ sau đánh và reset mọi hồi chiêu bản thân. |
| Home | ∞ / toàn thể / 100 | DAM rồi CRIT cùng uy lực, bỏ qua phòng thủ; sau đánh +15% DAM/CRIT/DEF/ARM vĩnh viễn. Hồi chiêu 2 lượt. |

**Lưu ý tên:** ảnh Azure Flute gọi Ruins nhưng bộ ảnh có chiêu Home, chưa xác nhận chúng là cùng một chiêu. Ảnh không xác nhận khiên BC không thể bị xóa. Chưa có thuộc tính BC hoặc bộ bổ sung riêng cho BC.

### 4.2. Cộng hưởng Dynamax — bộ chính Lv.1

Nguồn: `123425`, `123443`, `123452`, `123459`, `123502`.

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Creation (Đặc tính) | ∞ / bị động | Vào sân +30% bốn chỉ số công thủ, khiên 200% HP tối đa trong 3 lượt. Khiên và buff không thể xóa, không cộng dồn phần tăng từ Primal Birth. Ultimate Being: ở lượt đầu đánh dấu một địch ngẫu nhiên, mục tiêu chịu +100% ST từ skill Arceus; khi gục, chuyển dấu sang địch ngẫu nhiên còn sống. |
| Realm of Origin | ∞ / đơn thể / 80 | Bỏ qua và xóa Linh Hồn Hộ Vệ; xóa mọi buff mục tiêu, chuyển dấu sang nó; DAM + CRIT cùng uy lực. Nếu đã dùng Primal Birth trong trận, thêm đòn kép 100% uy lực bỏ qua phòng thủ. |
| Primal Birth | ∞ / bản thân / 0 | +50% bốn chỉ số công thủ; khiên 200% HP tối đa trong 3 lượt. Khiên và buff không thể xóa. Xóa mọi debuff bản thân; xóa Linh Hồn Hộ Vệ, bay, đào đất, lặn, Shadow Force toàn địch. Lần đầu dùng: +100% Nộ, +30% DAM/CRIT/Speed vĩnh viễn, miễn nhiễm mọi debuff 1 lượt. Hồi chiêu 4 lượt. |
| Azure Flute | ∞ / toàn thể / 50 | Bỏ qua và xóa Linh Hồn Hộ Vệ; DAM + CRIT cùng uy lực. Nếu đã dùng Void trong trận: sau đánh nhận 50% Nộ, reset mọi hồi chiêu, +30% Speed 1 lượt. |
| Hư Vô (Void) | ∞ / toàn thể / 100 | Bỏ qua và xóa Linh Hồn Hộ Vệ; DAM + CRIT cùng uy lực, bỏ qua phòng thủ. Sau đánh +15% bốn chỉ số công thủ vĩnh viễn. Hồi chiêu 2 lượt. Hạ mục tiêu bị đánh dấu làm lượt kế tiếp đến sớm hơn nhiều. |

### 4.3. Kỹ năng bổ sung của Arceus Sáng Thế

Người dùng bổ sung trong ngữ cảnh bản CH; chưa xác nhận chúng có ở bản BC. Nguồn: `130316`, `130321`, `130328`, `130333`, `130344`.

| Kỹ năng | Level / phạm vi | Nội dung |
|---|---|---|
| Holy Body | 1 / bị động | Miễn nhiễm bị giảm chỉ số. |
| The Creator | 1 / bị động | Mọi Pokémon phe ta chịu ít hơn 10% ST. |
| To Ashes | 1 / bị động | Đầu mỗi lượt xóa mọi hiệu ứng bất tử trên toàn địch. Khi có bất kỳ Arceus nào trên sân, nó nhận 1 hiệu ứng bất tử không thể xóa. |
| Primordial Light X | 10 / bị động | Vào trận +25% DAM/CRIT và +20% Speed. Khi có bất kỳ Arceus nào trên sân, nó và Arceus đó đều nhận gấp đôi hiệu ứng (không thể xóa). |
| Perish Song | 1 / đơn thể / 15 | Bỏ qua và xóa Linh Hồn Hộ Vệ; gây DAM toàn hệ kèm CRIT toàn hệ cùng uy lực. Sau đánh phong ấn 2 skill ngẫu nhiên mục tiêu trong 3 lượt, không thể xóa. Đánh trúng bay, lặn, đào đất, Shadow Force. |
| Resonant Power | 1 / bị động chung | Xem mục 3. |

### 4.4. Nhận xét chiến thuật

- Sát thương hỗn hợp, AOE xuyên thủ, dấu ấn cá nhân, tăng tiến vĩnh viễn và tự tạo khiên.
- Uy lực danh nghĩa Realm sau Primal Birth: 4 × 80 = 320; trên mục tiêu bị đánh dấu ×2 = 640 trước công/thủ, bạo kích, hệ và nội tại chung. Hư Vô: 200 mỗi mục tiêu, 400 trên mục tiêu bị đánh dấu.
- Chuỗi tiềm năng: Primal Birth → Hư Vô → Azure Flute → Hư Vô (nếu điều kiện lượt/Nộ cho phép); Realm dùng kết liễu; Perish Song phong ấn mục tiêu nguy hiểm.
- Cần kiểm chứng Primordial Light tự nhân đôi khi chỉ có một Arceus hay không, To Ashes cấp bất tử một lần hay nhiều lần, Holy Body có chặn giảm Speed không thể xóa hay không. Không mặc định Holy Body miễn Đóng băng/Tê liệt.

## 5. White Kyurem — Cộng hưởng Dynamax

Nguồn: `123848`, `123852`, `123856`, `123902`, `123909`, `123937`, `123943`, `124001`, `124007`, `124012`. Các skill Lv.1 trừ White Light X Lv.10.

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Turboblaze (Đặc tính) | Bị động | Đầu mỗi lượt của White, Đóng băng và Bỏng một địch ngẫu nhiên. Mọi đồng đội miễn Đóng băng. Bản thân +30% DEF/ARM, chịu ít hơn 50% ST từ skill Rồng và Yêu. Có Black cùng phe: +30% Bạo kích, DAM, CRIT cho Black. |
| Dragon Roar | Rồng / đơn thể / 100 | CRIT; nếu Pokémon hành động ngay trước là Black phe ta, đánh toàn địch. Tỉ lệ bạo kích cao, bạo kích gây 200% ST. |
| Glaciate | Băng / toàn thể / 50 | CRIT, giảm 10% Speed toàn địch 3 lượt, tối đa 2 tầng. Địch đã trúng đòn Black nhận +100% ST. Nếu Black đồng minh đã gục, +100% ST. Bạo kích gây 200% ST. |
| Fusion Flare | Lửa / đơn thể / 90 | CRIT, Bỏng mất 6% HP tối đa mỗi lượt trong 5 lượt, tối đa 5 tầng. +100% ST lên mục tiêu bị khống chế hoặc có debuff; thêm +100% lên Pokémon đã trúng Fusion Bolt hoặc Fusion Flare. |
| Ice Burn | Băng / toàn thể / 80 | CRIT; địch đã trúng đòn Black nhận +50% ST, 1 tầng Bỏng (6% HP tối đa/lượt, 5 lượt, tối đa 5 tầng), Đóng băng 1 lượt và −12% Speed 3 lượt. Bạo kích 200% ST. Sau đó Black phe ta nhận nhiều điểm hành động. |
| Overclocking | Bị động | Đầu trận +20% Speed, DAM, CRIT, Bạo kích, ST Bạo kích và giảm ST nhận trong 2 lượt, không thể xóa. Mỗi Pokémon phe ta có Overdrive tăng hiệu ứng thêm 100%. |
| Bright Resonant | Bị động | Sau khi White đã hành động 3 lượt: nếu Black còn trụ, nó miễn nhiễm mọi debuff tới hết trận; nếu Black đã gục, nó +100% Speed tới hết trận. |
| Explosive Force III | Bị động | +12% ST khắc hệ gây ra. |
| White Light X | Bị động Lv.10 | Khi vào trận, đồng minh có sức tấn công cao nhất +24% DAM và +10% Speed. Giữ nguyên DAM như ảnh dù White là pet đặc công. |
| Infinite Red | Lửa / toàn thể / 10 | CRIT toàn địch hai lần, +15% CRIT toàn đồng minh 2 lượt, tối đa 2 tầng, không thể xóa/cướp. |
| Resonant Power | Bị động chung | Xem mục 3. |

## 6. Black Kyurem — Cộng hưởng Dynamax

Nguồn: `124140`, `124144`, `124150`, `124155`, `124202`, `124212`, `124217`, `124227`, `124232`, `124240`. Các skill Lv.1 trừ Dark Shadow X Lv.10.

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Teravolt (Đặc tính) | Bị động | Đầu mỗi lượt Black, Đóng băng và Tê liệt một địch ngẫu nhiên. Toàn bộ đồng đội miễn Tê liệt. Bản thân +30% DEF/ARM, chịu ít hơn 50% ST từ skill Rồng/Yêu. Có White cùng phe: +30% Bạo kích, DAM, CRIT cho White. |
| Dragon Roar | Rồng / đơn thể / 100 | DAM; nếu Pokémon hành động ngay trước là White phe ta, đánh toàn địch. Tỉ lệ bạo kích cao, bạo kích gây 200% ST. |
| Glaciate | Băng / toàn thể / 50 | DAM, giảm 10% Speed toàn địch 3 lượt, tối đa 2 tầng. Địch đã bị White đánh trúng chịu +100% ST; nếu White đồng minh đã gục, +100% ST. Bạo kích 200% ST. |
| Fusion Bolt | Điện / đơn thể / 90 | DAM, Tê liệt mục tiêu 3 lượt. +100% ST lên mục tiêu bị khống chế hoặc có hiệu ứng bất lợi; thêm +100% lên mục tiêu đã trúng Fusion Bolt/Fusion Flare. |
| Freeze Shock | Băng / toàn thể / 90 | DAM toàn địch, Tê liệt 3 lượt. Địch đã bị White đánh trúng chịu +50% ST, Đóng băng 1 lượt và −12% Speed 3 lượt. Bạo kích 200% ST. Sau đó White nhận nhiều điểm hành động. |
| Overclocking | Bị động | Giống White: +20% Speed, DAM, CRIT, Bạo kích, ST Bạo kích và giảm ST nhận trong 2 lượt đầu, không thể xóa; mỗi Pokémon phe ta có Overdrive tăng hiệu ứng thêm 100%. |
| Black Resonant | Bị động | Sau khi Black đã hành động 3 lượt: nếu White còn sống, nó miễn nhiễm mọi debuff đến hết trận; nếu White đã gục, nó +100% Speed đến hết trận. |
| Explosive Force III | Bị động | +12% ST khắc hệ gây ra. |
| Dark Shadow X | Bị động Lv.10 | Vào trận, đồng minh có sức tấn công cao nhất +24% DAM và +15% HP tối đa. |
| Infinite Blue | Điện / toàn thể / 10 | DAM toàn địch hai lần, +15% DAM toàn đồng minh 2 lượt, tối đa 2 tầng, không thể xóa/cướp. |
| Resonant Power | Bị động chung | Xem mục 3. |

### Hiệp đồng Black–White

- Hai pet bổ sung miễn Đóng băng/Tê liệt, buff công và Bạo kích chéo, tạo điều kiện cường hóa Glaciate, Fusion Bolt/Flare, Ice Burn/Freeze Shock. Đẩy lượt qua lại.
- Dragon Roar chỉ thành AOE nếu pet còn lại hành động ngay trước; pet thứ ba chen lượt có thể phá điều kiện.
- Bỏng tối đa 5 tầng danh nghĩa = 30% HP tối đa/lượt nếu các tầng cộng tuyến tính và hiệu ứng được áp dụng đầy đủ.
- Sau 3 lượt hành động riêng của mỗi Kyurem, cơ chế Resonant riêng kiểm tra đồng đội còn sống hay đã gục. Không mặc định hiệu ứng thay đổi động nếu đồng đội gục sau thời điểm kiểm tra. Đại từ “nó” cần xác nhận đối tượng cụ thể trong game nếu có tranh chấp.
- Người dùng xác nhận mỗi Kyurem có nội tại riêng tương ứng; chưa xác nhận chi tiết cách đếm chủ sở hữu Overdrive trong công thức Overclocking.

## 7. Unova Kyurem — Bá Chủ (Overlord Unova Kyurem)

Nguồn: `124508`, `124518`, `124522`, `124529`, `124544`; thuộc tính `124752`. Kỹ năng Lv.1. Phần cuối ảnh đặc tính bị cắt, người dùng bổ sung “và ẩn hồn”.

### Strongest Dragon (Đặc tính)

- **Glaciate:** đầu lượt đầu tiên của Unova, tuyết rơi dày. Mọi Pokémon hệ Băng mất điểm yếu, +30% ST gây ra, −20% ST phải nhận, hồi HP bằng 30% ST gây ra. Hiệu ứng không thể xóa. Mô tả không giới hạn phe.
- **Unova Dragon:** khi vào trận kế thừa 60% HP tối đa và DAM của Overlord Dark Kyurem phe ta, chuyển 25% Speed của nó thành chỉ số bản thân; đồng thời kế thừa 60% HP tối đa và CRIT của Overlord White Kyurem phe ta, chuyển 25% Speed của nó thành chỉ số bản thân.
- **Strongest Dragon:** +50% ST skill Rồng, −50% ST Rồng phải nhận, nhận 25% Nộ (ảnh không nêu rõ thời điểm nhận Nộ). Khi mỗi Pokémon hệ Rồng tới lượt đầu tiên, Unova +15% CRIT/DAM trong 5 lượt, tối đa 5 lần.
- Đầu mỗi lượt nhận 1 tầng Tinh Thể Băng trong 3 lượt, tối đa 3: tầng 1 +30% ST skill; tầng 2 −50% ST khắc hệ nhận vào; tầng 3 +50% ST khắc hệ gây ra.
- Mọi skill đánh trúng Pokémon đang bay, lặn, đào đất và Ẩn Hồn (phần cuối theo lời người dùng, không suy diễn thêm chữ bị cắt).

### Kỹ năng chủ động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Volt Flame | Đòn vật lý không ghi hệ; đòn đặc công không hệ / đơn thể / 90 | Cướp mọi buff mục tiêu; gây DAM gấp đôi lên hệ Điện, kèm CRIT không hệ cùng uy lực gấp đôi lên hệ Lửa. Có Overlord Dark Kyurem: Chính xác +200%. Có Overlord White Kyurem: Bạo kích +200%. |
| Outrage Blade | Rồng / đơn thể / 80 | Bỏ qua Linh Hồn Hộ Vệ; DAM + CRIT cùng uy lực. Mỗi 10% Nộ tăng 10% ST skill, tối đa +100%. Gây ST bình thường ×1 lên hệ Yêu. +50% tỉ lệ Bạo kích. |
| Sheer Frozen | Băng / toàn thể / 60 | Bỏ qua và xóa mọi Linh Hồn Hộ Vệ; DAM + CRIT cùng uy lực toàn địch. Pokémon không thể bị Đóng băng chịu +100% ST, kèm ST Gặt Hái bằng 20% HP tối đa của chúng. Mọi đồng đội +30% ST khắc hệ 2 lượt, không cộng dồn. |
| 0 Degree·Glaciate | Băng / toàn thể / 100 | Bỏ qua và xóa Linh Hồn Hộ Vệ; Đóng băng toàn địch; DAM + CRIT cùng uy lực, mỗi đòn cộng ST bằng 20% HP tối đa bản thân, phần ST theo HP bỏ qua phòng thủ. Giảm 30% Speed mọi địch 2 lượt, không thể xóa. Nếu đủ 3 Tinh Thể Băng: +150% ST skill trong 1 lượt, xóa mọi tầng sau dùng; sau đó nhận 1 tầng. |

- Tổng thành phần ST theo HP của 0 Degree·Glaciate là 40% HP tối đa bản thân trên mỗi mục tiêu, trước các hệ số điều chỉnh. Chưa xác nhận +150% có nhân vào phần ST HP hay không.
- Chưa có dữ liệu Resonant Power vì dạng hiện tại là BC; chưa cung cấp các skill bổ sung ngoài 5 ảnh này.

### Mô hình kế thừa chỉ số (giả định)

Black/White CH đã được xác nhận thỏa điều kiện Overlord. Bảng minh họa nếu tại thời điểm kích hoạt chỉ số bằng chỉ số gốc và không trừ chỉ số đồng đội:

| Chỉ số | Gốc | Từ Black | Từ White | Sau kế thừa |
|---|---:|---:|---:|---:|
| HP | 172 | 114,6 | 114,6 | 401,2 |
| DAM | 210 | 166,2 | 0 | 376,2 |
| CRIT | 210 | 0 | 166,2 | 376,2 |
| DEF | 170 | 0 | 0 | 170 |
| ARM | 170 | 0 | 0 | 170 |
| Speed | 181 | 58,25 | 58,25 | 297,5 |
| Tổng quy đổi | 1113 | 339,05 | 339,05 | 1791,1 |

Đây không phải BST thực tế. Kế thừa chỉ số đúng như mô tả tại thời điểm nội tại kích hoạt; các buff đã kích hoạt trước được tính, các buff kích hoạt sau không mặc định được tính hồi tố. Chưa rõ chuyển Speed có trừ đồng đội không và thứ tự nội tại cụ thể.

## 8. Zacian Vua Kiếm (Sword King) — Bá Chủ Dynamax

Nguồn: `130717` (thuộc tính), `130732`, `130738`, `130740`, `130746`, `130751`, `130756`, `130803`, `130815`, `130826`, `130835`. Kỹ năng Lv.1 trừ Smashing Blade X Lv.10.

### Intrepid Sword (Đặc tính)

- **Swords Dance:** đầu mỗi lượt, mọi Zacian và Zamazenta phe ta nhận +25% DAM và +18% ST skill, tối đa 3 tầng. Khi bất kỳ Pokémon nào gục, DAM và Speed của Zacian +20% đến hết trận. Hiệu ứng không thể xóa.
- **Intrepid:** gây thêm 60% ST lên mục tiêu nó đã tấn công ở lượt trước; reset khi đổi mục tiêu; tối đa 3 tầng, không thể xóa.
- Khi vào trận, chuyển 36% CRIT thành DAM. Trong chiến đấu +10% DAM.
- Trang bị Rusted Sword để nhận Beast Slash; chưa có ảnh Beast Slash.

### Kỹ năng chủ động và bổ sung

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Bite | Ác / đơn thể / 105 | Bỏ qua và giải trừ khiên, cướp buff mục tiêu, DAM, mục tiêu không thể nhận Nộ 3 lượt. Nếu địch đã trúng đòn Zamazenta: +100% ST và Chảy máu 3 lượt (hồi máu nhận được biến thành ST). |
| Moonblast | Yêu / đơn thể / 105 | +50% ST khắc hệ 2 lượt, tối đa 3 tầng, không thể xóa. Gây DAM, đánh dấu Moonblast, mục tiêu chịu thêm 50% ST ở lượt sau. Có Zamazenta: thêm 1 tầng thưởng khắc hệ trước khi đánh. |
| Sacred Sword | Đánh / đơn thể / 105 | Bỏ qua và xóa Linh Hồn Hộ Vệ; bỏ qua phòng thủ, DAM; thêm 1 đòn bằng 100% DAM lên Pokémon từng có Linh Hồn Hộ Vệ. ST bình thường ×1 lên hệ Hồn. Chính xác 100%. Có Zamazenta: +50% ST skill. Đánh trúng bay, lặn, độn thổ. |
| Giga Impact | Yêu / đơn thể / 190 | Bỏ qua và xóa Linh Hồn Hộ Vệ, +30% DAM 2 lượt; DAM và Choáng 1 lượt. Kết liễu mục tiêu: reset hồi chiêu skill mọi đồng đội. +100% ST nếu địch đã trúng đòn Zamazenta. Đánh trúng bay, lặn, đào đất, Shadow Force. |
| Sword of Fairy King | Bị động | Mọi Zacian/Zamazenta phe ta +30% DAM, Bạo kích và Speed. Sau khi nó tấn công, Zamazenta phe ta nhận nhiều điểm hành động. Kích hoạt 1 lần mỗi 4 lượt (chưa rõ mốc kích hoạt đầu tiên). |
| Veteran Soldier – Sword | Không hệ / đơn thể / 50 | Bỏ qua và xóa Linh Hồn Hộ Vệ, DAM, đánh trúng bay/lặn/độn thổ/Shadow Force. Sau đánh +25% DAM và ST gây ra vĩnh viễn cho mọi Sword King và Shield King phe ta. Không ghi giới hạn tầng. |
| Adaptability III | Bị động | Đòn cùng hệ STAB +20% ST. |
| Energy Cut | Bị động | Sword King và Shield King phe ta xóa mọi Spotlight trên mọi địch vào đầu mỗi lượt. |
| Smashing Blade X | Bị động Lv.10 | Vào trận +10% ST gây ra và Speed trong 1 lượt, không thể xóa. Làm mới sau khi Sword King dùng Tuyệt Kỹ. Có Zamazenta trong trận: mức tăng thành 50%, áp dụng toàn đội. |
| Beast Slash | Chưa có dữ liệu | Kỹ năng mở khóa bằng Rusted Sword. |

### Nhận xét chiến thuật

- Tập trung một mục tiêu để tích Intrepid, chống khiên bằng Bite, chống phòng thủ bằng Sacred Sword, chống hồi máu có điều kiện và khóa Nộ.
- Giả định chuyển chỉ số cơ bản trực tiếp: DAM quy đổi `287 + 0,36 × 190 = 355,4` trước buff. Chưa biết chuyển có trừ CRIT hay không và có dùng chỉ số thực chiến hay không.
- Swords Dance tối đa danh nghĩa +75% DAM, +54% ST skill; Intrepid +180% ST cùng mục tiêu nếu các tầng trong từng buff được cộng tuyến tính. Không gộp các nguồn tăng ST khác nhau thành một tổng để tính sát thương cuối.
- Đi cùng Zamazenta giúp hai Vua cường hóa lẫn nhau, đẩy lượt, tạo buff toàn đội và kích hoạt điều kiện tăng sát thương. Hạn chế: toàn bộ kỹ năng tấn công đã cung cấp là đơn thể; chưa biết Beast Slash.

## 9. Zamazenta Vua Khiên (Shield King) — Bá Chủ Dynamax

Nguồn: `200848` (thuộc tính), `200854`, `200858`, `200903`, `200909`, `200946`, `200951`, `200959`, `201013`, `201020`, `201026`. Kỹ năng Lv.1 trừ Guardian Press X Lv.10.

### Dauntless Shield (Đặc tính)

- **Steel Shield:** đầu mỗi lượt, mọi Zacian/Zamazenta phe ta nhận +25% DEF/ARM và 18% giảm ST, tối đa 3 tầng.
- Phản lại 60% ST phải chịu lên kẻ địch dưới dạng ST DAM.
- **Steadfast:** khi vào trận, toàn bộ đồng đội chịu ít hơn 50% ST khắc hệ trong 3 lượt.
- Vào trận, chuyển 25% CRIT thành HP tối đa. Trong trận +10% giảm ST.
- Trang bị Rusted Shield để nhận Beast Blast; chưa có ảnh Beast Blast.

### Kỹ năng chủ động và bổ sung

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Crunch | Ác / đơn thể / 105 | Bỏ qua và xóa khiên, cướp buff, DAM dựa trên DAM/DEF/ARM. Trong 3 lượt tiếp theo mục tiêu không thể hành động 2 lần liên tiếp; trong 1 lượt mục tiêu gây ít hơn 50% ST. +100% ST lên địch đã trúng đòn Zacian. |
| Close Combat | Đánh / đơn thể / 105 | DAM dựa trên DAM/DEF/ARM, ST bình thường ×1 lên Hồn. Toàn bộ đồng minh +50% Speed 1 lượt. Có Zacian: +50% ST skill. |
| Steel Beam | Thép / đơn thể / 130 | Bỏ qua và giải trừ Linh Hồn Hộ Vệ, cướp 50% DEF của mục tiêu 1 lượt, DAM dựa trên DAM/DEF/ARM. Có Zacian: +50% ST skill. Đánh trúng bay, lặn, đào đất, Shadow Force. |
| Giga Impact | Đánh / đơn thể / 190 | Bỏ qua và xua tan Linh Hồn Hộ Vệ, Choáng mục tiêu 1 lượt; trong 1 lượt mục tiêu gây ít hơn 50% ST và người dùng gây thêm 50% ST. DAM dựa trên DAM/DEF/ARM, ít nhất ×1 lên Hồn. Kết liễu: đồng minh hệ Thép tăng vọt điểm hành động. +100% ST nếu địch đã trúng đòn Zacian. Đánh trúng bay, lặn, đào đất, Shadow Force. |
| Shield of Fighting King | Bị động | Mọi Zacian/Zamazenta phe ta +20% giảm ST nhận, giảm ST khắc hệ và Kháng bạo. Sau khi nó tấn công, Zacian phe ta nhận nhiều điểm hành động. Kích hoạt 1 lần mỗi 4 lượt (chưa rõ mốc đầu tiên). |
| Veteran Soldier – Shield | Không hệ / đơn thể / 50 | Bỏ qua và xóa Linh Hồn Hộ Vệ, DAM, đánh trúng bay/lặn/đào đất/Shadow Force. Sau đánh +25% DEF/ARM vĩnh viễn cho mọi Sword King/Shield King phe ta. |
| Friend Guard III | Bị động | Đồng minh trừ bản thân chịu ít hơn 15% ST từ địch. |
| Energy Charge | Bị động | Sword King/Shield King phe ta chỉ chịu một nửa ST từ đòn Lửa, Đất, Đánh và ∞. |
| Guardian Press X | Bị động Lv.10 | Vào trận +14% giảm ST và Kháng bạo trong 1 lượt, không thể xóa. Làm mới sau khi Shield King dùng Tuyệt Kỹ. Có Zacian trong trận: mức tăng thành 70%, áp dụng toàn đội. |
| Beast Blast | Chưa có dữ liệu | Kỹ năng mở khóa bằng Rusted Shield. |

### Nhận xét chiến thuật

- Tanker hỗ trợ, phản ST, tấn công dựa trên công và cả hai thủ, phá khiên, cướp buff, giảm ST địch và hạn chế lượt liên tiếp.
- Quy đổi HP nếu chuyển trực tiếp chỉ số gốc: `203 + 0,25 × 131 = 235,75`. Chưa biết công thức chuyển chỉ số thực tế.
- Steel Shield tối đa danh nghĩa +75% mỗi thủ và 54% giảm ST nếu gộp 3 tầng; không cộng thẳng 54% với nguồn giảm ST khác.
- Energy Charge là khắc chế trực tiếp kỹ năng hệ ∞ của Arceus. Guardian Press và Smashing Blade cung cấp buff mạnh toàn đội, nhưng chỉ 1 lượt mỗi lần kích hoạt, không mặc định tồn tại vĩnh viễn.

## 10. Eternatus — Bá Chủ Dynamax

Nguồn: `131436` (thuộc tính), `131442`, `131447`, `131452`, `131457`, `131501`, `131507`, `131515`, `131526`, `131535`, `131540`. Kỹ năng Lv.1 trừ Twisting Nether X Lv.10.

### Eternamax (Đặc tính)

- Đầu mỗi lượt Eternatus, mọi Pokémon hệ Yêu và Đánh đồng minh +100% ST, +50% DEF/ARM (các hiệu ứng tăng ST và thủ không cộng dồn với skill sân đấu khác), chịu ít hơn 90% ST khắc hệ trong 3 lượt; không thể xua tan.
- Đầu mỗi lượt Eternatus, toàn bộ đồng minh +100% ST khắc hệ trong 1 lượt, không thể xua tan.
- Trong trận bản thân +30% DAM/CRIT và +30% ST khắc hệ.
- Khi bất kỳ Pokémon nào trên sân gục, reset hồi chiêu tất cả skill của Eternatus.

### Kỹ năng chủ động và bổ sung

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Eternabeam | Lửa / đơn thể / 50 | Bỏ qua và xua tan Linh Hồn Hộ Vệ và Khiên, DAM + CRIT cùng uy lực. Phong ấn Tuyệt Kỹ (cả Z và R) của mục tiêu và tối đa 2 địch khác trong 3 lượt, không thể xua tan/xóa. Hồi chiêu 3 lượt. |
| Cross Poison | Độc / đơn thể / 60 | Bỏ qua và xóa Linh Hồn Hộ Vệ cùng Khiên, DAM + CRIT cùng uy lực. |
| Dragon Pulse | Rồng / đơn thể / 60 | Bỏ qua và giải trừ Linh Hồn Hộ Vệ và Khiên, DAM + CRIT cùng uy lực. |
| Dynamax Cannon | Rồng / đơn thể / 100 | Bỏ qua và giải trừ Linh Hồn Hộ Vệ và Khiên, DAM + CRIT cùng uy lực, luôn khắc hệ ×2 với mọi hệ. |
| Energy Shock | Bị động | Eternatus phe ta xóa mọi Spotlight trên mọi địch vào đầu mỗi lượt. |
| Cosmic Power | Hỗ trợ, không ghi uy lực/phạm vi UI | Toàn bộ đồng minh +25% DAM/CRIT và 40% Nộ; DAM/CRIT/DEF/ARM toàn địch không thể tăng trong 2 lượt. Hiệu ứng không thể xua tan/hấp thụ. Người dùng vẫn được hành động sau khi dùng. |
| Dynamax Origin | Bị động | Trong trận nhận mọi kỹ năng bị động và đặc tính của Sword King và Shield King. Hiệu ứng chuyển hệ và kỹ năng thêm của Đạo cụ đeo không có hiệu lực. |
| Dynamax Mystery | Bị động | Khi HP giảm dưới 50%, nhận điểm hành động, trong 1 lượt đòn đánh hồi HP bằng 50% ST gây ra; hồi chiêu 2 lượt. Trong trận +10% Speed, +20% DAM/CRIT. Đầu mỗi lượt, bốn chỉ số công thủ mọi địch không thể tăng trong 1 lượt. |
| Twisting Nether X | Bị động Lv.10 | Đầu mỗi lượt +25% ST và +15% Speed vĩnh viễn, tối đa 6 tầng. |

**Cả bốn kỹ năng tấn công chính** (Eternabeam, Cross Poison, Dragon Pulse, Dynamax Cannon) đều đánh trúng Pokémon đang bay, đào đất, lặn hoặc Shadow Force, và không bao giờ trượt. Không ghi xuyên phòng thủ.

### Phạm vi kế thừa cần kiểm chứng

Dynamax Origin nêu kế thừa toàn bộ **bị động và đặc tính** của hai Vua. Các nội tại ứng viên dựa trên ảnh:

- Zacian: Intrepid Sword, Sword of Fairy King, Adaptability III, Energy Cut, Smashing Blade X.
- Zamazenta: Dauntless Shield, Shield of Fighting King, Friend Guard III, Energy Charge, Guardian Press X.

Không tự động gán toàn bộ hiệu ứng cho Eternatus: một số nội tại chỉ đích danh Sword King/Shield King hoặc Zacian/Zamazenta, một số gắn với trang bị, và chưa biết bản sao có cộng dồn với bản gốc hay không. Veteran Soldier là kỹ năng tấn công, không mặc định được kế thừa. Không giả định Eternatus được tính như Zacian/Zamazenta để kích hoạt các điều kiện danh tính.

### Nhận xét chiến thuật

- BST 1458 (sau Archaludon 1471); cả hai công 301, Speed 266. Tự cường hóa sát thương/Speed, khóa tăng công thủ toàn địch, khóa Tuyệt Kỹ cả đội trong 3v3, hồi chiêu theo pet gục.
- Twisting Nether tối đa danh nghĩa +150% ST và +90% Speed nếu cộng tầng trong cùng buff. Chưa xác nhận cách gộp thực tế.
- Dynamax Cannon uy lực kép danh nghĩa 200, ×2 khắc hệ = 400 trước phòng thủ và các hiệu ứng khác. Dynamax Cannon vẫn ×2 qua tuyết Unova vì ×2 cưỡng chế không phải điểm yếu hệ gốc; vẫn xét các hiệu ứng giảm ST khác theo phạm vi.
- Holy Body của Arceus miễn giảm chỉ số, không ghi miễn khóa tăng chỉ số. Cần kiểm chứng tương tác cụ thể với Cosmic Power/Dynamax Mystery và các buff không thể xóa.
- Không có Resonant Power ở cấp BC theo thông tin hiện có. Eternatus là ứng viên carry/khống chế cơ chế, không phải đã xác nhận mạnh nhất game.

## 11. Miraidon — Cộng hưởng Dynamax

Nguồn: hồ sơ dạng văn bản do người dùng cung cấp ngày 26/11/2026; không có ảnh gốc đi kèm phần bổ sung này. Kỹ năng Lv.1 trừ Power Charging X Lv.10. BST = 1189.

### Dragon Heart-Stirring (Đặc tính)

- **Dragon Field:** đầu mỗi lượt, Miraidon và Koraidon phe ta +25% CRIT và +18% ST skill, tối đa 3 tầng. Khi có Pokémon bị hạ gục, Miraidon +20% CRIT và Speed vĩnh viễn, không thể giải trừ.
- **Electric Trace:** gây thêm 60% ST lên mục tiêu đã tấn công ở lượt trước; làm mới khi đổi mục tiêu, tối đa 3 tầng, không thể giải trừ.
- Khi vào trận, chuyển 36% DAM thành CRIT; trong chiến đấu +10% CRIT.
- Trang bị **Charged Dragon Claw** để nhận **Dragon Blast**; chưa có mô tả Dragon Blast.

### Kỹ năng chủ động và bổ sung

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Dragon Surge | Rồng / đơn thể / 105 | Bỏ qua và xóa Khiên, cướp buff mục tiêu; CRIT, khóa nhận Nộ 3 lượt. Thêm ST Gặt Hái bằng 35% HP tối đa mục tiêu. +100% ST lên địch đã trúng đòn Koraidon và gây Chảy máu 3 lượt (chuyển mọi hồi máu nhận được thành ST). |
| Wild Charge | Điện / đơn thể / 105 | +50% ST khắc hệ 2 lượt, tối đa 3 tầng, không thể giải trừ; CRIT, gắn Dấu Điện Từ khiến mục tiêu nhận thêm 50% ST trong 1 lượt. Thêm ST Gặt Hái bằng 35% HP tối đa mục tiêu. Có Koraidon trong đội: thêm 1 tầng tăng ST khắc hệ trước khi đánh. |
| Shock Wave | Điện / đơn thể / 105 | Bỏ qua và xóa Linh Hồn Hộ Vệ, bỏ qua phòng thủ; CRIT, +100% ST lên mục tiêu có Linh Hồn Hộ Vệ, ×1 lên hệ Đất, luôn trúng, đánh trúng bay/lặn/đào đất. Thêm ST Gặt Hái bằng 35% HP tối đa mục tiêu; có Koraidon trong đội: +100% ST skill. |
| Electro Drift | Rồng / toàn thể / 190 | Bỏ qua và xóa Linh Hồn Hộ Vệ, +30% CRIT 2 lượt; CRIT, tối thiểu ×1 lên Yêu, Choáng 1 lượt. Thêm ST Gặt Hái bằng 35% HP tối đa mục tiêu. Khi hạ gục mục tiêu: reset hồi chiêu mọi skill của Pokémon phe ta. +100% ST lên mục tiêu đã trúng Collision Course của Koraidon. Đánh trúng bay/lặn/đào đất/Shadow Force. |
| Dynamax Dragon Claw | ∞ / đơn thể / 50 | Bỏ qua và xóa Linh Hồn Hộ Vệ; CRIT, đánh trúng bay/lặn/đào đất/Shadow Force. Sau đánh, +25% CRIT và ST skill vĩnh viễn cho mọi Koraidon/Miraidon phe ta. |
| Dragon Royale | Bị động | Mọi Koraidon/Miraidon phe ta +30% DAM, CRIT, Bạo kích và Speed. Sau khi Miraidon tấn công, Koraidon phe ta nhận nhiều điểm hành động; kích hoạt 1 lần mỗi 4 lượt (chưa rõ mốc đầu tiên). |
| Adaptability III | Bị động | Đòn cùng hệ (STAB) +20% ST. |
| Eyes On You | Bị động | Koraidon/Miraidon phe ta xóa mọi Spotlight của toàn địch đầu mỗi lượt. |
| Power Charging X | Bị động Lv.10 | Vào trận +10% ST và Speed bản thân trong 1 lượt, không thể xóa; làm mới sau khi Miraidon dùng Tuyệt Kỹ. Khi Koraidon đang trong trận, mức tăng thành 50% và áp dụng toàn đồng minh. |
| Dragon Blast | Chưa có dữ liệu | Kỹ năng mở khóa bằng Charged Dragon Claw. |
| Resonant Power | Bị động chung | Áp dụng theo quy tắc chung từ Cộng hưởng trở lên đã được người dùng xác nhận (mục 3), không phải kỹ năng được liệt kê lại trong văn bản Miraidon. |

### Nhận xét chiến thuật và giả định

- Miraidon có cấu trúc buff tương tự Zacian nhưng theo hướng CRIT; khác biệt lớn là Electro Drift toàn thể và ST Gặt Hái 35% HP tối đa mục tiêu ở bốn kỹ năng chính. Không tự gán Electro Drift hệ Điện theo tên hoặc game Pokémon chính thức: nguồn ghi hệ Rồng.
- Nếu chuyển trực tiếp chỉ số cơ bản, CRIT quy đổi = 252 + 0,36 × 140 = 302,4 trước buff; chưa biết có trừ DAM hoặc tính theo chỉ số thực chiến hay không.
- Dragon Field tối đa danh nghĩa +75% CRIT, +54% ST skill; Electric Trace tối đa danh nghĩa +180% ST cùng mục tiêu nếu cộng tuyến tính các tầng trong từng buff.
- Nếu Electro Drift áp dụng đầy đủ Gặt Hái cho cả 3 mục tiêu, phần Gặt Hái danh nghĩa là 35% HP tối đa **của từng mục tiêu**, không phải 105% HP một mục tiêu. Harvest không chịu tăng/giảm ST, vẫn bị Giáp Nặng giới hạn 25% HP tối đa mỗi thành phần. Harvest không tự xuyên hộ thuẫn; chưa xác nhận thứ tự xử lý Harvest với Linh Hồn Hộ Vệ.
- Chỉ Shock Wave ghi rõ bỏ qua phòng thủ; chỉ Dragon Surge trong bộ được cung cấp ghi rõ bỏ qua và xóa Khiên. Không mở rộng các hiệu ứng này sang mọi chiêu.
- Koraidon kích hoạt nhiều điều kiện hiệp đồng; xem hồ sơ Koraidon ở mục 12 và phân tích cặp ở mục 14.4. Chưa xác minh cách Electric Trace tính với AOE, mục tiêu có Linh Hồn Hộ Vệ được kiểm tra trước hay sau khi xóa, giới hạn buff Dynamax Dragon Claw, và Dragon Blast có phải một tên khác của Dynamax Dragon Claw hay không.

## 12. Koraidon — Cộng hưởng Dynamax

Nguồn: hồ sơ dạng văn bản do người dùng cung cấp ngày 26/11/2026; không có ảnh gốc đi kèm phần bổ sung này. Kỹ năng Lv.1 trừ Heavy Guard X Lv.10. BST = 1294.

### Dragon's Inspire (Đặc tính)

- **Dragon's Power:** đầu mỗi lượt của chúng, mọi Koraidon và Miraidon phe ta +25% DEF/ARM và giảm 18% ST phải nhận, tối đa 3 tầng. Quy tắc chung đầu mỗi lượt tính theo lượt chủ sở hữu nội tại; giữ nguyên phạm vi ghi trong đặc tính.
- **Phản đòn:** trong trận phản lại 60% ST phải nhận lên kẻ tấn công dưới dạng ST DAM.
- **Dragon Armor:** sau khi vào trận, toàn đội giảm 50% ST khắc hệ phải nhận trong 3 lượt.
- Sau khi vào trận, chuyển 50% CRIT thành HP tối đa; trong trận nhận 10% giảm ST.
- Trang bị **Fierce Dragon Scale** để nhận **Dragon Flame**; chưa có mô tả Dragon Flame.

### Kỹ năng chủ động và bổ sung

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Outrage | Lửa / đơn thể / 105 | Bỏ qua và xua tan Khiên, cướp buff mục tiêu; DAM kèm một đòn CRIT cùng uy lực, cả hai hệ Lửa. Mục tiêu không thể hành động thêm trong 3 lượt. +100% ST lên địch đã bị Miraidon đánh trúng và giảm 50% ST của mục tiêu trong 1 lượt. Không tự diễn giải “hành động thêm” thành cấm toàn bộ lượt. |
| Ancient Power | Đánh / đơn thể / 105 | DAM dựa trên DEF và DAM bản thân, kèm CRIT cùng uy lực; cả hai đòn gây ST bình thường ×1 lên Hồn. +50% Speed toàn đội 1 lượt; có Miraidon trong đội: +50% ST. |
| Broken Light Waves | Rồng / đơn thể / 130 | Bỏ qua và xóa Linh Hồn Hộ Vệ, cướp 50% DEF mục tiêu; DAM dựa trên DEF và DAM bản thân, kèm CRIT cùng uy lực. Có Miraidon trong đội: +50% ST. Đánh trúng bay/lặn/đào đất/Shadow Force. Không có dữ liệu thời hạn cướp DEF. |
| Collision Course | Đánh / toàn thể / 190 | Bỏ qua và xóa Linh Hồn Hộ Vệ, cướp 50% ST skill mục tiêu, Choáng 1 lượt. DAM (tối thiểu ×1 lên Hồn) dựa trên phòng thủ và DAM bản thân; kèm một đòn CRIT cùng uy lực, đòn đặc biệt này tính theo DAM bản thân chứ không phải CRIT. Kết liễu: mọi Pokémon hệ Rồng phe ta hành động ngay. +100% ST lên mục tiêu đã trúng Electro Drift của Miraidon. Đánh trúng bay/lặn/đào đất/Shadow Force. Không có dữ liệu thời hạn cướp ST skill. |
| Dragon Dance Fierce Tail | ∞ / đơn thể / 50 | Bỏ qua và xóa Linh Hồn Hộ Vệ; DAM, đánh trúng bay/lặn/đào đất/Shadow Force. Sau đánh, +30% DEF/ARM vĩnh viễn cho mọi Koraidon/Miraidon phe ta. |
| Dragon Royale | Bị động | Mọi Koraidon/Miraidon phe ta +20% giảm ST nhận, giảm ST khắc hệ và Kháng bạo. Sau khi Koraidon tấn công, Miraidon nhận nhiều điểm hành động; kích hoạt 1 lần mỗi 4 lượt (chưa rõ mốc đầu tiên). Đây là mô tả của Koraidon, khác nội dung Dragon Royale của Miraidon. |
| Adaptability III | Bị động | Đòn cùng hệ (STAB) +20% ST. |
| Perfunctory | Bị động | Koraidon/Miraidon phe ta chỉ chịu một nửa ST từ đòn hệ Rồng, Băng, Yêu và ∞. |
| Heavy Guard X | Bị động Lv.10 | Vào trận +14% giảm ST nhận và Kháng bạo bản thân trong 1 lượt, không thể xóa; làm mới sau khi Koraidon dùng Tuyệt Kỹ. Khi Miraidon đang trong trận, mức tăng thành 70%, áp dụng toàn đồng minh. |
| Dragon Flame | Chưa có dữ liệu | Kỹ năng mở khóa bằng Fierce Dragon Scale. |
| Resonant Power | Bị động chung | Áp dụng theo quy tắc chung từ Cộng hưởng trở lên đã được người dùng xác nhận (mục 3), không phải kỹ năng được liệt kê lại trong văn bản Koraidon. |

### Nhận xét chiến thuật và giả định

- Koraidon kết hợp vai trò tanker, hỗ trợ, phản ST và sát thương hỗn hợp. Hai thủ gốc đều 229, thấp hơn Archaludon (238).
- Nếu chuyển trực tiếp chỉ số gốc, HP quy đổi = 211 + 0,50 × 137 = 279,5 trước buff; chưa biết có trừ CRIT hoặc dùng chỉ số thực chiến hay không.
- Dragon's Power tối đa danh nghĩa +75% mỗi thủ và 54% giảm ST theo quy tắc tích tầng giảm ST đã xác nhận. Không cộng thẳng với Heavy Guard, Dragon Royale hay các nguồn giảm ST khác.
- Collision Course có tổng uy lực kép danh nghĩa 380 mỗi mục tiêu, cả đòn đặc biệt cũng lấy DAM làm chỉ số công. Không mặc định bỏ qua ARM, và không áp dụng quy tắc dùng DAM cho đòn CRIT của các chiêu khác khi nguồn không ghi.
- Perfunctory có tác dụng lên cặp Koraidon/Miraidon, không ghi áp dụng cho đồng minh thứ ba. Heavy Guard X khi có Miraidon và Dragon Armor áp dụng toàn đội nhưng có thời hạn riêng.
- Phản ST tính theo ST thực tế phải nhận và có thể bị giảm tiếp; tương tác riêng với khiên chưa rõ. Chưa biết cách cướp ST skill, giới hạn buff vĩnh viễn Dragon Dance Fierce Tail, phạm vi kích hoạt hành động ngay, và Dragon Flame có đồng nhất với Dragon Dance Fierce Tail hay không.

## 13. Archaludon — Cộng hưởng Dynamax

Nguồn: hồ sơ văn bản người dùng cung cấp ngày 26/11/2026. Kỹ năng Lv.1, trừ Aluminum Steel Alloy X Lv.10. Hệ cơ thể Thép/Rồng theo xác nhận chung của người dùng ở v1.5.

### Firm (Đặc tính)

- Trong chiến đấu, bản thân +10% HP tối đa.
- Khi một Pokémon hệ Rồng phe ta khác hành động lần đầu, Archaludon được đẩy mạnh điểm hành động.
- Các Pokémon hệ Rồng phe ta khác +20% HP tối đa và +40% CRIT, thêm +5% DAM và CRIT mỗi lượt, tối đa 10 tầng.
- Trước khi một Pokémon hệ Rồng khác hành động, Archaludon +10% CRIT và Speed; sau khi địch tấn công, mọi đồng minh +10% DEF và ARM trong 1 lượt. Chưa ghi thời hạn, trần tăng CRIT/Speed, giới hạn phe của Pokémon hệ Rồng trong vế này, hoặc cách cộng dồn buff thủ.

### Kỹ năng chủ động và bổ sung

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Heavy Armor | Bị động | +30% DEF/ARM và khả năng Kháng bạo rất mạnh (không ghi giá trị Kháng bạo). |
| Static Collector | Bị động | Bản thân miễn ST hệ Điện, đồng minh miễn Tê liệt. Sau khi tấn công hoặc bị tấn công, mọi đồng minh +10% Kháng bạo vĩnh viễn, tối đa 6 tầng. |
| Rock Armor III | Bị động | Vào trận, nhận khiên hấp thụ ST bằng 15% HP tối đa. |
| Aluminum Steel Alloy X | Bị động Lv.10 | Pokémon hệ Rồng phe ta +20% ST gây ra. Khi có Koraidon và Miraidon trong đội, tính như có thêm 1 đặc tính Aluminum Steel Alloy; tối đa 3 lần. Người dùng xác nhận đủ Miraidon và Koraidon cho tổng +60% ST (3 tầng). |
| Electro Shot | Điện / đơn thể / 80 | CRIT, kèm ST Gặt Hái bằng 15% HP tối đa mục tiêu; đánh trúng bay, đào đất và Shadow Force. |
| Dragon Cheer | Hỗ trợ / toàn thể / 0 | Cấp Giáp Nặng 1 lượt cho mọi Pokémon hệ Rồng phe ta (ST từ một đòn không vượt 25% HP tối đa). Bản thân thu hút đòn tấn công của địch 1 lượt, nhận Tụ Quang đến hết trận: mỗi lần chịu ST, Pokémon hệ Rồng phe ta vĩnh viễn +20% CRIT và +10% Speed. Hồi chiêu 3 lượt. |
| Breaking Swipe | Rồng / toàn thể / 70 | CRIT; đánh trúng bay, đào đất, Shadow Force. Trong 3 lượt, Pokémon hệ Rồng phe ta +50% ST skill và +20% giảm ST; khi Archaludon chịu ST sẽ phản 60% dưới dạng ST CRIT lên kẻ tấn công. Hồi chiêu 3 lượt. |
| Flash Cannon | Thép / đơn thể / 180 | Trước khi đánh, bản thân “nhận 100% sát thương trong 1 lượt” (giữ nguyên mô tả, chưa xác định ý nghĩa chính xác), sau đó gây ST CRIT; đánh trúng bay, đào đất, Shadow Force. Các Pokémon hệ Rồng khác phe ta +100% ST skill; hiệu ứng kết thúc sau khi bất kỳ Pokémon hệ Rồng phe ta dùng skill tấn công. |
| G-Max Depletion | Rồng / đơn thể / 80 | CRIT; làm mới hồi chiêu của mọi kỹ năng và cho bản thân hành động thêm ngay sau khi sử dụng. Đánh trúng bay, lặn, đào đất, Shadow Force. Người dùng xác nhận reset hồi chiêu chỉ bản thân Archaludon. |
| Resonant Power | Bị động chung cấp CH | Xem mục 3. |

### Nhận xét chiến thuật và giả định

- BST 1471, cao nhất trong các dạng đã có đủ thuộc tính; HP 399 và hai thủ 238 cũng cao nhất. Đây là tanker hỗ trợ chuyên hệ Rồng, không phải kết luận DPS cao nhất.
- Nếu +10% HP của Firm áp dụng trực tiếp trên chỉ số gốc, HP quy đổi 438,9; khiên Rock Armor tương ứng 65,835 đơn vị HP quy đổi nếu tính sau buff. Chưa xác nhận thứ tự áp dụng.
- Firm tối đa danh nghĩa cho đồng minh hệ Rồng khác: +50% DAM và +90% CRIT (gồm 40% ban đầu) nếu cộng tuyến tính. Static Collector tối đa +60% Kháng bạo theo cùng giả định.
- Giáp Nặng giới hạn từng thành phần ST ở 25% HP tối đa. Collision Course có hai thành phần nên có thể lấy tối đa 50% HP; Harvest cũng bị giới hạn 25%. Phản ST và thứ tự tính khiên/giảm ST/giới hạn vẫn cần làm rõ. Không mặc định cần bốn lần dùng skill để hạ mục tiêu.
- Tụ Quang là trạng thái của Archaludon, không tiêu hao theo số đòn và không giới hạn ở đòn đơn thể; các lần chịu ST trong thời gian trạng thái còn hiệu lực đều kích hoạt, kể cả hai đòn liên tiếp. Người dùng giải thích trạng thái bật đến khi hết lượt của Archaludon; mô tả nguồn ghi đến hết trận, xem mục 18 để phân biệt.
- G-Max Depletion có thể nối với Dragon Cheer, Breaking Swipe hoặc Flash Cannon, tùy Nộ, hồi chiêu và cơ chế hành động thêm. Chưa có căn cứ cho vòng lặp vô hạn.

## 14. Hệ, hiệp đồng và so sánh đội hình

### 14.1. Hệ Pokémon và các hệ số tham khảo

Người dùng xác nhận hệ cơ thể của 10 Pokémon ban đầu giống Pokémon gốc; áp dụng quy tắc này làm tham chiếu cho Darkrai (hệ Ác); riêng Spell of the Unown dạng Entei dùng hệ Lửa/Hồn do người dùng cung cấp, không thay bằng hệ Entei gốc. Dùng dạng gốc tương ứng; Arceus mặc định hệ Thường nếu không đổi hệ bằng cơ chế khác. Hệ chiêu vẫn theo dữ liệu custom. Bảng khắc hệ thông thường bên dưới dùng bảng gốc làm tham chiếu, chưa xác nhận đầy đủ mọi tương tác trong game.

| Pokémon | Hệ cơ thể | Hệ chiêu đã thấy trong ảnh |
|---|---|---|
| Arceus Sáng Thế | Thường (dạng gốc mặc định; chưa có dữ liệu đổi hệ) | ∞, toàn hệ |
| Black Kyurem | Rồng/Băng | Rồng, Băng, Điện |
| White Kyurem | Rồng/Băng | Rồng, Băng, Lửa |
| Unova Kyurem | Rồng/Băng | Rồng, Băng, không hệ/không ghi hệ vật lý ở Volt Flame |
| Zacian Vua Kiếm | Yêu/Thép (dạng mang kiếm) | Ác, Yêu, Đánh, không hệ |
| Zamazenta Vua Khiên | Đánh/Thép (dạng mang khiên) | Ác, Đánh, Thép, không hệ |
| Eternatus | Độc/Rồng | Lửa, Độc, Rồng |
| Miraidon | Điện/Rồng | Rồng, Điện, ∞ |
| Koraidon | Đánh/Rồng | Lửa, Đánh, Rồng, ∞ |
| Archaludon | Thép/Rồng | Điện, Rồng, Thép |
| Darkrai | Ác | Siêu, Ác |
| Spell of the Unown | Lửa/Hồn (dạng Entei, theo người dùng) | Ác, Hồn, Lửa |
| Zygarde Flare | Rồng/Đất (theo người dùng) | Rồng, Đất |
| Zygarde | Rồng/Đất (theo quy tắc hệ cơ thể gốc) | Đất, Thường |

Nếu game dùng bảng hệ Pokémon tiêu chuẩn, trước nội tại đặc biệt và thời tiết:

| Hệ chiêu Galar → Tam Long Rồng/Băng | Hệ số tham khảo |
|---|---:|
| Yêu, Đánh, Thép, Rồng | ×2 |
| Lửa, Ác, Độc | ×1 |

| Hệ chiêu Unova → Galar | Zacian Yêu/Thép | Zamazenta Đánh/Thép | Eternatus Độc/Rồng |
|---|---:|---:|---:|
| Rồng | ×0 | ×0,5 | ×2 |
| Băng | ×0,5 | ×0,5 | ×2 |
| Lửa | ×2 | ×2 | ×0,5 |
| Điện | ×1 | ×1 | ×0,5 |
| Không hệ (giả định trung tính) | ×1 | ×1 | ×1 |

Không áp các bảng tham chiếu này một cách máy móc. Glaciate của Unova chuyển điểm yếu hệ gốc của mọi Pokémon hệ Băng thành ×1, không xóa ×2 cưỡng chế của Dynamax Cannon; Teravolt/Turboblaze giảm 50% ST Rồng/Yêu; Outrage Blade luôn ×1 lên Yêu; Dynamax Cannon luôn khắc hệ ×2 theo mô tả; Eternamax, Steadfast, Energy Charge và Tinh Thể Băng thay đổi ST khắc hệ. Quy tắc ∞ và Non-type đã được người dùng xác nhận (mục 16); thứ tự ưu tiên ngoại lệ và bảng hệ thông thường vẫn chưa rõ.

### 14.2. Tam Vương Galar vs Tam Long Unova (cùng mức đầu tư)

| Đội hình | Thành viên | Cấp tiến hóa | Tổng BST gốc |
|---|---|---|---:|
| Tam Vương Galar | Zacian + Zamazenta + Eternatus | 3 BC | 3940 |
| Tam Long Unova | Black + White + Unova | 2 CH + 1 BC | 3491 |
| Archaludon – Miraidon – Koraidon | Archaludon + Miraidon + Koraidon | 3 CH | 3954 |

| Tổng thuộc tính gốc | Tam Vương | Tam Long |
|---|---:|---:|
| HP | 618 | 554 |
| DAM | 834 | 657 |
| CRIT | 622 | 657 |
| DEF | 576 | 488 |
| ARM | 576 | 488 |
| Speed | 714 | 647 |
| BST | 3940 | 3491 |

Nếu mô hình kế thừa Unova ở mục 7 hoạt động, tổng quy đổi Tam Long = 4169,1, chưa tính buff và Dynamax Origin. Không sử dụng tổng BST như dự đoán trực tiếp khả năng thắng.

| Khía cạnh | Tam Vương Galar | Tam Long Unova |
|---|---|---|
| Sát thương | Dồn đơn thể; xuyên khiên, xuyên thủ riêng từng chiêu | AOE, sát thương hỗn hợp, Bỏng và ST theo HP |
| Sinh tồn | Guardian Press, Steel Shield, Friend Guard, Energy Charge, Eternamax, phản ST | Tuyết loại bỏ điểm yếu, giảm ST, hút máu; Overclocking |
| Kiểm soát | Eternabeam khóa Tuyệt Kỹ, Cosmic Power/Dynamax Mystery khóa tăng công thủ; Choáng, khóa Nộ, hạn chế lượt | Đóng băng/Tê liệt, giảm Speed, đẩy lượt qua lại |
| Hiệp đồng | Hai Vua buff toàn đội và nhau; Eternatus buff hệ Yêu/Đánh, kế thừa nội tại | Hai Kyurem buff chéo và miễn khống chế tương ứng; Unova hưởng kế thừa và buff Băng |
| Cấp tiến hóa | 0 CH, chịu Resonant Power | 2 CH, miễn nhiễm nội tại chung và gây áp lực lên toàn Galar |
| Điểm yếu | Thiếu AOE trong bộ đã thấy; Eternatus dễ bị khống chế nếu chưa đi lượt; thời hạn buff phòng thủ | Phụ thuộc việc Unova thiết lập tuyết, thứ tự hành động, dễ bị khóa Tuyệt Kỹ/tăng công thủ |

**Ví dụ tính ST qua từng tầng** (minh họa, không phải công thức game đã xác minh):

- Giả sử 2 nguồn Resonant Power gộp thành ×2 theo xác nhận người dùng, tuyết +30%, Zacian đang có Guardian Press −70%, Friend Guard −15%, Shield of Fighting King −20%, Steel Shield 3 tầng gộp thành −54%.
- Với ST cơ sở 100, bỏ qua hệ, phòng thủ, bạo kích và các nguồn khác: `100 × 2 × 1,3 × 0,3 × 0,85 × 0,8 × 0,46 = 24,3984`.
- Nếu không còn Guardian Press, giữ các giả định khác: `81,328`.
- Steel Shield 3 tầng gộp thành −54% theo quy tắc tích tầng đã xác nhận; không thay bằng `0,82^3`. Ví dụ chỉ tính ST thường, không áp dụng cho Harvest.
- Không cộng 70% + 70% thành 140% giảm thực tế. Không cộng thẳng các nguồn tăng ST độc lập rồi nhân một lần nếu mô hình đang sử dụng phép nhân từng tầng.

**Nhận định chiến thuật có điều kiện:** Galar có công cụ rất mạnh để khắc chế Unova (phong ấn Tuyệt Kỹ, khóa tăng chỉ số, chống hồi phục, giảm sát thương). Unova có lợi thế tiến hóa, AOE, hồi máu, khống chế và có thể khai thác điểm yếu hệ của Eternatus theo hệ cơ thể đã xác nhận và bảng khắc hệ tham chiếu. Galar cần Eternatus được hành động; Tam Long cần thiết lập tuyết và phối hợp. Chưa đủ căn cứ xác định tỉ lệ thắng hoặc cửa trên chắc chắn.

- Galar: cân nhắc dồn một Kyurem để cắt phối hợp, hoặc Unova nếu loại bỏ được tuyết; Bite chống hồi phục có điều kiện. Tuyết mất khi Unova gục (đã xác nhận).
- Unova: ưu tiên khóa/hạ Eternatus để giảm áp lực phong ấn; sau đó chọn Zamazenta hoặc Zacian theo trạng thái buff, HP và lượt. Không mặc định Resonant Power mất khi chủ sở hữu gục.

### 14.3. Arceus solo Tam Long và các đội khác

- Arceus CH miễn Resonant Power của Black/White, chỉ khuếch đại ST bằng Resonant Power lên Unova BC. Dấu ấn riêng vẫn có thể tác dụng lên pet CH.
- Holy Body giúp chống giảm chỉ số, không mặc định chống Đóng băng/Tê liệt. Khiên, bất tử, Phong ấn, Speed và Hư Vô tạo cửa solo; ba đối thủ có quân số, AOE, hồi máu, khống chế và đẩy lượt. Kết quả phụ thuộc Primordial Light, To Ashes và khống chế.
- Kiếm Khiên có Energy Charge giảm ST hệ ∞ và Bite/Crunch bỏ qua khiên. Eternatus có khả năng xuyên khiên, phong ấn và khóa tăng chỉ số, nhưng bản BC vẫn chịu Resonant Power. Không mặc định có cách xóa bất tử được bảo vệ.
- Phân tích này xét solo theo phạm vi lịch sử; quy tắc hiện hành cho phép ghép Arceus CH Dynamax vào đội 3v3 (mục 30).

### 14.4. Hiệp đồng Miraidon – Koraidon (CH Dynamax)

| Cơ chế | Miraidon | Koraidon |
|---|---|---|
| Tăng tiến công | Dragon Field: CRIT và ST skill cho cặp; Dynamax Dragon Claw tăng vĩnh viễn | Dragon Royale của Miraidon tăng công, Bạo kích, Speed cho cả cặp |
| Tăng tiến thủ | Hưởng Dragon's Power, Dragon Dance Fierce Tail và Perfunctory của Koraidon | Dragon's Power tăng hai thủ và giảm ST cho cặp; Fierce Tail tăng hai thủ vĩnh viễn |
| Buff toàn đội | Power Charging X: +50% ST và Speed 1 lượt khi có Koraidon | Heavy Guard X: +70% giảm ST và Kháng bạo 1 lượt khi có Miraidon; Dragon Armor giảm ST khắc hệ 3 lượt; Ancient Power +50% Speed 1 lượt |
| Tuyệt kỹ AOE | Electro Drift: hệ Rồng, uy lực 190, Gặt Hái 35% HP tối đa mục tiêu, Choáng; kết liễu reset hồi chiêu phe ta | Collision Course: hệ Đánh, uy lực kép 190 + 190, Choáng, cướp 50% ST skill; kết liễu cho mọi đồng minh hệ Rồng hành động ngay |
| Hiệp đồng tấn công | Electro Drift +100% ST lên mục tiêu trúng Collision Course | Collision Course +100% ST lên mục tiêu trúng Electro Drift |
| Điểm hành động | Đẩy lượt Koraidon theo Dragon Royale | Đẩy lượt Miraidon theo Dragon Royale |
| Tiến hóa | CH, có Resonant Power | CH, có Resonant Power |

- Cặp có 2483 BST gốc; ghép Archaludon CH thành đội 3954 BST. Phương án lịch sử này không ghép Arceus; quy tắc hiện hành xem mục 30. Không dùng BST để suy trực tiếp tỷ lệ thắng.
- Hai tuyệt kỹ có thể tạo chuỗi kết liễu → reset hồi chiêu → hành động ngay nếu điều kiện Nộ, hồi chiêu, hệ cơ thể và thứ tự lượt cho phép. Không mặc định chuỗi vô hạn, cả hai đòn đều được +100% ngay từ lần sử dụng đầu tiên.
- Perfunctory là công cụ giảm ST từ các hệ tấn công chính của Tam Long Unova và hệ ∞ của Arceus. Đây là lợi thế cơ chế chứ chưa xác nhận thắng chắc. Galar vẫn có khóa Tuyệt Kỹ và khóa tăng công thủ của Eternatus; Miraidon/Koraidon không có mô tả miễn các hiệu ứng này.
- Ví dụ giả định các nguồn giảm ST độc lập, trong lúc Heavy Guard 70%, Dragon Royale 20%, giảm ST bản thân Koraidon 10% và Perfunctory 50% đều hiệu lực: `0,3 × 0,8 × 0,9 × 0,5 = 0,108`, còn 10,8% ST trước phòng thủ, khắc hệ, Dragon Armor và Dragon's Power. Chỉ dùng cho đòn thuộc hệ Perfunctory bảo vệ và chỉ khi các hiệu ứng thực sự đồng thời có hiệu lực. Không áp mặc định lên ST Gặt Hái, phản ST hay các thành phần đặc biệt.

### 14.5. Hiệp đồng Archaludon – Miraidon – Koraidon

Cả ba có hệ Rồng theo xác nhận v1.5, thỏa điều kiện hệ Rồng của các buff này; vẫn xét phạm vi, thời hạn và điều kiện riêng từng kỹ năng.

| Cơ chế | Giá trị và giới hạn |
|---|---|
| Tổng BST | 3954; cả ba CH có Resonant Power |
| Bảo vệ | Heavy Guard X 70% giảm ST toàn đội trong 1 lượt; Breaking Swipe 20% giảm ST cho hệ Rồng trong 3 lượt; Dragon Cheer giới hạn ST mỗi đòn 25% HP tối đa trong 1 lượt; Firm buff HP cho hai đồng minh Rồng khác |
| Tăng ST | Breaking Swipe +50% ST skill; Flash Cannon +100% ST skill có điều kiện tiêu hao; Aluminum Steel Alloy X +60% ST cho Rồng khi đủ bộ ba; Power Charging X +50% ST toàn đội 1 lượt |
| Tăng chỉ số | Firm +40% CRIT, +20% HP cho đồng minh Rồng khác; thêm buff mỗi lượt; Tụ Quang +20% CRIT/+10% Speed khi Archaludon chịu ST trong thời gian hiệu lực; cặp Miraidon/Koraidon có buff riêng |
| Khống chế và lượt | Static Collector miễn Tê liệt cho đồng minh; Koraidon và Miraidon có Choáng AOE, đẩy lượt chéo; G-Max Depletion hành động thêm; Collision Course kết liễu cho đồng minh Rồng hành động ngay |

- Archaludon là thành viên hỗ trợ chuyên biệt của Tam Long Paldea; Arceus không được xét vào các lựa chọn xây đội hình.
- Nếu Koraidon hoặc Miraidon hưởng đồng thời Heavy Guard 70%, Dragon Royale 20% và Breaking Swipe 20%, mô hình nhân độc lập cho ST thông thường còn `0,3 × 0,8 × 0,8 = 0,192` (giảm 80,8%) trước các nguồn khác; Perfunctory đúng hệ cho còn `0,096` (giảm 90,4%). Không mặc định Archaludon hưởng Dragon Royale hoặc Perfunctory. Giáp Nặng là giới hạn theo HP, không nhân thêm 0,25 vào ST.
- So với Tam Long Unova, đội có miễn Tê liệt và giảm ST Rồng/Băng cho cặp, nhưng không có miễn Đóng băng được ghi nhận; tuyết, Gặt Hái và thứ tự hành động có thể thay đổi kết quả. So với Galar BC, ba CH có lợi thế Resonant Power; Eternatus vẫn có khóa tăng công thủ và phong ấn Tuyệt Kỹ. Chưa có dữ liệu thực chiến để xếp hạng chắc chắn.
- Chuỗi tiềm năng: Dragon Cheer hoặc Breaking Swipe để dựng thế phòng thủ; Flash Cannon trước tuyệt kỹ của Miraidon/Koraidon nếu buff không bị tiêu hao bởi đồng minh Rồng khác; kết liễu bằng Collision Course/Electro Drift để đẩy lượt/reset hồi chiêu. Không giả định thứ tự lượt cố định hay luôn đủ Nộ.

## 15. Những điểm chưa xác minh / dữ liệu còn thiếu

| Hạng mục | Cần bổ sung hoặc kiểm tra |
|---|---|
| Hệ và công thức | Bảng khắc hệ thông thường đầy đủ, STAB, công thức công/thủ, bạo kích, kháng bạo, né tránh; Harvest với Linh Hồn Hộ Vệ và thứ tự xử lý; cách xử lý nhiều nguồn giảm phần ST khắc hệ đồng thời. |
| Cộng dồn | cách cộng dồn giảm Kháng bạo/Né tránh, Friend Guard, Guardian Press và nội tại kế thừa; trần hiệu ứng chưa được kiểm chứng (người dùng cho rằng có vẻ không có). |
| Thứ tự | Thời điểm buff đầu trận/đầu lượt, cách xử lý điểm hành động và Speed, công thức Nộ theo HP mất và phạm vi trần 90% mỗi lần, cooldown của các skill chưa ghi. |
| Arceus | BST BC; Ruins vs Home; Primordial Light tự kích hoạt; To Ashes; Holy Body vs giảm Speed không thể xóa; kỹ năng bổ sung có thuộc BC không. Phân tích lịch sử xét solo; hiện được ghép đội theo mục 30. |
| Black/White | Cách đếm Overdrive trong Overclocking; đối tượng Bright/Black Resonant; cơ chế miễn mọi debuff; Bỏng tương tác khiên/giảm ST; hiệu ứng miễn nhiễm sau khi chủ sở hữu gục. |
| Unova | Thứ tự nội tại đầu trận cụ thể; chuyển Speed có trừ đồng đội; phần ảnh bị cắt; ST theo HP không ghi Harvest chịu những hệ số nào. |
| Zacian/Zamazenta | Beast Slash, Beast Blast; chuyển chỉ số có trừ nguồn; mốc 4 lượt; phản ST tương tác khiên; phạm vi hiệu ứng lên chính người sở hữu. |
| Eternatus | Phạm vi Dynamax Origin, nội tại phụ thuộc danh tính, buff kế thừa và trang bị, các bản sao buff có cộng dồn; khóa tăng chỉ số với buff đặc biệt; Eternabeam với miễn debuff; mức cộng dồn cụ thể của Guardian Press X, Friend Guard, Shield of Fighting King và Smashing Blade X bản sao. |
| Miraidon | Dragon Blast; Harvest tương tác Linh Hồn Hộ Vệ; Electric Trace với AOE; chuyển chỉ số, mốc 4 lượt; tương tác xóa Linh Hồn Hộ Vệ với thưởng ST Shock Wave. |
| Koraidon | Dragon Flame; chuyển CRIT thành HP; ý nghĩa “không thể hành động thêm” của Outrage; thời điểm Dragon's Power; công thức đòn kép công/thủ, thời hạn cướp DEF/ST skill; giới hạn buff Fierce Tail; hai Dragon Royale cùng tên có đồng thời hiệu lực không. |
| Archaludon | Firm; Giáp Nặng với phản ST/khiên; mâu thuẫn thời hạn Tụ Quang giữa mô tả gốc và giải thích mới, trần nếu có; Flash Cannon nhận ×1 ST mới là nhận định chưa chắc chắn; thời điểm tiêu hao Flash Cannon. |
| Darkrai | Tương tác CC bị miễn/kháng với Nightmare; loại ST mất HP 5%/20%/10% không ghi Harvest; thời điểm tick; cách giảm lượt Ngủ với nhiều thành phần ST; hồi chiêu, Nộ, dạng Dynamax chưa ghi. |
| Spell of the Unown | Cơ sở tính 25% ST chuẩn; tương tác ST chuẩn với Linh Hồn Hộ Vệ, bạo kích; cooldown/Nộ và dạng Dynamax chưa ghi. |
| Zygarde Flare | Cách kết hợp phần ST 200% HP mục tiêu của Dragon Pulse với uy lực 20; cách tính buff HP trên chỉ số thực tế; thứ tự xử lý Bind, miễn debuff và miễn giảm chỉ số; phạm vi kế thừa Power Construct. |
| Zygarde | Core Enforcer xóa khiên nhưng chưa ghi xuyên khiên; cách đếm Horde Resonant với nhiều thành phần ST và ST vào khiên; Glare kiểm tra miễn CC/khóa Nộ; phạm vi nội tại được Flare kế thừa. |
| Thực nghiệm và PvP | Chưa có log trận đấu, số liệu sát thương, trang bị hoặc replay. Đã xác nhận điều kiện PvP cơ bản ở mục 17; chưa ghi nhận cơ chế vị trí ngoài chọn mục tiêu. Không có tỷ lệ thắng đáng tin cậy. |

**Nguyên tắc cập nhật:** Khi có ảnh hoặc hồ sơ văn bản mới, thêm hồ sơ theo đúng tên, dạng, cấp độ kỹ năng và các điều kiện gốc; giữ lại dữ liệu phiên bản cũ nếu thay đổi. Không trộn dữ liệu suy luận vào bảng kỹ năng. Dùng hồ sơ này làm nguồn đối chiếu trong các phân tích PvP 3v3 tiếp theo.


## 16. Quy tắc chiến đấu được người dùng xác nhận (v1.4)

Nguồn: lời giải đáp của người dùng ngày 26/11/2026; chưa phải kiểm chứng độc lập từ log/mã game. Các quy tắc này thay thế các giả định tương ứng ở bản 1.3 trở về trước.

### 16.1. Sát thương, khiên và bảo vệ

- **Harvest (Gặt Hái; còn gọi Thu hoạch, Hành Quyết, Lưỡi Hái theo xác nhận của người dùng):** không bị giảm, không được tăng bởi các hệ số sát thương. Không chịu Resonant Power, buff ST, giảm ST thông thường. Vẫn chịu Giáp Nặng. Không tự xuyên hộ thuẫn; tương tác riêng với Linh Hồn Hộ Vệ và bất tử chưa được giải đáp đầy đủ. Không tự coi mọi ST theo HP là Harvest.
- Các nguồn tăng/giảm ST độc lập nhân lần lượt; buff giảm 18% tích tầng gộp 18%, 36%, 54%. Hai Resonant Power gây ×2 ST thường lên đối tượng không miễn nhiễm (ba nguồn ×2,5 đã xác nhận ở v1.6).
- Người dùng cho rằng **có vẻ không có giới hạn** tăng/giảm ST, bạo kích, kháng bạo; chưa đủ căn cứ kết luận không có trần.
- Phản ST dựa trên ST thực tế phải nhận; ST phản lại có thể bị giảm tiếp. Xuyên thủ vẫn chịu giảm ST.
- Giáp Nặng giới hạn **mỗi thành phần sát thương** ở 25% HP tối đa, gồm Harvest. Collision Course có hai thành phần nên tối đa 50% HP mỗi mục tiêu trong Giáp Nặng. Với Electro Drift, nếu đòn CRIT và Harvest đều được áp dụng, tổng trần là 50% HP (25% + 25%), chưa xét khiên/hiệu ứng khác. Đây là suy luận từ quy tắc đã xác nhận, không phải số liệu trận đấu.
- Linh Hồn Hộ Vệ là khiên chặn một đòn, chỉ kích hoạt một lần trừ khi có kỹ năng kích hoạt lại. Người dùng xác nhận chặn toàn bộ một đòn, không chỉ một thành phần ST.
- Thu hút tấn công là Spotlight: ép mục tiêu của kỹ năng đơn thể; không ảnh hưởng AOE.

### 16.2. Lượt, Nộ và khống chế

- Speed quyết định thứ tự hành động mỗi vòng. Pokémon nhanh gấp đôi có thể hành động hai lần trong lúc đối thủ hành động một lần; công thức điểm hành động chi tiết chưa có.
- Thời hạn buff tính theo lượt **người nhận**.
- Nộ đầu trận 0%; Tuyệt Kỹ cần 100% Nộ. Reset hồi chiêu không thay thế điều kiện Nộ.
- Hành động ngay không vượt qua khống chế: lượt có thể đến nhưng Pokémon không thực hiện được hành động khi bị CC ngăn cản.
- Đóng băng: không dùng được kỹ năng, có thể kháng. Tê liệt: vẫn có thể chọn kỹ năng nhưng có khả năng không kích hoạt, có thể kháng. Choáng: đến lượt là mất lượt; người dùng chưa từng thấy kháng Choáng (không khẳng định tuyệt đối không thể kháng).

### 16.3. Buff và debuff

- Khóa tăng chỉ số của Eternatus và buff chỉ số: hiệu ứng xảy ra trước được xử lý trước. Không coi buff không thể xóa là mặc nhiên miễn khóa tăng chỉ số.
- Cướp buff = xóa buff khỏi đối phương và lấy buff đó; buff không thể xóa thì không thể cướp.
- Chảy máu biến cả hút máu và hồi HP từ nội tại thành sát thương.
- Khi chủ nội tại gục, buff cung cấp cho đồng đội biến mất nếu buff có thể xóa hoặc yêu cầu chủ sở hữu còn sống/có mặt. Cần xem từng nội tại, không mặc định tất cả biến mất.
- Debuff là thuật ngữ chung chỉ hiệu ứng bất lợi (giảm chỉ số, CC, phong ấn...); miễn giảm chỉ số không đồng nghĩa miễn mọi hiệu ứng bất lợi. Phạm vi câu chữ “miễn nhiễm mọi debuff” của Bright/Black Resonant và Primal Birth vẫn cần xác nhận; không tự gán khả năng miễn phong ấn.

### 16.4. Hệ ∞ và Non-type

| Hệ tấn công → hệ mục tiêu | Hệ thường | Non-type/toàn hệ | ∞ |
|---|---:|---:|---:|
| Hệ thường | Chưa có bảng xác nhận đầy đủ | ×1 | ×1 |
| Non-type/toàn hệ | ×1 | ×1 | ×1 |
| ∞ | ×2 | ×2 | ×1 |

Người dùng xác nhận ∞ gây ×2 lên mọi hệ trừ ∞, nhận ×1 từ mọi hệ; Non-type/toàn hệ gây và nhận ×1 với các hệ khác trừ ngoại lệ ∞. Bảng trên là diễn giải nhất quán của hai quy tắc này; nội tại đặc biệt có thể thay đổi ST. Không suy hệ cơ thể từ hệ chiêu. Chưa xác nhận bảng hệ thường giống Pokémon gốc hay không.

### 16.5. Hướng phân tích đội hình

- Quy tắc lịch sử lúc phân tích: không ghép Arceus, xét riêng solo. Đã thay đổi ở mục 30.
- Tam Long Paldea: Miraidon + Koraidon + Archaludon; Tam Long Unova: Black + White + Unova; Tam Vương Galar: Zacian + Zamazenta + Eternatus. Giữ đúng cấp tiến hóa.
- Harvest giúp Miraidon đối phó giảm ST đa tầng; tuy nhiên Giáp Nặng vẫn giới hạn Harvest. Koraidon có hai phần ST trên Collision Course, nên Giáp Nặng không đồng nghĩa phải chịu ít nhất bốn kỹ năng mới gục.
- Buff 1 lượt của Heavy Guard/Guardian Press tính riêng theo lượt người nhận, không mặc định toàn đội hết buff cùng lúc. Đẩy lượt nhanh có thể tiêu hao buff sớm. Choáng làm mất lượt và có thể ngắt chuỗi hành động; reset hồi chiêu không cấp Nộ.
- Các câu hỏi về Unova, tuyết và Aluminum Steel Alloy đã được bổ sung tại mục 17. Cộng dồn nội tại Eternatus vẫn chưa rõ. Chưa chốt tỷ lệ thắng hoặc xếp hạng mới.


## 17. Bổ sung cơ chế và điều kiện PvP (v1.5)

Nguồn: giải đáp tiếp theo của người dùng ngày 26/11/2026; không phải dữ liệu log hay mã game. Quy tắc mới ưu tiên hơn giả định cũ.

### 17.1. Hệ, thời tiết và phần sát thương khắc hệ

- Hệ cơ thể giống Pokémon gốc (mục 14.1). Không tự đổi hệ chiêu custom.
- Tuyết Unova chuyển hệ số điểm yếu hệ gốc của Pokémon hệ Băng về ×1; không vô hiệu hóa hệ số ×2 cưỡng chế của Dynamax Cannon. Tuyết mất khi Unova gục.
- Giảm ST khắc hệ chỉ giảm **phần tăng thêm** do khắc hệ. Với đòn có hệ số gốc m > 1, một nguồn giảm r cho hệ số hiệu dụng `1 + (m - 1) × (1 - r)`. Ví dụ ×2 và giảm 90% thành ×1,1 (110% ST trung tính), không phải ×0,2. ×2 giảm 50% thành ×1,5. Tăng ST khắc hệ cũng chỉ tăng phần vượt trung tính; chưa xác nhận thứ tự kết hợp nhiều nguồn tăng/giảm phần này. Giảm ST thông thường vẫn nhân riêng.

### 17.2. Nội tại và hiệp đồng

- Black/White CH kích hoạt kế thừa của Unova BC. Lấy đúng loại chỉ số ghi trong nội tại tại thời điểm kích hoạt; buff nào xảy ra trước thì được tính trước. Bảng quy đổi 1791,1 chỉ minh họa ở chỉ số gốc, không phải chỉ số thực chiến cố định.
- Black/White mỗi con có nội tại riêng tương ứng Overdrive/Overclocking theo lời người dùng; chưa chốt cách đếm số nguồn Overdrive để tăng Overclocking.
- Aluminum Steel Alloy X khi đủ Archaludon, Miraidon, Koraidon: +60% ST cho Pokémon hệ Rồng phe ta (×1,6 cho ST thông thường khi xét riêng nguồn này).
- Tụ Quang: xem hiệu chỉnh v1.6 ở mục 18; không giới hạn riêng đòn đơn thể, không tiêu hao theo số đòn.
- G-Max Depletion reset hồi chiêu của riêng Archaludon; không cấp Nộ, không reset toàn đội.
- Eternatus: các bản sao hiệu ứng xóa Spotlight không tạo lợi ích cộng dồn bổ sung. Chưa xác nhận các bản sao **buff có giá trị số** có cộng dồn hay không, nhất là Guardian Press X, Smashing Blade X, Friend Guard III và Shield of Fighting King. Không mặc định nhân đôi chúng.

### 17.3. Điều kiện PvP

- Không giới hạn số lượt hoặc thời gian trận theo người dùng. Có cả đánh thủ công và AI; chọn được mục tiêu. Không có cơ chế vị trí riêng được cung cấp ngoài lựa chọn mục tiêu.
- Trang bị, huấn luyện, ngọc và nâng cấp có ảnh hưởng, nhưng đánh giá này giả định đầu tư ngang nhau và lấy chỉ số cơ bản + kỹ năng đã cung cấp làm nền. Không gán chênh lệch trang bị tùy ý. Không có kỹ năng tùy chọn ngoài bộ kỹ năng đã cung cấp theo lời người dùng; các kỹ năng mở khóa trang bị đã nêu nhưng thiếu mô tả vẫn để thiếu dữ liệu.
- Tại thời điểm phân tích này, Arceus chỉ đánh giá solo. Quy tắc hiện hành xem mục 30. Ba đội chính không trùng pet: Paldea (3 CH), Unova (2 CH + 1 BC), Galar (3 BC).

### 17.4. Hệ quả chiến thuật

- Tam Vương Galar: giảm 90% ST khắc hệ của Eternatus không tạo lớp giảm 90% trên toàn đòn, nhưng giảm ST thông thường của Guardian Press/Steel Shield vẫn có giá trị. Cannon giữ ×2 trước tuyết; cần xét giảm ST Rồng riêng của Kyurem và các nguồn khác.
- Tam Long Unova: kế thừa của Unova thực sự hoạt động với hai CH; giá trị cụ thể lệ thuộc thứ tự nội tại. Tuyết làm mất điểm yếu tự nhiên, không chống được mọi đòn cưỡng chế khắc hệ.
- Tam Long Paldea: đủ bộ ba có +60% ST Rồng từ Aluminum Steel Alloy X; phạm vi là Pokémon hệ Rồng gây ST, không chỉ chiêu hệ Rồng. Tụ Quang thưởng theo lần chịu ST trong thời gian hiệu lực, không phân biệt đơn thể hay AOE chỉ vì Spotlight. Harvest vẫn không tăng theo các buff ST.
- Không xác nhận tỷ lệ thắng hoặc thứ hạng tuyệt đối khi thiếu dữ liệu tương tác còn lại.


## 18. Hiệu chỉnh cơ chế chiến đấu (v1.6)

Nguồn: giải đáp trực tiếp của người dùng, 26/11/2026. Các quy tắc dưới đây ưu tiên hơn các giả định cũ; không phải kiểm chứng từ mã game.

### 18.1. Sát thương và bảo vệ

- Harvest không tự xuyên hộ thuẫn (khiên hấp thụ ST). Xuyên khiên và xóa khiên là hai cơ chế riêng: kỹ năng ghi bỏ qua khiên vẫn đánh vào HP ngay cả khi khiên không thể xóa; khiên không thể xóa vẫn không bị xóa. Không tự gán xuyên khiên cho kỹ năng không ghi hiệu ứng đó.
- Linh Hồn Hộ Vệ chặn toàn bộ một đòn, không chỉ một thành phần ST; chỉ một lần nếu không có kỹ năng làm mới.
- Resonant Power: ba nguồn cộng +150% ST gốc, tức ×2,5 trên mục tiêu không miễn nhiễm; không tác động lên Harvest.
- Tăng và giảm ST khắc hệ chỉ áp dụng trên phần vượt trung tính. Với ×2 và một nguồn +100% ST khắc hệ, hệ số thành ×3, không phải ×4; với một nguồn −90% ST khắc hệ thành ×1,1. Chưa khẳng định thứ tự gộp nhiều nguồn.
- Tuyết mất khi Unova bị hạ gục.

### 18.2. Lượt và Nộ

- Nội tại ghi đầu mỗi lượt kích hoạt theo lượt chủ sở hữu.
- Nộ: tấn công +30%, chịu ST tăng theo HP đã mất, kết liễu +50%; người dùng ghi thêm “max 90 % 1 lần”. Chưa rõ trần 90% áp riêng cho nguồn chịu ST hay tổng Nộ nhận trong một sự kiện; chưa có hệ số chính xác quy đổi HP mất sang Nộ. Giữ nguyên giới hạn này dưới dạng thông tin chưa đủ chi tiết, không tự đặt công thức.

### 18.3. Archaludon

- Tụ Quang là trạng thái đang bật trên bản thân, không phải hiệu ứng tiêu hao khi bị đánh. Hai lần chịu ST khi trạng thái còn bật đều được xét, không giới hạn vào kỹ năng đơn thể. Spotlight chỉ quyết định mục tiêu của đòn đơn thể, không quyết định phạm vi kích hoạt Tụ Quang.
- Người dùng giải thích Tụ Quang bật đến khi hết lượt của Archaludon. Mô tả Dragon Cheer ban đầu lại ghi Tụ Quang đến hết trận. Giữ nguyên câu chữ nguồn ở mục 13, ưu tiên giải thích mới khi mô phỏng, không tự đồng nhất thời hạn trạng thái với thời hạn buff CRIT/Speed vĩnh viễn đã nhận. Chưa có trần tích tầng được xác nhận.
- Flash Cannon: người dùng cho rằng nhận 100% ST nghĩa là chịu ×1 ST trong 1 lượt, không phải chịu thêm 100% (×2). Đây là giải thích chưa chắc chắn; không tự suy ra vô hiệu hóa mọi giảm ST.

### 18.4. Eternatus và phạm vi nội tại kế thừa

- Áp dụng đúng phạm vi của từng nội tại: bản thân thì tính trên người sở hữu, chỉ Zacian/Zamazenta thì tính đúng hai Vua, toàn đội thì tính toàn đội, đồng minh trừ bản thân thì loại người sở hữu. Giữ nguyên điều kiện kích hoạt, thời hạn và giới hạn tầng; không biến buff cá nhân thành buff toàn đội.
- Ví dụ Friend Guard III của Zamazenta bảo vệ Zacian và Eternatus; bản sao của Eternatus (nếu hoạt động đúng phạm vi kế thừa) bảo vệ Zacian và Zamazenta. Nếu hai bản sao đều độc lập có hiệu lực, Zacian nhận hai nguồn −15% (−27,75% hiệu dụng), hai con kia mỗi con một nguồn −15%. Đây là ví dụ có điều kiện, không phải xác nhận cộng dồn cụ thể.
- Người dùng xác nhận nguyên tắc phạm vi, chưa nêu riêng liệu bản sao Guardian Press X, Smashing Blade X hoặc các buff có giá trị số khác được gộp hay tính thành nguồn độc lập. Không tự khẳng định hai nguồn −70% cùng lúc.
- Không thay đổi thứ hạng đội hình chỉ dựa trên giả định cộng dồn chưa kiểm chứng. Trong phân tích lịch sử này Arceus chỉ xét solo; hiện được ghép đội theo mục 30.

## 19. Benchmark đấu vòng tròn 3v3 (v1.7)

**Phân loại dữ liệu:** kết quả của mô hình Python giản lược đã chạy trong cuộc trò chuyện ngày 26/11/2026; không phải tỷ lệ thắng trên máy chủ Pokeland Legends, không phải cơ chế mới được người dùng xác nhận. Không thay thế các hồ sơ kỹ năng và quy tắc ở mục 1–18. Bản v1.7 tổng hợp kết quả CSV hiện có, không chạy lại hoặc hiệu chuẩn mô hình.

### 19.1. Đội hình và điều kiện

| Đội | Pokémon | Cấp tiến hóa | BST gốc |
|---|---|---|---:|
| Tam Long Paldea | Miraidon, Koraidon, Archaludon | 3 CH Dynamax | 3954 |
| Tam Long Unova | Black Kyurem, White Kyurem, Unova Kyurem | 2 CH Dynamax + 1 BC | 3491 |
| Tam Vương Galar | Zacian, Zamazenta, Eternatus | 3 BC Dynamax | 3940 |

- Benchmark lịch sử không có Arceus; không phải ràng buộc phân đội hiện hành. Darkrai, Spell of the Unown, Zygarde Flare và Zygarde được bổ sung sau benchmark, chưa được mô phỏng. Các đội giữ nguyên cấp tiến hóa và giả định đầu tư ngang nhau.
- Vòng tròn gồm Paldea–Unova, Paldea–Galar và Unova–Galar. Mỗi cặp 200 trận/kịch bản, mỗi đội 400 trận/kịch bản; 8 kịch bản = 4.800 trận. Thắng 3, hòa 1, thua 0; tối đa 1.200 điểm/đội/kịch bản. Mã đảo thứ tự đầu vào theo trận và dùng seed 1000–1199 cho từng cặp trong từng kịch bản. Các kịch bản dùng lại seed, không phải 8 mẫu thực nghiệm độc lập.
- Nguồn: `pokeland_round_robin.py` (mã mô hình), `pokeland_round_robin_results.csv` (24 dòng kết quả tổng hợp theo cặp/kịch bản), `pokeland_round_robin_example_logs.txt` (3 log trận mẫu). CSV không chứa 4.800 nhật ký trận riêng lẻ.

### 19.2. Kịch bản và giả định mô hình

Mô hình dùng HP quy đổi từ chỉ số gốc; thành phần ST thông thường xấp xỉ `scale × uy lực × công / (thủ + 80)` trước các hệ số khác; khi xuyên thủ dùng mẫu số cố định 180. Đây là công thức giả định, không phải công thức game. Thứ tự hành động dùng đồng hồ `1000 / Speed hiệu dụng`, chọn mục tiêu bằng heuristic ưu tiên mục tiêu quan trọng/ít HP, tự chọn kỹ năng theo nhánh điều kiện. Ngưỡng 240 hành động được dùng để dừng mô phỏng và tính hòa, không phải giới hạn PvP của game.

| Mã kịch bản | Scale | Tham số kháng CC | Galar copy | Tụ Quang dài |
|---|---:|---:|---|---|
| `baseline` — Cơ sở | 0.6 | 25% | Không | Không |
| `low_damage` — Sát thương thấp | 0.4 | 25% | Không | Không |
| `high_damage` — Sát thương cao | 0.9 | 25% | Không | Không |
| `galar_copy` — Galar cộng dồn buff | 0.6 | 25% | Có | Không |
| `freeze_resist_high` — Kháng khống chế cao | 0.6 | 55% | Không | Không |
| `charge_long` — Tụ Quang kéo dài | 0.6 | 25% | Không | Có |
| `longer_fight` — Sát thương rất thấp | 0.2 | 25% | Không | Không |
| `longer_fight_copy` — ST rất thấp + Galar cộng dồn | 0.2 | 25% | Có | Không |

Tham số kháng CC là xác suất giả định dùng trong nhánh đóng băng/tê liệt; không phải tỷ lệ kháng chính thức. `Galar copy` chỉ bật một số hiệu ứng sao chép (lớp giảm ST và tăng ST thêm, tích tầng cho hai Vua); không phải triển khai đầy đủ Dynamax Origin. `Tụ Quang dài` chuyển thời hạn mô hình từ 2 sang 999 lượt của chủ sở hữu, không khẳng định thời hạn thật.

### 19.3. Kết quả từng cặp — toàn bộ CSV

| Kịch bản | Đội A | Đội B | A thắng | B thắng | Hòa | Hành động TB |
|---|---|---|---:|---:|---:|---:|
| baseline | Paldea | Unova | 182 | 18 | 0 | 7.7 |
| baseline | Paldea | Galar | 200 | 0 | 0 | 7.5 |
| baseline | Unova | Galar | 184 | 16 | 0 | 7.6 |
| low_damage | Paldea | Unova | 190 | 10 | 0 | 7.9 |
| low_damage | Paldea | Galar | 197 | 3 | 0 | 8.3 |
| low_damage | Unova | Galar | 161 | 39 | 0 | 11.2 |
| high_damage | Paldea | Unova | 182 | 18 | 0 | 7.3 |
| high_damage | Paldea | Galar | 196 | 4 | 0 | 4.8 |
| high_damage | Unova | Galar | 192 | 8 | 0 | 6.4 |
| galar_copy | Paldea | Unova | 182 | 18 | 0 | 7.7 |
| galar_copy | Paldea | Galar | 95 | 105 | 0 | 7.3 |
| galar_copy | Unova | Galar | 94 | 106 | 0 | 11.4 |
| freeze_resist_high | Paldea | Unova | 194 | 6 | 0 | 6.6 |
| freeze_resist_high | Paldea | Galar | 200 | 0 | 0 | 7.5 |
| freeze_resist_high | Unova | Galar | 158 | 42 | 0 | 7.6 |
| charge_long | Paldea | Unova | 182 | 18 | 0 | 7.7 |
| charge_long | Paldea | Galar | 200 | 0 | 0 | 7.5 |
| charge_long | Unova | Galar | 184 | 16 | 0 | 7.6 |
| longer_fight | Paldea | Unova | 199 | 1 | 0 | 8.7 |
| longer_fight | Paldea | Galar | 200 | 0 | 0 | 7.1 |
| longer_fight | Unova | Galar | 168 | 32 | 0 | 16.6 |
| longer_fight_copy | Paldea | Unova | 199 | 1 | 0 | 8.7 |
| longer_fight_copy | Paldea | Galar | 0 | 200 | 0 | 20.2 |
| longer_fight_copy | Unova | Galar | 94 | 106 | 0 | 17.5 |

### 19.4. Bảng xếp hạng kịch bản cơ sở

| Rank | Đội | Trận | Thắng | Hòa | Thua | Tỷ lệ thắng mô hình | Điểm |
|---:|---|---:|---:|---:|---:|---:|---:|
| 1 | Paldea | 400 | 382 | 0 | 18 | 95.5% | 1146 |
| 2 | Unova | 400 | 202 | 0 | 198 | 50.5% | 606 |
| 3 | Galar | 400 | 16 | 0 | 384 | 4.0% | 48 |

- Paldea thắng Unova 182–18 (91%); Paldea thắng Galar 200–0 (100%); Unova thắng Galar 184–16 (92%). Đây chỉ là tần suất thắng trong kịch bản cơ sở của chương trình.

### 19.5. Độ nhạy theo kịch bản

| Kịch bản | Paldea | Unova | Galar | Thứ tự theo điểm |
|---|---:|---:|---:|---|
| Cơ sở | 1146 | 606 | 48 | Paldea > Unova > Galar |
| Sát thương thấp | 1161 | 513 | 126 | Paldea > Unova > Galar |
| Sát thương cao | 1134 | 630 | 36 | Paldea > Unova > Galar |
| Galar cộng dồn buff | 831 | 336 | 633 | Paldea > Galar > Unova |
| Kháng khống chế cao | 1182 | 492 | 126 | Paldea > Unova > Galar |
| Tụ Quang kéo dài | 1146 | 606 | 48 | Paldea > Unova > Galar |
| Sát thương rất thấp | 1197 | 507 | 96 | Paldea > Unova > Galar |
| ST rất thấp + Galar cộng dồn | 597 | 285 | 918 | Galar > Paldea > Unova |

Paldea dẫn đầu 7/8 kịch bản, Galar 1/8, Unova 0/8. Khi bật sao chép buff Galar ở scale 0,6, Galar vượt Unova; ở scale 0,2 kết hợp sao chép, Galar vượt cả Paldea. Kết quả nhạy với những giả định chưa xác minh về Dynamax Origin và công thức sát thương. Tám kịch bản không được gán xác suất xảy ra trong game; không tính trung bình chúng thành tỷ lệ thắng thực tế.

### 19.6. Nhật ký mẫu và kiểm tra giới hạn

Ba log từ seed 1000 ở kịch bản cơ sở (thứ tự đầu vào không đảo): Paldea thắng Unova sau 5 hành động; Paldea thắng Galar sau 4 hành động; Galar thắng Unova sau 8 hành động. Trong CSV, trung bình ba cặp cơ sở lần lượt 7,7; 7,5; 7,6 hành động. Trận kết thúc quá nhanh, có thể trước khi tanker triển khai buff hoặc các Pokémon đủ Nộ. Đây là cảnh báo về hiệu lực của mô hình, không phải đặc tính trận thật.

Những sai lệch/giới hạn nhận thấy khi đọc mã:

- Không triển khai đầy đủ mọi kỹ năng, Linh Hồn Hộ Vệ, cơ chế xóa/cướp buff, né tránh, kháng bạo, miễn mọi debuff và các điều kiện riêng. AI không tối ưu chiến thuật; nhiều chiêu không được lựa chọn. Hệ số bạo kích, kháng CC, cooldown chưa ghi, điểm hành động và quy đổi HP mất thành Nộ là giả định.
- Kế thừa Unova được cố định từ quy đổi chỉ số gốc (HP 401,2; hai công 376,2; Speed 297,5), không mô phỏng thứ tự kích hoạt nội tại đầu trận đã được người dùng xác nhận.
- Eternatus chỉ sao chép một phần nội tại; một số hiệu ứng bị đơn giản hóa. Mã khởi tạo Friend Guard bản sao của Eternatus ngay cả khi tắt `copy`; do đó kịch bản cơ sở không đồng nghĩa hoàn toàn không có nội tại kế thừa.
- Trong mã hiện tại, nhánh reset hồi chiêu Eternatus theo sự kiện gục chỉ kiểm tra cái chết cùng phe, không phản ánh đầy đủ mô tả “bất kỳ Pokémon nào trên sân gục”. Buff tăng sát thương đầu trận `burst` cũng chưa đưa vào tính Speed, dù mô tả Power Charging X/Smashing Blade X có tăng Speed. Đây là lỗi/thiếu sót của mô hình đã chạy, chưa sửa hoặc chạy lại trong bản cập nhật tài liệu này.
- `damage()` tính Harvest riêng, giới hạn từng thành phần khi có Giáp Nặng và xử lý hộ thuẫn theo cờ xuyên khiên; vẫn chưa mô phỏng đầy đủ mọi tương tác. Phản ST, thời hạn buff, cơ chế mất buff khi chủ sở hữu gục và phạm vi của một số nội tại vẫn là xấp xỉ. Không dùng kết quả để xác nhận các quy tắc còn thiếu ở mục 15–18.

### 19.7. Kết luận và cách dùng

**Xếp hạng tạm thời của mô hình cơ sở: Paldea > Unova > Galar.** Paldea hưởng lợi từ cả ba CH, Harvest, AOE và buff đội Rồng; Unova nổi bật về thời tiết, kế thừa và khống chế; Galar có tiềm năng đảo thứ hạng nhờ khóa cơ chế và buff kế thừa. Không suy ra tỷ lệ thắng thật 91%, 100% hay 92% hoặc chênh lệch sức mạnh tuyệt đối từ mô hình hiện tại. Muốn benchmark có giá trị dự báo cao hơn, cần sửa các sai lệch đã nêu, triển khai đủ kỹ năng và hiệu chuẩn công thức/nhịp lượt bằng log PvP thực tế. Bảng xếp hạng định tính trong cuộc trò chuyện trước (110/101/89 điểm) là phương pháp chấm trọng số khác, không cộng chung với điểm 3–1–0 của mô phỏng này.


## 20. Darkrai — Cộng hưởng

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: hồ sơ văn bản do người dùng cung cấp ngày 26/11/2026. Tất cả kỹ năng được cung cấp Lv.1. Người dùng yêu cầu đổi tên Overlord Darkrai trong mô tả thành Darkrai CH; không tự nâng các hệ số hoặc gán dạng Dynamax khi chưa có dữ liệu. Hệ cơ thể Ác theo quy tắc tham chiếu chung. BST = 1011.

### Nightmare (Đặc tính) và bị động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Nightmare | Bị động | Khi Darkrai CH còn trên sân, mỗi khi kẻ địch dính hiệu ứng khống chế (Đóng băng, Tê liệt, Ngủ hoặc bất kỳ loại nào), kẻ địch đó mất 5% HP tối đa; toàn bộ đồng đội +5% Speed/DAM/CRIT trong 5 lượt, tối đa 5 tầng. Trong trận bản thân +8% Speed và CRIT. |
| Holy Body | Bị động | Miễn nhiễm bị giảm chỉ số. |
| Bad Dreams III | Bị động | Kẻ địch đang Ngủ mất 20% HP tối đa mỗi lượt thay vì hồi HP. |
| Resonant Power | Bị động chung cấp CH | Áp dụng theo quy tắc chung ở mục 3; không phải kỹ năng được liệt kê lại trong văn bản Darkrai. |

### Kỹ năng chủ động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Dream Eater | Siêu / đơn thể / 80 | CRIT, hồi HP bằng 100% ST gây ra. +100% ST lên mục tiêu có trạng thái bất thường hoặc debuff; thêm 1 đòn 100% uy lực lên mục tiêu đang bị Nightmare. Không đánh thức mục tiêu đang Ngủ. |
| Dark Plot | Siêu / toàn thể / 0 | Giảm 20% DEF/ARM toàn địch; 100% tỉ lệ khiến 2 địch ngẫu nhiên Ngủ 2 lượt và dính Nightmare 3 lượt (mục tiêu đang Ngủ mất 10% HP tối đa mỗi lượt thay vì hồi máu; không thể xóa). Địch không bị Ngủ chịu Harvest bằng 15% HP tối đa. Toàn đồng minh +5% Speed/DAM/CRIT trong 5 lượt, tối đa 5 tầng. |
| Nasty Plot | Ác / đơn thể / 85 | CRIT; không đánh thức mục tiêu đang Ngủ. +100% ST lên mục tiêu có trạng thái bất lợi hoặc debuff; mục tiêu đang Ngủ chịu Harvest bằng 30% HP tối đa. |
| Night Daze | Ác / toàn thể / 110 | CRIT toàn địch, không đánh thức mục tiêu đang Ngủ. +50% ST lên mục tiêu có trạng thái bất thường hoặc debuff. Địch đang Ngủ chịu thêm Harvest bằng 30% HP tối đa; đồng thời mọi địch chịu Harvest bằng 25% HP tối đa. |

### Nhận xét chiến thuật và điểm cần xác minh

- Vai trò: khống chế, hỗ trợ Speed/công toàn đội, Harvest theo HP mục tiêu, hồi phục cá nhân. BST 1011, thấp hơn các dạng ban đầu nhưng cao hơn Spell of the Unown (955); không suy ra sức mạnh PvP từ BST riêng. CRIT và Speed gốc sau riêng buff 8% quy đổi lần lượt 196,56 và 246,24 (giả định buff trên chỉ số gốc).
- Night Daze có Harvest danh nghĩa 25% HP tối đa với mục tiêu không Ngủ và 55% với mục tiêu Ngủ trước khiên/giới hạn. Người dùng xác nhận hai phần được xử lý độc lập; Giáp Nặng giới hạn chúng lần lượt 25% + 25%, tức tối đa 50% HP Harvest. Không mặc định Harvest xuyên khiên/Linh Hồn Hộ Vệ.
- Nightmare có thể hiệp đồng với Black/White Kyurem (Đóng băng/Tê liệt), Unova (Đóng băng), Miraidon/Koraidon (Choáng). Dark Plot tự tạo CC và debuff, hỗ trợ các chiêu của Darkrai và chiêu thưởng ST khi địch có debuff của Kyurem. Đây là hiệp đồng định tính; chưa mô phỏng hoặc xếp hạng đội mới.
- Nightmare và Dark Plot dùng chung trần 5 tầng, tối đa +25% Speed/DAM/CRIT, không phải +50% từ hai nguồn.
- Bad Dreams III (20%) và Nightmare do Dark Plot (10%) cộng dồn thành 30% HP tối đa mỗi lượt khi mục tiêu đang Ngủ và chịu cả hai hiệu ứng. ST mất HP từ hai nguồn này và đặc tính 5% không được ghi là Harvest, không tự áp quy tắc Harvest. Ngủ thông thường không hồi HP; là CC theo số lượt, bị đánh giảm 1 lượt. Các chiêu ghi không đánh thức được hiểu là ngoại lệ, chưa rõ cách đếm nhiều thành phần ST hoặc thời điểm tick mất HP.
- Nightmare kích hoạt riêng cho từng CC: Đóng băng + Tê liệt cùng mục tiêu kích hoạt hai lần, mất danh nghĩa 10% HP tối đa và thêm 2 tầng buff (nếu chưa chạm trần). Chưa rõ CC bị kháng/miễn có kích hoạt không. Chưa xác nhận cooldown, Tuyệt Kỹ, Nộ và các kỹ năng chưa được cung cấp.

### Xác nhận cơ chế bổ sung — 26/11/2026

Năm câu trả lời trực tiếp của người dùng: (1) Bad Dreams III và Nightmare tính cộng; (2) Harvest 30% và 25% của Night Daze là hai đòn riêng; (3) Đóng băng và Tê liệt đồng thời kích hoạt Nightmare hai lần; (4) buff Nightmare và Dark Plot chung giới hạn 5 tầng; (5) Ngủ không hồi HP, là CC theo số lượt, bị đánh giảm 1 lượt. Câu chữ “thay vì hồi HP” trong bảng kỹ năng được giữ lại theo nguồn, không dùng để suy ra hồi HP khi Ngủ thông thường.

## 21. Spell of the Unown — dạng Entei Cộng hưởng

Nguồn: hồ sơ văn bản người dùng cung cấp ngày 26/11/2026. Hệ cơ thể Lửa/Hồn. Người dùng xác nhận cấp CH; áp dụng Resonant Power. Dạng Dynamax chưa được cung cấp. Tất cả kỹ năng được cung cấp Lv.1. BST = 955.

### Đặc tính và kỹ năng bị động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Unknown Totem — Hỗ trợ hệ | Bị động | Khi vào trận, tất cả đồng minh có ít nhất một trong hai hệ Lửa/Hồn (kể cả bản thân Entei) miễn nhiễm Đóng băng, chịu ít hơn 20% ST (40% trong 2 lượt đầu). |
| Unknown Totem — Guardian | Bị động | Đầu trận, tất cả đồng minh +10% Speed trong 3 lượt. |
| Unknown Totem — Unknown Mysterious Totem | Bị động | Mọi skill của Spell of the Unown gây thêm Harvest bằng 20% HP tối đa mục tiêu. |
| Unknown Totem — Awakening Power | Bị động | Chuyển 25% ST thông thường thành ST chuẩn (không chuyển Harvest). ST chuẩn bỏ qua phòng thủ, giảm ST, khắc hệ, hộ thuẫn và Giáp Nặng. |
| Unknown Totem — Spell of the Unown | Bị động | Khi vào trận, bản thân +20% DAM và tỉ lệ Bạo kích. |
| Holy Body | Bị động | Miễn nhiễm bị giảm chỉ số. |
| Adaptability III | Bị động | Đòn cùng hệ (STAB) gây thêm 20% ST. |
| Resonant Power | Bị động chung cấp CH | Xem mục 3. |

### Kỹ năng chủ động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Blazing Charge | Ác / đơn thể / 110 | Xóa mọi buff mục tiêu; DAM hệ Ác, +100% tỉ lệ Bạo kích và +100% ST Bạo kích; thêm Harvest 25% HP tối đa mục tiêu; đánh trúng bay, lặn và đào đất. |
| Burning Roar | Hồn / toàn thể / 90 | DAM hệ Hồn toàn địch; bản thân +50% Speed 1 lượt; đánh trúng Shadow Force; thêm Harvest 25% HP tối đa mục tiêu. |
| Detonation Spin | Lửa / đơn thể / 110 | DAM hệ Lửa; bản thân +35% DAM 2 lượt, tối đa 2 tầng; đánh trúng bay; thêm Harvest 25% HP tối đa mục tiêu. |
| Inferno Burst | Lửa / đơn thể / 190 | Xóa trạng thái bay, lặn, đào đất và Shadow Force mục tiêu rồi gây DAM hệ Lửa; +100% tỉ lệ Bạo kích, +100% ST Bạo kích; hiệu quả khắc hệ ×1 với Pokémon hệ Nước và Rồng; thêm Harvest 25% HP tối đa mục tiêu; hành động thêm sau khi hạ gục một địch. |

### Nhận xét chiến thuật và điểm cần xác minh

- BST thấp nhất trong các dạng hiện có đủ chỉ số. DAM gốc 218, quy đổi riêng buff vào trận +20% thành 261,6 nếu tính trên chỉ số gốc; Detonation Spin tối đa danh nghĩa +70% DAM từ hai tầng. Không đồng nhất BST với sức mạnh thực tế.
- Vai trò: DPS vật lý dựa trên Harvest, dọn buff, AOE, hỗ trợ hệ Lửa/Hồn và kết liễu để lấy lượt. Burning Roar có tiềm năng gây Harvest trên cả 3 mục tiêu; Inferno Burst có lợi thế với Nước/Rồng so với hệ Lửa thông thường. Không giả định ngoại lệ ×1 luôn thắng mọi tương tác hệ kép khác.
- Mỗi chiêu ghi Harvest 25%, nội tại thêm 20%: tổng danh nghĩa 45% HP tối đa trên từng mục tiêu nếu cả hai nguồn cùng áp dụng. Người dùng xác nhận hai thành phần độc lập; Giáp Nặng không giảm hai giá trị 20% và 25%, tổng danh nghĩa vẫn 45%. Không tự gán xuyên khiên hoặc xuyên Linh Hồn Hộ Vệ.
- Người dùng xác nhận hỗ trợ hệ áp dụng cho Pokémon có ít nhất một trong hai hệ Lửa/Hồn, bao gồm bản thân Entei. Hỗ trợ có tiềm năng chống khống chế Băng và giảm ST cho đội Lửa/Hồn; chưa có đội hình/benchmark mới.
- ST chuẩn chuyển từ 25% ST thông thường, bỏ qua phòng thủ, giảm ST, khắc hệ, hộ thuẫn và Giáp Nặng; không đồng nhất với Harvest. Chưa rõ cơ sở tính 25% trước/sau các hệ số và tương tác với Linh Hồn Hộ Vệ. Cooldown, Nộ và dạng Dynamax chưa có dữ liệu.


### Xác nhận cơ chế bổ sung — 26/11/2026

Người dùng xác nhận: (1) cấp CH; (2) Harvest 20% và 25% là hai đòn riêng; (3) ST chuẩn bỏ qua phòng thủ, giảm ST, khắc hệ, hộ thuẫn và Giáp Nặng, chuyển 25% ST thông thường; (4) hỗ trợ hệ Lửa/Hồn áp dụng khi có ít nhất một trong hai hệ, kể cả bản thân Entei.

## 22. Zygarde Flare — Cộng hưởng

**Đột phá:** Không có, theo xác nhận của người dùng; phân biệt với Zygarde CH.

Nguồn: hồ sơ văn bản người dùng cung cấp ngày 26/11/2026. Hệ cơ thể Rồng/Đất. BST = 1327. Các kỹ năng Lv.1, trừ Guardian Deity Core X Lv.10. Chưa có xác nhận dạng Dynamax. Resonance Zygarde trong mô tả là Zygarde CH thường, phân biệt với Zygarde Flare CH; hồ sơ Zygarde CH thường xem mục 23.

### Đặc tính Ecological Watcher và bị động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Ecological Watcher — Earthen Bind | Bị động | Đầu mỗi lượt của Zygarde Flare, gây Bind lên 3 Pokémon khác nhau ngẫu nhiên trên cả hai phe, có thể chọn bản thân. Đồng đội bị Bind nhận hoặc làm mới khiên 30% HP tối đa, +30% ST skill, Kháng bạo, DEF và ARM trong 5 lượt, tối đa 5 tầng. Địch bị Bind mất 10% Nộ và −20% ST skill, ST khắc hệ, Kháng bạo trong 3 lượt, tối đa 3 tầng, không thể xóa. |
| Ecological Watcher — Aura Break | Bị động | Vào trận nhận 1 tầng Bind. Mọi địch hệ Ác và Yêu gây ít hơn 25% ST skill; đồng đội chịu ít hơn 20% ST khắc hệ. |
| Ecological Watcher — Power Construct | Bị động | Khi Resonance Zygarde đã vào trận, Resonance Flare Zygarde nhận kỹ năng nội tại của Resonance Zygarde (tăng DAM đổi thành tăng CRIT) và Đặc tính độc quyền; toàn đồng đội +50% ST skill, 25% giảm ST, mọi skill đánh trúng bay, lặn, đào đất, Shadow Force. |
| Ecological Watcher — Trong chiến đấu | Bị động | Bản thân +10% CRIT. |
| Holy Body | Bị động | Miễn nhiễm bị giảm chỉ số. |
| Heavy Armor | Bị động | +30% DEF/ARM và khả năng Kháng bạo rất mạnh (không ghi trị số Kháng bạo). |
| Resonance Gathering | Bị động | Nếu bản thân bị Bind, hiệu ứng Bind kéo dài vĩnh viễn. |
| Guardian Deity Core X | Bị động Lv.10 | Vào trận bản thân +50% HP tối đa. Nếu Resonance Zygarde cũng có mặt trên sân, cả hai nhận thêm 50% HP tối đa. |
| Resonant Power | Bị động chung cấp CH | Xem mục 3. |

### Kỹ năng chủ động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Prison Light | Rồng / đơn thể / 150 | Bỏ qua và xóa Linh Hồn Hộ Vệ; CRIT; hồi HP bản thân bằng 70% ST gây ra. Với mục tiêu đang bị Bound, thêm 1 đòn 100% ST. |
| Order Arrow | Đất / toàn thể / 100 | Bỏ qua và xóa khiên; CRIT; đánh trúng hệ Bay hoặc có Levitate, vô hiệu hóa Levitate. Địch bị Bind chịu thêm ST CRIT bằng 50% HP tối đa bản thân, bỏ qua phòng thủ. |
| Thousand Waves | Đất / toàn thể / 80 | Bỏ qua Linh Hồn Hộ Vệ; CRIT; Bind toàn địch (áp dụng đầy đủ debuff Bind như Earthen Bind) và giảm 10% sĩ khí (Nộ) của chúng; chưa rõ 10% này có cộng thêm với 10% mất Nộ từ Bind hay không; đánh trúng bay, lặn, đào đất, hệ Bay hoặc có Levitate (vô hiệu hóa Levitate). Mỗi địch bị Bound bởi kỹ năng này: bản thân +30% Speed và ST skill trong 2 lượt, tối đa 5 tầng. |
| Core Enforcer | Đất / đơn thể / 200 | Bỏ qua và xóa Linh Hồn Hộ Vệ, xóa buff và hiệu ứng tích lực mục tiêu; CRIT; đánh trúng bay, lặn, đào đất, hệ Bay hoặc có Levitate (vô hiệu hóa Levitate). Mỗi tầng Bind trên mục tiêu làm tăng 70% ST nó phải nhận (cộng tuyến tính, tối đa +210%). Khi Resonance Zygarde đã vào trận, thêm 1 đòn 100% ST lên toàn địch, không hưởng thưởng ST theo tầng Bind. |
| Dragon Pulse | Rồng / đơn thể / 20 | CRIT; nếu mục tiêu đủ 3 tầng Bind, gây ST bằng 200% HP tối đa mục tiêu. Hồi chiêu 5 lượt. Người dùng xác nhận ST 200% HP là ST thường CRIT hệ Rồng, chiêu có uy lực 20; chưa xác nhận rõ 200% thay thế hay bổ sung thành phần sát thương từ uy lực 20. |

### Nhận xét chiến thuật và điểm cần xác minh

- Vai trò: tanker đặc công, hỗ trợ và gây suy yếu bằng Bind, AOE phá khiên, hồi phục cá nhân, tích tầng để dồn ST. BST 1327. Nếu buff HP đầu trận tính trên chỉ số gốc, HP sau riêng +50% là 328,5; hai thủ sau riêng Heavy Armor +30% lần lượt 315,9 và 336,7; CRIT sau riêng +10% là 278,3. Đây là quy đổi minh họa, không phải chỉ số thực chiến. Khi có Zygarde CH, mỗi con nhận thêm 50% HP tối đa của chính nó, riêng Flare có thêm 50% HP từ buff riêng (tổng danh nghĩa +100% cho Flare, +50% cho Zygarde; nếu tính cộng trên HP gốc tương ứng 438 và 273).
- Bind đồng minh tối đa danh nghĩa +150% ST skill, Kháng bạo và hai thủ nếu cộng tuyến tính trong cùng nguồn; Bind địch tối đa danh nghĩa −60% ST skill, ST khắc hệ và Kháng bạo nếu cộng tuyến tính. Khiên 30% HP được làm mới mỗi lần Bind, không cộng thành 150% HP. Bind vĩnh viễn trên bản thân không đồng nghĩa khiên vĩnh viễn hoặc số tầng không giới hạn.
- Core Enforcer ở 3 tầng Bind có thưởng +210% ST (×3,1); đòn AOE bổ sung có sát thương tương đương đòn chưa tăng theo Bind. Thousand Waves có thể tích 3 tầng từ 3 địch trong một lần dùng nếu cả ba nhận Bind; tối đa danh nghĩa +150% Speed và ST skill nếu gộp tuyến tính. Chưa xác nhận Bind đã đủ tầng có tính là bị Bound bởi chiêu hay không.
- Order Arrow với riêng HP quy đổi 328,5 sẽ có phần ST theo HP danh nghĩa 164,25 trên mỗi mục tiêu bị Bind; ghi rõ bỏ qua phòng thủ, không tự gán Harvest hoặc ST chuẩn. Dragon Pulse có điều kiện 3 tầng và 200% HP tối đa mục tiêu; là ST thường CRIT hệ Rồng, không phải Harvest hoặc ST chuẩn; không đảm bảo kết liễu do còn chịu các cơ chế phòng thủ, giảm ST, hộ thuẫn và Giáp Nặng theo quy tắc thông thường.
- Hiệp đồng định tính: hệ Rồng hưởng Firm và các buff đội Rồng của Archaludon; Power Construct mở khả năng phối hợp với Zygarde CH thường (mục 23). Bind/Bound là cùng một debuff (không phải CC), không tự kích hoạt Nightmare của Darkrai. Không xếp hạng PvP hoặc chạy lại benchmark.
- Còn cần xác nhận: 200% HP của Dragon Pulse thay thế hay bổ sung sát thương từ uy lực 20; Thousand Waves có giảm Nộ tổng cộng 10% hay 20%; phạm vi Power Construct và tương tác giữa miễn debuff của Zygarde với Bind có lợi cho đồng minh.

### Xác nhận cơ chế bổ sung — 26/11/2026

Người dùng xác nhận bảy điểm: Earthen Bind chọn 3 Pokémon khác nhau trên cả hai phe, gồm cả khả năng chọn bản thân; Bind/Bound là cùng một hiệu ứng debuff; khiên Bind làm mới; Thousand Waves áp dụng đầy đủ Bind và sĩ khí đồng nghĩa Nộ; Dragon Pulse gây ST thường CRIT Rồng theo 200% HP mục tiêu, uy lực 20; mỗi Zygarde nhận thêm 50% HP của chính nó khi có cặp, riêng Flare thêm 50% riêng; Core Enforcer cộng tuyến tính +70% mỗi tầng, đòn AOE bổ sung không hưởng phần tăng theo Bind.


## 23. Zygarde — Cộng hưởng

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: hồ sơ văn bản người dùng cung cấp ngày 26/11/2026. Hệ cơ thể Rồng/Đất theo quy tắc hệ gốc đã xác nhận chung; chưa có xác nhận dạng Dynamax. Tất cả kỹ năng được cung cấp Lv.1. BST = 1095. Phân biệt với Zygarde Flare CH (mục 22).

### Đặc tính và kỹ năng bị động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Aura Break (Đặc tính) | Bị động | Trong trận +30% DAM, miễn nhiễm debuff; DAM, CRIT, DEF, ARM và Speed không thể bị giảm. |
| Z | Bị động | Chịu ít hơn 50% ST từ skill hệ Băng, Rồng và Yêu. |
| Horde Resonant | Bị động | Mỗi lần chịu ST, bản thân +10% DAM, ST gây ra, DEF và ARM; cộng dồn tối đa 100%. |
| Resonant Power | Bị động chung cấp CH | Xem mục 3. |

### Kỹ năng chủ động

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Thousand Arrows | Đất / đơn thể / 95 | DAM hệ Đất; xóa mọi buff mục tiêu, gây Thối Máu 3 lượt (100% HP mục tiêu hồi hoặc hút được chuyển thành ST); đánh trúng bay, lặn, đào đất và Shadow Force. |
| Thousand Waves | Đất / đơn thể / 100 | DAM hệ Đất, +100% tỉ lệ Bạo kích (bạo kích gây 200% ST); đánh trúng bay, đào đất, lặn và Shadow Force; ST bình thường lên hệ Bay và đánh trúng mục tiêu có Levitate (bỏ qua đặc tính này). |
| Glare | Thường / toàn thể / 0 | 100% tỉ lệ xóa Nộ toàn địch, gây Tê liệt và khiến chúng không thể nhận Nộ trong 3 lượt. Hồi chiêu 1 lượt. |
| Core Enforcer | Đất / đơn thể / 190 | Xóa mọi khiên và buff mục tiêu; DAM hệ Đất; hồi HP bằng 100% ST gây ra, xóa Nộ mục tiêu; đánh trúng bay, đào đất, lặn và Shadow Force. Không ghi xuyên khiên. |

### Nhận xét chiến thuật và hiệp đồng Zygarde – Zygarde Flare

- Zygarde là tanker vật lý tăng tiến theo số lần chịu ST, hỗ trợ khóa Nộ toàn đội địch, chống hồi máu, xóa buff và tự hồi phục. BST 1095; DAM sau riêng Aura Break quy đổi 273 nếu tính trên chỉ số gốc. Horde Resonant tối đa +100% mỗi chỉ số/nguồn được ghi sau 10 lần kích hoạt hợp lệ; chưa rõ tính theo thành phần ST, ST vào khiên và thời điểm kích hoạt.
- Glare có thể cản Tuyệt Kỹ nhờ xóa và khóa Nộ, đồng thời hiệp đồng với Nightmare của Darkrai qua Tê liệt nếu CC áp dụng thành công. Không tự gán Glare là kỹ năng không thể bị kháng hay xóa; chưa biết thời hạn Tê liệt riêng ngoài thời hạn khóa Nộ được ghi.
- Power Construct của Flare mô tả nhận nội tại và đặc tính độc quyền của Zygarde CH (tăng DAM chuyển thành tăng CRIT). Các nội tại ứng viên: Aura Break, Z, Horde Resonant. Nếu toàn bộ được kế thừa, Flare nhận miễn debuff/giảm chỉ số, giảm 50% ST từ Băng/Rồng/Yêu và tăng tiến CRIT/ST/hai thủ khi chịu ST; chưa xác nhận chính xác phạm vi, điều kiện duy trì sau khi Zygarde gục hoặc cách tương tác giữa các nguồn buff.
- Khi có cặp, Guardian Deity Core X cấp Flare thêm 50% HP ngoài 50% riêng, Zygarde +50% HP của chính nó. Power Construct cấp toàn đội +50% ST skill, giảm 25% ST và đánh trúng các trạng thái né tránh ghi ở mục 22. Cả hai hưởng hỗ trợ hệ Rồng của Archaludon theo mô tả của từng nguồn; có tiềm năng đội hình Zygarde/Flare/Archaludon, nhưng chưa có mô phỏng mới.
- Bind đồng minh từ Flare có thể gia tăng khả năng chịu đòn và ST skill của Zygarde; miễn debuff của Zygarde không được mặc định ngăn hoặc cho phép Bind có lợi khi chưa xác nhận. Không nhầm các kỹ năng cùng tên giữa hai dạng: Thousand Waves của Zygarde đơn thể vật lý, của Flare toàn thể đặc công và gây Bind; Core Enforcer của Zygarde xóa khiên/buff/Nộ và hồi HP, của Flare thưởng theo Bind và có AOE bổ sung.
- Chưa có xác nhận về Nộ/cooldown ngoài Glare, dạng Dynamax, các kỹ năng bổ sung chưa cung cấp; chưa chạy lại benchmark.


## 24. Cấu trúc bộ kỹ năng và các ô Pro (27/11/2026)

Nguồn: quy tắc cấu trúc kỹ năng do người dùng cung cấp ngày 27/11/2026.

| Thành phần | Số lượng | Quy tắc đã xác nhận |
|---|---:|---|
| Đặc tính (nội tại gốc) | 1 | Thành phần đặc trưng của mỗi Pokémon. Có thể gồm nhiều hiệu ứng trong cùng đặc tính. |
| Skill chính | 3 | Thành phần đặc trưng của mỗi Pokémon. |
| Nộ (Tuyệt Kỹ) | 1 | Thành phần đặc trưng của mỗi Pokémon; phân biệt với tài nguyên Nộ. |
| Nội tại Cộng hưởng | Bổ sung khi lên CH | Là Resonant Power chung (mục 3), không phải một nội tại CH riêng khác. |
| Pro 1, Pro 2 | 2 | Kỹ năng bị động có thể tẩy riêng; ví dụ Holy Body. Người dùng lựa chọn các Pro phù hợp nhất và cung cấp dữ liệu. Không mặc định đây là nội tại riêng cố định của pet hoặc mọi pet có cùng Pro. |
| Pro 3, Pro 4 | 2 ô | Cả hai đều có thể tẩy như Pro 1/2. Pro 3 thường có lựa chọn đặc trưng riêng của Pokémon; Pro 4 chắc chắn có Pro đặc trưng. Không đồng nhất Pro đặc trưng với ô không thể tẩy. Chưa xác nhận điều kiện mở khóa. |
| Skill phụ | 1 nếu Dynamax | Kỹ năng bổ sung của dạng Dynamax. Điều kiện tiến hóa tối thiểu để lên Dynamax là Bá Chủ hoặc Cộng hưởng; không mặc định pet BC/CH đã là Dynamax. |

### Quy tắc cập nhật và phân tích

- Quy ước nhận diện cấp tiến hóa theo tên hồ sơ: nếu có Dynamax nhưng không có CH (Cộng hưởng), mặc định là Bá Chủ Dynamax (BC Dynamax). Nếu có cả CH và Dynamax thì là CH Dynamax. Chỉ ghi BC hoặc CH mà không có Dynamax thì không tự mặc định đã Dynamax.

- Giữ nguyên dữ liệu kỹ năng của các hồ sơ trước. Kỹ năng được ghi (Đặc tính) là nội tại gốc. Bốn kỹ năng chủ động chính gồm 3 skill và 1 Nộ. Người dùng thường gửi bộ kỹ năng gốc theo một trong hai chiều: Nộ → 3 skill cơ bản → Đặc tính, hoặc Đặc tính → 3 skill cơ bản → Nộ. Dùng nhãn (Đặc tính) và thứ tự của bộ gốc để suy ra chiều trình bày và nhận diện Nộ; tách các Pro, Resonant Power và skill phụ khỏi chuỗi này. Đây là quy luật thường gặp, không phải thứ tự tuyệt đối; nếu hồ sơ không rõ hoặc không phù hợp quy luật, hỏi người dùng xác nhận. Không suy diễn ô Pro hoặc Nộ chỉ từ tên, uy lực hay cấp kỹ năng.
- Khi đánh giá sức mạnh, tách bộ kỹ năng đặc trưng, nội tại CH và lựa chọn Pro của người dùng; không gán lợi thế của Pro tùy chọn thành đặc tính độc quyền. Chưa xác nhận quy tắc kế thừa Pro đối với các đặc tính như Dynamax Origin và Power Construct.
- Đã xác nhận khả năng tẩy Pro 3/4, Resonant Power là nội tại CH chung và quy luật hai chiều trình bày bộ kỹ năng gốc nêu trên. Có thể nhận diện Nộ dựa trên thứ tự khi đủ căn cứ; phân biệt suy luận theo thứ tự với xác nhận trực tiếp của người dùng. Các hồ sơ cũ chưa được phân loại lại hàng loạt. Không thay đổi benchmark v1.7.

### Đột phá kỹ năng và phân nhánh

- Một số Pokémon có kỹ năng được đột phá; một số kỹ năng có thể tách thành nhiều nhánh (đã có trường hợp ba nhánh). Không mặc định mọi Pokémon hoặc mọi kỹ năng đều có đột phá hay phân nhánh.
- Khi có dữ liệu, lưu riêng mô tả kỹ năng gốc, phiên bản đột phá và từng nhánh, bao gồm điều kiện, chỉ số và hiệu ứng thay đổi nếu được cung cấp. Không tự gộp hiệu ứng hai nhánh hoặc mặc định cả hai cùng hoạt động.
- Phạm vi đột phá được xác nhận: đặc tính (bị động gốc), 3 skill cơ bản và Nộ; không áp dụng cho Pro 1–4, Resonant Power hay skill phụ Dynamax. Mỗi ô kỹ năng được chọn độc lập đúng một nhánh đột phá; không gộp nhánh.
- Người dùng xác nhận được chuyển giữa các nhánh đột phá; không thể trở lại kỹ năng gốc sau đột phá. Ô trống trong bảng đột phá là không có đột phá, giữ skill gốc.
- Đặc tính gốc cũng có thể phân nhánh (ví dụ Jirachi); 3 skill và Nộ có thể có 1, 2 hoặc 3 nhánh theo dữ liệu đã nhận. Chưa áp dụng vào benchmark lịch sử.


**Danh sách 18 Pokémon có đột phá kỹ năng — người dùng xác nhận:** Suicune, Rayquaza, Xerneas, Jirachi, Tapu Bulu, Dark Mewtwo X, Darkrai, Ho-Oh, Yveltal, Dialga, Zeraora, Raikou, Palkia, Zygarde, Tornadus, Marshadow, Pheromosa, Kartana. Đã nhận đủ dữ liệu đột phá của 18 pet; xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md` để tra từng ô và nhánh. Không tự mở rộng sang dạng tiến hóa khác. Dark Mewtwo X chính là Shadow Mewtwo X CH (25.64), đã được người dùng xác nhận; không gộp với Mewtwo X thường. Dialga có đột phá, Primal Dialga không có đột phá; Zygarde có đột phá, Zygarde Flare không có đột phá (đều đã được người dùng xác nhận); Ho-Oh không mở rộng sang Dark Ho-Oh. Các nhãn α đã có trong ảnh ngoài danh sách vẫn giữ nguyên như dữ liệu nguồn, chưa xác nhận thuộc cơ chế đột phá nêu trên.


## 25. Hồ sơ ảnh bổ sung từ bổ sung.rar (27/11/2026)

Nguồn: 74 thư mục, 663 ảnh PNG. Mô tả dưới đây là bản chép/diễn giải từ ảnh, không phải kiểm thử in-game. Giữ tên thư mục nguồn để đối chiếu; BC = Bá Chủ/Overlord; CH = Cộng hưởng; Dynamax không có CH mặc định BC Dynamax. MetalGarurumon X và WarGreymon X được người dùng xác nhận là BC. Không gộp các dạng tên gần nhau. Toàn bộ hồ sơ dùng thống nhất DAM/CRIT/DEF/ARM theo nhãn trong game và yêu cầu người dùng. Nhóm và Quần thể đều là AOE đánh mọi pet trên sân phe địch trong PvP 3v3; giữ nhãn nguồn khi chép. Gặt Hái, Harvest, Thu hoạch, Hành Quyết và Lưỡi Hái cùng một loại sát thương. Hệ chiêu không phải hệ cơ thể. Nộ dự kiến theo quy luật mục 24, không phải xác nhận trực tiếp. Tên và số liệu lỗi dịch giữ nguyên, không đưa vào tính toán định lượng.

### Quy ước đã xác nhận sau đợt bổ sung

- DAM = công vật lý; CRIT = đặc công (không phải tỉ lệ bạo kích); DEF = thủ vật lý; ARM = thủ đặc biệt. Dùng thống nhất trong toàn bộ tài liệu.
- Nhóm = Quần thể trong PvP 3v3: skill tấn công đánh mọi pet trên sân phe địch; skill hỗ trợ vẫn theo phạm vi đồng minh ghi trong mô tả.
- Gặt Hái = Harvest = Thu hoạch = Hành Quyết = Lưỡi Hái; áp dụng cùng quy tắc Harvest đã xác nhận ở mục 16.
- MetalGarurumon X và WarGreymon X đều cấp Bá Chủ. Ho-Oh CH Dynamax và Dark Ho-Oh là hai pet khác nhau; tên Dark Ho-Oh trong Afterglow của Ho-Oh CH Dynamax là lỗi dịch đã xác nhận.

### Bảng thuộc tính bổ sung

| Mục | Tên thư mục nguồn | Dạng theo tên | HP | DAM | CRIT | DEF | ARM | Speed | BST |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | armarouge ch dynamax | CH Dynamax | 217 | 266 | 154 | 224 | 224 | 238 | 1323 |
| 2 | Blacephalon bá chủ | BC | 154 | 87 | 226 | 159 | 159 | 181 | 966 |
| 3 | Buzzwole-Bá chủ | BC | 124 | 234 | 150 | 133 | 116 | 141 | 898 |
| 4 | celebi dynamax | BC Dynamax | 233 | 203 | 203 | 203 | 203 | 183 | 1228 |
| 5 | ceruledge ch dynamax | CH Dynamax | 224 | 266 | 168 | 224 | 224 | 238 | 1344 |
| 6 | corviknight bá chủ dynamax | BC Dynamax | 203 | 233 | 121 | 236 | 224 | 203 | 1220 |
| 7 | cuicune ch dynamax | CH Dynamax | 135 | 119 | 173 | 119 | 135 | 231 | 912 |
| 8 | deoxys ch | CH | 223 | 166 | 166 | 166 | 166 | 166 | 1053 |
| 9 | Dialga CH | CH | 144 | 172 | 217 | 172 | 142 | 186 | 1033 |
| 10 | diancie ch dynamax | CH Dynamax | 189 | 245 | 245 | 159 | 159 | 204 | 1201 |
| 11 | entei ch dynamax | CH Dynamax | 148 | 235 | 156 | 156 | 137 | 197 | 1029 |
| 12 | giratina ch | CH | 226 | 127 | 218 | 182 | 182 | 182 | 1117 |
| 13 | Guzzlord-Bá chủ | BC | 315 | 159 | 123 | 183 | 183 | 166 | 1129 |
| 14 | heatran ch | CH | 201 | 127 | 236 | 182 | 182 | 183 | 1111 |
| 15 | ho oh ch dynamax | CH Dynamax | 273 | 225 | 127 | 236 | 233 | 212 | 1306 |
| 16 | Hoopa bá chủ | BC | 158 | 122 | 261 | 145 | 188 | 181 | 1055 |
| 17 | Hồn Tâm Bá Chủ | BC | 146 | 270 | 139 | 145 | 129 | 192 | 1021 |
| 18 | Kartana-Bá chủ | BC | 150 | 217 | 133 | 133 | 116 | 183 | 932 |
| 19 | lugia ch | CH | 228 | 136 | 182 | 182 | 200 | 182 | 1110 |
| 20 | Lusamine Nihilego bá chủ | BC | 216 | 121 | 208 | 174 | 174 | 174 | 1067 |
| 21 | Magearna-Bá chủ | BC | 192 | 166 | 166 | 166 | 166 | 150 | 1006 |
| 22 | marshadow dynamax | BC Dynamax | 194 | 224 | 175 | 194 | 175 | 194 | 1156 |
| 23 | melmetal bá chủ dynamax | BC Dynamax | 383 | 194 | 149 | 224 | 224 | 203 | 1377 |
| 24 | mesprit ch dynamax | CH Dynamax | 239 | 140 | 180 | 197 | 214 | 158 | 1128 |
| 25 | MetalGarurumon X | BC | 172 | 210 | 210 | 170 | 170 | 181 | 1113 |
| 26 | mewtwo X CH | CH | 182 | 210 | 164 | 182 | 164 | 182 | 1084 |
| 27 | mewtwo Y CH | CH | 182 | 163 | 208 | 163 | 182 | 182 | 1080 |
| 28 | nihilego ch dynamax | CH Dynamax | 246 | 137 | 212 | 197 | 217 | 204 | 1213 |
| 29 | Overlord Aerodactyl | BC | 190 | 156 | 139 | 174 | 156 | 174 | 989 |
| 30 | Overlord Armor Mewtwo | BC | 174 | 157 | 200 | 157 | 174 | 174 | 1036 |
| 31 | Overlord Charizard X | BC | 120 | 127 | 192 | 111 | 127 | 159 | 836 |
| 32 | Overlord Cresselia | BC | 208 | 133 | 150 | 166 | 183 | 141 | 981 |
| 33 | Overlord Crystal Onix | BC | 153 | 187 | 82 | 318 | 196 | 159 | 1095 |
| 34 | Overlord Dark Ho-Oh | BC | 224 | 184 | 104 | 194 | 192 | 174 | 1072 |
| 35 | Overlord Earth Devil | BC | 226 | 165 | 130 | 192 | 192 | 174 | 1079 |
| 36 | Overlord Genesect | BC | 174 | 192 | 192 | 174 | 174 | 174 | 1080 |
| 37 | Overlord Greninja | BC | 120 | 111 | 159 | 111 | 127 | 199 | 827 |
| 38 | Overlord Groudon | BC | 225 | 164 | 129 | 190 | 190 | 174 | 1072 |
| 39 | Overlord Jirachi | BC | 200 | 174 | 174 | 174 | 174 | 157 | 1053 |
| 40 | Overlord Keldeo | BC | 148 | 84 | 217 | 152 | 152 | 174 | 927 |
| 41 | Overlord Kyogre | BC | 226 | 130 | 165 | 192 | 192 | 174 | 1079 |
| 42 | Overlord Latias | BC | 147 | 122 | 147 | 139 | 157 | 217 | 929 |
| 43 | Overlord Latios | BC | 130 | 122 | 174 | 122 | 139 | 217 | 904 |
| 44 | Overlord Lunala | BC | 166 | 150 | 192 | 150 | 166 | 166 | 990 |
| 45 | Overlord Master of Illusions | BC | 174 | 208 | 208 | 174 | 174 | 174 | 1112 |
| 46 | Overlord Ocean Devil | BC | 226 | 130 | 165 | 192 | 192 | 174 | 1079 |
| 47 | Overlord Primal Dialga | BC | 136 | 164 | 206 | 164 | 135 | 176 | 981 |
| 48 | Overlord Reshiram | BC | 150 | 133 | 217 | 116 | 133 | 183 | 932 |
| 49 | Overlord Shadow Lugia | BC | 217 | 130 | 174 | 174 | 192 | 174 | 1061 |
| 50 | Overlord Solgaleo | BC | 166 | 192 | 150 | 166 | 150 | 166 | 990 |
| 51 | Overlord Tapu Fini | BC | 232 | 112 | 142 | 172 | 195 | 183 | 1036 |
| 52 | Overlord Tornadus | BC | 139 | 121 | 156 | 121 | 139 | 217 | 893 |
| 53 | Overlord Volcanion | BC | 136 | 165 | 207 | 165 | 136 | 177 | 986 |
| 54 | Overlord Xerneas | BC | 170 | 150 | 192 | 166 | 183 | 166 | 1027 |
| 55 | Overlord Zekrom | BC | 150 | 217 | 133 | 133 | 116 | 183 | 932 |
| 56 | Overlord Zoroark | BC | 174 | 208 | 208 | 174 | 174 | 174 | 1112 |
| 57 | palkia ch | CH | 129 | 172 | 217 | 146 | 172 | 204 | 1040 |
| 58 | Pheromosa-Bá chủ | BC | 231 | 122 | 193 | 139 | 139 | 208 | 1032 |
| 59 | pikachu bá chủ dynamax | BC Dynamax | 144 | 127 | 190 | 127 | 144 | 159 | 891 |
| 60 | pummel urshifu dynamax | BC Dynamax | 203 | 247 | 131 | 219 | 219 | 224 | 1243 |
| 61 | raikou ch | CH | 146 | 127 | 164 | 127 | 146 | 228 | 938 |
| 62 | Rayquaza CH dynamax | CH Dynamax | 170 | 162 | 315 | 151 | 169 | 224 | 1191 |
| 63 | Regigigas bá chủ | BC | 130 | 208 | 139 | 139 | 122 | 174 | 912 |
| 64 | shadow mewtwo X CH | CH | 182 | 210 | 164 | 182 | 164 | 182 | 1084 |
| 65 | Stakataka Cộng Hưởng | CH | 174 | 228 | 73 | 380 | 151 | 168 | 1174 |
| 66 | tapu koko ch | CH | 216 | 205 | 128 | 134 | 134 | 228 | 1045 |
| 67 | Tapu Lele bá chủ | BC | 250 | 157 | 208 | 168 | 174 | 174 | 1131 |
| 68 | tapu lulu ch dynamax | CH Dynamax | 172 | 160 | 105 | 144 | 121 | 152 | 854 |
| 69 | thundurus CH dynamax | CH Dynamax | 193 | 170 | 277 | 149 | 170 | 235 | 1194 |
| 70 | victini dynamax | BC Dynamax | 200 | 208 | 208 | 142 | 142 | 219 | 1119 |
| 71 | WarGreymon X | BC | 174 | 105 | 201 | 192 | 204 | 174 | 1050 |
| 72 | Xurkitree bá chủ | BC | 157 | 139 | 226 | 122 | 139 | 192 | 975 |
| 73 | yveltal CH | CH | 154 | 200 | 127 | 145 | 127 | 228 | 981 |
| 74 | zeraora ch | CH | 162 | 218 | 100 | 152 | 152 | 214 | 998 |

### 25.1. armarouge ch dynamax

Nguồn: `bổ sung.rar/armarouge ch dynamax`, ảnh 192009, 192014, 192017, 192022, 192027, 192033, 192039, 192044, 192050, 192055, 192103. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **217/266/154/224/224/238**, BST **1323**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Wildfire: Mind Reader — pet Lửa khác phe ta bị tấn công thì giải trừ 1 hiệu quả xấu; Foresight — trước mỗi hành động xóa Hồn Hộ Vệ và hộ thuẫn của 1 địch ngẫu nhiên; bản thân +8% DAM/Speed.
- Fire Spin (Lửa, đơn, 40, DAM): xuyên/xóa Hồn Hộ Vệ và khiên; mỗi tầng Liên Kích Armarouge +20% ST; 3 tầng +100% ST bạo, 6 tầng +100% bạo kích cao; tiêu 1 tầng Lửa Đỏ (ảnh dùng hai tên, chưa xác nhận đồng nhất).
- Mental Defense (Lửa, đơn, 0, CD3): xuyên/xóa Hồn Hộ Vệ và khiên, nhận 2 tầng Lửa Đỏ không thể xóa, tối đa 6, 5 lượt; xóa bất tử phe địch, tự miễn CC 2 lượt.
- Flamethrower (Siêu, đơn, 80, DAM): xuyên/xóa Hồn Hộ Vệ và khiên; +1 tầng Lửa Đỏ không thể xóa, tối đa 5, 5 lượt (khác trần Mental Defense).
- Nộ dự kiến Armor Cannon (Lửa, Nhóm, 100, DAM): xuyên/xóa Hồn Hộ Vệ và khiên; mỗi tầng Lửa Đỏ +20% ST; 3 tầng +100% ST bạo, 6 tầng +100% bạo kích cao và +100% uy lực skill bản thân 1 lượt; tiêu 1 tầng.
- Pro: Holy Body (miễn giảm DAM/CRIT/DEF/ARM/Speed); Solar Beam (đồng đội +30% DEF/ARM, bản thân giảm 35% ST skill Nước, +30% ST skill); Explosive Force III (+12% ST khắc chế); Flurry of Fire X Lv10 (áo giáp duy trì tập trung năng lượng, bản thân +15% DEF/ARM, ảnh ghi “12% miễn giảm sát thương”, +50% ST skill Lửa).
- Skill phụ dự kiến Flame Attack (Nhóm, 15, Lửa DAM): Harvest 15% HP tối đa mục tiêu, tiếp tục hành động, trúng bay/lặn/đào/Shadow Force. CH: Resonant Power chung. Hướng: hỗ trợ Lửa và dồn ST theo tầng; chưa rõ điều kiện áo giáp.

### 25.2. Blacephalon bá chủ

Nguồn: `bổ sung.rar/Blacephalon bá chủ`, ảnh 192232, 192242, 192247, 192250, 192254, 192258, 192308, 192337. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **154/87/226/159/159/181**, BST **966**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Beast Boost: bất kỳ pet dùng skill Hồn/Lửa thì tự hồi 10% HP tối đa; khi địch có HP dưới 75%, +10% CRIT 3 lượt tối đa 3; trong trận +5% CRIT.
- Night Shade (Hồn, Quần thể, 90, CRIT): mất 10% HP bản thân; kết liễu hồi đầy HP.
- Spite (Hồn, đơn, 140, CRIT): mất 10% HP bản thân; kết liễu hồi đầy HP.
- Fire Blast (Lửa, đơn, 140, CRIT): mất 10% HP; Bỏng 6% HP tối đa/lượt, 5 lượt, tối đa 5; kết liễu hồi đầy HP.
- Nộ dự kiến Mind Blown (Lửa, Quần thể, 140, CRIT): mất 15% HP; Bỏng như Fire Blast; kết liễu hồi đầy HP và Nộ.
- Pro: Smart III (+16% CRIT, miễn giảm CRIT); Adaptability III (+20% ST cùng hệ). Hướng: AOE tự hồi, đội Lửa/Hồn; nhạy với đảo hồi máu.

### 25.3. Buzzwole-Bá chủ

Nguồn: `bổ sung.rar/Buzzwole-Bá chủ`, ảnh 192514, 192517, 192521, 192525, 192528, 192533, 192539, 192545. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **124/234/150/133/116/141**, BST **898**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Beast Boost (bản thân, 0): mỗi lần pet phe ta hồi HP, tự +3% DAM 15 lượt tối đa 15, +10% Nộ ngay. Khi Buzzwole BC có mặt, bại huyết toàn địch không thể xóa; mỗi lượt làm mới bại huyết trên địch.
- Hammer Arm (Đánh, đơn, 80, DAM): bại huyết 3 lượt, 100% hồi/hút HP thành ST; mục tiêu không thể bị bại huyết chịu thêm ST 10% HP tối đa.
- Poison Jab (Độc, đơn, 80, DAM): Toxic mất 6% HP tối đa/lượt 5 lượt, nếu không thể dính Toxic thì Bỏng cùng mức/thời hạn.
- Leech Life (Sâu, đơn, 80, DAM): bại huyết 3 lượt; nếu không thể dính, thêm ST 10% HP tối đa.
- Nộ dự kiến Fell Stinger (Sâu, Quần thể, 75, DAM): bại huyết 3 lượt; kết liễu +20% lực tấn công bản thân.
- Pro Holy Body; Giãn Nở (giảm 50% ST skill Bay nhận). Hướng: chống hồi máu, tích Nộ từ hồi máu đồng đội.

### 25.4. celebi dynamax

Nguồn: `bổ sung.rar/celebi dynamax`, ảnh 192629, 192634, 192639, 192643, 192647, 192653, 192710, 192741, 192748, 192751, 192803. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **233/203/203/203/203/183**, BST **1228**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Space Crosser: đầu mỗi lượt tự nhận Hồn Hộ Vệ chặn 1 đòn và hồi 10% HP; nếu đã có trước đầu lượt, cuối lượt cấp Hồn Hộ Vệ chặn 1 đòn cho toàn phe.
- Synthesis (Cỏ, Quần thể, 0, CD3): phe ta +30% DAM/CRIT, +30% ST khắc chế 3 lượt không thể xóa.
- Nature Power (Thường, Quần thể, 0, CD3): xóa mọi trạng thái xấu phe ta, miễn trạng thái xấu không thể xóa, hút máu 100% ST 2 lượt.
- Leaf Storm (Cỏ, đơn, 80, CRIT): tính theo 80% DAM/CRIT mục tiêu; +15% Nộ.
- Nộ dự kiến Healing Wish (Siêu, Quần thể, 0): xóa trạng thái xấu phe ta, hồi 40% HP, hộ thuẫn chặn 1 đòn 3 lượt; pet Cỏ/Siêu phe ta trừ bản thân tăng mạnh điểm hành động.
- Pro Safeguard (miễn CC: choáng, tê, ngủ...); Friend Guard III (đồng đội trừ bản thân giảm 15% ST); Reload III (đầu trận khiên toàn đội bằng 16% HP tối đa chủ sở hữu); Heal Bell X Lv10 (+30% Speed và giảm 30% ST bản thân 3 lượt).
- Skill phụ dự kiến Green Pulse (Quần thể, 0): +10% CRIT/DAM toàn phe, không thể xóa/hút, +30% Nộ, tiếp tục hành động. Hướng: hỗ trợ giải CC/hồi phục/bảo vệ đội Cỏ/Siêu.

### 25.5. ceruledge ch dynamax

Nguồn: `bổ sung.rar/ceruledge ch dynamax`, ảnh 191738, 191742, 191748, 191752, 191756, 191801, 191805, 191812, 191818, 191826, 192152. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **224/266/168/224/224/238**, BST **1344**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Kenshin: Mind Reader — pet Lửa khác phe ta bị tấn công giải 1 hiệu ứng xấu; Foresight — trước mỗi hành động xóa Hồn Hộ Vệ và khiên 1 địch ngẫu nhiên; tự +8% DAM/Speed.
- Shadow Clone (Lửa, đơn, 0, CD3): xuyên/xóa Hồn Hộ Vệ và khiên, giải bất tử phe địch và hiệu quả xấu Sucker Punch, tự giải CC và hồi 20% HP tối đa.
- Shadow Claw (Hồn, đơn, 110, DAM): xuyên/xóa Hồn Hộ Vệ và khiên; sau dùng kỹ năng Hồn ST giảm 30%, tối đa 2 (chưa rõ đối tượng); 50% gây Hỗn Loạn 2 lượt, mục tiêu không hệ Hồn 100% Hỗn Loạn và xóa Nộ.
- Psycho Cut (Lửa, Nhóm, 70, DAM): xuyên/xóa Hồn Hộ Vệ và khiên, toàn thể; pet không thuộc Lửa/Hồn thêm 1 đòn 100% ST.
- Nộ dự kiến Bitter Blade (Hồn, đơn, 100, DAM): xuyên/xóa Hồn Hộ Vệ và khiên, cướp mọi buff, giải mọi hiệu quả xấu Sucker Punch; chính xác 100%, tỉ lệ bạo cao.
- Pro Holy Body; Sneaking (miễn hiệu quả xấu/CC, +20% Speed/DAM/CRIT/bạo/ST bạo và giảm ST 3 lượt, không thể xóa; đối tượng/thời điểm chưa rõ); Explosive Force III; Shadow Strike X Lv10 (hai vũ khí duy trì tụ lực, +15% né/chính xác/Speed/DAM/bạo).
- Skill phụ dự kiến Darkfire Blade (Nhóm, 10, Lửa DAM): Harvest 10% HP tối đa toàn địch, phe ta +15% CRIT 2 lượt không thể xóa/hút; trúng bay/lặn/đào/Shadow Force. CH: Resonant Power. Hướng: phá bảo vệ, xóa Nộ, hỗ trợ Lửa/Hồn.

### 25.6. corviknight bá chủ dynamax

Nguồn: `bổ sung.rar/corviknight bá chủ dynamax`, ảnh 192828, 192831, 192835, 192838, 192843, 192848, 192923, 192931, 192936, 192940, 192947. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **203/233/121/236/224/203**, BST **1220**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Tension: sau lần đầu dùng Brave Bird, tự xóa debuff, toàn đồng đội +25% DAM/CRIT/DEF/ARM vĩnh viễn, miễn CC và hiệu quả giảm lợi. Mỗi địch có Cut Marks cho toàn phe +50% ST bạo và +25% Speed, tối đa 3 tầng; Cut Marks vĩnh viễn không xóa.
- Air Slash (Thép, Nhóm, 100, DAM): xuyên/xóa Hồn Hộ Vệ và khiên; gắn Cut Marks, nếu đã có thì mất ngay 25% HP tối đa. Có dấu giảm 100% bạo kích, +100% tỉ lệ chịu bạo kích. +100% chính xác/bạo kích; sau đánh dùng thêm Air Slash lên địch ngẫu nhiên. Trúng bay/lặn/đào/Shadow Force. Chưa rõ đòn thêm có tự lặp.
- Arrogant (Ác, Nhóm, 120, DAM): xuyên/xóa Hồn Hộ Vệ và khiên; mục tiêu mất HP, cấm hút/hồi HP 3 lượt; mục tiêu có dấu thêm ST DAM xuyên thủ bằng 30% HP tối đa; toàn địch khóa tăng DAM/CRIT 2 lượt. Trúng 4 trạng thái né.
- Drill Peck (Bay, Nhóm, 120, DAM): xuyên/xóa Hồn Hộ Vệ và khiên, xóa và khóa Nộ 3 lượt; dấu +100% ST nhận; toàn địch khóa tăng Speed 2 lượt. Trúng 4 trạng thái né.
- Nộ dự kiến Brave Bird (Bay, Nhóm, 180, DAM): xuyên/xóa Hồn Hộ Vệ/khiên và mọi buff; mục tiêu có dấu thêm 100 lần ST bằng 1% uy lực; hút máu 100%, trúng 4 trạng thái né.
- Pro Keen Eye (mỗi lần bị tấn công toàn phe +10% ST/DEF/ARM tối đa 100%); Berserk III (HP dưới 50% +40% ST skill); Moonblast III (đầu trận +15% CRIT, cuối lượt mất 6% HP); Mirror Armor X Lv10 (giảm ST khắc chế bản thân 50%, đồng đội 20%). Skill phụ Super Giant Whirlwind: toàn phe +25% DAM/CRIT 2 lượt không xóa/hút, +40% Nộ, tiếp tục hành động. Hướng: phá phòng thủ nhiều đòn, chống hồi, khóa buff/Nộ.

### 25.7. cuicune ch dynamax

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/cuicune ch dynamax`, ảnh 193025, 193029, 193032, 193036, 193045, 193047, 193052, 193106, 193111, 193118, 193121. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **135/119/173/119/135/231**, BST **912**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Suicune (Thường, bản thân, 0): +10% CRIT/Speed, miễn Băng Giá; mỗi pet Nước/Điện/Cỏ trên sân +15% uy lực và giảm ST cho Suicune, tối đa 6 tầng.
- Bão Tuyết (Băng, Quần thể, 55, CRIT): 45% đóng băng 1 lượt; nếu đang đóng băng thêm đòn 100% CRIT.
- Tia Băng Cực Lạnh (Băng, đơn, 95, CRIT): 65% Băng Giá; nếu đang bị Băng Giá thêm đòn 100% CRIT.
- Nước Nóng (Nước, đơn, 100, CRIT): +100% ST lên địch có CC/debuff, thêm đòn 100% CRIT nếu đóng băng.
- Nộ dự kiến Phản Chiếu Gương (Quần thể, 0): toàn đồng đội +100% DEF/ARM, khiên bằng 100% CRIT bản thân, phản ST khi bị đánh; 2 lượt.
- Pro Holy Body; Shed Skin III (đầu lượt PvP 50% giải debuff bản thân); Vòng Nước (giảm một nửa ST từ Cỏ/Điện/∞); Sóng Nước X Lv10 (đầu lượt +10% CRIT tối đa 20 tầng, giảm 20% ST hiệu quả nhận). Skill phụ Xoáy Nước (Nước, đơn,15,CRIT): +30% Speed 3 lượt, trúng 4 trạng thái né. CH: Resonant Power. Chuẩn hóa tên Suicune theo ảnh; thư mục gốc cuicune. Hướng: tanker/CC đội Nước/Điện/Cỏ.

### 25.8. deoxys ch

Nguồn: `bổ sung.rar/deoxys ch`, ảnh 193308, 193311, 193315, 193318, 193321, 193326, 193334, 193357, 193405, 193412. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **223/166/166/166/166/166**, BST **1053**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Pressure (Thường): +3% CRIT/ARM/DEF/Speed.
- Moongeist Beam (Hồn, đơn,90,CRIT): tỉ lệ bạo cao.
- Calm Mind (Siêu, đơn,0,CD3): +30% CRIT/DEF/ARM 5 lượt.
- Psybeam (Siêu, đơn,90,CRIT): tỉ lệ bạo cao.
- Nộ dự kiến Giga Impact (Thường, đơn,250,CRIT).
- Pro Holy Body; Levitate (miễn ST skill Đất); Moonblast III (+15% CRIT, cuối lượt mất 6% HP); Wonder Room X Lv10 (giảm 35% ST skill Ác nhận, +30% ST skill). CH: Resonant Power. Hướng: dồn đơn thể đặc công, ít hỗ trợ.

### 25.9. Dialga CH

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/Dialga CH`, ảnh 193447, 193450, 193454, 193458, 193502, 193509, 193525, 193529, 193542, 193547. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **144/172/217/172/142/186**, BST **1033**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Telepathy: cứ 3 lượt nhận +120% uy lực skill, +30% ST khắc chế, mất sau tấn công; khi mất tự −30% DEF/ARM 2 lượt. Nếu Dialga CH kết liễu trong thời gian Telepathy, tự xóa debuff, reset CD, hồi 50% Nộ và HP, +30% Speed. Trong trận +10% CRIT.
- Iron Tail (Thép, đơn,80,CRIT): tự −50% ARM, mục tiêu +30% ST khắc chế nhận 3 lượt; tăng bạo kích, trúng đào đất.
- Thunderbolt (Điện, đơn,80,CRIT): tự −50% DEF, mục tiêu +30% ST khắc chế nhận 3 lượt, khiêu khích chỉ dùng skill tấn công 3 lượt, trúng đang bay.
- Roar of Time (Rồng, đơn,150,CRIT,CD1): sau dùng tự −60% Speed 2 lượt.
- Nộ dự kiến Flash Cannon (Thép, đơn,140,CRIT): giảm 50% DEF/ARM bản thân và mục tiêu, mục tiêu −40% Bền và Né, 3 lượt.
- Pro Holy Body; Berserk III (HP dưới 50% +40% ST skill); Moonblast III (+15% CRIT, cuối lượt mất 6% HP); Time Control X Lv10 (mỗi 3 lượt +20% Speed và +36% ST skill 1 lượt). CH: Resonant Power. Hướng: bùng nổ chu kỳ, cần xác nhận Holy Body có chặn tự giảm chỉ số.

### 25.10. diancie ch dynamax

Nguồn: `bổ sung.rar/diancie ch dynamax`, ảnh 193618, 193621, 193625, 193630, 193633, 193640, 193649, 193656, 193700, 193705, 193718. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **189/245/245/159/159/204**, BST **1201**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Magic Bounce (bản thân,0): phản xạ debuff do địch gây; đầu lượt khiên 15% HP tối đa.
- Moonblast (Yêu, đơn,100,CRIT), Earth Power (Đất, đơn,100,CRIT), Power Gem (Nham, đơn,100,CRIT): từng chiêu nếu có khiên Magic Bounce thì +20% bạo, ST bạo, Speed 3 lượt; xuyên/xóa Hồn Hộ Vệ.
- Nộ dự kiến Diamond Storm (Nham, đơn,180,CRIT): trước đòn toàn phe +60% ST skill 3 lượt, xuyên/xóa Hồn Hộ Vệ.
- Pro Heavy Armor (+30% DEF/ARM, giảm 50% tỉ lệ bị bạo); Stamina III (chịu ST +6% DEF/ARM, cộng dồn không ghi trần); Explosive Force III (+12% ST khắc chế); Fairy Swords X Lv10 (đầu lượt +6% CRIT 20 lượt tối đa 20, giảm 20% ST khắc chế nhận).
- Skill phụ Fairy Dance (Yêu, đơn,15,CRIT): tự +15% CRIT/DEF/ARM 2 lượt không xóa/hút; tiếp tục hành động, trúng 4 trạng thái né. CH: Resonant Power. Hướng: phản debuff, hỗ trợ buff ST toàn đội.

### 25.11. entei ch dynamax

Nguồn: `bổ sung.rar/entei ch dynamax`, ảnh 193808, 193811, 193815, 193828, 193832, 193850, 193856, 193904, 193911, 193918; ảnh thuộc tính bổ sung `image(20261127-170102).png`. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **148/235/156/156/137/197**, BST **1029**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Flash Fire: miễn Băng Giá, +10% DAM/Speed; mỗi pet Lửa trên sân +10% Speed, tăng sức mạnh và giảm ST (ảnh không tách trị số hai phần sau); có Tháp Tinh Thể Đế Vương thì gấp đôi hiệu ứng.
- Flame Charge (Lửa, Quần thể,50,DAM): mục tiêu chịu thêm 50% ST từ Lửa, 50% Thiêu Đốt, −20% Speed, mất 5% HP tối đa/lượt, 2 lượt; trúng bay/lặn/đào/Shadow Force.
- Body Slam (Đất, Quần thể,70,DAM): bạo cao, +100% ST lên địch cháy; trúng 4 trạng thái né, ×1 lên hệ Bay.
- Fire Fang (Lửa, đơn,90,DAM): +25% Speed 1 lượt, +100% ST lên địch cháy; trúng 4 trạng thái né.
- Nộ dự kiến Fire Blast (nhãn Lửa nhưng mô tả Đất DAM, đơn,150): +100% ST lên CC/debuff, thêm +100% nếu cháy; trúng 4 trạng thái né. Cần xác nhận hệ thực tế.
- Pro Holy Body; Adaptability III; Núi Lửa Phun Trào (skill Lửa hiệu quả gấp đôi lên Sâu/Thép/Cỏ/Băng); Dung Nham Nóng Chảy X Lv10 (bị Lửa đánh hấp thụ và hồi 21% HP tối đa, CD1, đồng minh Lửa +55% ST Lửa và giảm 55% ST Lửa vĩnh viễn).
- Skill phụ Ngọn Lửa Sinh Mệnh (Lửa, Quần thể,15,DAM): hút 100% ST; giải mọi debuff đơn vị Lửa đồng minh, bản thân miễn mọi trạng thái bất lợi vĩnh viễn; nếu có Tháp Tinh Thể Đế Vương cùng sân thì “đối phương nhận được một lần Liên Động” (giữ nguyên). CH: Resonant Power. Đã bổ sung ảnh chỉ số; không gộp với Spell of the Unown CH.

### 25.12. giratina ch

Nguồn: `bổ sung.rar/giratina ch`, ảnh 194420, 194424, 194427, 194431, 194435, 194440, 194445, 194453. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **226/127/218/182/182/182**, BST **1117**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính God Of Destruction: sau pet Hồn/Rồng khác đầu tiên hành động, bản thân tăng mạnh điểm hành động; đầu lượt đổi ngẫu nhiên một hệ của pet địch thành Hồn 1 lượt. Hiệu quả hoàn cảnh Giratina BC không mất khi xóa mà làm mới thời hạn (tên BC trong ảnh); tự +5% CRIT/DEF/ARM.
- Dragon Wave (Rồng, đơn,100,CRIT): mục tiêu chịu +30% ST Rồng 3 lượt; bạo hoặc kết liễu thì tự +100% bạo và tăng chính xác 1 lượt; +100% ST bạo.
- Ominous Wind (Hồn, Quần thể,50,CRIT, hoàn cảnh, CD3): pet Hồn phe ta +100% uy lực skill và +50% DEF/ARM, toàn phe Cursed Body 3 lượt; buff uy lực/thủ không cộng với hoàn cảnh khác.
- Shadow Sneak (Hồn, đơn,100,CRIT): mục tiêu +30% ST nhận từ Hồn 3 lượt; bạo/kết liễu thì tự Shadow Force 1 lượt; +50% bạo và ST bạo.
- Nộ dự kiến Shadow Force (Hồn, đơn,160,CRIT): tự Shadow Force 1 lượt, +100% bạo/ST bạo.
- Pro Holy Body; Adaptability III. CH: Resonant Power. Hướng: sân Hồn, chuyển hệ địch, hiệp đồng đội Hồn/Rồng.

### 25.13. Guzzlord-Bá chủ

Nguồn: `bổ sung.rar/Guzzlord-Bá chủ`, ảnh 194158, 194202, 194205, 194223, 194227, 194231, 194235, 194257. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **315/159/123/183/183/166**, BST **1129**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Beast Boost (bản thân,0): mỗi lần bị địch tấn công, địch −8% Speed/chính xác 3 lượt, +1 Acid gây độc mất 6% HP tối đa/lượt 5 lượt; khi Guzzwole BC có mặt (tên ảnh) Acid toàn địch không thể xóa.
- Swallow (không hệ, đơn,100,DAM,CD2): mục tiêu có Acid thêm ST dựa 20% HP bản thân; đủ 3 Acid gây ST 200% HP tối đa hiện tại mục tiêu; trúng bay/lặn/đào.
- Gastro Acid (Độc, Quần thể,50,DAM) và Crunch (Ác, đơn,90,DAM): −8% Speed/chính xác 3 lượt, +1 Acid, độc 6% HP tối đa/lượt 5 lượt.
- Nộ dự kiến Wide Guard (Thường, Quần thể,0): khiên toàn thể dựa 45% HP tối đa (ảnh không rõ HP ai).
- Pro Heavy Armor (+30% DEF/ARM, giảm 50% tỉ lệ bị bạo); Thánh Ấn (giảm 50% ST skill Yêu). Hướng: tank tích Acid; cần xác nhận Guzzwole có phải Buzzwole và loại ST 200% HP.

### 25.14. heatran ch

Nguồn: `bổ sung.rar/heatran ch`, ảnh 194640, 194646, 194650, 194654, 194657, 194703, 194711, 194730, 194748, 194755; ảnh đặc tính bổ sung `image(20261127-170155).png`. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **201/127/236/182/182/183**, BST **1111**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Flame Body (Bị), Lv.1: trong chiến đấu, khi Heatran có mặt, mỗi lần pet phe ta thuộc ít nhất một trong hai hệ Lửa hoặc Thép đánh trúng kẻ địch sẽ cộng thêm hiệu quả Thiêu Đốt. Mỗi tầng Thiêu Đốt gây mất 6% HP tối đa mỗi hiệp, giảm 10% DAM và CRIT. Duy trì 5 hiệp, tối đa 5 tầng; ở 5 tầng mất 30% HP tối đa mỗi hiệp và giảm 50% DAM/CRIT (cộng tuyến tính, người dùng đã xác nhận). Trong chiến đấu, bản thân +10% CRIT.
- Ảnh 194640 và 194657 đều Magma Storm giống nhau; 194730 và 194748 đều Battle Armor III giống nhau, không tính là hai kỹ năng khác nhau.
- Fire Spin (Lửa, Quần thể,60,CRIT): Thiêu Đốt 6% HP tối đa/lượt 5 lượt tối đa 5; mỗi tầng +20% ST skill; bạo cao, trúng đang bay.
- Earth Power (Đất, Quần thể,80,CRIT): 60% tỉ lệ giảm 80% Nộ, bạo cao.
- Iron Head (Thép, đơn,100,CRIT): Thiêu Đốt như Fire Spin; 70% Choáng 1 lượt, bạo cao.
- Nộ dự kiến Magma Storm (Lửa, đơn,155,CRIT): nếu cháy thêm Harvest 30% HP tối đa mục tiêu; đủ 4 tầng cháy gây ST 200% HP tối đa hiện tại mục tiêu (không ghi loại của phần 200%).
- Pro Holy Body; Lava Resonance (mỗi lần bị đánh tự +10% Nộ và +10% ARM tối đa 5, không xóa); Battle Armor III (+16% HP tối đa). CH: Resonant Power. Hướng: tích Bỏng, khóa Nộ, dồn ST theo HP. Đã bổ sung đặc tính; còn thiếu ít nhất một Pro nếu 4 ô đã mở.

### 25.15. ho oh ch dynamax

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/ho oh ch dynamax`, ảnh 194949, 194953, 194956, 195000, 195004, 195008, 195015, 195021, 195028, 195033, 195037. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **273/225/127/236/233/212**, BST **1306**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Afterglow: mỗi cuối lượt Ho-Oh CH Dynamax hồi 10% HP tối đa; mở màn hành động liên tục 1 lần. Ảnh gốc ghi Dark Ho-Oh do lỗi dịch tên đã được người dùng xác nhận; hiệu ứng áp dụng cho chính Ho-Oh CH Dynamax, không phải Dark Ho-Oh. Hai pet riêng biệt, không gộp hồ sơ.
- Aeroblast (Bay, đơn,140,DAM): bản thân nhận 33% ST phản đòn (giữ nguyên), luôn trúng; nếu có Tro Hộ Thể thêm 1 đòn 100% uy lực; trúng bay/lặn/đào.
- Safeguard (Thường, Quần thể,0,CD3): toàn phe +35% DAM/CRIT và Tro Hộ Thể giảm nửa mọi ST 2 lượt; bảo vệ toàn phe không tử trận 1 lượt, không xóa.
- Flamethrower (Lửa, đơn,95,DAM): mỗi khi Ho-Oh nhận Tro Hộ Thể đánh dấu toàn địch; địch có dấu thêm Harvest 30% HP tối đa kể cả sau khi Tro hết; dấu mất khi bất tử Ho-Oh kết thúc; trúng bay.
- Nộ dự kiến Sacred Fire (Lửa, đơn,130,DAM): HP mình càng thấp uy lực càng lớn; sau đánh tự Tro Hộ Thể giảm nửa ST 2 lượt.
- Pro Holy Body; Adaptability III; Solar Power III (+15% DAM, cuối lượt mất 6% HP); Phụng Vũ Cửu Thiên X Lv10 (đầu lượt toàn phe +18% Speed/ST skill, giảm 18% ST khắc chế nhận 2 lượt tối đa 2, không xóa).
- Skill phụ Thần Phụng Diễm Hỏa (Lửa, đơn,15,DAM): Harvest 15% HP tối đa, tiếp tục hành động, trúng 4 trạng thái né. CH: Resonant Power. Hướng: cứu đội bất tử, giảm ST, Harvest.

### 25.16. Hoopa bá chủ

Nguồn: `bổ sung.rar/Hoopa bá chủ`, ảnh 195252, 195255, 195259, 195302, 195306, 195310, 195316, 195320. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **158/122/261/145/188/181**, BST **1055**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Magician: vào trận +30% uy lực skill/DEF/ARM 3 lượt, Hyperspace Fury/Attack kích hoạt lại; mỗi lượt gây Hỗn Loạn 1 địch, +5% Speed.
- Psychic (Siêu, Quần thể,65,CRIT): tỉ lệ Hỗn Loạn 2 lượt, bạo cao. Dark Pulse (Ác, đơn,90,CRIT): +100% ST lên CC/debuff, bạo cao. Shadow Force (Hồn, đơn,90,CRIT,CD1): tự Shadow Force 1 lượt.
- Nộ dự kiến Hyperspace Fury (Ác, Quần thể,125,CRIT): xóa buff và Hồn Hộ Vệ toàn địch, khắc hệ ×2 mọi pet, trúng Shadow Force.
- Pro Aura (miễn giảm công/thủ/Speed, +30% bạo, bạo +50% ST); Magic Deity (giảm 50% ST Sâu/Yêu, HP dưới 50% giảm tỉ lệ bị bạo và Cursed Body). Hướng: AOE xóa buff, CC và khắc hệ cưỡng chế.

### 25.17. Hồn Tâm Bá Chủ

Nguồn: `bổ sung.rar/Hồn Tâm Bá Chủ`, ảnh 200058, 200101, 200106, 200110, 200114, 200118, 200126, 200154. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **146/270/139/145/129/192**, BST **1021**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Ingenious Girl: vào trận Bánh răng phòng ngự. Bánh răng tấn công +20% ST, khi bạo +100% ST; phòng ngự giảm 20% ST nhận, đầu mỗi lượt địch mất mọi buff có lợi. Tự +5% DAM/Speed.
- Synchronoise (Siêu, Quần thể,50,DAM): tấn công xuyên/xóa Hồn Hộ Vệ, ×1 lên Ác/Siêu/Thép; phòng ngự giảm 50% Nộ toàn địch.
- Shift Gear (Thường, bản thân,0,CD1): đổi sang tấn công +20% Nộ; nếu đang tấn công đổi sang phòng ngự, khiên 20% HP tối đa; tiếp tục hành động.
- Iron Head (Thép, đơn,100,DAM): tấn công +50% bạo, xuyên/xóa Hồn Hộ Vệ; phòng ngự Choáng 1 lượt và −60% ST gây 2 lượt.
- Nộ dự kiến Fleur Cannon (Yêu, đơn,200,DAM): tấn công +100% bạo, xuyên/xóa Hồn Hộ Vệ, trúng bay/lặn/đào/ẩn hồn; phòng ngự trước đánh tự xóa debuff, khiên 50% HP tối đa.
- Pro Holy Body; Adaptability III. Hướng: đổi trạng thái khống chế/đánh, khóa Nộ. Không gộp với Magearna BC khi chưa xác nhận dạng.

### 25.18. Kartana-Bá chủ

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/Kartana-Bá chủ`, ảnh 200326, 200334, 200338, 200342, 200346, 200350, 200401, 200408, 200415, 200420. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **150/217/133/133/116/183**, BST **932**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Beast Boost: mỗi lần bị đánh +100% Né 1 lượt và tăng Né 3 lượt không xóa; có tỉ lệ bay cao 1 lượt. Khi bay từ Air Slash hoặc bị động, bỏ hạn chế hệ để hưởng buff mọi skill hoàn cảnh.
- Cross Chop (Đánh, đơn,80,DAM): xuyên DEF, trúng bay/lặn/đào. Air Slash (Bay, đơn,95,DAM,CD2): bay 1 lượt; nếu đã bay trước dùng, 50% reset CD, trúng bay. Leaf Blade (Cỏ, đơn,95,DAM): bạo cao; không khắc chế thêm 1 đòn 50% ST.
- Nộ dự kiến Magnet Bomb (Thép, đơn,150,DAM): luôn trúng, đang bay +100% ST, trúng bay/lặn/đào.
- Pro Holy Body; Slash (giảm 50% ST Lửa); Solar Power III (+15% DAM, cuối lượt mất 6% HP); Flash Strike X Lv10 (đầu lượt 50% nhận +80% ST skill 1 lượt). Hướng: né/bay, tận dụng sân nhiều hệ.

### 25.19. lugia ch

Nguồn: `bổ sung.rar/lugia ch`, ảnh 200501, 200505, 200509, 200513, 200516, 200520, 200526, 200532. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **228/136/182/182/200/182**, BST **1110**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Poseidon: khi Lugia có mặt, mọi pet Bay dùng skill không tấn công 100% hành động thêm, +10% Nộ, kéo dài 3 lượt (giữ thời hạn như ảnh); tự +10% CRIT/DEF/ARM/Speed.
- Cosmic Power (Thường, bản thân,0,CD3): +55% CRIT/DEF/ARM 3 lượt, lần đầu tăng CRIT thành 100%. Future Sight (Siêu, đơn,100,CRIT) và Aeroblast (Bay, đơn,100,CRIT): đang bay +100% ST, bạo cao và +50% ST bạo, kết liễu nhận gấp đôi Nộ.
- Nộ dự kiến Hurricane (Bay, Quần thể,120,CRIT): xuyên Hồn Hộ Vệ, sau đánh bay 1 lượt, bạo cao +50% ST bạo, trúng bay, kết liễu gấp đôi Nộ.
- Pro Holy Body; Storm Resonance (+35% ST cùng hệ). CH: Resonant Power. Hướng: hỗ trợ hành động đội Bay.

### 25.20. Lusamine Nihilego bá chủ

Nguồn: `bổ sung.rar/Lusamine Nihilego bá chủ`, ảnh 200646, 200652, 200657, 200700, 200703, 200707, 200710, 200720. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **216/121/208/174/174/174**, BST **1067**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Parasitic: +10% HP; đầu lượt 1 địch ngẫu nhiên nhận 1 tầng Phản Bội (trước hành động trừ HP bằng 20% HP tối đa từ đồng đội ngẫu nhiên của nó), tối đa 2. Beast Boost: pet hắc ám phe ta hành động 50% gắn 1 tầng Phản Bội lên địch ngẫu nhiên; kích hoạt Phản Bội đẩy nhẹ lượt và hồi 10% Nộ pet hắc ám phe ta. Neurotoxin: phe ta miễn độc, mỗi pet hắc ám khác phe ta +20% Speed toàn pet hắc ám.
- Confide (Rồng, đơn,90,CRIT,CD3): tự và mục tiêu −90% ST gây 1 lượt, mục tiêu +50% ST nhận 2 lượt; pet hắc ám phe ta trừ bản thân +40% Nộ.
- Echoed Voice (không hệ, Quần thể,60,CRIT): +1 tầng Echoed Voice, mỗi tầng +50% ST skill này và Trick Room, tối đa 8, vĩnh viễn không xóa; trúng 4 trạng thái né.
- Poison Jab (Độc, đơn,90,CRIT): bạo kích đẩy mạnh lượt 1 pet hắc ám khác phe ta.
- Nộ dự kiến Trick Room (Độc, Quần thể,130): đẩy mạnh lượt và +30% Nộ pet hắc ám khác; AOE Độc, +1 Echoed Voice như trên; +100% ST lên pet không hắc ám; trúng 4 trạng thái né.
- Pro Holy Body; Friend Guard III. Hướng: hỗ trợ phe hắc ám, sát thương tăng tiến AOE. Chưa biết danh sách pet hắc ám và công thức Phản Bội.

### 25.21. Magearna-Bá chủ

Nguồn: `bổ sung.rar/Magearna-Bá chủ`, ảnh 200743, 200746, 200750, 200753, 200757, 200801, 200811, 200837. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **192/166/166/166/166/150**, BST **1006**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Soul-Heart: khi Magearna có mặt, mỗi lần pet phe ta bị đánh, toàn phe +5% Speed/CRIT 5 lượt tối đa 5; đầu lượt copy buff bản thân sang đồng đội khác; +5% Speed.
- Gear Up (Thường, Quần thể,0,CD6): xóa debuff toàn phe, reset CD đồng đội khác; tự +30% DEF/ARM, đồng đội khác +30% DAM/CRIT 3 lượt; reset không có hiệu lực lại đối với pet đã hưởng Gear Up/Z Gear Up trong 3 lượt đầu.
- Sonic Boom (Siêu, Quần thể,50,CRIT,CD3): 50% Hỗn Loạn 2 lượt, ít nhất trúng 1 lần; mục tiêu Thép/Yêu Choáng 1 lượt. Flash Cannon (Thép, đơn,80,CRIT): −60% chính xác 2 lượt.
- Nộ dự kiến Fleur Cannon (Yêu, đơn,130,CRIT): sau đánh nhận hút máu 50% ST, đồng đội khác +50% uy lực 3 lượt.
- Pro Holy Body; Adaptability III. Hướng: sao chép buff, reset CD, hỗ trợ đội. Phân biệt Hồn Tâm BC.

### 25.22. marshadow dynamax

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/marshadow dynamax`, ảnh 200924, 200927, 200931, 200934, 200937, 200941, 200946, 200951, 200958, 201005, 201011. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **194/224/175/194/175/194**, BST **1156**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Technician: bất kỳ pet trên sân dùng chiêu Đánh/Hồn, pet cùng hệ đó phe ta +10% DAM/CRIT 3 lượt; bản thân +5% DAM.
- Spectral Thief (Hồn, đơn,85,DAM,CD1): cướp mọi buff. Counter (Đánh, đơn,80,DAM): nếu bị đánh trong 1 lượt sau dùng, +30% giảm ST, +20% Né, hút máu 50% ST 2 lượt không xóa. Force Palm (Đánh, đơn,80,DAM): nếu không bị đánh trong 1 lượt sau dùng, +35% DAM/+30% bạo 2 lượt không xóa.
- Nộ dự kiến Soul-Stealing 7-Star Strike (Hồn, đơn,160,DAM): cướp mọi buff, xuyên/xóa Hồn Hộ Vệ và khiên.
- Pro Holy Body; Adaptability III; Explosive Force III; Role Play X Lv10 (giảm 30% ST Siêu/Yêu, +15% DAM). Skill phụ Focus Energy (Hồn, đơn,15,DAM): +15% DAM/DEF/ARM 2 lượt không xóa/hút, tiếp tục hành động, trúng 4 trạng thái né. Hướng: cướp buff, hỗ trợ Đánh/Hồn.

### 25.23. melmetal bá chủ dynamax

Nguồn: `bổ sung.rar/melmetal bá chủ dynamax`, ảnh 201045, 201058, 201103, 201108, 201113, 201117, 201126, 201135, 201143, 201148, 201153. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **383/194/149/224/224/203**, BST **1377**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Metal Erosion α: +10% HP; khi pet Thép khác phe ta hành động lần đầu, Melmetal tăng mạnh điểm hành động; đầu trận pet Thép khác +20% HP/DAM/CRIT, mỗi lượt +5% DAM/CRIT tối đa 10. Trước pet Thép khác hành động, Melmetal +10% DAM/Speed; trước địch hành động, phe ta +10% DEF/ARM (không ghi thời hạn). Ký hiệu α là bản ảnh, không suy diễn nhánh còn lại.
- Armor Protection α (đơn,0,CD3): pet phe ta Giáp Nặng giới hạn mỗi lần ST 25% HP tối đa 1 lượt; bản thân Tụ Sáng tới khi hành động xong lượt sau, mỗi lần chịu ST cấp vĩnh viễn +10% DAM/CRIT/Speed cho pet Thép khác phe ta.
- Magnetic Storm α (Điện, Quần thể,50,DAM,CD3): pet Thép phe ta +50% ST skill và 20% giảm ST, khi bản thân chịu ST phản 60% ST vật lý, 3 lượt.
- Double Iron Bash α (Thép, đơn,80,DAM): hai đòn, mỗi đòn kèm Harvest 10% HP tối đa.
- Nộ dự kiến Meltdown α (Thép, đơn,160,DAM): trước đánh tự +100% ST 1 lượt, pet Thép khác phe ta +100% ST skill tới khi một pet Thép khác dùng skill tấn công; trúng 4 trạng thái né.
- Pro Heavy Armor; Adamantium (phe ta miễn Tê liệt, giảm 40% tỉ lệ bị bạo); Reload III (khiên toàn đội 16% HP tối đa chủ sở hữu); Perfect Conductor X Lv10 (pet Thép phe ta +20% ST, giảm 50% ST nhận từ Điện; phạm vi giảm cần xác nhận). Skill phụ Awesome Fist (Thép, đơn,15,DAM): Harvest 15% HP tối đa, tiếp tục hành động, trúng 4 trạng thái né. Hướng: hỗ trợ hệ Thép tương tự Archaludon hệ Rồng.

### 25.24. mesprit ch dynamax

Nguồn: `bổ sung.rar/mesprit ch dynamax`, ảnh 201313, 201327, 201331, 201335, 201339, 201344, 201352, 201358, 201405, 201408, 201412. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **239/140/180/197/214/158**, BST **1128**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Lơ Lửng: khi Mesprit có mặt, đồng minh khác thiếu Nộ có thể tiêu hao 80% HP Mesprit để làm Nộ và dùng tuyệt kỹ; vào trận +100% giới hạn HP, mỗi lượt hồi 15% HP tối đa.
- Nũng Nịu (Yêu, Quần thể,0,CD3): toàn địch −30% DAM/CRIT/uy lực 3 lượt. Phòng Thủ (Thường, Quần thể,0,CD4): khiên toàn đồng minh dựa 50% HP tối đa, tự Hồn Hộ Vệ chặn 1 đòn và +50% DEF/ARM 3 lượt. Thần Lực (Siêu, Quần thể,100,CRIT): tính theo 50% DAM/CRIT mục tiêu, giảm 20% Nộ.
- Nộ dự kiến Món Quà Chia Tay (Siêu, Quần thể,0): toàn địch −50% DAM/CRIT/DEF/ARM, −30% Speed 5 lượt không giải; tự mất 70% HP; trúng bay/lặn/đào.
- Pro Holy Body; Friend Guard III; Sức Mạnh Thần Bí (hồi sinh 1 lần với 50% HP tối đa, không giải trừ); Hộ Thần Bí Ẩn X Lv10 (miễn giảm chỉ số, vào trận +100% Nộ, +20% DEF/ARM, giảm 10% ST không giải).
- Skill phụ Chém Tâm Linh (Siêu, đơn,20,CRIT): xuyên/xóa Hồn Hộ Vệ, ST Thu Hồi 50% HP tối đa địch, tự mất 50% HP. CH: Resonant Power. Hướng: cấp Nộ bằng HP, hỗ trợ và debuff; chưa rõ ST Thu Hồi có đồng nghĩa Harvest.

### 25.25. MetalGarurumon X — Bá Chủ

Nguồn: `bổ sung.rar/MetalGarurumon X`, ảnh 201920, 201928, 201932, 201935, 201938, 201942, 201950, 202001. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **172/210/210/170/170/181**, BST **1113**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Khu Vực ZERO: khi có MetalGarurumon X, tuyết vô hiệu điểm yếu mọi pet Băng trên sân; bản thân và pet Băng +50% ST, giảm 40% ST nhận, hút máu 60% ST, không xóa. Vào trận +50% Nộ, +30% ST skill, giảm 50% ST khắc chế nhận, +30% ST khắc chế gây, mọi skill trúng bay/lặn/đào/chiếc bóng. Tự +20% HP tối đa/DAM/CRIT/Speed trong trận.
- Pháo Sóng Băng (Băng, Nhóm,60,CRIT): xuyên/xóa Hồn Hộ Vệ, đóng băng toàn địch, hai đòn cùng uy lực; +100% ST lên địch không thể đóng băng; thêm ST cắt bằng 20% HP tối đa địch; toàn phe +30% ST khắc chế 2 lượt không cộng dồn.
- Di Chuyển Nhanh (Thép, đơn,80,CRIT): xuyên Hồn Hộ Vệ, hai đòn; mỗi 10% Nộ +10% ST skill tối đa 100%, +50% bạo.
- Garuru Hủy Diệt (không hệ, đơn,90,CRIT): cướp mọi buff và khiên, hai đòn cùng uy lực, +200% chính xác/bạo.
- Nộ dự kiến Hơi Lạnh Địa Ngục (Băng, Nhóm,100,CRIT): xuyên/xóa Hồn Hộ Vệ, đóng băng toàn địch, hai đòn cùng uy lực, phần dựa 20% HP tối đa bản thân xuyên thủ; toàn địch −30% Speed 2 lượt không xóa.
- Pro Holy Body; Berserk III. Cấp BC đã xác nhận; không có Resonant Power ở cấp này. Hệ cơ thể chưa xác nhận. Hướng: sân Băng, nhiều thành phần ST, so sánh Unova Kyurem nhưng không gộp dữ liệu.

### 25.26. mewtwo X CH

Nguồn: `bổ sung.rar/mewtwo X CH`, ảnh 202144, 202147, 202150, 202155, 202159, 202202, 202205, 202209. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **182/210/164/182/164/182**, BST **1084**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Steadfast: +10% DAM, +20% ST bạo; đầu lượt nếu lượt trước không bị đánh +30% Nộ, +75% uy lực/bạo 1 lượt; nếu bị đánh không thêm Nộ, gấp đôi buff uy lực/bạo, cuối lượt 60% tỉ lệ nhận 50% hiệu quả miễn CC và tăng Né 1 lượt không xóa (giữ cách ghi, chưa rõ nghĩa 50%).
- Reversal (Đánh, đơn,90,DAM,CD1): xuyên/xóa Hồn Hộ Vệ, cướp buff, hút 50% ST, +50% ST bạo; nếu lượt trước bị đánh +100% ST skill, hút 100%; ×1 lên Hồn.
- Psystrike (Siêu, đơn,100,DAM): Hỗn Loạn/Choáng, xóa Nộ, thêm 1 đòn 100% uy lực lên địch hỗn loạn/choáng. Light of Ruin (Yêu, đơn,100,DAM): xuyên/xóa Hồn Hộ Vệ, thêm 1 đòn 100% lên toàn địch.
- Nộ dự kiến Focus Punch (Đánh, đơn,150,DAM): xuyên/xóa Hồn Hộ Vệ, cướp buff, +100% chính xác, bạo cao; nếu lượt trước không bị đánh +100% ST skill; trúng bay/lặn/đào.
- Pro Holy Body, Adaptability III. CH: Resonant Power. Hướng: dồn vật lý theo trạng thái bị đánh.

### 25.27. mewtwo Y CH

Nguồn: `bổ sung.rar/mewtwo Y CH`, ảnh 202034, 202038, 202042, 202046, 202050, 202103, 202108, 202125. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **182/163/208/163/182/182**, BST **1080**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Future Sight: khi có Mewtwo Y, đồng đội miễn Ngủ. Có Telepathy thì đánh trúng 4 trạng thái né. Đòn tấn công gắn Pressure 2 lượt; sau bất kỳ pet dùng skill, pet có Pressure chịu Harvest 15% HP tối đa. Tự +10% CRIT, sau mỗi skill +20% Speed 1 lượt.
- Recover (Thường, đơn,0,CD3): hồi HP dựa CRIT bản thân, toàn đồng đội hồi 30% HP, tự giảm 50% ST 3 lượt không cộng dồn; pet được chữa nhận Telepathy (+30% ST, hút 30%, +30% Speed 3 lượt).
- Spirit Flash (Siêu, Quần thể,65,CRIT), Psycho Cut (Đánh, đơn,110,CRIT): bạo cao, bạo +100% ST.
- Nộ dự kiến Psystrike (Siêu, Quần thể,130,CRIT): xuyên/xóa mọi Hồn Hộ Vệ, bạo cao và +100% ST khi bạo.
- Pro Holy Body, Adaptability III. CH: Resonant Power. Hướng: Pressure Harvest kích hoạt theo hành động, hỗ trợ hồi và chống Ngủ.

### 25.28. nihilego ch dynamax

Nguồn: `bổ sung.rar/nihilego ch dynamax`, ảnh 202239, 202247, 202253, 202257, 202302, 202306, 202311, 202316, 202323, 202328, 202332. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **246/137/212/197/217/204**, BST **1213**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Beast Boost: sau pet Độc khác đầu tiên hành động, tự đẩy mạnh điểm hành động; khi có Nihilego, Độc Mạnh địch không giải; mỗi lần pet Độc đồng minh tấn công tự +20% DAM/CRIT 5 lượt tối đa 5, không giải/hút; đồng minh Độc +30% giảm ST; tự +20% CRIT.
- Venom Drench (Độc, Quần thể,0,hoàn cảnh,CD3): đồng minh Độc +100% uy lực, +50% DEF/ARM, mỗi đòn +40% bạo/ST bạo, 3 lượt; uy lực/thủ không cộng sân khác. Toàn đồng minh Venom Drench 2 lượt không giải, địch đánh họ dính Độc Mạnh, −30% DAM/CRIT, −20% Speed 3 lượt; đồng minh Độc khác tăng mạnh điểm hành động, nhận 50% Nộ và tăng vĩnh viễn 20% Speed (đối tượng theo câu ảnh cần xác nhận).
- Power Gem (Nham, Quần thể,65,CRIT): −45% DEF/ARM 5 lượt, +90% ST lên CC/debuff, Độc Mạnh 9% HP tối đa/lượt 5 lượt.
- Venoshock (Độc, đơn,65,CRIT): độc, cấm hút/hồi HP 5 lượt, +90% ST lên CC/debuff, Độc Mạnh 9%/lượt 5 lượt; +50% ST nếu đã Độc Mạnh.
- Nộ dự kiến Head Smash (Nham, đơn,130,CRIT): 70% Choáng, cướp 30% Speed, +90% ST lên CC/debuff, Độc Mạnh 9%/lượt 5 lượt.
- Pro Holy Body; Levitate; Thân Thể Độc Ăn Mòn (+30% ST skill Độc); Ý Chí Ăn Mòn Độc Hại X Lv10 (đồng minh Độc +20% ST, giảm 50% ST hiệu quả nhận; vào trận đồng minh sức tấn công cao nhất +24% CRIT/+15% Speed).
- Skill phụ Bom nọc độc (Độc, đơn,15,CRIT): xuyên/xóa Hồn Hộ Vệ, ST Thu Hồi 20% HP tối đa mục tiêu, tiếp tục hành động, trúng 4 trạng thái né. CH: Resonant Power. Hướng: sân Độc, debuff và chống hồi.

### 25.29. Overlord Aerodactyl

Nguồn: `bổ sung.rar/Overlord Aerodactyl`, ảnh 202415, 202420, 202424, 202427, 202431, 202434, 202443, 202449. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **190/156/139/174/156/174**, BST **989**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Ancient Bone Dragon: vào trận 1 Fossil Barrier, mỗi lượt làm mới sau tấn công. Mỗi pet hệ Aerodactyl đồng minh (nhãn riêng trong bị động) cấp mọi pet hệ này +20% HP tối đa/DEF/ARM đầu trận không xóa. Barrier giảm 99% ST lần đầu, +30% DAM/+50% ST skill; mất khi bị đánh, tự +35% Speed/Bền 1 lượt. Trong trận +5% DAM/Speed, skill cận chiến +50% ST.
- Wing Attack (Bay, đơn,100,DAM): luôn trúng, toàn phe +25% CRIT/ARM/DAM/DEF 1 lượt; có Barrier thêm ST 20% HP tối đa bản thân xuyên DEF, trúng bay.
- Phantom Force (Hồn, đơn,90,DAM): bạo cực cao, có Barrier thêm đòn DAM 30% uy lực xuyên DEF, trúng Shadow Force.
- Hyper Beam (không hệ, đơn,120,DAM): xóa mọi buff phe địch, ST dựa 20% HP tối đa mình; tự −30% DAM 2 lượt không cộng; 60% +40% Speed 1 lượt.
- Nộ dự kiến Fossil Explosion (Nham, đơn,160, 2×30): xuyên/xóa Hồn Hộ Vệ, DAM dựa 30% HP tối đa bản thân xuyên DEF, bạo cao; có Barrier thêm 2 đòn phun nham toàn địch; trúng bay/lặn/đào.
- Pro Safeguard; Adaptability III. Hướng: giảm ST lần đầu, đội Aerodactyl; cần định nghĩa nhóm pet hệ Aerodactyl.

### 25.30. Overlord Armor Mewtwo

Nguồn: `bổ sung.rar/Overlord Armor Mewtwo`, ảnh 202521, 202526, 202531, 202535, 202539, 202543, 202546, 202551. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **174/157/200/157/174/174**, BST **1036**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Combat Armor: đầu lượt đầu mỗi pet Siêu/Thép trên sân cấp Mewtwo thiết giáp +12% uy lực skill không hệ, giảm 15% ST khắc chế, cộng dồn không xóa. Miễn CC/giảm CRIT. Mở trận +20% CRIT/DEF/ARM vĩnh viễn và Overload 3 lượt không xóa. Overload: +30% Speed/bạo/ST bạo, trúng 4 trạng thái né, ít nhất ×1 khắc chế; sau bất kỳ pet dùng skill tự +10% Nộ (phạm vi thời gian theo mô tả Overload).
- Infinite Spirit (không hệ, đơn,100,CRIT): cướp buff trước đánh, sau đánh +10% CRIT 2 lượt tối đa 2 không xóa; có Overload +150% uy lực.
- Disillusionment (Đánh, đơn,100,CRIT): xuyên/xóa Hồn Hộ Vệ, hút 40% ST, +50% bạo/ST bạo. Mega Confusion (Siêu, đơn,100,CRIT): xuyên/xóa khiên, +50% bạo, kết liễu hành động thêm ngay.
- Nộ dự kiến Exploded Power (không hệ, đơn,180,CRIT): xuyên/xóa Hồn Hộ Vệ/khiên/buff, +50% bạo; sau đánh lặp bị động +20% CRIT/DEF/ARM vĩnh viễn và Overload 3 lượt.
- Pro Holy Body, Adaptability III. Hướng: dồn đặc công, Nộ nhanh theo hành động và Overload.

### 25.31. Overlord Charizard X

Nguồn: `bổ sung.rar/Overlord Charizard X`, ảnh 211733, 211736, 211740, 211744, 211747, 211753, 211759, 211802. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **120/127/192/111/127/159**, BST **836**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Tough Claws: bất kỳ pet gục hoặc bản thân dùng Dragon Claw thì reset CD bản thân; +5% CRIT.
- Dragon Claw (Rồng, đơn,80,CRIT). Fly (Bay, Quần thể,45,CRIT,CD2): bay 1 lượt, trúng bay. Flamethrower (Lửa, Quần thể,40,CRIT): thêm ST 100% lên mục tiêu chọn, +1 Bỏng 6% HP tối đa/lượt 5 lượt tối đa 5.
- Nộ dự kiến Flare Blitz (Lửa, Quần thể,65,CRIT): Bỏng tương tự, thêm ST 100% lên mục tiêu chọn.
- Pro Smart III (+16% CRIT, miễn giảm CRIT); Berserk III (HP dưới 50% +40% ST skill). Hướng: AOE Bỏng, reset CD.

### 25.32. Overlord Cresselia

Nguồn: `bổ sung.rar/Overlord Cresselia`, ảnh 202701, 202704, 202707, 202710, 202726, 202730, 202734, 202741, 202800, 202808. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **208/133/150/166/183/141**, BST **981**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Levitate: HP dưới 50% +30% Né và hiệu quả hồi 2 lượt; mỗi lần pet phe ta né, tự +10% lực tấn công 2 lượt; mở màn toàn phe miễn mọi hiệu quả bất lợi 1 lượt.
- Moonlight (Yêu, Quần thể,0,CD1): tự hồi 50% HP tối đa, đồng đội khác 25%; mỗi tầng debuff mục tiêu +15% hiệu quả trị liệu. Magic Coat (Quần thể,0,CD3): xóa debuff phe ta, +30% Bền/+10% Né, phản xạ debuff địch 2 lượt không xóa. Moonblast (Yêu, đơn,80,CRIT): dựa 80% DAM/CRIT mục tiêu, −30% chính xác 3 lượt không xóa.
- Nộ dự kiến Lunar Dance (Quần thể,0): xóa debuff phe ta, hồi 50% HP tối đa và đầy Nộ đồng đội khác, +20% DAM/CRIT 1 lượt.
- Pro Safeguard, Friend Guard III, Reload III, Fantastic Dream X Lv10 (sau dùng skill buff toàn pet +35% Bền, giảm 24% ST khắc chế nhận 2 lượt không cộng/xóa). Hướng: hồi máu, giải debuff, cấp Nộ.

### 25.33. Overlord Crystal Onix

Nguồn: `bổ sung.rar/Overlord Crystal Onix`, ảnh 211526, 211621, 211626, 211630, 211633, 211636, 211648, 211707. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **153/187/82/318/196/159**, BST **1095**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Crystal Body: Phòng Thủ Thạch Anh vào sân cấp đồng đội khác phòng ngự dựa 30% DEF/ARM bản thân 3 lượt không xóa. ST dựa DEF bản thân xuyên thủ. Bị đánh +50% Speed, xóa CC bản thân 1 lượt CD3; pet phe ta bị đánh thì toàn phe +2% DEF/ARM không xóa; tự +10% HP tối đa, giảm nửa ST Thép/Đánh; toàn phe miễn giảm DEF.
- Icicle Crash (Băng, đơn,80,DAM,CD2): dựa 80% DEF/ARM, toàn phe +50% ST skill 1 lượt, tự lặn 1 lượt, trúng bay. Sand Tomb (Đất, Quần thể,40,DAM,CD3): tự +50% DEF/ARM; xóa/cấm bay, Cát Chảy địch −50% Speed/Bền, +30% ST nhận, 3 lượt không xóa. Heavy Slam (Thép, đơn,90,DAM): dựa 80% DEF/ARM, khiên phe ta 30% HP tối đa bản thân, toàn phe +30% Nộ.
- Nộ dự kiến Crystal Critical (Nham, đơn,160,DAM): dựa 80% DEF/ARM, địch Cát Chảy bị xóa Hồn Hộ Vệ và thêm đòn DAM cùng uy lực; làm mới Phòng Thủ Thạch Anh đồng đội khác.
- Pro Focus Light III (Spotlight 3 lượt); Heavy Armor. Hướng: tanker xuyên thủ theo thủ, cấp khiên/Nộ.

### 25.34. Overlord Dark Ho-Oh

Nguồn: `bổ sung.rar/Overlord Dark Ho-Oh`, ảnh 211829, 211832, 211836, 211840, 211845, 211850, 211901, 211910. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **224/184/104/194/192/174**, BST **1072**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Chôn Vùi-Tái Sinh: đầu lượt toàn địch +1 Hắc Viêm, cháy 6% HP tối đa/lượt 5 lượt tối đa 5, không xóa/không bị miễn debuff hay giảm buff; cuối lượt toàn địch Harvest 10% HP tối đa. Bị đánh hồi toàn phe 30% HP tối đa và tự đẩy mạnh lượt CD5. +5% DAM/Speed, miễn Harvest; giảm 30% ST, đang bay +100% uy lực skill.
- Dark Assault (Bay, Quần thể,50,DAM,CD3): +1 Hắc Viêm, xóa CC phe ta, toàn phe +30% CRIT/DAM, +20% Speed (gấp đôi pet hắc ám), giảm 50% ST khắc chế nhận 1 lượt không xóa; tự bay.
- Dark Dance (Ác, đơn,100,DAM): cướp buff, +1 Hắc Viêm, Choáng 1 lượt, +50% bạo/ST bạo, trúng Shadow Force.
- Blue Flame (Lửa, Quần thể,60,DAM,CD3): +1 Hắc Viêm, %HP hiện tại mục tiêu càng cao uy lực càng lớn; vào trận thêm Blue Flame-Nổ: xóa mọi buff, kích nổ Hắc Viêm toàn địch, mỗi tầng 30 uy lực DAM không hệ xuyên thủ; luôn trúng, trúng 4 trạng thái né.
- Nộ dự kiến Dark Inferno (Lửa, đơn,130,DAM): xuyên/xóa Hồn Hộ Vệ, +1 Hắc Viêm, +50% bạo, luôn ×2 với pet không hắc ám, pet hắc ám chịu Harvest 30% HP tối đa, tự bay, trúng 4 trạng thái né.
- Pro Holy Body; Adaptability III. Hướng: đội hắc ám, miễn Harvest, DOT/AOE; phân biệt Ho-Oh CH Dynamax ở trên.

### 25.35. Overlord Earth Devil

Nguồn: `bổ sung.rar/Overlord Earth Devil`, ảnh 212134, 212149, 212154, 212157, 212202, 212206, 212225, 212230. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **226/165/130/192/192/174**, BST **1079**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Ancient Totem: mở trận toàn địch 1 Wither, mỗi tầng −5% DEF/ARM/Né/Bền, +5% ST nhận, cuối lượt mất 5% HP tối đa, 7 lượt tối đa 7 không xóa; tự +10% DAM/bạo.
- Final Devouring (Lửa, đơn,100,DAM,CD4): cướp buff/Hồn Hộ Vệ/khiên, trước đánh +2 Wither, sau đánh đầy Nộ và hành động thêm. Cleft Earth (Đất, Quần thể,60,DAM): trước đánh +1 Wither toàn địch, xóa/vô hiệu vĩnh viễn giảm ST Lửa của Primordial Sea. Cut Off (không hệ, đơn,100,DAM): trước đánh +2 Wither, mỗi 10% Nộ +25% ST tối đa 250%; kết liễu thêm lượt.
- Nộ dự kiến Gaia Volcano (Lửa, Quần thể,120,DAM): dựa DAM và 25% HP tối đa mình, phần HP xuyên thủ, bạo cao; trước đánh +3 Wither toàn địch, kết liễu đầy Nộ; trúng 4 trạng thái né.
- Pro Heavy Armor; Adaptability III. Hướng: tích Wither, chống sân biển, dồn Nộ và kết liễu.

### 25.36. Overlord Genesect

Nguồn: `bổ sung.rar/Overlord Genesect`, ảnh 212350, 212354, 212357, 212401, 212405, 212418, 212426, 212430. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **174/192/192/174/174/174**, BST **1080**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Download: mỗi pet Sâu phe ta sau đánh tự +10% DAM/CRIT 5 lượt tối đa 5 không xóa/hút; pet Sâu phe ta giảm 20% ST; sân Genesect bị xóa thì làm mới thời hạn; sau pet Sâu/Ác đầu tiên hành động tự đẩy mạnh điểm hành động.
- Magnet Bomb (Thép, đơn,70): cướp buff, hai đòn DAM và CRIT cùng uy lực, toàn đồng đội +50% chính xác và Hồn Hộ Vệ 1 đòn. Signal Beam (Sâu, Quần thể,0,hoàn cảnh,CD3): 3 lượt mỗi pet Sâu phe ta dùng skill 100% gây ST toàn địch dựa (DAM+CRIT)×50% bản thân, không xóa; pet Sâu phe ta +100% uy lực, +50% DEF/ARM, giảm 30% ST khắc chế nhận 3 lượt; uy lực/thủ không cộng sân khác.
- X-Scissor (Sâu, đơn,70): cướp buff, DAM+CRIT cùng uy lực, toàn đội +50% bạo, trúng 4 trạng thái né. Nộ dự kiến Techno Blast (Thường, đơn,110): cướp buff, DAM+CRIT cùng uy lực, kết liễu đầy Nộ, trúng 4 trạng thái né.
- Pro Holy Body; Swarm III (HP dưới 50% +50% ST Sâu). Hướng: sân Sâu, đòn kép và buff đội.

### 25.37. Overlord Greninja

Nguồn: `bổ sung.rar/Overlord Greninja`, ảnh 212456, 212500, 212505, 212510, 212515, 212526, 212534, 212546. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **120/111/159/111/127/199**, BST **827**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Battle Bond: bất kỳ pet dùng skill Nước, Ash Greninja +20% Speed/CRIT 3 lượt; bất kỳ pet gục thì lần hành động sau có thêm 1 lượt liên tục, không cộng với hiệu ứng lượt liên tục khác; tự +5% CRIT.
- Water Shuriken (Nước, đơn,80,CRIT): khiêu khích 3 lượt chỉ dùng skill tấn công; nếu đã khiêu khích thêm Tụt Máu cấm hút/hồi 3 lượt. Mat Block (Đánh, Quần thể,0,CD3): tiêu toàn Nộ, tự giải debuff, hồi HP dựa CRIT; toàn phe Hồn Hộ Vệ chặn 20 lần tấn công 1 lượt (ảnh ghi 20). Immaterial Slash (Ác, đơn,80,CRIT): Tụt Máu cấm hút/hồi 3 lượt; nếu đã Tụt Máu thì thêm khiêu khích 3 lượt.
- Nộ dự kiến Gold Shuriken (Nước, đơn,160,CRIT): xóa buff; mục tiêu Tụt Máu và Khiêu Khích mỗi điều kiện thêm Harvest bằng “00% HP tối đa” (ảnh ghi 00%, thiếu trị số có nghĩa, không suy diễn).
- Pro Speed Boost III (đầu lượt +12% Speed 3 lượt tối đa 3); Adaptability III. Hướng: phòng thủ 20 lần, chống hồi, khóa skill hỗ trợ; cần xác nhận con số Harvest.

### 25.38. Overlord Groudon

Nguồn: `bổ sung.rar/Overlord Groudon`, ảnh 212633, 212637, 212641, 212645, 212649, 212658, 212702, 212722. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **225/164/129/190/190/174**, BST **1072**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Drought: sau pet Lửa/Đất khác đầu tiên hành động tự đẩy mạnh lượt; đầu trận địch ngẫu nhiên +1 Fierce Flame; sân bị xóa thì làm mới; tự giảm 5% ST. Fierce Flame: mất 6% HP tối đa/lượt, lan 1 tầng sang địch khác, 1 lượt tối đa 5.
- Earth Power (Đất, Quần thể,60,DAM): 40% −30% DEF/ARM, +30% ST Lửa/Đất nhận 3 lượt, trúng đào. Desolate Land (Lửa, Quần thể,0,hoàn cảnh): nắng 5 lượt, ST Nước nhận toàn phe giảm mạnh; pet Đất/Lửa +100% uy lực và +50% DEF/ARM, 25% gắn 1 Fierce Flame, gấp đôi tỉ lệ trúng Fierce Flame nếu địch cháy; uy lực/thủ không cộng sân khác.
- Eruption (Lửa, Quần thể,60,DAM): bạo cao, địch có Fierce Flame thêm 1 tầng cháy. Nộ dự kiến Precipice Blades (Đất, đơn,160,DAM): dựa 30% HP bản thân, luôn trúng, ít nhất ×1, bạo thì hồi 30% HP toàn pet Lửa phe ta.
- Pro Rock Armor III (khiên 25% HP bản thân đầu trận theo ảnh này; khác ảnh Archaludon 15%); Adaptability III. Hướng: sân Lửa/Đất.

### 25.39. Overlord Jirachi

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/Overlord Jirachi`, ảnh 212746, 212756, 212800, 212804, 212808, 212811, 212814, 212818. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **200/174/174/174/174/157**, BST **1053**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Sao Ước: bất kỳ pet gục tự +50% Nộ; toàn phe khiên 20% HP bản thân và +20% DAM/CRIT 2 lượt; toàn phe miễn Harvest tới sau 1 lần chịu tấn công.
- Hoán Đổi Sao Hồn (Siêu, đơn,0,CD3): cướp 20% Speed và miễn ST mục tiêu, chuyển thành buff tương ứng toàn phe 3 lượt không xóa, trúng 4 trạng thái né. Healing Wish (Thường, Quần thể,0,CD3): khiên 25% HP bản thân, toàn phe +20% Nộ, miễn Harvest tới sau 1 lần chịu đánh. Swift (Thường, đơn,80,CRIT): +25% Nộ.
- Nộ dự kiến Doom Desire (Thép, Quần thể,100,CRIT): xóa toàn Nộ địch, trúng 4 trạng thái né.
- Pro Safeguard; Stamina III. Hướng: khắc Harvest, cấp khiên/Nộ.

### 25.40. Overlord Keldeo

Nguồn: `bổ sung.rar/Overlord Keldeo`, ảnh 212849, 212853, 212857, 212901, 212904, 212909, 212914, 212925. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **148/84/217/152/152/174**, BST **927**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Impartial: bất kỳ pet dùng skill Nước/Đánh, Keldeo +20% Nộ, +20% uy lực 3 lượt không cộng; nếu địch dùng thì đánh dấu, nếu đồng minh dùng thì người dùng +20% Nộ/+20% uy lực 3 lượt. Tự +5% CRIT.
- Liquidation (Nước, đơn,80,CRIT): dấu 3 lượt không xóa (30% ST mục tiêu gây dội vào chính nó; skill phát động khi tử trận bị phong ấn hết trận); nếu đã dấu −30% Nộ. Helping (Đánh, đơn,0,CD3): giải debuff mình và 1 đồng đội khác, hồi dựa CRIT Keldeo, sao chép buff hai bên cho nhau (ảnh diễn đạt “dán hiệu quả có lợi của cả hai lên bản thân đối phương”), cả hai Hồn Hộ Vệ chặn 1 đòn 3 lượt.
- Secret Sword (Đánh, đơn,80,CRIT): Tụt Máu và dấu 3 lượt không xóa, phản 30% ST mục tiêu tự gây; luôn trúng, +50% ST lên Tụ Sáng, +50% lên đã dấu. Nộ dự kiến Sacred Sword (Đánh, đơn,165,CRIT): thêm ST 20% HP tối đa mục tiêu và pet bị dấu xung quanh.
- Pro Holy Body; Sacrifice III (gục, đồng đội còn lại +50% DAM/CRIT/DEF/ARM và +30% Speed). Hướng: đội Nước/Đánh, phản sát thương tự gây, phong ấn hậu tử.

### 25.41. Overlord Kyogre

Nguồn: `bổ sung.rar/Overlord Kyogre`, ảnh 213017, 213022, 213028, 213032, 213037, 213108, 213117, 213138. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **226/130/165/192/192/174**, BST **1079**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Water Overlord: +5% CRIT/ARM; pet Băng/Nước khác đầu tiên hành động thì tự đẩy mạnh lượt. Sân Kyogre bị xóa thì làm mới CD. Mỗi lần bị đánh hồi toàn pet Nước phe ta 5% HP tối đa và toàn thể nhận 1 Water Overlord; mỗi tầng giảm 10% ST nhận, tối đa 5, 3 lượt.
- Ice Beam (Băng, đơn,80,CRIT): mục tiêu −60% Speed tới trước lượt Kyogre kế. Primordial Sea (Nước, Quần thể,0,hoàn cảnh): mưa 5 lượt giảm mạnh ST Lửa nhận toàn phe; pet Băng/Nước phe ta +100% uy lực/+50% DEF/ARM, không cộng sân khác; tự nhận Tụ Sáng IV; nếu đã Tụ Sáng thì nhận 4 lượt Tụ Sáng và khiên 10% HP bản thân.
- Water (Nước, Quần thể,70,CRIT): pet Nước phe ta hồi 10% HP tối đa mỗi lượt vĩnh viễn. Nộ dự kiến Origin Pulse (Nước, đơn,160,CRIT): dựa 20% HP tối đa bản thân, luôn trúng, bạo cao, ít nhất ×1; bạo hồi toàn pet Nước 50% HP; có Water Overlord +50% ST.
- Pro Friend Guard III; Focus Light III (Spotlight 3 lượt). Hướng: sân Băng/Nước, hồi phục, tank.

### 25.42. Overlord Latias

Nguồn: `bổ sung.rar/Overlord Latias`, ảnh 213225, 213228, 213232, 213235, 213239, 213243, 213249, 213253. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **147/122/147/139/157/217**, BST **929**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Eon Red: mở màn pet Rồng/Siêu phe ta +30% DEF/ARM 4 lượt; có Latios BC kích hoạt toàn phe +100% uy lực/+50% DEF/ARM 3 lượt, không cộng sân khác; đầu lượt làm mới Eon Red khi Latios BC sống.
- Dragon Breath (Rồng, đơn,90,CRIT): trúng Shadow Force; có Latios BC còn sống +100% uy lực. Healing Wish (Siêu, đơn,0): giải debuff 1 đồng đội ngẫu nhiên ngoài Latias/Latios, hồi dựa CRIT, Hồn Hộ Vệ 1 đòn 3 lượt; thêm hiệu lực cho cả Latias và Latios BC. Mist Ball (Siêu, đơn,90,CRIT): trước đánh −30% ARM/DEF phe địch 3 lượt, trúng bay/lặn/đào.
- Nộ dự kiến High-Speed Wing (Rồng, đơn,150,CRIT): Harvest 50% HP tối đa lên pet từng bị Latias hoặc Latios BC đánh.
- Pro Safeguard; Friend Guard III. Hướng: cặp Latios, buff sân và Harvest.

### 25.43. Overlord Latios

Nguồn: `bổ sung.rar/Overlord Latios`, ảnh 213318, 213324, 213328, 213332, 213336, 213340, 213344, 213347. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **130/122/174/122/139/217**, BST **904**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Eon Blue: vào trận pet Rồng/Siêu phe ta +30% DAM/CRIT 4 lượt; có Latias BC thì Eon Blue không xóa, toàn phe miễn CC, nếu tử trận khi chịu đòn đầu hồi sinh 1 lần 10% HP tối đa (mất hiệu lực sau 1 lần bị đánh), 3 lượt; đầu lượt làm mới khi Latias BC sống.
- Luster Purge (Siêu, Quần thể,60,CRIT): HP mình càng thấp uy lực càng cao, trúng bay/lặn/đào. Power Split (Siêu, đơn,0): 1 đồng đội ngẫu nhiên ngoài Latias/Latios +35% DAM/CRIT/Nộ 3 lượt, thêm hiệu lực cho Latias và Latios BC. Dragon Pulse (Rồng, đơn,90,CRIT): thêm ST xuyên thủ dựa 50% Speed bản thân, 90% Hỗn Loạn phe địch 2 lượt.
- Nộ dự kiến Dragon Ship (Rồng, đơn,150,CRIT): HP mình càng thấp uy lực càng lớn.
- Pro Safeguard; Friend Guard III. Hướng: cặp Latias, buff công và miễn CC/hồi sinh có điều kiện.

### 25.44. Overlord Lunala

Nguồn: `bổ sung.rar/Overlord Lunala`, ảnh 205113, 213449, 213453, 213458, 213501, 213504, 213507, 213514, 213519, 213527, 213532. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **166/150/192/150/166/166**, BST **990**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Ảnh 205113 không thuộc hồ sơ Pokémon (ảnh giao diện game khác); loại khỏi dữ liệu kỹ năng, giữ nguồn.
- Đặc tính Shadow Shield: +5% CRIT, 2 lượt đầu giảm 50% ST, sau đó vĩnh viễn 25% giảm ST không xóa; có Solgaleo BC thì mỗi đầu lượt +50% DEF/ARM toàn đội 3 lượt, không cộng sân khác.
- Acid (Độc, Quần thể,50,CRIT): Toxic 6% HP tối đa/lượt 5 lượt, thêm đòn 50% uy lực nếu đang Toxic, có Solgaleo BC tăng bonus thành 100%. Dark Pulse (Ác, đơn,80,CRIT): 65% Choáng 1 lượt, có Solgaleo BC thêm 1 mục tiêu. Shadow Ball (Hồn, đơn,80,CRIT): xuyên/xóa Hồn Hộ Vệ, ×1 lên Thường, có Solgaleo BC +100% bạo.
- Nộ dự kiến Moongeist Beam (Hồn, đơn,160,CRIT): xuyên/xóa Hồn Hộ Vệ, bạo cao, +50% ST lên CC/debuff, ×1 lên Thường, có Solgaleo BC Choáng trước ST.
- Pro Smart III; Dẫn Trăng (giảm 50% ST Hồn); Explosive Force III; Closed Moon X Lv10 (vào trận mình và Solgaleo BC +15% CRIT/DAM, Solgaleo +30% ST skill). Hướng: cặp Solgaleo.

### 25.45. Overlord Master of Illusions

Nguồn: `bổ sung.rar/Overlord Master of Illusions`, ảnh 213601, 213605, 213610, 213614, 213617, 213622, 213629, 213637. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **174/208/208/174/174/174**, BST **1112**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Mirage Overlord: Mirage Master +30% Né/ST khắc chế; có Zoroark đồng minh, đầu trận toàn đội +30% ST khắc chế/DEF/ARM; khi Zoroark sống tự thêm +30% Né/ST khắc chế. Mỗi lần đánh +1 Ảo Ảnh (+6% ST skill/Speed), tối đa 5 không xóa; +5% Speed.
- Night Charge (Ác, đơn,65,CD2): CRIT+DAM cùng uy lực, +30% CRIT/DAM 2 lượt, 40% thêm lượt, trúng 4 trạng thái né. Foul Play (Siêu, đơn,85): −25% ARM/DEF, CRIT+DAM cùng uy lực, 70% Hỗn Loạn. Nightclaw (Đánh, đơn,75): CRIT+DAM, mỗi lần dùng +50% uy lực 3 lượt tối đa 3, Tụt Máu cấm hút/hồi 3 lượt.
- Nộ dự kiến Night Unison (Ác, đơn,105): xuyên Hồn Hộ Vệ, xóa buff, CRIT+DAM cùng uy lực, xuyên DEF, ×2 mọi pet, trúng 4 trạng thái né.
- Pro Holy Body; Berserk III. Hướng: cặp Zoroark, đòn kép, tăng tiến.

### 25.46. Overlord Ocean Devil

Nguồn: `bổ sung.rar/Overlord Ocean Devil`, ảnh 213702, 213706, 213709, 213713, 213716, 213721, 213734, 213751. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **226/130/165/192/192/174**, BST **1079**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Ancient Totem: mở màn +1 Năng Lượng, mỗi tầng +5% DEF/ARM/Né/Bền/ST gây, cuối lượt hồi 5% HP tối đa, 7 lượt tối đa 7 không xóa; tự +10% CRIT/bạo.
- Crushing (Nước, đơn,100,CRIT,CD4): cướp buff/Hồn Hộ Vệ/khiên; trước đánh +2 Năng Lượng, sau đánh đầy Nộ và hành động thêm. Terrifying Waves (Băng, Quần thể,60,CRIT): trước đánh +2 Năng Lượng, xóa/vô hiệu vĩnh viễn giảm ST Nước của Desolate Land. Double Splash (không hệ, đơn,100,CRIT): trước đánh +2 Năng Lượng, mỗi 10% Nộ +25% ST tối đa 250%, kết liễu thêm lượt.
- Nộ dự kiến Destroy Tsunami (Nước, Quần thể,120,CRIT): dựa CRIT và 25% HP tối đa mình, phần HP xuyên thủ, bạo cao, trước đánh +3 Năng Lượng, kết liễu đầy Nộ, trúng 4 trạng thái né.
- Pro Friend Guard III; Focus Light III. Hướng: cặp đối trọng Earth Devil, chống sân nắng.

### 25.47. Overlord Primal Dialga

**Đột phá:** Không có, theo xác nhận của người dùng; phân biệt với Dialga CH.

Nguồn: `bổ sung.rar/Overlord Primal Dialga`, ảnh 213815, 213822, 213826, 213830, 213837, 213841, 213855, 213859. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **136/164/206/164/135/176**, BST **981**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Star's Halt: Pressure đầu lượt toàn địch −15% ST skill tối đa 3 không xóa. Star's Halt: mỗi đầu lượt 50% cơ hội riêng cho từng hiệu ứng +50% ST, +50% ST khắc chế, 30% giảm ST, miễn CC, 2 lượt tối đa 2. Chi Phối: vào trận mọi pet khác cả hai phe Stagnation Period không xóa, đầu trận bản thân có tỉ lệ tăng nhẹ điểm hành động. Mỗi pet có Stagnation hành động, Dialga +10% Nộ, +10% CRIT và tăng Speed (không ghi số), tối đa 5 không xóa. Tự +10% CRIT.
- Dark Explosion (Thép, đơn,100,CRIT): xuyên/xóa Hồn Hộ Vệ, +20% chính xác 2 lượt tối đa 2. Dark Frost (Băng, đơn,90,CRIT): tự +30% ST khắc chế 1 lượt, 70% đóng băng, thêm 50% ST lên pet chưa đóng băng, trúng bay. Dark Flame (Lửa, Quần thể,55,CRIT): xuyên/xóa Hồn Hộ Vệ, hai đòn cùng uy lực (đòn 2 50% trúng), ×1 lên Rồng, mỗi 10% Nộ +5% ST skill tối đa 50%, kết liễu đầy Nộ.
- Nộ dự kiến Dark-Macros Roar (Rồng, Quần thể,60,CRIT): xuyên/xóa Hồn Hộ Vệ, cướp buff, hai đòn cùng uy lực (đòn 2 50% trúng), ×2 mọi pet trừ hắc ám, trúng 4 trạng thái né.
- Pro Smart III; God of Time (giảm 40% ST Yêu nhận, đầu lượt 50% cơ hội +40% chính xác 1 lượt). Hướng: giảm ST toàn địch, tích Nộ theo lượt.

### 25.48. Overlord Reshiram

Nguồn: `bổ sung.rar/Overlord Reshiram`, ảnh 213930, 213933, 213936, 213940, 213943, 213946, 213951, 213956. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **150/133/217/116/133/183**, BST **932**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Turboblaze: +5% CRIT/Speed; đầu lượt đốt toàn địch, xóa đào/lặn, pet Lửa phe ta +25% DEF/ARM và +50% sức mạnh skill 3 lượt, cộng với sân; có Zekrom BC áp dụng toàn phe.
- Dragon Rage (Rồng, Quần thể,60,CRIT): mỗi địch +10% Nộ bản thân; có Zekrom BC gấp đôi ST và Nộ, sau đánh +1 Nhiệt Độ Cao 2 lượt tối đa 2.
- Fusion Flare (Lửa, Quần thể,50,CRIT): gấp đôi ST khắc chế lên Lửa/Nham/Nước/Rồng; giảm 1% ST khắc chế mục tiêu gây 50 lượt, nếu từng trúng Fusion Flare/Bolt +2% ST nhận; sau đánh +100 tầng Nhiệt Độ Cao 2 lượt tối đa 2 (giữ nguyên số bất thường trong ảnh, chưa xác nhận).
- Heat Wave (Lửa, đơn,95,CRIT): gấp đôi ST khắc chế lên 4 hệ trên, +50% ST lên CC/debuff, +1 Nhiệt Độ Cao 2 lượt tối đa 2. Nộ dự kiến Blue Flare (Lửa, đơn,180,CRIT): gấp đôi ST khắc chế 4 hệ trên, mỗi tầng Nhiệt Độ Cao +50% ST skill, +1 tầng sau đánh 2 lượt tối đa 2.
- Pro Smart III; Berserk III. Hướng: cặp Zekrom, AOE đốt. Cần xác nhận số 1%, 50 lượt, 2%, 100 tầng trên Fusion Flare.

### 25.49. Overlord Shadow Lugia

Nguồn: `bổ sung.rar/Overlord Shadow Lugia`, ảnh 214031, 214034, 214038, 214042, 214045, 214104, 214109, 214128. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **217/130/174/174/192/174**, BST **1061**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Run Away: vào trận +50% bạo, miễn mọi CC 3 lượt; bất kỳ pet gục làm mới Run Away bản thân, +30% Nộ và Choáng toàn địch; tự +5% CRIT/Speed.
- Shadow Sky (Bay, Quần thể,50,CRIT,CD3): toàn phe Run Away (+50% bạo, miễn CC 3 lượt không xóa), trước đánh trừ 10% giới hạn Nộ bản thân. Shadow Panic (Ác, đơn,100,CRIT): trừ 10% giới hạn Nộ trước đánh, +100% ST bạo, trúng đánh lén. Shadow Storm (Bay, đơn,100,CRIT): cùng giảm giới hạn Nộ và +100% ST bạo, trúng bay.
- Nộ dự kiến Shadow End (Ác, Quần thể,100,CRIT): xuyên/xóa Hồn Hộ Vệ, ×2 mọi pet trừ hắc ám, trúng 4 trạng thái né.
- Pro Smart III; Adaptability III. Hướng: đội hắc ám, CC khi pet gục, miễn CC toàn đội.

### 25.50. Overlord Solgaleo

Nguồn: `bổ sung.rar/Overlord Solgaleo`, ảnh 214215, 214219, 214223, 214226, 214230, 214234, 214237, 214241, 214250, 214254. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **166/192/150/166/150/166**, BST **990**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Full Metal Body: +5% DAM, miễn giảm DAM/CRIT/DEF/ARM/Speed; 2 lượt đầu +30% Speed. Có Lunala BC, đầu lượt +100% uy lực 3 lượt không cộng sân khác (đối tượng theo ảnh “nó”).
- Flash Cannon (Thép, đơn,90,DAM): xuyên/xóa Hồn Hộ Vệ, bạo cao; có Lunala BC xóa Hồn Hộ Vệ toàn địch. Rock Slide (Nham, đơn,80,DAM): xuyên/xóa Hồn Hộ Vệ, −20% Speed 3 lượt, trúng bay, có Lunala BC Choáng trước và +100% chính xác. Zen Headbutt (Siêu, đơn,80,DAM): xuyên/xóa Hồn Hộ Vệ, có Lunala BC Choáng trước và +100% bạo.
- Nộ dự kiến Sunsteel Strike (Thép, đơn,160,DAM): xuyên/xóa Hồn Hộ Vệ, bạo cao, +50% ST lên CC/debuff; có Lunala BC Choáng trước rồi tạo thêm ST (không ghi hệ số).
- Pro Machamp III (+16% DAM, miễn giảm DAM); Adaptability III; Explosive Force III; Sunburst X Lv10 (vào trận mình và Lunala BC +15% ARM/DEF, Lunala +30% ST skill). Hướng: cặp Lunala.

### 25.51. Overlord Tapu Fini

Nguồn: `bổ sung.rar/Overlord Tapu Fini`, ảnh 214321, 214325, 214328, 214331, 214335, 214338, 214348, 214352. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **232/112/142/172/195/183**, BST **1036**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Land God·Fairy: sau lượt đầu của pet Nước/Yêu khác, đẩy mạnh lượt bản thân; sân Fini BC bị xóa thì làm mới thời hạn; đầu lượt đầu của mỗi đồng minh Yêu, toàn phe +30% ST khắc hệ vĩnh viễn, cộng dồn; bản thân giảm ST 10%, +5% CRIT.
- Guardian (Yêu, đơn,70,CRIT): xuyên/xóa Hồn Hộ Vệ, thêm 25% HP tối đa bản thân bỏ qua thủ; mục tiêu −30% ST gây 3 lượt, trúng và xóa bay/lặn/đào/Shadow Force.
- Misty Terrain (Yêu, Quần thể,0,CD3): đồng minh Yêu +100% uy lực và +50% DEF/ARM 3 lượt; Xerneas còn sống thì 5 lượt, Fini hành động thêm ngay, đồng minh Yêu phản debuff 3 lượt; uy lực/thủ không cộng sân khác.
- Fini Knife (Nước, đơn,90,CRIT): thêm đòn tương đương lên hệ Nước, khắc hệ Nước đổi ×0,5 thành ×2. Nộ dự kiến Shining Currents (Nước, đơn,180,CRIT): sau đánh đổi hệ mục tiêu thành Nước 30 lượt không xóa, −50% DAM/CRIT 3 lượt; hệ Nước ×0,5 thành ×2.
- Pro Speed Boost III (+12% Speed mỗi lượt, 3 lượt tối đa 3 tầng); Friend Guard III. Hướng: hỗ trợ Yêu, Xerneas.

### 25.52. Overlord Tornadus

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/Overlord Tornadus`, ảnh 214428, 214433, 214436, 214439, 214442, 214446, 214450, 214504. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **139/121/156/121/139/217**, BST **893**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Prankster: sau lượt đầu pet Bay khác đẩy lượt bản thân; sân bị xóa thì làm mới thời hạn; đồng minh Bay sau đánh bay 1 lượt, mỗi pet 1 lần/2 lượt; mỗi lượt Tornadus xóa debuff đồng minh Bay, +15% CRIT/DAM 2 lượt không xóa; +5% Speed.
- Dark Pulse (Ác, Quần thể,50,CRIT): Choáng 1 lượt, địch chưa Choáng nhận Gặt Hái 20% HP tối đa, đồng minh Bay +20% Speed 2 lượt tối đa 2, trúng bay.
- Tailwind (Bay, Quần thể,20,CRIT): sân đồng minh Bay +30% Speed, +100% uy lực, +50% DEF, +30% né; lượt đầu pet Bay khác phe ta cấp bản thân Sky Wings vĩnh viễn (+30% ST skill, tỉ lệ và ST bạo, miễn CC); uy lực/DEF không cộng sân khác.
- Air Cutter (Bay, đơn,100,CRIT): Choáng 1 lượt, địch chưa Choáng −30% ST khắc hệ và chính xác 3 lượt không cộng/không xóa, trúng bay. Nộ dự kiến Hurricane (Bay, đơn,180,CRIT): xuyên Hồn Hộ Vệ, Hỗn loạn 2 lượt, địch chưa hỗn loạn thêm đòn tương đương, không cộng; đồng minh Bay +20% ST skill tối đa 5, trúng lặn/bay/đào.
- Pro Holy Body; Adaptability III. Hướng: sân Bay, CC.

### 25.53. Overlord Volcanion

Nguồn: `bổ sung.rar/Overlord Volcanion`, ảnh 214535, 214538, 214541, 214545, 214548, 214551, 214557, 214602. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **136/165/207/165/136/177**, BST **986**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Water Absorb: bất kỳ pet dùng skill Lửa/Nước, bản thân +40% uy lực và +1 mục tiêu 2 lượt tối đa 2 tầng.
- Steam Bomb (Độc, đơn,80,CRIT): độc mạnh mất 6% HP tối đa/lượt 5 lượt. Hydro Cannon (Nước, đơn,80,CRIT): −15% Speed 3 lượt. Overheat (Lửa, đơn,80,CRIT): +25% Speed một đồng minh 3 lượt.
- Nộ dự kiến Steam Eruption (Nước, đơn,100,CRIT): xóa mọi khiên/Hồn Hộ Vệ, bỏng 6% HP tối đa/lượt 5 lượt, HP bản thân càng thấp uy lực càng cao.
- Pro Holy Body; Berserk III. Hướng: hưởng lợi khi nhiều skill Lửa/Nước.

### 25.54. Overlord Xerneas

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/Overlord Xerneas`, ảnh 214627, 214630, 214650, 214653, 214657, 214700, 214705, 214721. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **170/150/192/166/183/166**, BST **1027**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Fairy Aura: bản thân +5% CRIT; đồng minh Yêu +25% ST, mọi skill Yêu phe ta +25% ST.
- Aromatherapy (Yêu, Quần thể,0,CD4): xóa debuff toàn phe, +40% Nộ, hồi 20% HP, hồi 8% HP mỗi lượt 3 lượt. Geomancy (Yêu, Quần thể,0,CD3): +30% DEF/ARM và hiệu quả hồi HP toàn phe; địch Rồng gây ít hơn 50% ST, toàn phe giảm 50% ST skill Rồng 3 lượt không xóa; lượt tiếp theo Xerneas toàn phe +30% DAM/CRIT/Speed 1 lượt.
- Dazzling Gleam (Yêu, đơn,75,CRIT): hút 100% ST, mục tiêu −80% ST gây 1 lượt không xóa. Nộ dự kiến Moonblast (Yêu, đơn,140,CRIT): hút 100%, địch −80% ST gây; mỗi lần hành động +30% Speed toàn phe 1 hiệp, hiệu quả duy trì 2 hiệp không xóa (chưa rõ thời điểm); trúng bay/lặn/đào.
- Pro Safeguard; Quick Feet III (+20% Speed khi dính debuff giảm chỉ số 3 lượt). Hướng: hỗ trợ Yêu, chống Rồng.

### 25.55. Overlord Zekrom

Nguồn: `bổ sung.rar/Overlord Zekrom`, ảnh 214803, 214807, 214810, 214813, 214816, 214820, 214825, 214832. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **150/217/133/133/116/183**, BST **932**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Teravolt: +5% DAM/Speed; đầu lượt Tê liệt toàn địch, xóa bay, đồng minh Điện +25% DEF/ARM, +50% uy lực 3 lượt, cộng sân khác; có Reshiram BC tăng hiệu quả và áp dụng toàn phe (không ghi hệ số).
- Dragon Rage (Rồng, Quần thể,60,DAM): mỗi địch +10% Nộ, có Reshiram BC gấp đôi ST/Nộ, +1 tầng Điện Áp 2 lượt tối đa 2.
- Fusion Bolt (Điện, Quần thể,50,DAM): gấp đôi ST khắc chế lên Điện/Cỏ/Rồng/Đất, −50% ST khắc chế mục tiêu gây 2 lượt, +100% ST nếu từng trúng Fusion Flare/Bolt, +1 Điện Áp (ảnh thiếu số lượt), tối đa 2. Frenzy Volt (Điện, đơn,95,DAM): gấp đôi ST khắc chế 4 hệ trên, +50% ST lên CC/debuff, +2 Điện Áp (ảnh thiếu số lượt), tối đa 2.
- Nộ dự kiến Thunder (Điện, Quần thể,100,DAM): gấp đôi ST khắc chế 4 hệ trên, mỗi tầng Điện Áp +50% ST skill, +1 tầng sau đánh 2 lượt tối đa 2.
- Pro Machamp III; Berserk III. Hướng: cặp Reshiram, AOE/CC.

### 25.56. Overlord Zoroark

Nguồn: `bổ sung.rar/Overlord Zoroark`, ảnh 214858, 214902, 214905, 214908, 214912, 214917, 214921, 214924. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **174/208/208/174/174/174**, BST **1112**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Illusion: sau lượt đầu của pet Ác/Siêu khác đẩy lượt; pet Ác phe ta chịu ST thì tăng 8% DAM/CRIT 5 lượt tối đa 5; vô hiệu hành động liên tiếp địch (không ảnh hưởng đẩy lượt), địch không xóa khiêu khích; sân Zoroark bị xóa thì làm mới; +5% CRIT.
- Scary Face (Thường,đơn,0,CD3): biến thành mục tiêu, dùng skill tương tự 1 lượt, hành động thêm ngay; không xóa, không kích hoạt đạo cụ/bí truyền/Pro/bị động khi biến; mục tiêu không thể bị biến tiếp 3 lượt.
- Taunt (Ác,Quần thể,0,CD3): 3 lượt địch chỉ dùng skill tấn công; đồng minh Ác sau đánh +15% bạo và ST bạo 3 lượt tối đa 3; +100% uy lực, +50% DEF/ARM 3 lượt không cộng sân khác.
- Feint Attack (Ác,đơn,75,CRIT): mỗi lần dùng +30% uy lực 5 lượt tối đa 5; trúng 4 trạng thái né. Nộ dự kiến Night Daze (Ác,đơn,150,CRIT): −80% chính xác, chỉ dùng skill tấn công 3 lượt, bạo cao; đã dùng Taunt thì xuyên/xóa Hồn Hộ Vệ.
- Pro Smart III; Friend Guard III. Hướng: sân Ác, hạn chế hành động liên tiếp.

### 25.57. palkia ch

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/palkia ch`, ảnh 215002, 215004, 215008, 215011, 215013, 215016, 215027, 215034, 215046, 215050. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **129/172/217/146/172/204**, BST **1040**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Telepathy: đầu lượt +20% DAM/CRIT/Speed bản thân và 1 đồng minh khác, 3 lượt tối đa 3, không xóa.
- Spirit Bomb (Đánh,đơn,100,CRIT): mỗi tầng Telepathy +15% uy lực và ST khắc chế, luôn trúng, +50% tỉ lệ/ST bạo. Destroy Impact (Thường,đơn,90,CRIT): 30% Tê liệt, đủ 3 tầng tăng tỉ lệ Tê liệt 100%, +100% ST bạo. Room Cut (Rồng,đơn,100,CRIT): Tụt máu 3 lượt không hút/hồi HP, +100% tỉ lệ/ST bạo, +30% ST khắc chế.
- Nộ dự kiến Liquidation (Nước,đơn,150,CRIT,CD1): toàn phe xóa/miễn bỏng, +10% Speed 2 lượt, xóa miễn giảm ST Nước của sân Desolate Land, sau đánh lặn 1 lượt, +100% tỉ lệ/ST bạo.
- Pro Smart III, Berserk III, Moonblast III (+15% CRIT đầu trận, mất 6% HP cuối mỗi lượt), Space Control X Lv10 (sau địch hành động, pet phe ta có 30% đẩy mạnh lượt). Resonant Power chung. Hướng: đẩy lượt, chống sân Lửa/hồi phục.

### 25.58. Pheromosa-Bá chủ

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/Pheromosa-Bá chủ`, ảnh 215552, 215555, 215558, 215601, 215606, 215610, 215615, 215619, 215625, 215629. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **231/122/193/139/139/208**, BST **1032**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Beast Boost: 3 lượt đầu nếu địch gục +40% CRIT lâu dài; +5% CRIT.
- Quiver Dance (Thường,bản thân,0,CD4): +30% Speed, sau mỗi hành động 30% hành động thêm, 3 lượt. First Impression (Sâu,đơn,100,CRIT): sau đánh −10% DEF/ARM bản thân 3 lượt, lần đầu +100% ST, kích sát reset số lần dùng. Invisible Kick (Đánh,đơn,90,CRIT): mỗi lần dùng +20% uy lực 5 lượt tối đa 3 không xóa, ×1 lên Hồn.
- Nộ dự kiến Low Kick (Đánh,đơn,160,CRIT): −15% Speed 3 lượt, ×1 lên Hồn, xuyên/xóa Hồn Hộ Vệ, thêm đòn 100% uy lực nếu mục tiêu có Hồn Hộ Vệ.
- Pro Speed Boost III, Adaptability III, Moonblast III, Dance of Heart X Lv10 (đầu lượt 30% cơ hội +30% bạo 3 lượt và hành động thêm, kích hoạt mỗi 2 lượt). Hướng: tốc độ/chuỗi lượt.

### 25.59. pikachu bá chủ dynamax

Nguồn: `bổ sung.rar/pikachu bá chủ dynamax`, ảnh 215120, 215140, 215143, 215146, 215149, 215152, 215159, 215222, 215237, 215241, 215245. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **144/127/190/127/144/159**, BST **891**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Pikachu Thần: khi Ash's Pikachu có mặt, bất kỳ pet dùng skill Điện thì Ash's Pikachu +30% Speed/CRIT 3 lượt không xóa/hút; vào trận sao chép 20% CRIT/ARM pet địch DAM cao nhất và 15% Speed 3 lượt không xóa/hút; sau BC +30% sáu chỉ số chủng tộc, miễn Tê liệt; +5% CRIT/Speed (chưa rõ ảnh thuộc tính đã tính +30% hay chưa).
- Volt Tackle (không hệ,đơn,90,CRIT): bản thân và 1 đồng minh ngẫu nhiên +25% Speed 2 lượt, kích sát hành động ngay. Iron Tail (Thép,đơn,100,CRIT): sau mỗi lần +50% uy lực 3 lượt, xóa 50% Nộ. Thunderbolt (Điện,đơn,85,CRIT): xuyên ARM, 80% Tê liệt 3 lượt, ×1 lên Đất, trúng bay.
- Nộ dự kiến 10M Volt Thunderbolt (Điện,đơn,210,CRIT): xuyên/xóa khiên, bạo cao, bạo +50% ST, trúng 4 trạng thái né.
- Pro Speed Boost III, Berserk III, Moonblast III, Golden Glitter X Lv10 (sau Pikachu nạp điện, di chuyển tốc độ cao, Né/Trúng/Speed/CRIT +15%). Skill phụ Magnet Ray (Điện,đơn,20,CRIT): +20% ST skill 2 lượt không xóa/hút, +25% Nộ, hành động tiếp, trúng 4 trạng thái né. Hướng: tốc độ và Nộ.

### 25.60. pummel urshifu dynamax

Nguồn: `bổ sung.rar/pummel urshifu dynamax`, ảnh 215406, 215410, 215415, 215419, 215423, 215428, 215432, 215440, 215445, 215450, 215453. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **203/247/131/219/219/224**, BST **1243**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Invisible Punch α: đồng minh Nước khác bị đánh thì xóa 1 debuff, toàn phe +10% uy lực và giảm ST 10% 5 lượt tối đa 5; trước mỗi hành động xóa ngẫu nhiên Hồn Hộ Vệ/khiên địch; +8% DAM/Speed.
- Aqua Jet α (Nước,đơn,40,DAM): mỗi tầng Pummel +20% ST; đủ 3 tầng +100% bạo và một lần +30% uy lực vĩnh viễn; đủ 5 tầng +100% ST bạo và một lần +20% DAM vĩnh viễn; tiêu hao 1 tầng. Focus α (Đánh,đơn,0): +2 tầng Pummel 5 lượt tối đa 5 không xóa, miễn CC 2 lượt, một lần +20% Speed vĩnh viễn không cộng, đồng minh Nước khác bị đánh được đẩy lượt một lần. Focus Punch α (Đánh,đơn,80,DAM): +1 Pummel 5 lượt tối đa 5 không xóa.
- Nộ dự kiến Water (Nước,đơn,100,DAM): mỗi Pummel +20% ST, đủ 3 +100% bạo, đủ 5 +100% ST bạo và +100% uy lực bản thân 1 lượt, tiêu 1 tầng, trúng bay/đào/Shadow Force.
- Pro Machamp III; Mirror water stop (đồng minh Nước miễn debuff và hiệu quả khắc chế, +20% Speed/DAM/CRIT/bạo/ST bạo và giảm 20% ST 3 lượt không xóa); Solar Power III (+15% DAM đầu trận, mất 6% HP cuối lượt); Seamless X Lv10 (+15% DAM, dùng skill Nước có 50% +1 Pummel). Skill phụ stream Crush Rock Punch (Nước,đơn,15,DAM): +1 Pummel, +15% DAM/DEF/ARM 2 lượt không xóa/hút, hành động tiếp, trúng 4 trạng thái né. Hướng: đội Nước, nhánh α được ghi trên ảnh, chưa có nhánh khác.

### 25.61. raikou ch

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/raikou ch`, ảnh 215704, 215709, 215712, 215715, 215720, 215723, 215728, 215733. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **146/127/164/127/146/228**, BST **938**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Raikou King: +5% CRIT/Speed; mỗi pet Điện/Bay/Nước trong trận cho +15% uy lực và “miễn giảm sát thương” (chưa rõ hệ số/phạm vi).
- High Voltage Ball (Điện,Quần thể,45,CRIT): +100% ST lên CC và debuff, Ion Deluge thêm đòn 100% uy lực, ×1 lên Điện/Cỏ/Rồng/Đất, trúng bay. Ion Deluge (Điện,Quần thể,0,CD3): −25% Speed, Tê liệt 3 lượt; nhiễu 2 lượt không xóa, đầu mỗi lượt +30% Speed toàn phe 1 lượt.
- Bolt Strike (Điện,đơn,90,CRIT): +100% ST lên CC/debuff, Ion Deluge thêm đòn uy lực 1% (đúng chữ ảnh), trúng bay. Nộ dự kiến Thunderstorm (Điện,Quần thể,80,CRIT): Ion Deluge thêm đòn 100% uy lực, ×1 lên 4 hệ trên, trúng bay và thêm đòn 1% uy lực lên đơn vị bay (cần xác nhận 1%).
- Pro Smart III, Berserk III. Resonant Power chung. Hướng: AOE, Tê liệt, đẩy Speed đội.

### 25.62. Rayquaza CH dynamax

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/Rayquaza CH dynamax`, ảnh 215827, 215830, 215833, 215837, 215840, 215843, 215848, 215852, 215857, 215901, 215904. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **170/162/315/151/169/224**, BST **1191**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Delta Stream: tăng CRIT (không ghi số), vô hiệu điểm yếu Bay (giảm 50% ST Băng/Nham/Điện); khi địch dùng skill hỗ trợ, đánh dấu Delta 2 lượt, đẩy mạnh lượt và +50% Nộ bản thân. Ảnh gọi Rayquaza BC; hồ sơ CH Dynamax theo tên thư mục.
- Draco Meteor (Rồng,Quần thể,45,CRIT): xóa mọi buff toàn địch, bạo cao, trúng bay. Air Cutter (Bay,đơn,80,CRIT): 65% Choáng, 65% giảm 10% Speed 3 lượt, trúng bay. Dragon Pulse (Rồng,đơn,90,CRIT): trúng bay.
- Nộ dự kiến Dragon Ascent (Bay,Quần thể,85,CRIT): mục tiêu có Delta chịu thêm ST bằng 50% HP tối đa (ảnh không ghi chủ sở hữu HP hay loại ST).
- Pro Holy Body, Adaptability III, Explosive Force III, Draco Meteor X Lv10 (đầu lượt xóa toàn bộ Hồn Hộ Vệ/khiên địch, +24% CRIT không cộng). Skill phụ Dragon Tail (Bay,đơn,20,CRIT): +20% CRIT 2 lượt không xóa/hút, +50% Nộ, hành động tiếp, trúng 4 trạng thái né. Resonant Power chung. Hướng: trừng phạt hỗ trợ, phá buff/khiên.

### 25.63. Regigigas bá chủ

Nguồn: `bổ sung.rar/Regigigas bá chủ`, ảnh 220026, 220029, 220033, 220046, 220050, 220055, 220130, 220149. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **130/208/139/139/122/174**, BST **912**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Thánh Trụ: sau 100 lượt +5% DAM/Speed; nếu đồng minh có Regirock/Regice/Registeel thì kích hoạt ngay vào trận (giữ đúng số ảnh).
- Wide Guard (Thường,đơn,0,CD1): bản thân 15 hộ thuẫn dựa trên 100% HP tối đa và 100% DEF/ARM, khi có khiên phản mọi debuff; chưa rõ cơ chế 15 hộ thuẫn. Retaliate (Đánh,đơn,100,DAM): xóa Nộ, nếu có Wide Guard trúng 4 trạng thái né. Crush Grip (Thường,đơn,100,DAM): +20% Nộ, nếu có Wide Guard trúng 4 trạng thái né.
- Nộ dự kiến Giga Impact (Thường,đơn,120,DAM): xóa mọi debuff, hồi đầy HP, +8% DAM vĩnh viễn bản thân rồi gây ST.
- Pro Holy Body, Justified III (chịu ST skill Ác +18% DAM/CRIT). Hướng: khiên, tự hồi phục, xóa Nộ.

### 25.64. shadow mewtwo X CH

**Đột phá:** Có; Dark Mewtwo X = Shadow Mewtwo X CH, hệ cơ thể Hồn/Ác (MX2). Bốn ô chủ động đều có ba nhánh; xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/shadow mewtwo X CH`, ảnh 220247, 220249, 220253, 220257, 220301, 220303, 220310, 220314. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **182/210/164/182/164/182**, BST **1084**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Shadow: tấn công có thể +20% Nộ, toàn phe +35% ST khắc chế, +5% DAM bản thân.
- Thunder (Điện,đơn,80,DAM): trúng bay và thêm đòn 100% uy lực lên đơn vị đang bay. Shadow Ball (Hồn,đơn,80,DAM). Psystrike (Siêu,đơn,70,DAM): hút mọi buff có lợi mục tiêu.
- Nộ dự kiến Dark Nova (Ác,Quần thể,85,DAM): thêm ST thu hoạch 30% HP tối đa mục tiêu (thuật ngữ ảnh).
- Pro Holy Body, Adaptability III. Resonant Power chung. Hướng: AOE HP, cướp buff, hỗ trợ khắc chế.

### 25.65. Stakataka Cộng Hưởng

Nguồn: `bổ sung.rar/Stakataka Cộng Hưởng`, ảnh 220433, 220438, 220443, 220447, 220452, 220457, 220502, 220506. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **174/228/73/380/151/168**, BST **1174**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Bức Tường Sống: lượt đầu pet Nham/Thép khác đẩy mạnh lượt bản thân; sân bị xóa thì làm mới thời hạn; chuyển 6% DEF mọi đồng minh Nham thành Speed; giảm xác suất trúng skill Đánh (không ghi số); toàn địch liên tục chịu Stealth Rock 5 lượt tối đa 5; mỗi lần pet Nham phe ta bị đánh, toàn phe +6% DAM/CRIT 8 lượt tối đa 8 không xóa; +10% DAM bản thân; toàn phe +50% DEF/ARM. Các hiệu ứng dành cho hệ Đá phe ta cũng áp dụng Đất.
- Iron Head (Thép,đơn,80,DAM): +1 Stealth Rock (mỗi lượt ST bằng 50% DAM Stakataka, 5 lượt tối đa 5), thêm đòn 100% uy lực lên Shadow Force, trúng/xóa Shadow Force, 35% Choáng 1 lượt. Sandstorm (Nham,Quần thể,20,DAM,CD3): +2 Stealth Rock toàn địch, đồng minh Nham/Đất +100% uy lực, +50% DEF/ARM, phản giảm buff do địch tạo 3 lượt; uy lực/thủ không cộng sân khác, trúng bay.
- Smack Down (Nham,đơn,80,DAM): +1 Stealth Rock, thêm đòn 100% uy lực lên bay, trúng/xóa bay, −40% Speed 3 lượt, 35% Choáng 1 lượt. Nộ dự kiến Rock Blast (Nham,đơn,185,DAM): Choáng 1 lượt, +1 Stealth Rock, thêm đòn 100% uy lực lên bay, trúng/xóa bay; nếu 50 tầng Stealth Rock thêm Harvest 3% HP tối đa (mâu thuẫn trần 5, giữ nguyên); toàn phe +30% Speed 2 lượt tối đa 2, +30% DEF/ARM toàn phe đến hết trận cộng mỗi lần dùng.
- Pro Heavy Armor (+30% DEF/ARM, giảm 50% tỉ lệ bị bạo kích), Friend Guard III. Resonant Power chung. Hướng: sân Nham/Đất, tăng thủ toàn đội.

### 25.66. tapu koko ch

Nguồn: `bổ sung.rar/tapu koko ch`, ảnh 222603, 222607, 222610, 222613, 222616, 222619, 222625, 222634. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **216/205/128/134/134/228**, BST **1045**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Landorus.Thunder: lượt đầu pet Điện/Bay khác đẩy lượt bản thân; đầu lượt mọi địch bay/lặn/đào chịu Harvest 20% HP tối đa; sân bị xóa làm mới thời hạn; +25% Speed.
- Guardian (Yêu,Quần thể,50,DAM,CD2): thêm 15% HP tối đa bản thân bỏ qua thủ; trúng bay/lặn/đào và thêm Harvest 20% HP tối đa mục tiêu ở các trạng thái đó. Electric Terrain (Điện,Quần thể,0,CD3): đồng minh Điện +100% uy lực, +50% DEF/ARM; toàn phe miễn Ngủ 3 lượt, địch không tăng Speed 4 lượt; uy lực/thủ không cộng sân khác.
- Zap Cannon (Điện,đơn,90,DAM): dựa trên DAM và 50% Speed, phần Speed xuyên thủ; trúng bay, +100% ST lên bay. Nộ dự kiến Brave Bird (Bay,đơn,150,DAM): bạo cao, trúng bay/lặn/đào, +100% ST lên trạng thái đó; kích sát toàn phe +50% Nộ.
- Pro Smart III, Friend Guard II (đồng minh trừ mình giảm 12% ST). Resonant Power chung. Hướng: sân Điện, chống né trạng thái, khóa Speed.

### 25.67. Tapu Lele bá chủ

Nguồn: `bổ sung.rar/Tapu Lele bá chủ`, ảnh 222716, 222725, 222728, 222732, 222736, 222739, 222743, 222748. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **250/157/208/168/174/174**, BST **1131**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Land God·Super: +8% CRIT; lượt đầu pet Siêu đẩy mạnh lượt Tapu Lele; sân bị xóa không mất mà reset CD; mỗi đồng minh Siêu sau 5 lần hành động chắc chắn nhận 1 lượt liên tiếp.
- Giant Guard (Yêu,đơn,50,CRIT,CD2): dựa trên CRIT và 20% HP tối đa bản thân, phần HP xuyên thủ, Harvest 10% HP tối đa mục tiêu; trúng bay/lặn/đào và thêm Harvest 10% HP tối đa lên trạng thái đó. Psychic Terrain (Siêu,Quần thể,0,CD3): sau 3 hiệp hành động toàn phe có 25% hành động tiếp, ngẫu nhiên đẩy lượt 1 đồng minh khác (câu ảnh chưa rõ); đồng minh Siêu +100% uy lực, +50% DEF/ARM 3 lượt không cộng sân khác.
- Extrasensory (Siêu,đơn,CRIT, ảnh thiếu uy lực): 20% cơ hội tăng lực hành động của “90 pet ngẫu nhiên phe ta” (giữ chữ ảnh, lỗi nghi vấn). Nộ dự kiến Moonblast (Yêu,đơn,150,CRIT): giảm 30% hiệu quả DAM/CRIT 3 lượt, giảm vĩnh viễn 30 uy lực skill đối phương tối đa 3 tầng không xóa.
- Pro Leader Halo III (+8% CRIT toàn phe), Adaptability III. Hướng: sân Siêu, hỗ trợ lượt.

### 25.68. tapu lulu ch dynamax

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/tapu lulu ch dynamax`, ảnh 222841, 222845, 222900, 222903, 222906, 222910, 232118, 232122, 232232, 232315. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **172/160/105/144/121/152**, BST **854**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Gỗ Thần Thổ Địa: +5% DAM; khi bị đánh có xác suất Tê liệt/Ngủ/Độc kẻ đánh, +4% DAM 5 lượt tối đa 5; sau lượt pet Cỏ/Đánh khác đẩy lượt mình; đầu lượt địch bay/lặn/đào chịu Harvest 20% HP tối đa; sân bị xóa làm mới thời hạn; mọi pet không phải Cỏ −20% uy lực skill; bản thân +25% HP tối đa, đồng minh Cỏ mở màn +50% Nộ.
- Vệ Sĩ Khổng Lồ (Yêu,Quần thể,50,DAM,CD2): thêm 30% HP bản thân xuyên thủ, Harvest 40% HP tối đa mục tiêu; trúng bay/lặn/đào và thêm Harvest 40% lên các trạng thái đó.
- Grassy Terrain (Cỏ,Quần thể,0): toàn phe miễn hiệu quả mất HP không xóa, hút 25% ST; đồng minh Cỏ +100% uy lực và +50% DEF/ARM 5 lượt, địch không tăng Speed 4 lượt; cấp vĩnh viễn Vạn Tùng Sinh cho đồng minh Cỏ: bất kỳ pet dùng skill Cỏ thì bản thân +30% Nộ, khiên 50% HP tối đa, +50% ST bạo/khắc chế 1 lượt; uy lực/thủ không cộng sân khác.
- Vung Đánh Loạn Xạ (Đánh,đơn,80,DAM): dựa trên 100% HP tối đa và Speed, phần này xuyên thủ. Nộ dự kiến Megahorn (Cỏ,đơn,130,DAM): mất HP/không hút/hồi 3 lượt, hút 60% ST, +100% bạo, bạo +50% ST; trúng bay/lặn/đào và +100% ST, kích sát toàn phe +100% Nộ.
- Pro Friend Guard III, Đồng Cỏ Xanh (đầu lượt mọi pet Cỏ hồi 6% HP tối đa, ảnh không giới hạn phe), Ánh Sáng Thiên Nhiên X Lv10 (+15% DEF/ARM đồng minh Cỏ, bản thân giảm 12% ST, +50% ST skill Cỏ), Adaptability III. Resonant Power chung. Tên thư mục Tapu Lulu, ảnh ghi Tapu Bulu; chưa thấy ảnh skill phụ Dynamax. Hướng: sân Cỏ, Harvest mạnh.

### 25.69. thundurus CH dynamax

Nguồn: `bổ sung.rar/thundurus CH dynamax`, ảnh 232452, 232534, 232540, 232545, 232550, 232555, 232605, 232613, 232619, 232623, 232718. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **193/170/277/149/170/235**, BST **1194**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Chúa Tể Bão Tố: Hấp Thụ Điện: bất kỳ pet dùng Điện thì đồng minh Điện +15% Nộ và +10% DAM/CRIT 3 lượt. Thiên Thạch Bão Tố: vào trận 1 lần, thiên thạch toàn địch xuyên/xóa Hồn Hộ Vệ/khiên, trừ 8% HP tối đa mỗi địch (Lưỡi Hái), 8×CRIT Thundurus, chịu ít hơn 60% phản ST. Mắt Bão: lần đầu đòn lẽ ra hạ gục để lại 1 HP, lập tức hồi 25%. Quá Tải: mỗi chiêu +1 Điện Tích tối đa 5 đến hết trận, mỗi tầng +6% CRIT/+3% Speed, sét mọi địch có Dấu Dẫn Điện (CRIT 64%). Bầu Trời Điện: đầu lượt 1 đến hết trận đồng minh Điện/Bay +15% ST, giảm 10% ST không xóa; bản thân +6% CRIT/Speed, đòn bỏ miễn hệ, buff không cướp.
- Cột Thu Lôi (Băng,Đơn,190,CRIT): xuyên/xóa Hồn Hộ Vệ, thêm đòn xuyên thủ, +30% ST lên CC/debuff, Hành Quyết 25% HP tối đa; tia sét địch công cao nhất (Băng CRIT 129%), cướp Speed −10%/+9% 3 lượt tối đa 3; có Dấu Dẫn Điện +60% ST; kích sát đầy Nộ và hành động thêm.
- Dấu Dẫn Điện (Điện,Nhóm,120,CRIT): xuyên/xóa Hồn Hộ Vệ toàn địch, thêm đòn xuyên thủ, xóa 25% Nộ và khóa hồi Nộ 3 lượt, −15% Kháng Cự 2 lượt, cướp 1 buff mỗi địch; đánh dấu 3 hành động của chúng (không xóa, áp mọi Pokémon), +20% ST nhận và sét 10–15% HP tối đa sau mỗi hành động; Thundurus bay đến lượt kế, đồng minh Điện trúng bay 3 lượt.
- Khiên Sấm Sét (Điện,Đơn,140,CRIT): xuyên/xóa Hồn Hộ Vệ, cướp 20% ARM 1 lượt, Tê liệt 3 lượt, thêm đòn xuyên thủ; chưa Tê liệt chịu Hành Quyết 10% HP tối đa; thêm Hành Quyết 25% HP tối đa (+5% nếu có Dấu Dẫn Điện); toàn phe giảm 50% ST 1 lượt, kẻ đánh đồng minh 20% Tê liệt; kích sát hành động thêm.
- Nộ dự kiến Bão Sét Hoang Dã (Điện,Nhóm,190,CRIT): xuyên/xóa Hồn Hộ Vệ toàn địch, thêm đòn xuyên thủ, Tê liệt và Hỗn loạn, +80% ST lên CC; Hành Quyết 20% HP tối đa nếu không Tê liệt hoặc 25% nếu có, thêm 25% nếu có Dấu Dẫn Điện; 2 tia sét dây chuyền toàn địch CRIT 55% mỗi tia, mỗi địch 46% Tê liệt 3 lượt; đủ 5 Điện Tích thành Phán Quyết Sấm Sét (tia luôn trúng, +20% ST, tiêu hao Điện Tích); kích sát đầy Nộ, đẩy lượt đồng minh Điện, trúng 4 trạng thái né.
- Pro Bão Tố Nguyên Thủy (địch đánh dấu trúng sét sau mỗi hành động 10–15% HP tối đa, 15% Tê liệt), Berserk III, Sniper III (+18% ST bạo khi bạo), Shock Charge X Lv10 (+50% ST skill Điện). Skill phụ Shock Aura (Điện,đơn,15,CRIT): +30% CRIT 2 lượt không xóa/hút, hành động tiếp, trúng 4 trạng thái né. Resonant Power chung. Hướng: AOE nhiều đòn, Điện/Bay, Hành Quyết và Lưỡi Hái đã xác nhận là Harvest; Cột Thu Lôi và Bão Sét cùng uy lực 190 nên Nộ chưa chắc.

### 25.70. victini dynamax

Nguồn: `bổ sung.rar/victini dynamax`, ảnh 232750, 232753, 232757, 232801, 232805, 232808, 232815, 232821, 232833, 232838, 232905. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **200/208/208/142/142/219**, BST **1119**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Victory Star: toàn phe +50% ST bạo và tăng chính xác (không ghi số); sau đánh mỗi pet +1 tầng Thắng Lợi không xóa (+20% uy lực 5 lượt tối đa 5), dùng skill ngoài tấn công reset còn 1 tầng; bản thân +5% CRIT.
- Searing Shot (Lửa,Quần thể,60,CRIT): xóa miễn giảm ST Lửa của Primordial Sea, bạo cao, chính xác 80%, nếu có Thắng Lợi +1 tầng thêm sau đánh. Thunder (Điện,Quần thể,60,CRIT): bạo cao, trúng bay, chính xác 80%, có Thắng Lợi +30% Nộ sau đánh. Psyshock (Siêu,đơn,100,CRIT): chính xác 80%, có Thắng Lợi +30% Speed 1 lượt không xóa.
- Nộ dự kiến V-create (Lửa,đơn,300,CRIT): sau dùng −10% DEF/ARM/Speed bản thân 3 lượt, chính xác 80%, có Thắng Lợi +50% tỉ lệ/ST bạo 2 lượt không xóa.
- Pro Leader Halo III, Berserk III, Sniper III, Flash Strike X Lv10 (đầu lượt 50% cơ hội +80% ST skill 1 lượt). Skill phụ Win Trick (∞,đơn,50,CRIT): trúng 4 trạng thái né. Hướng: buff bạo đội, uy lực tích tầng.

### 25.71. WarGreymon X — Bá Chủ

Nguồn: `bổ sung.rar/WarGreymon X`, ảnh 233007, 233013, 233015, 233019, 233022, 233024, 233028, 233038. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **174/105/201/192/204/174**, BST **1050**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Kháng Thể X: +25% Speed; HP dưới 50% mỗi lượt 50% kích hoạt liên động 4 lượt (chưa rõ liên động).
- Sức Mạnh Poseidon (Nước,Nhóm,90,CRIT): xuyên/xóa khiên, thêm ST CRIT xuyên thủ bằng 20% HP tối đa bản thân, trúng hệ Bay/Levitate và vô hiệu Levitate. Sau Bùng Nổ (không ghi hệ,đơn,0,CD4): hỗ trợ +50% CRIT và +100% Speed 1 lượt. Bạo Long Lửa ZERO (Lửa,đơn,150,CRIT): xuyên/xóa Hồn Hộ Vệ, hút 50% ST.
- Nộ dự kiến Sức Mạnh Gaia ZERO (Lửa,đơn,190,CRIT): xuyên/xóa Hồn Hộ Vệ, xua buff/vòng sáng mục tiêu, trúng bay/lặn/đào, xóa bay.
- Pro Smart III, Berserk III. Cấp BC đã xác nhận; không có Resonant Power ở cấp này. Hệ cơ thể chưa xác nhận. Hướng: xuyên khiên và hồi phục.

### 25.72. Xurkitree bá chủ

Nguồn: `bổ sung.rar/Xurkitree bá chủ`, ảnh 233204, 233208, 233211, 233214, 233216, 233224, 233239, 233246. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **157/139/226/122/139/192**, BST **975**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Beast Boost: bất kỳ pet dùng skill Điện, Xurkitree +20% Nộ; nếu địch dùng thì gây Hỗn loạn người dùng, nếu đồng minh dùng thì +20% Speed người dùng 2 lượt không xóa; +5% CRIT bản thân.
- Throat Chop (Ác,đơn,100,CRIT): +100% ST lên CC/debuff, bạo cao. Power Whip (Cỏ,đơn,100,CRIT): Choáng 2 lượt, thêm đòn 100% uy lực lên mục tiêu không thể Choáng. Thunder Punch (Điện,đơn,100,CRIT): Tê liệt 3 lượt, thêm đòn 100% uy lực nếu không thể Tê liệt.
- Nộ dự kiến M Zap Cannon (Điện,Quần thể,125,CRIT): “chắc chắn đánh trúng 100 lần mục tiêu đang bị tê” (chữ ảnh, không giả định 100 hit), trúng bay, +100% ST lên bay.
- Pro Leader Halo III, Berserk III. Hướng: khống chế Điện, tích Nộ.

### 25.73. yveltal CH

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/yveltal CH`, ảnh 233307, 233311, 233315, 233317, 233320, 233324, 233331, 233338. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **154/200/127/145/127/228**, BST **981**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Dark Aura: đồng minh Ác +25% ST skill, skill Ác của toàn đồng minh +25%; End Life: bất kỳ pet hành động thì +20% Speed bản thân 2 lượt tối đa 3, bất kỳ pet gục thì toàn phe +25% ST skill/+15% Speed tối đa 3; +10% DAM/Speed bản thân.
- Dragon Rush (Rồng,Quần thể,70,DAM): tụt HP 3 lượt không hút/hồi, luôn trúng, +100% ST lên debuff, thêm 1005% ST lên mục tiêu đã tụt HP hoặc không thể kèm tụt HP (chữ ảnh, nghi lỗi), mỗi lần dùng +50% uy lực, trúng 4 trạng thái né. Oblivion Wing (Bay,đơn,80,DAM): bại huyết, hút 100% ST, mỗi pet còn sống trên sân +20% uy lực. Night Daze (Ác,đơn,70,DAM): hút buff tăng, −70% chính xác 2 lượt, Hỗn loạn.
- Nộ dự kiến Giga Impact (Thường,đơn,160,DAM): xuyên Hồn Hộ Vệ, xóa mọi bất tử mục tiêu, kích sát xóa debuff bản thân/hồi đầy HP, +50% ST bạo, trúng bay.
- Pro Machamp III, Berserk III. Resonant Power chung. Hướng: buff Ác và snowball; Dragon Rush cần xác nhận 1005%.

### 25.74. zeraora ch

**Đột phá:** Có; bộ nền bên dưới được giữ để đối chiếu. Bộ đột phá và cấu trúc nhánh hiện hành xem file `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.

Nguồn: `bổ sung.rar/zeraora ch`, ảnh 233402, 233406, 233409, 233412, 233417, 233426, 233431, 233459. Chỉ số ảnh (HP/DAM/CRIT/DEF/ARM/Speed): **162/218/100/152/152/214**, BST **998**. Kỹ năng Lv.1 trừ khi ghi khác. Nộ nhận diện theo thứ tự bộ chính, chưa xác nhận trực tiếp; Pro không gán số ô nếu ảnh không hiện.

- Đặc tính Volt Absorb: đồng minh Điện đánh trúng có 30% gắn 1 dấu Volt Absorb 5 lượt tối đa 5, mỗi dấu −10% Bền/Né; mỗi lượt ST không hệ DAM và CRIT bằng 30% DAM/CRIT (câu ảnh chưa rõ chủ sở hữu chỉ số), không xóa; toàn phe +10% DAM/CRIT.
- Thunder Punch (Đánh,đơn,80,DAM): mỗi dấu +20% ST, đủ 5 thêm +125% ST, ×1 lên Hồn. High Voltage (Điện,Quần thể,0,CD3): đẩy lượt đồng minh Điện khác, đồng minh Điện +25% DAM/Speed 3 lượt; toàn phe miễn ST thu hoạch 3 lượt hoặc đến khi bị đánh 20 lần, xóa bay địch. Over Impact (Điện,đơn,80,DAM): +1 dấu, đã có dấu thêm 1, ×1 lên Điện/Cỏ/Rồng/Đất, mỗi dấu +20% ST.
- Nộ dự kiến Plasma Fists (Điện,Quần thể,80,DAM): ảnh ghi mỗi 40 tầng +5% ST, 200 tầng thêm +1% ST (mâu thuẫn tối đa 5, giữ nguyên), ×1 lên Điện/Cỏ/Rồng/Đất.
- Pro Holy Body, Cộng Hưởng Ảo Ảnh (trước lần đầu High Voltage +30% DEF/ARM và tăng Né; sau dùng High Voltage mỗi lần đánh trúng 40% cơ hội gây ST Điện DAM uy lực 40 toàn địch). Resonant Power chung. Hướng: chống Harvest, đội Điện; cần xác nhận Plasma Fists và 20 lần chịu đòn.

## 26. Các điểm cần xác minh từ đợt bổ sung

- 74/74 thư mục đã có hồ sơ; cả 74 có đủ 6 chỉ số để tính BST sau khi bổ sung ảnh Entei CH Dynamax. Đã kiểm tra tổng 6 chỉ số bằng chương trình; chưa kiểm chứng từng cơ chế trong game. Không tính lại benchmark v1.7.
- Heatran CH đã bổ sung đặc tính Flame Body, có hai cặp ảnh trùng trong RAR; Lunala có ảnh ngoài nội dung hồ sơ. Tapu Bulu CH Dynamax (thư mục Tapu Lulu) chưa thấy skill phụ. Ho-Oh CH Dynamax và Dark Ho-Oh đã xác nhận là hai pet riêng; đã sửa lỗi dịch tên trong Afterglow theo xác nhận người dùng. MetalGarurumon X và WarGreymon X đã xác nhận cấp BC, còn thiếu hệ cơ thể.
- Đã xác nhận Nhóm/Quần thể cùng phạm vi AOE địch trong PvP 3v3 và Gặt Hái/Harvest/Thu hoạch/Hành Quyết/Lưỡi Hái cùng loại sát thương. Các thuật ngữ khác (ví dụ Thu Hồi) và sát thương theo HP không được gọi rõ là Harvest vẫn chưa xác nhận; không tự đánh đồng.
- Giá trị bất thường giữ theo ảnh: Greninja Gold Shuriken 00% ở hai điều kiện; Reshiram Fusion Flare 1%/50 lượt/2%/100 tầng; Raikou Bolt Strike và Thunderstorm có đòn phụ 1%; Stakataka Rock Blast yêu cầu 50 tầng dù mô tả trần 5; Tapu Lele Extrasensory ghi 90 pet và thiếu uy lực; Yveltal Dragon Rush 1005%; Zeraora Plasma Fists 40/200 tầng dù Volt Absorb trần 5; Xurkitree M Zap Cannon ghi chắc chắn đánh trúng 100 lần. Không sử dụng các số nghi lỗi để kết luận sức mạnh.
- Các kỹ năng đột phá chỉ ghi nhánh thực sự xuất hiện; không suy ra nhánh còn thiếu. Pro theo build người dùng cung cấp, không mặc định là nội tại cố định hoặc có đủ cả bốn ô. Các dạng CH hưởng Resonant Power chung theo mục 3 dù ảnh không liệt kê lại.


## 27. Mega Necrozma — hồ sơ bổ sung

Nguồn: ảnh `image(20261127-HHMMSS).png` mã 171138, 171148, 171159, 171205, 171215, 171239, 171304, 171612, 171619 và xác nhận người dùng. Hai ảnh Ultra Burst cùng nội dung, chỉ lưu một kỹ năng. **Cấp Mega; hệ Siêu/Rồng** theo xác nhận. Không gán Resonant Power do không có xác nhận CH. Tất cả kỹ năng Lv.1.

| HP | DAM | CRIT | DEF | ARM | Speed | BST |
|---:|---:|---:|---:|---:|---:|---:|
| 142 | 195 | 195 | 116 | 116 | 161 | 925 |

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Neuroforce (Bị) — đặc tính | Bị động | Đầu mỗi lượt Mega Necrozma, toàn bộ đồng minh hệ Rồng +100% uy lực skill, +50% DEF/ARM (uy lực và thủ không cộng dồn skill sân/hoàn cảnh khác), giảm 90% ST khắc chế trong 3 lượt, không thể xóa. Đầu mỗi lượt, đổi hệ một pet địch ngẫu nhiên thành Rồng trong 1 lượt, không thể xóa. Trong trận bản thân +5% DAM/CRIT, +30% ST khắc chế gây ra. Bất kỳ pet trên sân gục: reset toàn bộ CD skill bản thân. |
| Outrage | Rồng / đơn thể / 50 / CD 3 lượt | Bỏ qua và xóa Hồn Hộ Vệ và hộ thuẫn; DAM hệ Rồng, thêm một đòn CRIT cùng uy lực. Phong ấn tuyệt chiêu toàn địch 3 lượt, không thể xóa. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. |
| Moongeist Beam | Hồn / đơn thể / 55 | Bỏ qua và xóa Hồn Hộ Vệ và hộ thuẫn; DAM hệ Hồn, thêm **một** đòn CRIT cùng hệ, khi khắc chế tăng 100% hiệu quả. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. Người dùng xác nhận “30 lần” trong ảnh là lỗi dịch máy, không phải 30 đòn. |
| Sunsteel Strike | Thép / đơn thể / 60 | Bỏ qua và xóa Hồn Hộ Vệ và hộ thuẫn; DAM hệ Thép, thêm một đòn CRIT. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. Ảnh không ghi riêng uy lực đòn CRIT. |
| Light That Burns the Sky — Nộ dự kiến | Siêu / đơn thể / 100 | Bỏ qua và xóa Hồn Hộ Vệ và hộ thuẫn; đổi hệ mục tiêu thành Rồng 1 lượt, không thể xóa; DAM hệ Siêu và thêm một đòn CRIT cùng uy lực. Khi tấn công hệ Rồng, hệ số tương khắc ×2. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. |
| Prism Armor — bị động/Pro | Bị động | Hưởng PRO đặc biệt và mọi skill bị động của Necrozma Nhật thực và Nguyệt thực; người dùng xác nhận kế thừa riêng nội tại và Pro đặc trưng của từng Necrozma Nhật thực/Nguyệt thực nếu con tương ứng xuất hiện trên sân. Không cần cả hai cùng xuất hiện; nội tại đã kế thừa không mất khi con tương ứng bị hạ gục. Không kế thừa kỹ năng chủ động theo mô tả này. |
| Ultra Burst — bị động/Pro | Bị động | Cứ 2 hiệp nhận một lần hiệu quả +150% uy lực skill, duy trì 1 hiệp. |

- Vai trò: hỗ trợ đội Rồng, cưỡng chế hệ Rồng cho địch, phong ấn Nộ toàn đội, ST hỗn hợp DAM/CRIT, phá khiên/Hồn Hộ Vệ. Đối chiếu hồ sơ Nhật thực (mục 28) và Nguyệt thực (mục 29) để đánh giá Prism Armor; chưa xác định cách xử lý nội tại giới hạn tên chủ thể hoặc cộng dồn. Không tự gán ô Pro, Nộ vẫn dự kiến. Chưa chạy lại benchmark.

## 28. Necrozma Nhật thực — hồ sơ bổ sung

Nguồn: 8 ảnh `image(20261127-HHMMSS).png` mã 171355, 171413, 171417, 171422, 171427, 171432, 171438, 171446. **Cấp thường; hệ Siêu/Thép** theo xác nhận người dùng. Không có Resonant Power. Tất cả kỹ năng Lv.1.

| HP | DAM | CRIT | DEF | ARM | Speed | BST |
|---:|---:|---:|---:|---:|---:|---:|
| 142 | 195 | 97 | 116 | 104 | 145 | 799 |

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Prism Armor (Bị) — đặc tính | Bị động | Trong chiến đấu, mọi Necrozma Nhật thực/Nguyệt thực phe ta +20% DAM/CRIT, +10% SPEED, giảm 15% ST; giảm 25% hiệu quả khắc chế khi chịu ST khắc chế. Bản thân +5% DAM. |
| Photon Geyser | Không thuộc tính / Quần thể / 50 | Bỏ qua và xóa Hồn Hộ Vệ/hộ thuẫn, DAM không thuộc tính. Khi mục tiêu chịu Photon Geyser lần nữa, ảnh ghi “chịu thêm 200 lần sát thương 3%” (nghi lỗi dịch, giữ nguyên, chưa sử dụng tính toán). Nếu đã bị Photon Geyser của Necrozma Nguyệt thực đánh, khóa tuyệt chiêu 100 hiệp không thể xóa (giữ nguyên số ảnh, cần xác nhận). Đánh trúng bay, đào đất, Shadow Force; luôn trúng. |
| Mirror Light | Thép / đơn thể / 70 | Bỏ qua và xóa Hồn Hộ Vệ/hộ thuẫn; DAM Thép, +50% ST lên địch đang bị khống chế và có debuff/hiệu ứng bất lợi. Luôn trúng. |
| Psycho Cut | Không thuộc tính / đơn thể / 55 | Bỏ qua và xóa Hồn Hộ Vệ/hộ thuẫn; DAM không thuộc tính. HP mục tiêu dưới 50%: ST tăng đến 250%. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. |
| Searing Sunraze Smash — Nộ (đã xác nhận) | Thép / đơn thể / 150 | Bỏ qua và xóa Hồn Hộ Vệ/hộ thuẫn và mọi buff có lợi; DAM Thép, +50% ST và tỉ lệ bạo kích cao lên địch đang bị khống chế và có debuff/hiệu ứng bất lợi. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. |
| Bờm Hoàng Hôn | Bị động/Pro | Khi HP của tất cả Necrozma Nhật thực/Nguyệt thực phe ta dưới 50%, bản thân tăng lực hành động và hành động liên tiếp một lần, CD 2 hiệp. |
| Hàm Quang | Bị động/Pro | Mọi Necrozma Nhật thực/Nguyệt thực phe ta +50% Bền và phản xạ hiệu quả bất lợi. |

- Chưa xác định ô Pro. Người dùng xác nhận Searing Sunraze Smash là Nộ, Photon Geyser là skill cơ bản, và “chịu buff bất lợi” nghĩa là có debuff/hiệu ứng bất lợi trong Mirror Light/Searing Sunraze Smash. Còn cần xác nhận hai cụm số bất thường Photon Geyser. Đã bổ sung hồ sơ Nguyệt thực tại mục 29; chưa mô phỏng đội Necrozma.


## 29. Necrozma Nguyệt thực — hồ sơ bổ sung

Nguồn: 9 ảnh `image(20261127-HHMMSS).png` mã 172259, 172304, 172310, 172314, 172320, 172326, 172331, 172336, 172344. **Hệ Siêu/Hồn** xác nhận trực tiếp từ ảnh tên pet. Cấp thường tạm xác định theo tên dạng và hồ sơ đối ứng Nhật thực; chưa được người dùng xác nhận riêng. Không gán Resonant Power hoặc skill phụ Dynamax. Tất cả kỹ năng Lv.1 (nhãn Lv.1 của Menacing Moonraze Maelstrom bị chồng lên tên trong ảnh).

| HP | DAM | CRIT | DEF | ARM | Speed | BST |
|---:|---:|---:|---:|---:|---:|---:|
| 142 | 97 | 195 | 104 | 116 | 145 | 799 |

| Kỹ năng | Hệ / phạm vi / uy lực | Nội dung |
|---|---|---|
| Prism Armor (Bị) — đặc tính | Bị động | Trong chiến đấu, mọi Necrozma Nhật thực và Nguyệt thực phe ta +20% DAM/CRIT, +10% SPEED, giảm 15% ST; hiệu quả khắc chế giảm 25% khi chúng chịu ST nguyên tố khắc chế. Bản thân +5% CRIT. |
| Photon Geyser | Không thuộc tính / Quần thể / 50 | Bỏ qua và xóa Hồn Hộ Vệ và hộ thuẫn; gây ST không thuộc tính **DAM** (giữ đúng ảnh dù Nguyệt thực thiên về CRIT). Khi mục tiêu chịu Photon Geyser lần nữa, ảnh ghi “chịu thêm 200 lần sát thương 3%” (nghi lỗi dịch). Nếu mục tiêu từng chịu Photon Geyser của Necrozma Nhật thực, khóa tuyệt chiêu 100 hiệp, không thể xóa (số hiệp theo ảnh, chưa xác nhận). Đánh trúng bay, đào đất, Shadow Force; luôn trúng. |
| Shadow Claw | Hồn / đơn thể / 70 | Bỏ qua và xóa Hồn Hộ Vệ, hộ thuẫn và tất cả buff có lợi; gây ST CRIT hệ Hồn, +50% ST lên địch đang bị khống chế và có debuff/hiệu ứng bất lợi. Luôn trúng. |
| Psycho Cut | Không thuộc tính / đơn thể / 55 | Bỏ qua và xóa Hồn Hộ Vệ và hộ thuẫn; gây ST CRIT không thuộc tính. Nếu HP hiện tại mục tiêu dưới 50%, ST tăng đến 250%. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. |
| Menacing Moonraze Maelstrom — Nộ dự kiến | Hồn / đơn thể / 150 | Bỏ qua và xóa Hồn Hộ Vệ và hộ thuẫn; gây ST CRIT hệ Hồn; +50% ST và tỉ lệ bạo kích cao đối với địch đang bị khống chế và có debuff/hiệu ứng bất lợi. Đánh trúng bay, đào đất, Shadow Force; luôn trúng. Không ghi xóa buff có lợi như Nộ của Nhật thực. |
| Cánh Bình Minh | Bị động/Pro | Khi HP của tất cả Necrozma Nhật thực và Nguyệt thực phe ta dưới 50%, bản thân nhận 50% giảm ST trong 1 hiệp; tấn công hút HP bằng 50% ST gây ra trong 1 hiệp. CD 2 hiệp. |
| Thừa Ảnh | Bị động/Pro | Đầu hiệp đấu, mọi Necrozma Nhật thực và Nguyệt thực phe ta thả một lần hiệu ứng Shadow; trong thời gian hiệu lực, tất cả pet địch không thể tăng DAM, CRIT, DEF, ARM. Duy trì 1 hiệp. |

### 29.1. Hiệp đồng ba Necrozma

- **Mega Necrozma / Nhật thực / Nguyệt thực:** tổng BST gốc 925 + 799 + 799 = **2523**, không tính buff hoặc kế thừa. Đây chỉ là tổng chỉ số gốc, không phải thước đo sức mạnh chiến đấu.
- Hai dạng Nhật/Nguyệt đối xứng DAM/CRIT và DEF/ARM; cùng HP, Speed, BST. Nhật thực thiên DAM, Nguyệt thực thiên CRIT. Photon Geyser của cả hai đều ghi DAM trong ảnh; chưa xác nhận đây là thiết kế hay lỗi dịch ở Nguyệt thực.
- Hai Photon Geyser có thể phối hợp khóa Nộ toàn địch nếu từng mục tiêu thỏa điều kiện bị trúng chiêu của dạng còn lại. Hai thông số bất thường về ST lần đánh sau và thời gian khóa Nộ chưa được người dùng xác nhận; không dùng chúng như số liệu chắc chắn trong tính toán.
- Prism Armor của Mega kế thừa nội tại và Pro đặc trưng của từng dạng Nhật/Nguyệt có mặt trên sân một cách độc lập; giữ hiệu ứng đã kế thừa sau khi dạng tương ứng gục (xác nhận người dùng). Không kế thừa skill chủ động. Chưa xác định việc các hiệu ứng chỉ đích danh Nhật/Nguyệt có mở rộng cho Mega hay không, cũng như quy tắc cộng dồn giữa các bản sao Prism Armor hoặc Shadow.
- Neuroforce của Mega hỗ trợ đồng minh hệ Rồng; theo hệ cơ thể đã biết, Nhật thực (Siêu/Thép) và Nguyệt thực (Siêu/Hồn) không tự thỏa điều kiện này. Không tự coi chúng được đổi hệ nhờ Neuroforce (chiêu chỉ đổi hệ địch).
- Các cơ chế hỗ trợ gồm phá khiên/Hồn Hộ Vệ, phản debuff (Hàm Quang), khóa tăng chỉ số (Thừa Ảnh), đẩy lượt (Bờm Hoàng Hôn) và tự giảm ST/hút HP (Cánh Bình Minh). Điều kiện dưới 50% của hai Pro giữ nguyên theo ảnh: HP của tất cả Necrozma Nhật thực/Nguyệt thực phe ta dưới 50%; chưa rõ tính cả pet đã gục hay không.
- Chưa gán ô Pro cụ thể; Nộ Nguyệt thực nhận diện dự kiến theo thứ tự và uy lực. Không có dữ liệu đột phá của bộ ba trong danh sách đã xác nhận. Chưa chạy benchmark đội này.

### 29.2. Các điểm chờ xác nhận

1. Necrozma Nguyệt thực có đúng là cấp thường, và Menacing Moonraze Maelstrom có đúng là Nộ không?
2. Photon Geyser của cả hai dạng: cụm “chịu thêm 200 lần sát thương 3%” và khóa Nộ 100 hiệp có giá trị chính xác là bao nhiêu? Riêng Nguyệt thực, đòn Photon Geyser có thực sự dùng DAM không?
3. Chưa xác nhận cách cộng dồn Prism Armor giữa hai dạng và với Mega, đối tượng được hưởng khi kế thừa hiệu ứng chỉ đích danh, hoặc cơ chế các Pro điều kiện HP khi một dạng đã gục.


## 30. Quy tắc hiện hành, đột phá và ràng buộc phân đội (28/11/2026)

### 30.1. Quy tắc chung C1–C6

Các xác nhận dưới đây ưu tiên hơn các quy tắc lịch sử của hồ sơ nền. Các giải đáp riêng theo pet được lưu trong file đột phá.
- **C1:** Ô hoặc nhánh trống là không có đột phá, không phải chưa gửi đủ. Giữ kỹ năng gốc ở ô không có đột phá.
- **C2:** Chọn P/X/Y độc lập từng ô, mỗi ô chỉ một kỹ năng đột phá có hiệu lực; được đổi giữa nhánh đột phá, không thể trở lại kỹ năng gốc sau đột phá.
- **C3:** Hành động liên tục được tính là một hiệp mới, giảm CD/thời hạn buff và kích hoạt đặc tính đầu hiệp (theo câu hỏi đã gửi trong chat). Không tự suy ra lượng Nộ hay quy tắc xác suất riêng của từng pet.
- **C4:** Các skill hoàn cảnh có thể cùng tồn tại. Với pet hưởng được cả hai, dùng hoàn cảnh mới nhất; pet chỉ hưởng một hoàn cảnh không bị ảnh hưởng bởi hoàn cảnh mới không phù hợp. Sân không mất khi người thi triển gục; có thời hạn riêng, thường 3 lượt. Không mặc định mọi buff sân có cùng thời hạn; xét mô tả cụ thể.
- **C5:** Thu hoạch = Thu hồi = Gặt Hái = Harvest. Miễn hiệu quả mất HP không chặn Harvest. Tụt máu có số % rõ thì đốt lượng HP ghi mỗi lượt; chảy máu/bại huyết là không thể hồi máu. Nếu mô tả không ghi % mất máu, quy về không thể hồi máu do khả năng lỗi dịch; giữ nguyên điều kiện đặc biệt ghi rõ như chuyển hồi máu thành sát thương. Không đồng nhất mọi sát thương theo HP với Harvest.
- **C6:** Ưu tiên đội không trùng pet nhưng hiệp đồng vận hành là tiêu chí chính; cho phép trùng khi pet thực sự là slot tối ưu của đội khác. Ví dụ Rayquaza dùng Outrage cho đội Rồng và Dragon Ascent cho đội Bay. Không ép giới hạn số lượt trùng chỉ để đạt 31 đội. Quy tắc ra trận chung đã xác nhận: toàn bộ nhóm C6.1–C6.10 đều được phép ghép chung (tối đa 3 pet mỗi đội). Riêng Ceruledge và Armarouge không được ra trận cùng nhau. Xem C6 bổ sung bên dưới. Arceus Sáng Thế chỉ lấy CH Dynamax như yêu cầu ban đầu.

### 30.2. Các tổ hợp hợp lệ và ngoại lệ

- C6.1: Mewtwo X, Mewtwo Y, Dark Mewtwo X, Armor Mewtwo: được ghép chung, chọn tối đa 3.
- C6.2: Dialga + Primal Dialga: được.
- C6.3: Ho-Oh + Dark Ho-Oh: được.
- C6.4: Lugia + Shadow Lugia: được.
- C6.5: Zygarde + Zygarde Flare: được.
- C6.6: Zoroark + Master of Illusions: được.
- C6.7: Nihilego + Lusamine Nihilego: được.
- C6.8: Entei + Spell of the Unown: được.
- C6.9: Mega Necrozma + Necrozma Nhật thực + Necrozma Nguyệt thực: được.
- C6.10: Black Kyurem + White Kyurem + Unova Kyurem: được.
- Ngoại lệ: **Ceruledge và Armarouge không được ra trận cùng nhau** (người dùng ghi armourouge). Đây là ràng buộc cứng khi phân đội; loại phương án cũ Song Giáp Hỏa ghép cả hai. Không tự suy ra các cặp ngoài danh sách đều hợp lệ.

### 30.3. Đột phá và hệ cơ thể

- Đã đủ 18/18 hồ sơ đột phá; nội dung chi tiết, phân nhánh, build và tất cả giải đáp theo pet nằm trong `Pokeland_Legends_Dot_pha_18_Pokemon_v1.0.md`.
- Dark Mewtwo X (Shadow Mewtwo X CH) có hệ Hồn/Ác, không dùng hệ Siêu/Đánh của Mewtwo X thường.
- Thông tin đột phá ưu tiên hơn bộ nền tại ô đã đột phá, không cộng hai bộ cùng lúc.
- Mục tiêu phân đội là tối ưu vận hành, ưu tiên không trùng nhưng cho phép trùng nếu phù hợp nhất với một cấu hình khác; không ép đúng 31 đội. Chưa chạy lại benchmark hoặc chốt phân đội toàn cục.
