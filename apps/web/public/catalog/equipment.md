# Pokeland Legends — Set trang bị và đạo cụ đeo

**Phiên bản 1.0 — 29/11/2026**

Nguồn: 7 ảnh giao diện thưởng đủ bộ và kỹ năng của bộ, 11 ảnh đạo cụ đeo và kỹ năng –T, 5 ảnh bộ khuếch đại 2 sao và văn bản về 30 đạo cụ dành riêng do người dùng cung cấp ngày 29/11/2026. Nội dung ghi lại mô tả trong game và quy ước người dùng; chưa kiểm thử thực chiến. Tài liệu độc lập với hồ sơ Pokémon và cơ chế PvP.

## 1. Quy ước

- Mỗi set có 3 món: trang sức, áo, giày (người dùng xác nhận).
- Khi chọn một set, mặc định trang bị đủ 3/3 món và nhận toàn bộ thưởng đủ bộ cùng các kỹ năng được hiển thị của set đó. Không xét mặc lẻ hoặc phối các set.
- Chỉ ghi chỉ số thưởng đủ bộ, không nhân ba lần theo số món; chưa có dữ liệu chỉ số riêng của từng món.
- DAM = công vật lý; CRIT = đặc công; DEF = thủ vật lý; ARM = thủ đặc biệt; SPEED = tốc độ; HP = sinh lực. CRIT khác tỉ lệ bạo kích và sát thương bạo kích.
- Giữ nguyên các số liệu, ngưỡng HP nghiêm ngặt (dưới 50%, dưới 30%), xác suất, thời hạn và tên hiệu ứng. “Vĩnh viễn” được ghi theo mô tả chiến đấu, không suy ra hiệu lực ngoài trận.
- Nộ ghi theo % như trong game, không tự đổi thành số điểm hoặc đặt trần.
- Mức độ bằng chứng: mô tả từng set = DOCUMENTED (ảnh); quy ước full set và các giải nghĩa xác nhận ngày 29/11/2026 = USER_CONFIRMED; cơ chế không ghi trong ảnh = UNKNOWN.
- Chưa tích hợp trang bị hay đạo cụ vào Combat Engine, chưa tính lại xếp hạng.

## 2. Set trang bị

### 2.1. Bảng thưởng đủ bộ

| ID | Set | DAM | CRIT | DEF | ARM | SPEED | HP | Kỹ năng hiển thị |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| SET-01 | Bộ Sen Đỏ Vĩnh Hằng | — | — | +24% | +24% | +18% | +18% | 3 |
| SET-02 | Bộ Sen Đỏ Đấu Vương | +18% | +18% | — | — | +18% | +18% | 3 |
| SET-03 | Bộ Sen Đỏ Kiên Định | +18% | +18% | — | — | +18% | +18% | 3 |
| SET-04 | Bộ Sen Đỏ Nguyên Thủy | — | — | +24% | +24% | +18% | +18% | 3 |
| SET-05 | Bộ Sen Đỏ Trụ Thần | — | — | +24% | +24% | +18% | +18% | 3 |
| SET-06 | Bộ Sen Đỏ Ho-Oh | +18% | +18% | — | — | +18% | +18% | 3 |
| SET-07 | Bộ Sen Đỏ Sấm Sét | +18% | +18% | — | — | +18% | +18% | 2 |

Dấu —: không có chỉ số thưởng tương ứng trong ảnh đủ bộ; không phải dữ liệu chỉ số từng món.

### 2.2. SET-01 — Bộ Sen Đỏ Vĩnh Hằng

Nguồn: `Screenshot 2026-11-29 125158.png`.

Thưởng đủ bộ: +24% DEF, +24% ARM, +18% SPEED, +18% HP.

**Vĩnh Hằng**
- Bền +10% (USER_CONFIRMED: Bền là giảm sát thương bạo kích phải nhận; chưa xác nhận công thức áp dụng cụ thể).
- Sát thương phải chịu ở 50 hiệp đầu −3%.

**Bất Diệt**
- Sát thương phải chịu khi chiến đấu −15%.

**Bá Thể**
- Tăng hiệu quả của Hộ Thể.
- Khi chịu sát thương, nhận được hộ thuẫn tương đương 20% giới hạn HP, kéo dài 2 hiệp, CD 1 hiệp.

### 2.3. SET-02 — Bộ Sen Đỏ Đấu Vương

Nguồn: `Screenshot 2026-11-29 125149.png`.

Thưởng đủ bộ: +18% DAM, +18% CRIT, +18% SPEED, +18% HP.

**Chiến Vương**
- Tỉ lệ bạo kích +10%.
- Sát thương tạo ra ở 50 hiệp đầu +3%.

**Huyết Chiến**
- Khi chiến đấu, lần đầu HP của pet còn dưới 50%, tỉ lệ bạo kích và tỉ lệ trúng vĩnh viễn +50%.

**Chiến Thần**
- Tăng hiệu quả của Chiến Ý.
- Sát thương bạo kích tạo ra ở 50 hiệp đầu +3%.

### 2.4. SET-03 — Bộ Sen Đỏ Kiên Định

Nguồn: `Screenshot 2026-11-29 125139.png`.

Thưởng đủ bộ: +18% DAM, +18% CRIT, +18% SPEED, +18% HP.

**Kiên Định**
- Sát thương bạo kích +24%.
- Khi bắt đầu chiến đấu, nhận được 3% nộ.
- Khi chịu sát thương, tăng 10% nộ.
- Mỗi lần chịu sát thương xong, tỉ lệ bạo kích +3% (được cộng dồn đến 99%).

**Viện Hộ**
- Khi bắt đầu mỗi hiệp, nhận được 10% nộ.

**Bạo Nộ**
- Tăng hiệu quả của Thịnh Nộ.
- Tấn công xong nhận được thêm 20% nộ.

### 2.5. SET-04 — Bộ Sen Đỏ Nguyên Thủy

Nguồn: `Screenshot 2026-11-29 125129.png`.

Thưởng đủ bộ: +24% DEF, +24% ARM, +18% SPEED, +18% HP.

**Nguyên Thủy**
- Tỉ lệ trúng +10%.
- Sát thương phải chịu −10%.
- Mỗi lần chịu sát thương đều có tỉ lệ phát động hiệu quả giảm thương 50%, kéo dài 1 hiệp. Ảnh không ghi xác suất phát động; người dùng xác nhận hiện chưa biết xác suất (UNKNOWN).
- Khi bắt đầu mỗi hiệp đầu, Trúng +5% (tối đa cộng 50%). Giữ cách ghi “mỗi hiệp đầu” trong ảnh.

**Hỗn Độn**
- Khi chiến đấu, mỗi lần chịu sát thương đều có tỉ lệ phát động hiệu quả Né 50%, kéo dài 1 hiệp. Ảnh không ghi xác suất phát động; người dùng xác nhận hiện chưa biết xác suất (UNKNOWN).

**Thái Sơ**
- Tăng hiệu quả của Ban Sơ.
- Tỉ lệ né ở 50 hiệp đầu +3%.

### 2.6. SET-05 — Bộ Sen Đỏ Trụ Thần

Nguồn: `Screenshot 2026-11-29 125122.png`.

Thưởng đủ bộ: +24% DEF, +24% ARM, +18% SPEED, +18% HP.

**Regigigas**
- Sát thương phải chịu −30%.
- Lần đầu HP của pet còn dưới 30%, xóa tất cả hiệu quả bất lợi của bản thân và vĩnh viễn nhận được hiệu quả Safeguard.
- Safeguard: không chịu ảnh hưởng của bất kỳ hiệu quả khống chế.
- Mỗi lần chịu sát thương, tỉ lệ né +3% (được cộng dồn đến 30%).

**Quang Diệu**
- Khi chiến đấu, −10% tỉ lệ trúng của đối thủ (hiệu quả không thể bị xóa).
- Có thể cộng dồn nhiều hiệu quả ánh sáng.

**Triều Thánh**
- Tăng hiệu quả của Thành Kính.
- DEF, ARM của cả đội +30%.
- USER_CONFIRMED: hiệu ứng tăng DEF/ARM toàn đội từ nhiều pet cùng mặc bộ Trụ Thần được cộng dồn. USER_CONFIRMED (S04): cộng tuyến tính, 3 pet cùng mặc cấp +90% DEF/ARM toàn đội.

### 2.7. SET-06 — Bộ Sen Đỏ Ho-Oh

Nguồn: `Screenshot 2026-11-29 125112.png`.

Thưởng đủ bộ: +18% DAM, +18% CRIT, +18% SPEED, +18% HP.

**Ho-Oh**
- Tỉ lệ bạo kích +10%.
- Khi chiến đấu, pet có thể ngăn 1 lần sát thương chí mạng, hồi đầy máu (mỗi trận chỉ phát động 1 lần).
- USER_CONFIRMED: “sát thương chí mạng” ở đây là đòn gây tử trận, không phải đòn bạo kích thông thường.
- Lần đầu HP của pet còn dưới 30%, sát thương tạo ra vĩnh viễn +50%.

**Cầu Vồng**
- Khi bắt đầu mỗi hiệp, sát thương tạo ra +5% (được cộng dồn 100%).

**Hủy Diệt**
- Tăng hiệu quả của Dục Hỏa.
- Lần đầu HP của pet còn dưới 50%, tỉ lệ bạo kích, sát thương bạo kích và sát thương khắc chế tạo ra vĩnh viễn +50%.

### 2.8. SET-07 — Bộ Sen Đỏ Sấm Sét

Nguồn: `Screenshot 2026-11-29 125102.png`.

Thưởng đủ bộ: +18% DAM, +18% CRIT, +18% SPEED, +18% HP.

**Sấm Sét**
- 3 hiệp đầu SPEED +20%.
- Khi chiến đấu, mỗi lần đánh trúng, có 50% tỉ lệ tạo ((DAM+CRIT)*100%) sát thương lên tất cả kẻ địch, và tăng 30% SPEED cho bản thân, kéo dài 2 hiệp.

**Thiên Kiếp**
- Tăng hiệu quả của Thần Phạt.
- Mỗi lần đánh trúng, có 40% tỉ lệ tạo ((DAM+CRIT)*100%) sát thương lên 1 kẻ địch.

USER_CONFIRMED: xác suất phát động đòn phụ của Sấm Sét (50%) và Thiên Kiếp (40%) được xét theo từng hit đánh trúng, không phải mỗi lần sử dụng kỹ năng. USER_CONFIRMED (S06): hai đòn phụ có thể cùng phát động trên một hit; đòn phụ không tự kích hoạt đòn phụ khác. Chưa rõ cách đếm hit đa mục tiêu.

Ảnh chỉ hiển thị 2 kỹ năng của bộ Sấm Sét; không tự thêm kỹ năng thứ ba.

## 3. Đạo cụ đeo

### 3.1. Quy tắc trang bị

- USER_CONFIRMED (29/11/2026): mỗi pet chỉ được đeo tối đa 1 đạo cụ; mỗi đạo cụ đeo gắn tối đa 1 bộ khuếch đại (1/1).
- Đạo cụ đeo là hạng mục riêng, không đồng nhất với trang sức trong set áo/giày.
- Cả 11 ảnh ghi “★★ (tối đa) · Truyền Cấp 30” và “Mọi Pokémon đều mang được”. Trong đó 10 đạo cụ ghi Cộng Hưởng, riêng Nam Châm không ghi Cộng Hưởng.
- Kỹ năng đầu tiên trên ảnh là hiệu ứng của đạo cụ; USER_CONFIRMED: kỹ năng mang hậu tố –T là kỹ năng của chính đạo cụ, không thuộc bộ khuếch đại và không chiếm ô khuếch đại. Lưu riêng hiệu ứng chính của đạo cụ, kỹ năng –T đi kèm và bộ khuếch đại. USER_CONFIRMED (T04, G01–G04): kỹ năng –T/C cố định, không tẩy đổi; cả ba pet dùng được cùng set, cùng đạo cụ phổ thông, cùng bộ khuếch đại; mọi bộ khuếch đại tương thích mọi đạo cụ.
- Chỉ số bên trái là “Vật phẩm cho (kèm Truyền)” ở cấp độ ghi trong ảnh, giữ nguyên dấu phân cách hàng nghìn. Không cộng trực tiếp vào BST nền và không tự quy đổi về thang chỉ số hồ sơ Pokémon.
- Dữ liệu ảnh = DOCUMENTED; văn bản người dùng cung cấp = DOCUMENTED_USER_TEXT (nhãn nguồn của tài liệu này); giới hạn số ô = USER_CONFIRMED; những cơ chế chưa có mô tả = UNKNOWN.

### 3.2. Chỉ số vật phẩm (kèm Truyền)

| Nhóm chỉ số | HP | DAM | CRIT | DEF | ARM | SPEED |
|---|---:|---:|---:|---:|---:|---:|
| A (10 đạo cụ phổ thông 2 sao Cộng Hưởng và 4 đạo cụ dành riêng mục 3.10, 3.12) | +131.785 | +27.618 | +17.618 | +26.878 | +16.878 | +6.121 |
| B (Nam Châm 2 sao và 26 đạo cụ dành riêng mục 3.8, 3.10, 3.12, 3.14, 3.18) | +129.740 | +27.164 | +17.164 | +26.552 | +16.552 | +6.100 |

### 3.3. Danh mục đạo cụ phổ thông

| ID | Tên | Nhóm chỉ số | Kỹ năng –T trong ảnh |
|---|---|---|---|
| ITEM-01 | Đồ Ăn Thừa 2 Sao–Cộng Hưởng | A | Bảo Vệ–T (TSK-01) |
| ITEM-02 | Nam Châm 2 sao | B | Đánh Mạnh–T (TSK-02) |
| ITEM-03 | Kính Wide 2 Sao–Cộng Hưởng | A | Né–T (TSK-03) |
| ITEM-04 | Metal Coat 2 Sao–Cộng Hưởng | A | Đánh Mạnh–T (TSK-02) |
| ITEM-05 | Muscle Band 2 Sao–Cộng Hưởng | A | Khát Máu–T (TSK-04) |
| ITEM-06 | Tro Gỗ 2 Sao–Cộng Hưởng | A | Đánh Mạnh–T (TSK-02) |
| ITEM-07 | Mystic Water 2 Sao–Cộng Hưởng | A | Đánh Mạnh–T (TSK-02) |
| ITEM-08 | Quick Claw 2 Sao–Cộng Hưởng | A | Thần Tốc–T (TSK-05) |
| ITEM-09 | Kính Vạn Hoa 2 Sao–Cộng Hưởng | A | Khát Máu–T (TSK-04) |
| ITEM-10 | Đai Đen 2 Sao–Cộng Hưởng | A | Đánh Mạnh–T (TSK-02) |
| ITEM-11 | Long Nha 2 Sao–Cộng Hưởng | A | Đánh Mạnh–T (TSK-02) |

### 3.4. Hiệu ứng cố định của từng đạo cụ phổ thông

#### ITEM-01 — Đồ Ăn Thừa 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060303).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Sau khi đeo đạo cụ, khi kết thúc mỗi hiệp, hồi 20% HP tối đa. Khi được trị liệu, tăng 20 hiệu quả trị liệu.
- Kỹ năng –T hiển thị trong ảnh: TSK-01 — Bảo Vệ–T.
- Ghi chú: Ảnh ghi “20 hiệu quả trị liệu”; USER_CONFIRMED (D01): +20% hiệu quả trị liệu.

#### ITEM-02 — Nam Châm 2 sao

Nguồn: `image(20261129-060312).png`.

- Nhóm chỉ số: B; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Sau khi đeo, uy lực skill hệ Điện, Cỏ, Yêu của pet đeo tăng 31%.
- Kỹ năng –T hiển thị trong ảnh: TSK-02 — Đánh Mạnh–T.
- Ghi chú: Tên kỹ năng trong ảnh: Magnet 2 sao. Đây là bản 2 sao không ghi Cộng Hưởng; không tự bổ sung hiệu ứng của bản Cộng Hưởng.

#### ITEM-03 — Kính Wide 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060322).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Phóng to đồ vật. Đeo vào tỉ lệ Trúng và tỉ lệ khống chế tăng 39%, và miễn dịch hiệu quả khống chế trong 6 hiệp.
- Kỹ năng –T hiển thị trong ảnh: TSK-03 — Né–T.
- Ghi chú: Chưa xác nhận cách tính tỉ lệ khống chế và mốc bắt đầu 6 hiệp.

#### ITEM-04 — Metal Coat 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060331).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Uy lực skill hệ Thép, Siêu, Thường của pet đeo tăng 40%, sát thương khắc chế gây ra tăng 100%.
- Kỹ năng –T hiển thị trong ảnh: TSK-02 — Đánh Mạnh–T.

#### ITEM-05 — Muscle Band 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060343).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Uy lực skill vật lý tăng 30%; sau mỗi lần thi triển kỹ năng, uy lực đều tăng 2%.
- Kỹ năng –T hiển thị trong ảnh: TSK-04 — Khát Máu–T.
- Ghi chú: USER_CONFIRMED (D03/D04): không giới hạn cộng dồn +2%; thời hạn và phạm vi skill chưa chốt.

#### ITEM-06 — Tro Gỗ 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060352).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Nhiên liệu đốt. Uy lực skill hệ Lửa, Đất, Nham của pet đeo tăng 40%, sát thương khắc chế gây ra tăng 100%.
- Kỹ năng –T hiển thị trong ảnh: TSK-02 — Đánh Mạnh–T.

#### ITEM-07 — Mystic Water 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060401).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Uy lực skill hệ Nước, Băng, Sâu của pet đeo tăng 40%, sát thương khắc chế gây ra tăng 100%.
- Kỹ năng –T hiển thị trong ảnh: TSK-02 — Đánh Mạnh–T.

#### ITEM-08 — Quick Claw 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060411).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Đeo xong có lúc SPEED tăng 30%, miễn nhiễm trong 6 vòng BUFF khống chế.
- Kỹ năng –T hiển thị trong ảnh: TSK-05 — Thần Tốc–T.
- Ghi chú: Giữ nguyên cách diễn đạt “có lúc” và “6 vòng” trong ảnh. USER_CONFIRMED (D02): SPEED +30% có xác suất kích hoạt. MODEL (D02): dùng 50% mỗi lần xét kích hoạt hợp lệ để nghiên cứu cân bằng, không phải tỷ lệ chính thức. Chưa xác nhận điều kiện/thời điểm xét, thời hạn hoặc thời điểm bắt đầu miễn nhiễm. Không thay xác suất 40% của Thần Tốc-T.

#### ITEM-09 — Kính Vạn Hoa 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060421).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Uy lực skill dạng đặc biệt tăng 30%, sau mỗi lần thi triển kỹ năng thì uy lực đều tăng 2%.
- Kỹ năng –T hiển thị trong ảnh: TSK-04 — Khát Máu–T.
- Ghi chú: USER_CONFIRMED (D03/D04): không giới hạn cộng dồn +2%; thời hạn và phạm vi skill chưa chốt.

#### ITEM-10 — Đai Đen 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060430).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Uy lực skill hệ Đánh, Độc, Hồn của pet đeo tăng 40%, sát thương khắc chế gây ra tăng 100%.
- Kỹ năng –T hiển thị trong ảnh: TSK-02 — Đánh Mạnh–T.

#### ITEM-11 — Long Nha 2 Sao–Cộng Hưởng

Nguồn: `image(20261129-060441).png`.

- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.
- Hiệu ứng: Uy lực skill hệ Rồng, Bay, Ác của pet đeo tăng 40%, sát thương khắc chế gây ra tăng 100%.
- Kỹ năng –T hiển thị trong ảnh: TSK-02 — Đánh Mạnh–T.

### 3.5. Danh mục kỹ năng –T của đạo cụ (USER_CONFIRMED)

Các kỹ năng –T dưới đây được trích từ ô kỹ năng thứ hai trong 11 ảnh đạo cụ; người dùng xác nhận đây là kỹ năng của đạo cụ, không phải vật phẩm khuếch đại. ID TSK-01 đến TSK-05 thay thế ID lịch sử AMP-01 đến AMP-05 để phân biệt hai nhóm. Các ảnh có cùng tên và mô tả được gộp thành một định nghĩa, không nhân số lượng hiệu ứng.

| ID | Kỹ năng –T | Hiệu ứng |
|---|---|---|
| TSK-01 | Bảo Vệ–T | Khi bị tấn công, có 50% tỉ lệ tăng 30% DEF & ARM cho bản thân, kéo dài 2 hiệp. USER_CONFIRMED (T02): xét theo từng đòn, buff cộng dồn. |
| TSK-02 | Đánh Mạnh–T | Tăng 12% DAM và CRIT. |
| TSK-03 | Né–T | Tăng 10% Né. |
| TSK-04 | Khát Máu–T | Mỗi lần tấn công hút 30% sát thương chuyển thành HP cho bản thân. |
| TSK-05 | Thần Tốc–T | Khi vào trận, 40% tỉ lệ tăng 100% SPEED cho pet, kéo dài 1 hiệp. |

Nguồn từng kỹ năng –T: tra bảng đạo cụ tại mục 3.3 và ảnh tương ứng mục 3.4.

### 3.6. Phạm vi hệ của các đạo cụ tăng uy lực

| Đạo cụ | Hệ kỹ năng được tăng uy lực | Tăng uy lực | Tăng sát thương khắc chế theo ảnh |
|---|---|---:|---:|
| Nam Châm | Điện / Cỏ / Yêu | 31% | Không ghi |
| Metal Coat | Thép / Siêu / Thường | 40% | 100% |
| Tro Gỗ | Lửa / Đất / Nham | 40% | 100% |
| Mystic Water | Nước / Băng / Sâu | 40% | 100% |
| Đai Đen | Đánh / Độc / Hồn | 40% | 100% |
| Long Nha | Rồng / Bay / Ác | 40% | 100% |

Sáu nhóm hệ liệt kê đủ 18 hệ thông thường, mỗi hệ xuất hiện một lần (Nham tương ứng Đá theo quy ước dữ liệu hiện hành). Xét hệ của **kỹ năng**, không xét hệ cơ thể. Không tự mở rộng sang ∞ hoặc Không thuộc tính. USER_CONFIRMED (D05): tăng 100% ST khắc chế nghĩa là nhân đôi phần ST thưởng do khắc hệ, không nhân đôi toàn đòn. Chưa chốt phạm vi hệ được hưởng.

### 3.7. Bộ khuếch đại 2 sao — ảnh riêng

Năm vật phẩm dưới đây được giao diện ghi rõ loại “Bộ khuếch đại · ★★”. Chỉ số cộng của cả năm giống nhau:

| HP | DAM | CRIT | DEF | ARM | SPEED |
|---:|---:|---:|---:|---:|---:|
| +30.260 | +5.836 | +4.391 | +5.836 | +4.391 | +300 |

| ID | Tên | Hiệu ứng trong trận | Nguồn ảnh |
|---|---|---|---|
| AMP-06 | Chúc Phúc Muôn Nơi 2 sao | Không có hiệu ứng đặc biệt trong trận: chỉ cộng các chỉ số ghi ở trên. | `image(20261129-060457).png` |
| AMP-07 | Tẩy Lôi Điện 2 sao | Khi chiến đấu tăng 10% Trúng cho người đeo. | `image(20261129-060513).png` |
| AMP-08 | Luyện Lửa Nóng 2 sao | Khi chiến đấu tăng 15% tỉ lệ Bạo kích cho người đeo. | `Screenshot 2026-11-29 130502.png` |
| AMP-09 | Ngâm Nước 2 sao | Khi chiến đấu tăng 15% tỉ lệ Kháng bạo cho người đeo (ảnh ghi 15 không có dấu %; người dùng xác nhận đơn vị là %). | `image(20261129-060543).png` |
| AMP-10 | Gió Bay Nhanh 2 sao | Khi chiến đấu tăng 10% Né bạo cho người đeo. | `image(20261129-060555).png` |

- Chúc Phúc Muôn Nơi chỉ cộng chỉ số, không có hiệu ứng đặc biệt trong trận.
- USER_CONFIRMED: Ngâm Nước tăng 15% Kháng bạo.
- USER_CONFIRMED: Kháng bạo làm giảm xác suất bị bạo kích; Né bạo là xác suất né đòn bạo kích; Bền giảm sát thương bạo kích phải nhận. Đây là ba cơ chế khác nhau, không đồng nhất với Né thông thường. Chưa xác nhận công thức và thứ tự xử lý giữa các cơ chế.
- Chưa xác định chỉ số “Vật phẩm cho (kèm Truyền)” của đạo cụ đã bao gồm chỉ số khuếch đại hay chưa; tránh cộng hai lần.
- Giới hạn đã xác nhận vẫn là 1 đạo cụ/pet, 1 bộ khuếch đại/đạo cụ. Kỹ năng –T thuộc đạo cụ, không thay thế bộ khuếch đại và không chiếm thêm ô. Build có thể gồm đủ set, một đạo cụ với kỹ năng –T của nó và một bộ khuếch đại.

### 3.8. Đạo cụ dành riêng cho Pokémon — đợt 1

Nguồn: văn bản người dùng cung cấp trong cuộc trò chuyện ngày 29/11/2026 (DOCUMENTED_USER_TEXT; chưa có ảnh riêng để đối chiếu). Danh mục đang bổ sung, chưa phải toàn bộ đạo cụ dành riêng.

Cả 8 đạo cụ đều có 2 sao tối đa, Truyền Cấp 30, cùng nhóm chỉ số B:

| HP | DAM | CRIT | DEF | ARM | SPEED |
|---:|---:|---:|---:|---:|---:|
| +129.740 | +27.164 | +17.164 | +26.552 | +16.552 | +6.100 |

Vẫn áp dụng giới hạn 1 đạo cụ/pet và tối đa 1 bộ khuếch đại/đạo cụ. Nhãn đối tượng dành riêng và điều kiện trong mô tả được lưu riêng, không tự coi mọi dạng cùng loài đều đủ điều kiện. Kỹ năng phụ II, –C và –T ghi đúng tên người dùng cung cấp; không tính chúng là bộ khuếch đại.

| ID | Đạo cụ | Dành riêng (nhãn nguồn) | Nhóm chỉ số | Kỹ năng phụ |
|---|---|---|---|---|
| ITEM-12 | Đá C.H Đen 2 sao | B-Kyurem Cộng Hưởng | B | Black Star II |
| ITEM-13 | Đá C.H Sáng 2 sao | W-Kyurem Cộng Hưởng | B | White StarII |
| ITEM-14 | Auspicious Armor 2 Sao | Armarouge Bá Chủ | B | Tịnh Thiêu II |
| ITEM-15 | Malicious Armor 2 Sao | Ceruledge Bá Chủ | B | Ám Lân II |
| ITEM-16 | Fierce Dragon Scale 2 sao | Koraidon Bá Chủ | B | Phòng Ngự-C |
| ITEM-17 | Power-Storage Dragon Claw 2 sao | Miraidon Bá Chủ | B | Đánh Mạnh-C |
| ITEM-18 | Grassy Seed 2 Sao | Tapu Bulu | B | Che Chở-T |
| ITEM-19 | Độc Tố Thần Kinh ★★ | Nihilego Bá Chủ | B | Che Chở-T |

#### ITEM-12 — Đá C.H Đen 2 sao

- Dành riêng (nhãn nguồn): B-Kyurem Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Đá C.H Đen 2 sao:** B-Kyurem cộng hưởng mỗi 3 hiệp nhận được 1 lần hiệu quả Đổi Chế Độ, hồi 40% HP, và +44% uy lực skill, kéo dài 3 hiệp, HQ không thể bị xóa.
- **Black Star II:** B-Kyurem cộng hưởng khi chiến đấu có thêm PRO: Bánh Thánh, Liên Kích III.
- USER_CONFIRMED (P10): Đổi Chế Độ chính là hồi 40% HP tối đa và tăng uy lực skill 44%; Bánh Thánh = Holy Body.

#### ITEM-13 — Đá C.H Sáng 2 sao

- Dành riêng (nhãn nguồn): W-Kyurem Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Đá C.H Sáng 2 sao:** W-Kyurem cộng hưởng mỗi 3 hiệp nhận được 1 lần hiệu quả Đổi Chế Độ, hồi 40% HP, và +44% uy lực skill, kéo dài 3 hiệp, HQ không thể bị xóa.
- **White StarII:** W-Kyurem cộng hưởng khi chiến đấu có thêm PRO: Bánh Thánh, Long Ngữ III.
- USER_CONFIRMED (P11): Đổi Chế Độ giống Black Kyurem: hồi 40% HP tối đa, +44% uy lực skill. Giữ nguyên tên White StarII theo nguồn.

#### ITEM-14 — Auspicious Armor 2 Sao

- Dành riêng (nhãn nguồn): Armarouge Bá Chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Auspicious Armor 2 Sao:** Nếu Armarouge Bá Chủ, Armarouge Cộng Hưởng đeo đạo cụ này. Ban đầu nhận 6 tầng hiệu quả Liên Kích dành riêng cho Armarouge, sát thương kỹ năng hệ Lửa tăng 36%, giảm 24% sát thương bản thân phải chịu.
- **Tịnh Thiêu II:** Khi chiến đấu, Armarouge sở hữu thêm PRO: Focus Light III, Floral Healing III.
- Ghi chú kiểm toán: Nhãn dành riêng cho Bá Chủ, mô tả nêu cả Bá Chủ và Cộng Hưởng; giữ cả hai, chưa xác nhận điều kiện mang thực tế.

#### ITEM-15 — Malicious Armor 2 Sao

- Dành riêng (nhãn nguồn): Ceruledge Bá Chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Malicious Armor 2 Sao:** Nếu Ceruledge Bá Chủ hoặc Ceruledge Cộng Hưởng đeo đạo cụ này, tỉ lệ bạo kích tăng 21%, sát thương bạo kích tăng 55%. Sau mỗi lần bạo kích, SPEED tăng 12%, cộng dồn tối đa 5 lần, không thể bị xóa.
- **Ám Lân II:** Khi chiến đấu, Ceruledge sở hữu thêm PRO: Flame III, Berserk III.
- Ghi chú kiểm toán: Nhãn dành riêng cho Bá Chủ, mô tả nêu cả Bá Chủ và Cộng Hưởng; giữ cả hai, chưa xác nhận điều kiện mang thực tế.

#### ITEM-16 — Fierce Dragon Scale 2 sao

- Dành riêng (nhãn nguồn): Koraidon Bá Chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Fierce Dragon Scale 2 sao:** Nếu là Koraidon Bá Chủ Cộng Hưởng đeo đạo cụ này, khi chiến đấu DEF và ARM của Koraidon Bá Chủ Cộng Hưởng +36%, tất cả pet phe ta miễn giảm sát thương +20%. Nhận thêm kỹ năng Dragon Flame.
- **Phòng Ngự-C:** Tăng 30% DEF và ARM cho bản thân.
- USER_CONFIRMED (P03): “miễn giảm sát thương +20%” nghĩa là giảm 20% sát thương phải nhận của tất cả pet phe ta. Dragon Flame đã có mô tả tại mục 3.15.
- Ghi chú kiểm toán: Chưa xác nhận riêng phạm vi dạng đủ điều kiện P21; giữ nguyên nhãn nguồn.

#### ITEM-17 — Power-Storage Dragon Claw 2 sao

- Dành riêng (nhãn nguồn): Miraidon Bá Chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Power-Storage Dragon Claw 2 sao:** Nếu là Miraidon Bá Chủ Cộng Hưởng đeo đạo cụ này, khi chiến đấu Miraidon Bá Chủ Cộng Hưởng +36% CRIT, +24% SPEED. Nhận thêm kỹ năng Dragon Explosion.
- **Đánh Mạnh-C:** Tăng 16% DAM và CRIT.
- USER_CONFIRMED (P04): Đã cung cấp Dragon Explosion tại mục 3.15.
- Ghi chú kiểm toán: USER_CONFIRMED (P36, P22): Dragon Blast là tên dịch khác của Dragon Explosion; dạng CH Dynamax trong hồ sơ dùng được.

#### ITEM-18 — Grassy Seed 2 Sao

- Dành riêng (nhãn nguồn): Tapu Bulu.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Grassy Seed +8:** Đeo cho Tapu Bulu, tất cả pet hệ Cỏ của phe ta tăng 32% uy lực skill, DEF và ARM.
- **Che Chở-T:** Khi HP bản thân dưới 50%, tạo 1 hộ thuẫn dựa trên 30% HP lớn nhất.
- Ghi chú kiểm toán: Tên hiệu ứng chính trong dữ liệu là Grassy Seed +8, khác tên vật phẩm 2 Sao; giữ nguyên. USER_CONFIRMED (T01): khiên chỉ kích hoạt một lần mỗi trận; chưa chốt thời hạn.

#### ITEM-19 — Độc Tố Thần Kinh ★★

- Dành riêng (nhãn nguồn): Nihilego Bá Chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Độc Tố Thần Kinh ★★:** Nếu Nihilego mang vật phẩm này, sức mạnh kỹ năng của thú cưng Hệ Độc đồng minh sẽ tăng 48%, và giảm 48% hiệu ứng hồi phục của toàn bộ thú cưng địch.
- **Che Chở-T:** Khi HP bản thân dưới 50%, tạo 1 hộ thuẫn dựa trên 30% HP lớn nhất.
- Ghi chú kiểm toán: Nhãn dành riêng cho Nihilego Bá Chủ; không tự mở rộng sang các dạng khác. USER_CONFIRMED (P17): Nihilego tự hưởng +48% uy lực; giảm trị liệu địch suốt trận. Chưa xác nhận cách cộng dồn.

### 3.9. Kỹ năng phụ bổ sung của đạo cụ dành riêng

| ID | Kỹ năng | Hiệu ứng | Đạo cụ nguồn |
|---|---|---|---|
| TSK-06 | Che Chở-T | Khi HP bản thân dưới 50%, tạo 1 hộ thuẫn dựa trên 30% HP lớn nhất. USER_CONFIRMED (T01): một lần mỗi trận. | ITEM-18, ITEM-19 |
| CSK-01 | Phòng Ngự-C | Tăng 30% DEF và ARM cho bản thân. | ITEM-16, ITEM-41 |
| CSK-02 | Đánh Mạnh-C | Tăng 16% DAM và CRIT. | ITEM-17, ITEM-40 |
| EXSK-01 | Black Star II | Bánh Thánh, Liên Kích III. | ITEM-12 |
| EXSK-02 | White StarII | Bánh Thánh, Long Ngữ III. | ITEM-13 |
| EXSK-03 | Tịnh Thiêu II | Focus Light III, Floral Healing III. | ITEM-14 |
| EXSK-04 | Ám Lân II | Flame III, Berserk III. | ITEM-15 |

Các tên PRO ở bảng là tham chiếu cấp kỹ năng theo nguồn, không tự bổ sung hiệu ứng hoặc cộng thêm lần thứ hai khi đã tính trong hồ sơ đạo cụ. Che Chở-T được định nghĩa một lần và liên kết hai đạo cụ; chưa xác nhận thay đổi được kỹ năng phụ hay không.

### 3.10. Đạo cụ dành riêng cho Pokémon — đợt 2

Nguồn: văn bản người dùng cung cấp ngày 29/11/2026 (DOCUMENTED_USER_TEXT; chưa có ảnh riêng để đối chiếu). Cả 9 đạo cụ đều ★★ (tối đa) • Truyền Cấp 30. Tám đạo cụ đầu dùng nhóm B, riêng Lustrous Orb dùng nhóm A. Giữ nguyên nhãn dạng và điều kiện trong mô tả, không tự suy rộng.

| Nhóm | HP | DAM | CRIT | DEF | ARM | SPEED |
|---|---:|---:|---:|---:|---:|---:|
| B (ITEM-20–ITEM-27) | +129.740 | +27.164 | +17.164 | +26.552 | +16.552 | +6.100 |
| A (ITEM-28) | +131.785 | +27.618 | +17.618 | +26.878 | +16.878 | +6.121 |

| ID | Đạo cụ | Dành riêng (nhãn nguồn) | Nhóm chỉ số | Kỹ năng phụ |
|---|---|---|---|---|
| ITEM-20 | Lõi Lửa ★★ | Zygarde Flare Cộng Hưởng | B | Hạt Nhân Tụ Hợp II (EXSK-05) |
| ITEM-21 | Bảng Đá Huyền Thoại ★★ | Arceus Sáng Thế Cộng Hưởng | B | Bảo Vệ-C (CSK-03) |
| ITEM-22 | Nguồn Thiên Thạch Cộng Hưởng ★★ | Rayquaza Cộng Hưởng | B | Delta Thiên Không II (EXSK-06) |
| ITEM-23 | Đá Magma 2 sao | Heatran Cộng Hưởng | B | Iron Defense II (EXSK-07) |
| ITEM-24 | Biểu Tượng Của Vua 2 sao | MewtwoX Cộng Hưởng | B | Berserk Gene II (EXSK-08) |
| ITEM-25 | Zygarde Cube 2 sao | Zygarde Cộng Hưởng | B | Cell Synthesis II (EXSK-09) |
| ITEM-26 | Silver Wing 2 sao | Lugia Cộng Hưởng | B | Sound of Sea II (EXSK-10) |
| ITEM-27 | Round Flash 2 sao | Zeraora Cộng Hưởng | B | Pulse (EXSK-11) |
| ITEM-28 | Lustrous Orb 2 Sao-Cộng Hưởng | Palkia | A | Phòng Ngự-T (TSK-07) |

#### ITEM-20 — Lõi Lửa ★★

- Dành riêng (nhãn nguồn): Zygarde Flare Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Lõi Lửa ★★:** Nếu Pokémon mang vật phẩm này là Zygarde Lửa Cộng Hưởng, tăng 50% uy lực kỹ năng của bản thân, khi có Zygarde trên chiến trường, bản thân và nó đều tăng thêm 50% uy lực kỹ năng (hiệu ứng không thể bị giải trừ).
- **Hạt Nhân Tụ Hợp II:** Zygarde Lửa Cộng Hưởng trong trận đấu có thêm các đặc tính: Long Ngữ III, Quá Tự Tin III.
- USER_CONFIRMED (P05): Khi đi cùng Zygarde, Flare nhận tổng +100% uy lực, Zygarde nhận +50% uy lực. Buff giữ lại khi Zygarde chết.
- Ghi chú kiểm toán: Zygarde Lửa là cách gọi trong nguồn của Zygarde Flare. Không tự mở rộng điều kiện hiệp đồng sang Zygarde đối phương.

#### ITEM-21 — Bảng Đá Huyền Thoại ★★

- Dành riêng (nhãn nguồn): Arceus Sáng Thế Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Bảng Đá Huyền Thoại ★★:** Nếu Pokémon mang vật phẩm này là Arceus Sáng Thế Cộng Hưởng, thì sức mạnh kỹ năng của Arceus Sáng Thế Cộng Hưởng sẽ tăng 50%, Khi có bất kỳ Arceus nào trên chiến trường, bản thân và Arceus đó đều nhận được hiệu ứng tăng gấp đôi chỉ số, đồng thời trong 3 hiệp sau khi hành động có thể hành động lại (hiệu ứng không thể bị giải trừ).
- **Bảo Vệ-C:** Khi bị tấn công, có 50% tỉ lệ tăng 40% DEF & ARM cho bản thân, kéo dài 2 hiệp.
- USER_CONFIRMED (P02): Arceus thứ hai có thể cùng phe hoặc đối phương. Cả hai được gấp đôi toàn bộ 6 chỉ số trong trận; trong 3 hiệp đầu, mỗi hiệp được hành động 2 lần khi thỏa điều kiện.
- Ghi chú kiểm toán: Chưa rõ nhiều hơn hai Arceus, thứ tự nhân chỉ số, xử lý HP hiện tại khi gấp đôi HP tối đa và bộ đếm hiệp phụ so với quy tắc hành động liên tục. Không thay đổi quy tắc đội hình hiện hành hoặc tự đưa Arceus lưu trữ trở lại.

#### ITEM-22 — Nguồn Thiên Thạch Cộng Hưởng ★★

- Dành riêng (nhãn nguồn): Rayquaza Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Nguồn Thiên Thạch Cộng Hưởng ★★:** Nếu Rayquaza Cộng Hưởng hoặc Dynamax đeo đạo cụ này, uy lực skill tăng 44% và vào trận có sẵn 3 tầng Rồng Thăng Thiên.
- **Delta Thiên Không II:** Rayquaza Cộng Hưởng nhận thêm thuộc tính trong chiến đấu: Draco Limit III và Moxie III.
- Ghi chú kiểm toán: Nhãn dành riêng Rayquaza CH, mô tả ghi CH hoặc Dynamax; giữ nguyên phạm vi, chưa xác nhận điều kiện đeo và hiệu lực kỹ năng phụ trên dạng Dynamax không CH.

#### ITEM-23 — Đá Magma 2 sao

- Dành riêng (nhãn nguồn): Heatran Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Đá Magma 2 sao:** Nếu đeo đạo cụ này cho Heatran cộng hưởng, sát thương skill hệ Lửa của Heatran cộng hưởng tăng 36%, sát thương phải chịu của bản thân giảm 24%.
- **Iron Defense II:** Trong chiến đấu, Heatran cộng hưởng có thêm PRO: Stamina III.
- Ghi chú kiểm toán: Tăng sát thương skill Lửa, không tự chuyển thành tăng uy lực. Chưa xác nhận cách phối hợp giảm thương với nguồn khác.

#### ITEM-24 — Biểu Tượng Của Vua 2 sao

- Dành riêng (nhãn nguồn): MewtwoX Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Biểu Tượng Của Vua 2 sao:** Nếu đeo đạo cụ này cho MewtwoX cộng hưởng, uy lực skill của MewtwoX cộng hưởng tăng 44%, mỗi lần tấn công bạo kích xong SPEED sẽ tăng 12%, được cộng dồn 5 lần, không thể bị xóa.
- **Berserk Gene II:** Trong chiến đấu, MewtwoX cộng hưởng có thêm PRO: Liên Kích III, Moxie III.
- Ghi chú kiểm toán: Không tự mở rộng sang Mewtwo Y, Armor Mewtwo hoặc Dark Mewtwo X. Chưa xác nhận cách đếm lần bạo kích khi nhiều hit/mục tiêu.

#### ITEM-25 — Zygarde Cube 2 sao

- Dành riêng (nhãn nguồn): Zygarde Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Zygarde Cube 2 sao:** Uy lực skill của Zygare cộng hưởng +44%, mỗi lần tấn công bạo kích xong, uy lực skill tăng vĩnh viễn 8%.
- **Cell Synthesis II:** Zygarde cộng hưởng khi chiến đấu có thêm PRO: Liên Kích III, Moxie III.
- Ghi chú kiểm toán: Giữ nguyên chữ Zygare trong hiệu ứng nguồn. USER_CONFIRMED (P12): +8% uy lực mỗi lần bạo kích không giới hạn cộng dồn; chưa xác nhận đếm theo hit hay kỹ năng.

#### ITEM-26 — Silver Wing 2 sao

- Dành riêng (nhãn nguồn): Lugia Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Silver Wing 2 sao:** Uy lực skill của Lugia cộng hưởng 44%, nhân đôi hiệu quả ở 2 hiệp đầu.
- **Sound of Sea II:** Lugia cộng hưởng khi chiến đấu có thêm PRO: Long Ngữ III, Trí Tuệ III.
- Ghi chú kiểm toán: Mô tả nguồn thiếu dấu + trước 44%; giữ nguyên. USER_CONFIRMED (P13): +88% uy lực 2 hiệp đầu, sau đó +44%.

#### ITEM-27 — Round Flash 2 sao

- Dành riêng (nhãn nguồn): Zeraora Cộng Hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Ball Lightning 2 sao:** Nếu Echo Zeraora mang vật phẩm này, uy lực và ST khắc chế bản thân tăngC:EDFF00FF>44%
- **Pulse:** Khi chiến đấu, Zeraora cộng hưởng có thêm đặc tính: Levitate, Berserk III.
- Ghi chú kiểm toán: Tên kỹ năng chính Ball Lightning khác tên đạo cụ Round Flash. Chuỗi C:EDFF00FF> có vẻ là mã định dạng lỗi, giữ nguyên dữ liệu. USER_CONFIRMED (P14): +44% uy lực và +44% ST khắc chế; chưa xác nhận quan hệ tên Echo Zeraora và Zeraora CH. Levitate không ghi cấp.

#### ITEM-28 — Lustrous Orb 2 Sao-Cộng Hưởng

- Dành riêng (nhãn nguồn): Palkia.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm A.
- **Lustrous Orb 2 Sao-Cộng Hưởng:** Trân châu quý, nếu đeo cho Palkia uy lực skill sẽ tăng 52%, và nhận được 1 khiên bằng 30% HP của bản thân.
- **Phòng Ngự-T:** Tăng 20% DEF và ARM cho bản thân.
- Ghi chú kiểm toán: Nhãn chỉ ghi Palkia, không tự mở rộng sang mọi dạng. USER_CONFIRMED (P18): khiên 30% HP tối đa đầu trận, tồn tại đến khi bị phá.

### 3.11. Kỹ năng phụ bổ sung — đợt 2

| ID | Kỹ năng | Hiệu ứng hoặc PRO theo nguồn | Đạo cụ nguồn |
|---|---|---|---|
| EXSK-05 | Hạt Nhân Tụ Hợp II | Long Ngữ III, Quá Tự Tin III. | ITEM-20 |
| CSK-03 | Bảo Vệ-C | Khi bị tấn công, có 50% tỉ lệ tăng 40% DEF & ARM cho bản thân, kéo dài 2 hiệp. USER_CONFIRMED (T02): xét theo từng đòn, buff cộng dồn. | ITEM-21 |
| EXSK-06 | Delta Thiên Không II | Draco Limit III, Moxie III. | ITEM-22 |
| EXSK-07 | Iron Defense II | Stamina III. | ITEM-23 |
| EXSK-08 | Berserk Gene II | Liên Kích III, Moxie III. | ITEM-24 |
| EXSK-09 | Cell Synthesis II | Liên Kích III, Moxie III. | ITEM-25 |
| EXSK-10 | Sound of Sea II | Long Ngữ III, Trí Tuệ III. | ITEM-26 |
| EXSK-11 | Pulse | Levitate, Berserk III. | ITEM-27 |
| TSK-07 | Phòng Ngự-T | Tăng 20% DEF và ARM cho bản thân. | ITEM-28 |

Bảo Vệ-C khác Bảo Vệ–T (40% so với 30% DEF/ARM, cùng xác suất 50%, 2 hiệp). Phòng Ngự-T khác Phòng Ngự-C (20% so với 30% DEF/ARM). Không gộp hai kỹ năng khác cấp hoặc tự coi cùng một nhóm PRO là hiệu ứng giống nhau khi tên khác; cần đối chiếu định nghĩa gốc. Pulse không ghi hậu tố II, không tự thêm cấp.

### 3.12. Đạo cụ dành riêng cho Pokémon — đợt 3

Nguồn: văn bản người dùng cung cấp trong cuộc trò chuyện (DOCUMENTED_USER_TEXT; chưa có ảnh riêng để đối chiếu). Cả 10 đạo cụ đều ★★ (tối đa) • Truyền Cấp 30. Adamant Orb, Hồn Bạch Kim và Bóng Điện thuộc nhóm A; 7 đạo cụ còn lại thuộc nhóm B. Giữ nguyên nhãn và mô tả hiệu ứng, ghi riêng các điểm mâu thuẫn hoặc thiếu dữ liệu.

| Nhóm | HP | DAM | CRIT | DEF | ARM | SPEED |
|---|---:|---:|---:|---:|---:|---:|
| A (ITEM-30, ITEM-33, ITEM-35) | +131.785 | +27.618 | +17.618 | +26.878 | +16.878 | +6.121 |
| B (ITEM-29, ITEM-31–32, ITEM-34, ITEM-36–38) | +129.740 | +27.164 | +17.164 | +26.552 | +16.552 | +6.100 |

| ID | Đạo cụ | Dành riêng (nhãn nguồn) | Nhóm chỉ số | Kỹ năng phụ |
|---|---|---|---|---|
| ITEM-29 | Đá C.H vụn nát 2 sao | Không ghi (mô tả nêu Dark Mewtwo) | B | DAM trung cấp (EXSK-12) |
| ITEM-30 | Adamant Orb 2 Sao-Cộng Hưởng | Dialga | A | Phòng Ngự-T (TSK-07) |
| ITEM-31 | Custap Berry 2 sao | MewtwoY cộng hưởng | B | Gene II (EXSK-13) |
| ITEM-32 | Kén Hủy Diệt 2 sao | Yveltal cộng hưởng | B | Kiên Định II (EXSK-14) |
| ITEM-33 | Hồn Bạch Kim 2 Sao-Cộng Hưởng | Giratina | A | Phòng Ngự-T (TSK-07) |
| ITEM-34 | Darkess Robe 2 sao | Marshadow-Bá chủ | B | Thần Tốc-T (TSK-05) |
| ITEM-35 | Bóng Điện 2 Sao-Cộng Hưởng | Pichu | A | Chuẩn-T (TSK-08) |
| ITEM-36 | Blow Liquid Gold 2 sao | Melmetal bá chủ | B | Đánh Mạnh-T (TSK-02) |
| ITEM-37 | Set Water Punch 2 sao | Urshifu bá chủ (Pummel) | B | Thần Tốc-T (TSK-05) |
| ITEM-38 | Armor Steel Blade 2 sao | Corviknight Bá Chủ | B | Pressure II (EXSK-15) |

#### ITEM-29 — Đá C.H vụn nát 2 sao

- Dành riêng (nhãn nguồn): Không ghi (mô tả nêu Dark Mewtwo).
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Vụn Đá Cộng Hưởng 2 sao:** Nếu pokemon đeo đạo cụ này là Dark Mewtwo, thì uy lực skill và sát thương khắc chế tạo ra tăng 44%.
- **DAM trung cấp:** Tăng 15% DAM.
- Ghi chú kiểm toán: Nhãn dành riêng bị bỏ trống. Chỉ xác định Dark Mewtwo theo mô tả; chưa xác nhận dạng cụ thể, không tự gán Dark Mewtwo X.

#### ITEM-30 — Adamant Orb 2 Sao-Cộng Hưởng

- Dành riêng (nhãn nguồn): Dialga.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm A.
- **Adamant Orb 2 Sao-Cộng Hưởng:** Trân châu quý, nếu đeo cho Dialga, Dialga-Bá Chủ uy lực skill sẽ tăng 52%, tấn công gây ra sát thương chuyển hóa 15% thành trị HP.
- **Phòng Ngự-T:** Tăng 20% DEF và ARM cho bản thân.
- Ghi chú kiểm toán: Giữ cả Dialga và Dialga-Bá Chủ trong mô tả; không tự mở rộng sang Primal Dialga. Chưa rõ loại sát thương được chuyển thành HP.

#### ITEM-31 — Custap Berry 2 sao

- Dành riêng (nhãn nguồn): MewtwoY cộng hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Custap Berry 2 sao:** Nếu đeo đạo cụ này cho MewtwoY cộng hưởng, thì tỉ lệ bạo kích của MewtwoY cộng hưởng tăng 21%, ST Bạo Kích tăng thêm 55%.
- **Gene II:** Trong chiến đấu, MewtwoY cộng hưởng có thêm PRO: Speed Boost III, Long Ngữ III.
- Ghi chú kiểm toán: Không gộp với các dạng Mewtwo khác.

#### ITEM-32 — Kén Hủy Diệt 2 sao

- Dành riêng (nhãn nguồn): Yveltal cộng hưởng.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Kén Hủy Diệt 2 sao:** Nếu đeo cho Yveltal cộng hưởng, uy lực skill tăng 48%, Khiến kẻ địch tấn công bản thân mình bị trúng độc, mỗi hiệp mất 10% trị HP tối đa, hiệu quả duy trì 3 hiệp, chờ 5 hiệp, và giảm 48% hiệu quả trị liệu của tất cả pet phe địch.
- **Kiên Định II:** Trong chiến đấu, Yveltal cộng hưởng có thêm PRO: Speed Boost III, Machamp III.
- Ghi chú kiểm toán: USER_CONFIRMED (P15): CD độc 5 hiệp tính riêng từng mục tiêu, giảm trị liệu 48% suốt trận. Còn thiếu thời điểm tick độc, cách cộng dồn/làm mới.

#### ITEM-33 — Hồn Bạch Kim 2 Sao-Cộng Hưởng

- Dành riêng (nhãn nguồn): Giratina.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm A.
- **Hồn Bạch Kim 2 Sao-Cộng Hưởng:** Trân châu phát sáng, nếu đeo cho Giratina sẽ tăng 50% DAM và CRIT, tấn công gây ra sát thương chuyển hóa 15% thành trị HP.
- **Phòng Ngự-T:** Tăng 20% DEF và ARM cho bản thân.
- Ghi chú kiểm toán: Tăng chỉ số DAM/CRIT, không phải uy lực kỹ năng. Chưa xác nhận phạm vi dạng Giratina và loại sát thương được chuyển thành HP.

#### ITEM-34 — Darkess Robe 2 sao

- Dành riêng (nhãn nguồn): Marshadow-Bá chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Darkess Robe 2 Stars:** Nếu đeo đạo cụ này cho Marshadow Bá Chủ, mỗi lần hành động có 60% tỉ lệ hút tất cả buff có lợi của phe địch, và xóa tất vả hiệu quả xấu của bản thân.
- **Thần Tốc-T:** Khi vào trận, 40% tỉ lệ tăng 100% SPEED cho pet, kéo dài 1 hiệp.
- USER_CONFIRMED (P09): Hút buff là cướp toàn bộ buff có thể xóa của địch về bản thân. Xóa debuff bản thân cũng phụ thuộc xác suất 60%.
- Ghi chú kiểm toán: Chưa xác nhận một lần tung xác suất chung hay hai lần độc lập; không cướp buff không thể xóa.

#### ITEM-35 — Bóng Điện 2 Sao-Cộng Hưởng

- Dành riêng (nhãn nguồn): Pichu.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm A.
- **Bóng Điện 2 Sao-Cộng Hưởng:** Nếu đeo cho hệ Pikachu uy lực skill sẽ tăng 52%, sát thương khắc chế gây ra tăng 100%.
- **Chuẩn-T:** Tăng 15% Trúng.
- Ghi chú kiểm toán: Nhãn Pichu, hiệu ứng ghi hệ Pikachu; chưa xác nhận phạm vi họ tiến hóa, không tự gán cho toàn bộ pet hệ Điện.

#### ITEM-36 — Blow Liquid Gold 2 sao

- Dành riêng (nhãn nguồn): Melmetal bá chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Phun Vàng Lỏng 2 Stars:** Nếu đeo đạo cụ này cho Melmetal Dynamax, Melmetal Dynamax có thể tiến hành Gigantamax.
- **Đánh Mạnh-T:** Tăng 12% DAM và CRIT.
- USER_CONFIRMED (P06): Hồ sơ Melmetal đã gửi trước đây thực tế là dạng Gigantamax. Không tự tạo thêm dạng mới, không áp thêm hệ số tăng chỉ số hoặc kỹ năng biến hình lên hồ sơ đó.
- Ghi chú kiểm toán: Nhãn Bá Chủ, hiệu ứng yêu cầu Dynamax. Chưa sửa tên hồ sơ nền/catalog trong lần cập nhật tài liệu này.

#### ITEM-37 — Set Water Punch 2 sao

- Dành riêng (nhãn nguồn): Urshifu bá chủ (Pummel).
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Set Water Punch 2 Stars:** Nếu đeo đạo cụ này cho Pummel Urshifu, Pummel Urshifu Bá Chủ có thể tiến hành Gigantamax. Ban đầu nhận 3 tầng hiệu quả Pummel Urshifu, mỗi lần thả skill hệ nước có 50% tỉ lệ nhận thêm 1 tầng hiệu quả Punmel Urshif.
- **Thần Tốc-T:** Khi vào trận, 40% tỉ lệ tăng 100% SPEED cho pet, kéo dài 1 hiệp.
- USER_CONFIRMED (P07, P32): Giữ giới hạn 5 tầng Pummel như hồ sơ nền; hồ sơ đã gửi là Gigantamax.
- Ghi chú kiểm toán: Giữ hai cách viết Pummel Urshifu/Punmel Urshif theo nguồn; không tạo hiệu ứng khác chỉ do lỗi tên. Không tạo thêm dạng Gigantamax; chưa chốt tương tác nguồn tích tầng với Seamless X.

#### ITEM-38 — Armor Steel Blade 2 sao

- Dành riêng (nhãn nguồn): Corviknight Bá Chủ.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- **Armor Steel Blade 2 sao:** Nếu đeo đạo cụ này là Corviknight Bá Chủ hoặc Corviknight-Dynamax, khi chiến đấu giảm sát thương cho tất cả pet phe ta tăng 28%, sát thương gây ra tăng 28%, sau khi pet phe ta đánh DAM ra bạo kích, sẽ nhận được hiệu quả hút HP 60%, duy trì 2 hiệp.
- **Pressure II:** Corviknight khi chiến đấu sở hữu thêm PRO: Double Hit III, Moxie III.
- USER_CONFIRMED (P08): Toàn đội luôn giảm 28% ST nhận và tăng 28% ST gây ra; chỉ pet gây bạo kích bằng DAM nhận hút HP 60% trong 2 hiệp.
- Ghi chú kiểm toán: Nhãn Bá Chủ, mô tả thêm Dynamax; chưa rõ cách đếm lần bạo kích DAM, làm mới/cộng dồn buff.

### 3.13. Kỹ năng phụ bổ sung — đợt 3

| ID | Kỹ năng | Hiệu ứng hoặc PRO theo nguồn | Đạo cụ nguồn |
|---|---|---|---|
| EXSK-12 | DAM trung cấp | Tăng 15% DAM. | ITEM-29 |
| EXSK-13 | Gene II | Speed Boost III, Long Ngữ III. | ITEM-31 |
| EXSK-14 | Kiên Định II | Speed Boost III, Machamp III. | ITEM-32 |
| TSK-08 | Chuẩn-T | Tăng 15% Trúng. | ITEM-35 |
| EXSK-15 | Pressure II | Double Hit III, Moxie III. | ITEM-38 |

Các kỹ năng phụ đã có được dùng lại, không tạo định nghĩa mới: Phòng Ngự-T (TSK-07) cho ITEM-30 và ITEM-33, Thần Tốc-T (TSK-05) cho ITEM-34 và ITEM-37, Đánh Mạnh-T (TSK-02) cho ITEM-36. DAM trung cấp không ghi hậu tố II, –T hoặc –C; ID EXSK-12 chỉ là mã nội bộ cho kỹ năng phụ riêng, không gán cấp II. Kiên Định II của Yveltal không đồng nhất với kỹ năng Kiên Định của set Sen Đỏ.

### 3.14. Đạo cụ dành riêng cho Pokémon — đợt cuối

Nguồn: văn bản người dùng cung cấp trong cuộc trò chuyện (DOCUMENTED_USER_TEXT). Người dùng ban đầu xác nhận đã gửi hết, sau đó bổ sung 2 đạo cụ còn thiếu (Kiếm mục và Khiên mục, mục 3.18). Danh mục hiện có 41 đạo cụ.

| ID | Đạo cụ | Dành riêng (nhãn nguồn) | Nhóm chỉ số | Kỹ năng phụ |
|---|---|---|---|---|
| ITEM-39 | Energy Storage Core 2 sao | Eternatus | B | Powered Core II (EXSK-16) |

#### ITEM-39 — Energy Storage Core 2 sao

- Dành riêng (nhãn nguồn): Eternatus.
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- Chỉ số: HP +129.740 | DAM +27.164 | CRIT +17.164 | DEF +26.552 | ARM +16.552 | Speed +6.100.
- **Energy Storage Core 2 sao:** Nếu pet trang bị đạo cụ đeo này là Eternatus, thì trong hoàn cảnh không dynamax, hiệu quả có hiệu lực với thuộc tính bất kỳ của tất cả pet phe ta. Đồng thời uy lực skill tăng 44%.
- **Powered Core II:** Eternatus khi chiến đấu sở hữu thêm PRO: Double Hit III, Draco Limit III.
- USER_CONFIRMED (P01): Mở rộng hiệu ứng Eternamax vốn dành cho hệ Yêu/Đánh sang tất cả hệ đồng minh; bỏ qua cụm dịch tối nghĩa “hoàn cảnh không dynamax”, không đặt điều kiện cấm Dynamax. +44% uy lực chỉ dành cho Eternatus.
- Đối chiếu hồ sơ nền v1.9 mục 10: nhóm hiệu ứng mở rộng gồm +100% ST, +50% DEF/ARM, giảm 90% phần ST khắc hệ nhận trong 3 lượt; giữ điều kiện và quy tắc không cộng dồn với sân đấu khác. +100% ST khắc hệ đầu lượt trong 1 lượt vốn đã áp dụng toàn phe, không nhân đôi do đạo cụ.
- Ghi chú kiểm toán: USER_CONFIRMED (P38): Dynamax Origin không kế thừa kỹ năng thêm từ đạo cụ của Vua Kiếm/Vua Khiên, không kế thừa hiệu ứng chuyển hệ buff của hai Vua; không vô hiệu hóa đạo cụ riêng Energy Storage Core của Eternatus. Powered Core II vẫn cấp Double Hit III và Draco Limit III.

| ID | Kỹ năng phụ | PRO theo nguồn | Đạo cụ nguồn |
|---|---|---|---|
| EXSK-16 | Powered Core II | Double Hit III, Draco Limit III. | ITEM-39 |

### 3.15. Kỹ năng chủ động mở khóa bằng đạo cụ — cặp Miraidon/Koraidon

Nguồn: mô tả văn bản do người dùng cung cấp khi trả lời P03/P04 (DOCUMENTED_USER_TEXT). Đây là kỹ năng cấp thêm từ đạo cụ, không tự thay thế 3 skill chính, Nộ hoặc kỹ năng phụ Dynamax gốc. USER_CONFIRMED (P31): ô kỹ năng bổ sung riêng; còn thiếu cách chọn kỹ năng và quan hệ tên cũ.

#### ACT-01 — Dragon Explosion (Miraidon)

- Đạo cụ mở khóa: ITEM-17 — Power-Storage Dragon Claw.
- Lv.1 | Hệ Rồng | Phạm vi Quần thể | Uy lực 120 | CRIT | CD 3 hiệp (USER_CONFIRMED, P27).
- Bỏ qua và xóa Hồn Hộ Vệ, bỏ qua phòng thủ của đối phương, gây ra sát thương hệ Rồng CRIT, sau khi tiêu diệt sức hành động của bản thân tăng mạnh (Sau khi tăng sức hành động sẽ nhanh chóng hành động ở lượt tiếp theo).
- Đối với pet bị kỹ năng Dragon Flame của Koraidon đánh trúng gây thêm 100% sát thương.
- Kỹ năng này có thể đánh trúng pet đang bay, lặn, khoan đất và ở trạng thái Shadow Force.
- Tăng mạnh lực hành động theo quy ước PvP G4 đã chốt (ước lượng mô hình 40%, không phải số chính thức); CD 3 hiệp theo xác nhận P27. USER_CONFIRMED (P36): Dragon Blast là tên dịch khác của Dragon Explosion. USER_CONFIRMED (P28–P29): lần dùng Dragon Explosion tiếp theo vẫn nhận +100% ST trên mục tiêu từng trúng Dragon Flame, không cần đánh dấu lại; không tiêu hao khi kích hoạt. Mô hình lưu cờ từng trúng theo mục tiêu suốt trận; chưa kiểm chứng ngoại lệ hồi sinh/xóa cờ.

#### ACT-02 — Dragon Flame (Koraidon)

- Đạo cụ mở khóa: ITEM-16 — Fierce Dragon Scale.
- Lv.1 | Hệ Rồng | Phạm vi Quần thể | Uy lực 120 | DAM | CD 3 hiệp.
- Bỏ qua và xóa Hồn Hộ Vệ, bỏ qua phòng thủ của kẻ địch, căn cứ theo phòng thủ và tấn công DAM của bản thân gây ra sát thương hệ Rồng DAM, khiến cho bền của mục tiêu giảm 20%, sát thương phải chịu tăng 30%.
- Đối với pet bị kỹ năng Dragon Explosion của Miraidon đánh trúng thì gây thêm 100% sát thương.
- Kỹ năng này có thể đánh trúng pet đang bay, lặn, khoan đất và ở trạng thái Shadow Force.
- USER_CONFIRMED (P30): hai debuff kéo dài 3 hiệp và có cộng dồn; chưa rõ công thức cộng dồn, trần, cách làm mới/xóa debuff. P28–P29: điều kiện từng trúng kỹ năng đối tác không tiêu hao khi kích hoạt; áp dụng đối xứng theo cơ chế cặp Paldea. Công thức dựa DAM/DEF chưa có số chính thức; có thể tham chiếu mô hình P2 của PvP v2.0 (không phải công thức game), không tự xác nhận áp dụng đồng nhất. Không suy ra xuyên/xóa khiên thông thường từ Hồn Hộ Vệ.

### 3.16. Từ điển PRO chung — đợt xác nhận 1

Nguồn: mô tả Lv.1 do người dùng cung cấp trong cuộc trò chuyện. Giữ tên gốc và nội dung, chỉ chuẩn hóa định danh khi người dùng xác nhận. Các PRO do đạo cụ cấp là tham chiếu đến định nghĩa này; USER_CONFIRMED (PRO19, sửa xác nhận): PRO do đạo cụ cấp KHÔNG cộng dồn với PRO cùng tên trong bốn ô PRO thông thường. Chuẩn hóa alias Việt/Anh trước khi so trùng; nếu trùng, chỉ áp dụng một hiệu ứng PRO, không tạo thêm tầng/buff từ bản sao. Giữ thông tin nguồn để kiểm toán. Không tự đổi PRO đang trang bị nếu người dùng chưa chọn PRO thay thế.

| ID | PRO | Cấp | Nội dung | Pokémon nhận từ đạo cụ | Trạng thái |
|---|---|---|---|---|---|
| PRO-01 | Holy Body (Bánh Thánh) | Lv.1 | Không bị ảnh hưởng giảm DAM, CRIT, DEF, ARM, SPEED. | Black Kyurem, White Kyurem | USER_CONFIRMED: Bánh Thánh = Holy Body. |
| PRO-02 | Double Hit III (Liên Kích III) | Lv.1 | Khi bắt đầu mỗi hiệp đều tăng 1 lần DAM, mỗi lần tăng 8% DAM, kéo dài 5 hiệp (được cộng dồn 5 lần). | Black Kyurem, Mewtwo X, Zygarde, Corviknight, Eternatus | DOCUMENTED_USER_TEXT; alias USER_CONFIRMED (A02). |
| PRO-03 | Draco Limit III (Long Ngữ III) | Lv.1 | Khi bắt đầu mỗi hiệp đều tăng 1 lần CRIT, mỗi lần tăng 8% (Được cộng dồn 5 lần). | White Kyurem, Zygarde Flare, Lugia, Mewtwo Y, Rayquaza, Eternatus | USER_CONFIRMED (A03, PRO17): mỗi tầng duy trì 5 hiệp, tối đa 5 tầng. |
| PRO-04 | Focus Light III | Lv.1 | Khi chiến đấu có thể hút tấn công đơn thể của pet địch, kéo dài 3 hiệp. | Armarouge | DOCUMENTED_USER_TEXT |
| PRO-05 | Moxie III (Quá Tự Tin III) | Lv.1 | Cứ đánh bại 1 pet, tăng 15% DAM và CRIT. | Rayquaza, Mewtwo X, Zygarde, Corviknight, Zygarde Flare | USER_CONFIRMED (A04, PRO18): tăng vĩnh viễn đến hết trận, không giới hạn số tầng. Trong PvP 3v3 thông thường chỉ có tối đa 3 đối thủ; mỗi nguồn PRO tăng danh nghĩa tối đa +45% DAM/CRIT nếu chính pet kết liễu cả ba, nhưng tầng từ lần kết liễu cuối thường không còn giá trị chiến đấu. Không đặt trần cứng 3 tầng: chưa xác nhận cách tính kết liễu pet hồi sinh hoặc khi đồng đội kết liễu. |
| PRO-06 | Smart III (Trí Tuệ III) | Lv.1 | Tăng 16% CRIT, và không chịu ảnh hưởng giảm CRIT. | Lugia | DOCUMENTED_USER_TEXT; alias USER_CONFIRMED (A05). |
| PRO-07 | Flame III | Lv.1 | Khi HP dưới 1/2 sát thương skill hệ Lửa tăng 50%. | Ceruledge | DOCUMENTED_USER_TEXT |

- Holy Body chỉ ghi miễn giảm năm chỉ số DAM/CRIT/DEF/ARM/SPEED; không suy ra miễn khóa tăng chỉ số hoặc miễn mọi debuff.
- Double Hit III là buff DAM đầu mỗi hiệp, không tự diễn giải là đánh hai hit. Draco Limit III là buff CRIT đầu mỗi hiệp. Cả hai duy trì 5 hiệp và mỗi loại tối đa 5 tầng (+40% danh nghĩa nếu cộng tuyến tính trong cùng buff); quy tắc làm mới/hết hạn của các tầng chưa xác nhận.
- Smart III không tự coi CRIT là tỉ lệ bạo kích; CRIT là đặc công.
- Floral Healing III (Armarouge) vẫn UNKNOWN: người dùng không tìm thấy trên bất kỳ pet nào. Flame III đã nhận mô tả Lv.1.

| Tên trong đạo cụ | Tên chuẩn hóa | Pokémon | Trạng thái |
|---|---|---|---|
| Bánh Thánh | Holy Body | Black/White Kyurem | USER_CONFIRMED |
| Liên Kích III | Double Hit III | Black Kyurem, Mewtwo X, Zygarde | USER_CONFIRMED |
| Long Ngữ III | Draco Limit III | White Kyurem, Zygarde Flare, Lugia, Mewtwo Y | USER_CONFIRMED |
| Quá Tự Tin III | Moxie III | Zygarde Flare | USER_CONFIRMED |
| Trí Tuệ III | Smart III | Lugia | USER_CONFIRMED |

Các PRO đã có mô tả tóm tắt trong hồ sơ nền v1.9 (chưa phải mô tả đầy đủ mới gửi): Berserk III (HP dưới 50%: +40% ST skill), Stamina III (chịu ST: +6% DEF/ARM, không ghi trần), Levitate (miễn ST skill Đất), Speed Boost III (đầu lượt +12% Speed, 3 lượt tối đa 3 tầng), Machamp III (+16% DAM, miễn giảm DAM). Các alias đã xác nhận dùng cùng định nghĩa PRO, không tạo hiệu ứng khác chỉ vì tên Việt/Anh khác nhau. Các nguồn cấp PRO riêng vẫn được ghi nhận, nhưng áp dụng quy tắc không cộng dồn PRO19 khi trùng tên chuẩn hóa.

### 3.17. Kiểm tra trùng PRO đạo cụ và hồ sơ nền

Đối chiếu 15 Pokémon/dạng có PRO cấp thêm từ đạo cụ trong danh mục hiện tại với hồ sơ v1.9 (mục 5, 6, 10, 22, 23 và 25), kiểm tra chéo các hồ sơ bổ sung v1.8. Áp dụng 5 alias đã xác nhận; không đối chiếu nhầm các dạng khác nhau (ví dụ Lugia CH và Shadow Lugia). Chỉ tính PRO có tên xuất hiện trong bộ bị động ghi nhận, không tính tên xuất hiện trong mô tả kỹ năng tấn công hoặc hiệu ứng tương tự.

| Pokémon | Đạo cụ | PRO trùng | PRO khác trong hồ sơ nền |
|---|---|---|---|
| Yveltal CH (mục 25.73) | ITEM-32 — Kén Hủy Diệt 2 sao | Machamp III (PRO từ Kiên Định II) — đã xử lý bằng xác nhận YV-PRO-01 | Berserk III |

- USER_CONFIRMED — YV-PRO-01 (v1.0, 29/11/2026): thay Machamp III trong ô PRO thường của Yveltal CH (ID `source-25-73`, hồ sơ nền v1.9 mục 25.73) bằng Double Hit III (Liên Kích III); giữ Berserk III. PRO từ Kén Hủy Diệt vẫn là Speed Boost III và Machamp III, không đổi. Đây là bản ghi hiệu chỉnh có hiệu lực cho cấu hình mới, ưu tiên hơn lựa chọn lịch sử trong hồ sơ nền. Giữ nguyên byte nguồn nền.
- Cấu hình sau sửa: PRO thường = Double Hit III, Berserk III; khi đeo Kén Hủy Diệt nhận thêm Speed Boost III, Machamp III. Bốn PRO khác nhau, không còn trùng theo PRO19. Trong 15 Pokémon/dạng đã đối chiếu, không còn trường hợp trùng ở cấu hình hiện hành.
- 14 Pokémon/dạng còn lại không phát hiện PRO trùng trong cấu hình hồ sơ đã cung cấp. USER_CONFIRMED: mọi pet đều có PRO 1/2; PRO 3/4 thường gắn với Dynamax, một số pet khác cũng có. Người dùng cho biết đã gửi đầy đủ dữ liệu, do đó không mặc định hồ sơ có dưới 4 PRO là thiếu dữ liệu và không tự thêm PRO 3/4. Dùng đúng bộ PRO được ghi cho từng pet/dạng; kiểm tra trùng lại nếu người dùng đổi PRO hoặc bổ sung đạo cụ mới. Floral Healing III chưa có mô tả; Flame III đã có mô tả tại PRO-07.
- Hiệu chỉnh lựa chọn PRO đã được lưu tại đây; chưa áp dụng vào catalog hiển thị hoặc Combat Engine. Hồ sơ nguồn giữ nguyên.

### 3.18. Hai đạo cụ bổ sung cuối — Zacian và Zamazenta

Nguồn: văn bản người dùng cung cấp (DOCUMENTED_USER_TEXT). Cả hai ★★ (tối đa) • Truyền Cấp 30, nhóm B.

| ID | Đạo cụ | Dành riêng (nhãn nguồn) | Nhóm chỉ số | Kỹ năng phụ |
|---|---|---|---|---|
| ITEM-40 | Kiếm mục 2 sao | Vua Kiếm bá chủ | B | Đánh Mạnh-C (CSK-02) |
| ITEM-41 | Khiên mục 2 sao | Vua Khiên bá chủ | B | Phòng Ngự-C (CSK-01) |

#### ITEM-40 — Kiếm mục 2 sao

- Dành riêng (nhãn nguồn): Vua Kiếm bá chủ (Zacian).
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- Chỉ số: HP +129.740 | DAM +27.164 | CRIT +17.164 | DEF +26.552 | ARM +16.552 | Speed +6.100.
- **Kiếm mục 2 sao:** Nếu đeo đạo cụ này cho Vua Kiếm bá chủ, khi chiến đấu Vua Kiếm bá chủ sẽ được DAM tăng 36%, SPEED tăng 24%. Nhận thêm skill Behemoth Blade.
- **Đánh Mạnh-C:** Tăng 16% DAM và CRIT.
- Ghi chú kiểm toán: Hồ sơ nền v1.9 mục 8 ghi Rusted Sword mở khóa Beast Slash; USER_CONFIRMED (P36): Beast Slash là tên dịch khác của Behemoth Blade. Không cộng thêm hai kỹ năng chỉ vì tên khác.

#### ITEM-41 — Khiên mục 2 sao

- Dành riêng (nhãn nguồn): Vua Khiên bá chủ (Zamazenta).
- Cấp: ★★ (tối đa) • Truyền Cấp 30; chỉ số nhóm B.
- Chỉ số: HP +129.740 | DAM +27.164 | CRIT +17.164 | DEF +26.552 | ARM +16.552 | Speed +6.100.
- **Khiên mục 2 sao:** Nếu đeo đạo cụ này cho Vua Khiên bá chủ, khi chiến đấu Vua Khiên bá chủ sẽ được DEF & CRIT tăng 36%, miễn giảm sát thương của tất cả pet phe ta tăng 20%. Nhận thêm skill Behemoth Bash.
- **Phòng Ngự-C:** Tăng 30% DEF và ARM cho bản thân.
- Ghi chú kiểm toán: Giữ đúng DEF & CRIT +36%, không đổi thành DEF & ARM. USER_CONFIRMED (P34–P35): DEF/CRIT +36%, giảm ST phải nhận toàn đội 20%. Hồ sơ nền v1.9 mục 9 ghi Rusted Shield mở khóa Beast Blast; USER_CONFIRMED (P36): Beast Blast là tên dịch khác của Behemoth Bash.

Dùng lại định nghĩa CSK-02 và CSK-01, không tạo kỹ năng phụ mới. Hai đạo cụ không cấp thêm PRO chung, vì vậy không phát sinh trường hợp trùng PRO theo PRO19.

### 3.19. Kỹ năng chủ động mở khóa bằng đạo cụ — cặp Zacian/Zamazenta

#### ACT-03 — Behemoth Blade (Zacian Vua Kiếm)

- Đạo cụ mở khóa: ITEM-40 — Kiếm mục 2 sao.
- Lv.1 | Hệ Thép | Phạm vi Quần thể | Uy lực 120 | DAM | CD 3 hiệp.
- Bỏ qua và xóa hồn hộ vệ, bỏ qua DEF phe địch, tạo ST DAM hệ Thép, sau khi tạo ra kích sát, bản thân tăng mạnh lực hành động (Tăng lực hành động xong lần sau hành động sẽ nhanh hơn).
- Tạo thêm ST 100% lên pet đã từng bị Behemoth Blade của Vua Khiên tấn công.
- Skill này CD 3 hiệp. Skill này có thể đánh trúng pet đang bay, khoan đất và trong trạng thái Shadow Force.
- Ghi chú kiểm toán: Câu nguồn gọi chiêu của Vua Khiên là Behemoth Blade, trong khi đạo cụ của Vua Khiên cấp Behemoth Bash; USER_CONFIRMED (P33): hiệp đồng với Behemoth Bash của Vua Khiên, giữ nguyên câu nguồn để đối chiếu. Không tự bổ sung khả năng đánh trúng pet đang lặn. Tăng mạnh lực hành động tham chiếu G4 của PvP v2.0 (ước lượng mô hình 40%, không phải số chính thức).

#### ACT-04 — Behemoth Bash (Zamazenta Vua Khiên)

- Đạo cụ mở khóa: ITEM-41 — Khiên mục 2 sao.
- Lv.1 | Hệ Thép | Phạm vi Quần thể | Uy lực 120 | DAM | CD 3 hiệp.
- Bỏ qua và xóa hồn hộ vệ, bỏ qua DEF phe địch, dựa vào DEF và DAM bản thân, tạo lên toàn thể phe địch ST DAM hệ Thép, khiến Bền của mục tiêu giảm 20%, ST phải chịu tăng 30%.
- Tạo thêm 100% ST lên mục tiêu từng bị Behemoth Blade của Vua Kiếm tấn công.
- Skill này CD 3 hiệp. Skill này có thể đánh trúng pet đang bay, khoan đất và trong trạng thái Shadow Force.
- Ghi chú kiểm toán: USER_CONFIRMED (P30, P37): hai debuff kéo dài 3 hiệp và có cộng dồn như Dragon Flame; chưa có hệ số DAM/DEF và công thức/trần cộng dồn debuff. Áp dụng quy tắc hiệp đồng không tiêu hao P28–P29 cho cặp Galar theo P37. Không tự áp công thức Koraidon đã mô hình hóa cho Zamazenta, không suy ra dựa cả ARM, không tự thêm khả năng đánh trúng pet đang lặn.

Cả hai là kỹ năng cấp thêm từ đạo cụ theo nguồn. USER_CONFIRMED (P31): ô kỹ năng bổ sung riêng. USER_CONFIRMED (P36): Beast Slash/Beast Blast là tên dịch khác của Behemoth Blade/Behemoth Bash. Không suy ra bỏ qua/xóa khiên thường chỉ từ bỏ qua/xóa Hồn Hộ Vệ. USER_CONFIRMED (P38): Eternatus không nhận kỹ năng thêm từ đạo cụ hai Vua hoặc hiệu ứng chuyển hệ buff của hai Vua qua Dynamax Origin; không ảnh hưởng đạo cụ riêng của Eternatus.

### 3.20. Xác nhận cơ chế trang bị — đợt 2 (29/11/2026)

Bản ghi USER_CONFIRMED có hiệu lực ưu tiên hơn ghi chú chưa xác nhận trước đây. Giữ nguyên mô tả nguồn; không tự gán kết quả cho câu trả lời lệch mã hoặc câu nhiều vế còn mơ hồ.

| Mã | Phạm vi | Xác nhận |
|---|---|---|
| P08 | Corviknight / ITEM-38 | Chỉ pet đồng minh gây bạo kích bằng DAM nhận hút HP 60% trong 2 hiệp. Toàn đội giảm ST nhận 28%, tăng ST gây ra 28% như đã chốt. |
| P10–P11 | Black/White Kyurem / ITEM-12–13 | Đổi Chế Độ chính là hồi 40% HP tối đa và +44% uy lực skill, không tạo thêm hiệu ứng riêng. Giữ chu kỳ 3 hiệp, buff 3 hiệp không thể xóa theo nguồn. |
| P12 | Zygarde / ITEM-25 | +8% uy lực sau mỗi lần bạo kích, vĩnh viễn đến hết trận, không giới hạn cộng dồn. |
| P13 | Lugia / ITEM-26 | +88% uy lực trong 2 hiệp đầu, sau đó +44%. |
| P14 | Zeraora / ITEM-27 | +44% uy lực và +44% ST khắc chế. |
| P15 | Yveltal / ITEM-32 | CD phản độc 5 hiệp tính riêng từng mục tiêu; giảm trị liệu địch 48% suốt trận. |
| P16 | Tapu Bulu / ITEM-18 | Bản thân cũng hưởng +32% uy lực, DEF, ARM. |
| P17 | Nihilego / ITEM-19 | Bản thân hưởng +48% uy lực; giảm trị liệu địch suốt trận. |
| P18 | Palkia / ITEM-28 | Khiên 30% HP tối đa cấp đầu trận, tồn tại đến khi bị phá. |
| P19–P20 | Armarouge, Ceruledge / ITEM-14–15 | Cả Bá Chủ và Cộng Hưởng dùng được đạo cụ riêng. |
| P21–P22 | Koraidon, Miraidon / ITEM-16–17 | Dạng CH Dynamax trong hồ sơ sử dụng được. |
| P23–P24 | Dark Mewtwo X CH, Pikachu BC Dynamax / ITEM-29,35 | Dùng được đạo cụ tương ứng. |
| P25 | Dialga / ITEM-30 | Primal Dialga cũng dùng được Adamant Orb. |
| P26 | Rayquaza / ITEM-22 | CH Dynamax hưởng cả hai kỹ năng đạo cụ. |
| P32 | Pummel Urshifu / ITEM-37 | Hồ sơ đã gửi là Gigantamax, giống Melmetal; không tạo thêm biến thể hoặc tăng chỉ số lần nữa. |
| P28–P29 | Hiệp đồng ACT-01–04 | USER_CONFIRMED: Dragon Explosion lần thứ hai vẫn +100% ST lên mục tiêu từng trúng Dragon Flame dù Koraidon chưa dùng lại; không tiêu hao điều kiện. Dùng cờ từng trúng theo mục tiêu đến hết trận trong mô hình, áp dụng đối xứng và cho cặp Galar theo P33/P37. Chưa xác nhận ngoại lệ hồi sinh/xóa cờ. Không phải buff hiển thị hoặc debuff 3 hiệp. |
| P30 | Dragon Flame | Debuff Bền −20%, ST nhận +30% kéo dài 3 hiệp và cộng dồn; công thức/trần chưa chốt. |
| P31 | ACT-01–04 | Kỹ năng cấp bởi đạo cụ là ô kỹ năng bổ sung, không thay thế kỹ năng sẵn có. |
| P33 | Behemoth Blade | Hiệp đồng tương tự Paldea, đối tác là Behemoth Bash của Zamazenta; tên Blade của Vua Khiên trong nguồn là lỗi tên. |
| P34–P35 | Khiên mục / ITEM-41 | DEF và CRIT +36% (không phải ARM); giảm ST nhận toàn đội 20%. |
| P36 | Tên kỹ năng | Beast Slash = Behemoth Blade; Beast Blast = Behemoth Bash; Dragon Blast = Dragon Explosion. Khác bản dịch, không phải kỹ năng mới. |
| P37 | Behemoth Blade/Bash | Cùng cơ chế hiệp đồng và debuff với cặp Dragon; Bash debuff 3 hiệp, có cộng dồn. Áp dụng P28–P29 cho điều kiện hiệp đồng; còn thiếu công thức/trần cộng dồn debuff. |
| P38 | Eternatus / Dynamax Origin | Không kế thừa kỹ năng thêm từ đạo cụ của Vua Kiếm/Vua Khiên, không chuyển hệ buff của hai Vua; đạo cụ riêng Energy Storage Core và PRO Powered Core II vẫn có hiệu lực. |
| D01 | Đồ Ăn Thừa / ITEM-01 | Tăng 20% hiệu quả trị liệu. |
| D02 | Quick Claw / ITEM-08 | SPEED +30% có xác suất kích hoạt. MODEL (người dùng yêu cầu chọn tỷ lệ hợp lý): 50% mỗi lần xét kích hoạt hợp lệ; xác suất game thực tế UNKNOWN, điều kiện/thời điểm xét và thời hạn chưa xác nhận. |
| D03–D04 | Muscle Band / Kính Vạn Hoa | +2% uy lực mỗi lần thi triển không giới hạn cộng dồn. |
| D05 | Nhóm đạo cụ tăng ST khắc chế 100% | Nhân đôi phần thưởng ST do khắc hệ, không nhân đôi toàn bộ đòn. Ví dụ hệ số khắc hệ ×2 thành ×3 nếu chỉ xét riêng hiệu ứng này. |
| D06 | Nam Châm | Không có bản Cộng Hưởng theo người dùng. |
| T01 | Che Chở-T | Khiên 30% HP tối đa khi HP dưới 50% chỉ kích hoạt một lần mỗi trận. |
| T02 | Bảo Vệ-T/C | Xét xác suất theo từng đòn bị tấn công; buff DEF/ARM có cộng dồn. Chưa chốt trần và liệu các thành phần DAM/CRIT của cùng đòn được xét riêng. |
| T03 | Khát Máu-T | Không hút HP từ Harvest. |
| T04 | Kỹ năng –T/C | Cố định theo đạo cụ, không tẩy đổi. |
| S01 | Vĩnh Hằng | Khiên Bá Thể làm mới, không cộng dồn. |
| S02 | Kiên Định | Nhận 10% Nộ khi chịu sát thương xét từng hit. |
| S03 | Nguyên Thủy | +5% Trúng đầu mỗi hiệp, tối đa +50%. |
| S04 | Trụ Thần | 3 pet cùng mặc: toàn đội +90% DEF/ARM, cộng tuyến tính theo nguồn Triều Thánh. |
| S05 | Ho-Oh | Một đòn từ đầy HP gây tử trận, được cứu và hồi đầy HP, vẫn nhận cả buff ngưỡng dưới 50% và dưới 30%. |
| S06 | Sấm Sét | Hai đòn phụ có thể cùng kích hoạt trên một hit; đòn sét phụ KHÔNG kích hoạt tiếp đòn sét phụ khác. |
| G01–G04 | Build | Cả 3 pet được dùng cùng set, cùng đạo cụ phổ thông, cùng bộ khuếch đại; mọi bộ khuếch đại tương thích mọi đạo cụ. |
| G05 | Chỉ số đạo cụ kèm Truyền | Người dùng trả lời “chưa” cho câu hỏi đã bao gồm khuếch đại chưa; hiểu là chưa bao gồm, chỉ cộng khuếch đại một lần. Chưa có phép quy đổi sang BST. |
| G06 | Né bạo | Né hoàn toàn đòn bạo kích, không chuyển thành đòn thường. |
| G07 | DAM + CRIT | Các thành phần xét bạo kích độc lập. |

Các câu hỏi chính đã được giải đáp; P28–P29 không tiêu hao điều kiện khi kích hoạt. Còn thiếu các chi tiết kỹ thuật trong mục 4, gồm công thức/trần cộng dồn debuff P30 (đã chốt có cộng dồn). Floral Healing III không tìm thấy trong bất kỳ hồ sơ pet nào theo người dùng; giữ UNKNOWN, không tự thêm hiệu ứng.

## 4. Những điểm chưa xác nhận để tích hợp mô phỏng

| Mã | Phạm vi | Điểm cần làm rõ |
|---|---|---|
| EQ1 | Toàn bộ | Đã chốt cả ba pet được dùng cùng set. Còn thiếu cơ sở tính % chỉ số đủ bộ và thứ tự áp dụng. |
| EQ2 | Vĩnh Hằng | Đã chốt Bá Thể làm mới khiên. Còn thiếu công thức Bền, thời điểm phát động và cách đếm CD. |
| EQ3 | Nguyên Thủy | Đã chốt +5% Trúng mỗi đầu hiệp, tối đa +50%. Xác suất hai hiệu ứng giảm thương/Né 50% vẫn UNKNOWN. |
| EQ4 | Trụ Thần | Đã chốt Triều Thánh cộng tuyến tính +90% DEF/ARM nếu 3 pet cùng mặc. Còn thiếu phạm vi Quang Diệu và cách cộng dồn ánh sáng. |
| EQ5 | Ho-Oh | Đã chốt cứu tử vẫn kích hoạt cả hai ngưỡng HP dưới 50%/30%. Còn thiếu thứ tự chi tiết các sự kiện. |
| EQ6 | Sấm Sét | Đã chốt xét từng hit, hai đòn phụ có thể cùng phát động, đòn phụ không kích hoạt tiếp đòn phụ khác. Còn thiếu đếm hit đa mục tiêu, loại ST, chọn địch và cộng dồn SPEED. |
| EQ7 | Toàn bộ | Quan hệ với các hiệu ứng gốc Hộ Thể, Chiến Ý, Thịnh Nộ, Ban Sơ, Thành Kính, Dục Hỏa, Thần Phạt; không tự bổ sung hiệu ứng gốc ngoài ảnh. |
| EQ8 | Toàn bộ | Cách đếm hiệp (lượt pet hay hiệp toàn trận), các trần tỉ lệ bạo kích/trúng/né, cộng dồn với buff khác, khả năng xóa hiệu ứng và ngoại lệ Harvest/ST chuẩn. |
| IT1 | Chỉ số đạo cụ | Công thức chuyển chỉ số thực tế “kèm Truyền” vào mô hình chỉ số Pokémon, cơ sở áp dụng % của set và khuếch đại. |
| IT2 | Đồ Ăn Thừa | Đã chốt +20% hiệu quả trị liệu; còn thiếu thứ tự xử lý hồi HP và hiệu ứng cuối hiệp. |
| IT3 | Kính Wide / Quick Claw | Quick Claw +30% SPEED có xác suất kích hoạt; MODEL 50% mỗi lần xét hợp lệ, tỷ lệ game UNKNOWN. Còn thiếu điều kiện/thời điểm xét, thời hạn, cơ sở tỉ lệ khống chế và mốc miễn CC. |
| IT4 | Đạo cụ tăng uy lực hệ | Đã chốt nhân đôi phần thưởng ST do khắc hệ, còn thiếu phạm vi hệ và tương tác ngoại lệ. |
| IT5 | Muscle Band / Kính Vạn Hoa | Đã chốt +2% không giới hạn; còn thiếu phạm vi skill và thời hạn. |
| IT6 | Kỹ năng –T | –T/C cố định, Khát Máu-T không hút từ Harvest; Bảo Vệ-T/C xét từng đòn và buff cộng dồn. Còn thiếu trần buff, cách đếm thành phần DAM/CRIT cùng đòn và tương tác khiên/chống hồi. |
| IT7 | Giới hạn build | Đã chốt giới hạn một đạo cụ/pet và một khuếch đại/đạo cụ; cả ba pet dùng được cùng loại, mọi khuếch đại tương thích mọi đạo cụ. |
| IT8 | Bộ khuếch đại 2 sao | Đã chốt Né bạo né toàn bộ đòn; G05 'chưa' hiểu là chỉ số kèm Truyền chưa bao gồm khuếch đại. Còn thiếu thứ tự xử lý xác suất. |
| IT9 | Đạo cụ dành riêng | P19–P26 đã xác nhận các dạng hỏi; Primal Dialga cũng dùng Adamant Orb. Không mở rộng sang dạng chưa hỏi. |
| IT10 | Kyurem | Đã chốt Đổi Chế Độ = hồi 40% HP tối đa và +44% uy lực, không thêm hiệu ứng khác. Chu kỳ/thời hạn 3 hiệp theo nguồn. |
| IT11 | Kỹ năng/PRO bổ sung | Đã có 7 mô tả PRO Lv.1, 5 alias và quy tắc không cộng dồn. Floral Healing III chưa tìm thấy; đã chốt ô bổ sung và tên dịch của các kỹ năng chủ động. |
| IT12 | Hỗ trợ đội | Tapu Bulu và Nihilego tự hưởng buff; Nihilego giảm trị liệu địch suốt trận. Fierce Dragon Scale giảm ST nhận toàn đội 20%. Còn thiếu cách cộng dồn. |
| IT13 | Che Chở-T | Che Chở-T chỉ kích hoạt một lần mỗi trận; chưa chốt thời hạn khiên. |
| IT14 | Lõi Lửa / Bảng Đá Huyền Thoại | Đã chốt Flare +100%, Zygarde +50%, giữ buff sau Zygarde chết; Arceus thứ hai cùng/khác phe, gấp đôi 6 chỉ số, 2 hành động mỗi hiệp trong 3 hiệp đầu. Còn thiếu xử lý nhiều Arceus, bộ đếm hiệp phụ, HP hiện tại và thứ tự nhân chỉ số. |
| IT15 | Rayquaza / Mewtwo X / Zygarde / Lugia | Rayquaza CH Dynamax dùng đầy đủ; Lugia +88% hai hiệp đầu rồi +44%; Zygarde +8% uy lực sau mỗi bạo kích không giới hạn cộng dồn. Còn thiếu cách đếm bạo kích. |
| IT16 | Round Flash | Đã chốt Zeraora +44% uy lực và +44% ST khắc chế; giữ nguyên lỗi định dạng nguồn, còn thiếu quan hệ Echo Zeraora và Zeraora CH, cấp Levitate. |
| IT17 | Lustrous Orb | Đã chốt khiên Palkia 30% HP tối đa đầu trận đến khi bị phá; phạm vi dạng khác chưa chốt. |
| IT18 | Dark Mewtwo / Dialga / Giratina / Bóng Điện | Đã xác nhận Dark Mewtwo X CH, Pikachu BC Dynamax và Primal Dialga dùng được đạo cụ tương ứng. Còn thiếu phạm vi hút HP 15% của Adamant Orb/Hồn Bạch Kim. |
| IT19 | Kén Hủy Diệt | CD độc 5 hiệp tính riêng từng mục tiêu; giảm trị liệu 48% suốt trận. Còn thiếu thời điểm tick độc và làm mới/cộng dồn. |
| IT20 | Darkess Robe | Đã chốt cướp toàn bộ buff có thể xóa và xóa debuff phụ thuộc 60%; chưa rõ một lần xét chung hay hai lần độc lập. |
| IT21 | Melmetal / Pummel Urshifu | Đã chốt hồ sơ Melmetal và Pummel Urshifu là Gigantamax, Pummel tối đa 5 tầng; còn thiếu tương tác Seamless X. |
| IT22 | Armor Steel Blade | Đã chốt toàn đội giảm ST nhận 28%, tăng ST gây ra 28%; chỉ pet bạo kích DAM nhận hút HP 60% trong 2 hiệp. Còn thiếu cách làm mới/cộng dồn. |

| IT23 | Eternatus — Energy Storage Core | Đã chốt mở rộng Eternamax cho mọi hệ đồng minh, +44% uy lực chỉ bản thân. Dynamax Origin không kế thừa kỹ năng từ đạo cụ hai Vua và không chuyển hệ buff; Powered Core II của Eternatus vẫn có hiệu lực. |

| IT24 | Dragon Flame / Dragon Explosion | CD cả hai 3 hiệp, debuff Flame 3 hiệp và cộng dồn, ô bổ sung riêng; Dragon Blast = Dragon Explosion. P28–P29 không tiêu hao điều kiện hiệp đồng; mô hình lưu cờ tới hết trận. Còn thiếu ngoại lệ hồi sinh/xóa cờ và công thức/trần cộng dồn debuff. |

| IT25 | Kiếm mục / Khiên mục | Đã chốt Khiên mục DEF/CRIT +36%, giảm ST nhận toàn đội 20%; Beast Slash/Blast là tên dịch khác của Behemoth Blade/Bash. |
| IT26 | Behemoth Blade / Bash | Đã chốt Blade hiệp đồng Bash, debuff Bash 3 hiệp và cộng dồn, ô bổ sung riêng. Áp dụng P28–P29 không tiêu hao điều kiện hiệp đồng theo P37. Còn thiếu công thức/trần cộng dồn debuff và công thức DAM/DEF. |

## 5. Nhật ký

- v1.0: ghi nhận 7 set Sen Đỏ, 20 kỹ năng hiển thị, quy ước full set 3/3; chưa có đạo cụ đeo.

- v1.0 (bổ sung xác nhận ngày 29/11/2026): Bền giảm sát thương bạo kích phải nhận; Triều Thánh cộng dồn giữa các pet; Ho-Oh ngăn đòn gây tử trận; Sấm Sét và Thiên Kiếp xét kích hoạt theo từng hit. Xác suất phát động của Nguyên Thủy/Hỗn Độn vẫn UNKNOWN.

- v1.0 (bổ sung đạo cụ ngày 29/11/2026): 11 đạo cụ, 2 nhóm chỉ số kèm Truyền, 5 định nghĩa bộ khuếch đại; tối đa 1 đạo cụ/pet và 1 bộ khuếch đại/đạo cụ. Không thay đổi nội dung 7 set, chưa tích hợp Combat Engine.

- v1.0 (bổ sung ảnh khuếch đại 29/11/2026): 5 bộ khuếch đại 2 sao có ảnh riêng, cùng nhóm chỉ số; giữ 5 hiệu ứng –T đã ghi trước đó nhưng sửa phân loại thành chưa xác nhận. Không thay đổi giới hạn trang bị, chưa tích hợp Combat Engine.

- v1.0 (xác nhận bổ sung 29/11/2026): kỹ năng –T thuộc đạo cụ, không thuộc bộ khuếch đại; chuẩn hóa ID TSK-01–TSK-05 (trước đây AMP-01–AMP-05). Kháng bạo giảm xác suất bị bạo kích, Né bạo là xác suất né đòn bạo kích, Ngâm Nước +15% Kháng bạo. Giữ nguyên 7 set, 11 đạo cụ, 5 kỹ năng –T và 5 bộ khuếch đại 2 sao; chưa tích hợp engine.

- v1.0 (đợt 1 đạo cụ dành riêng ngày 29/11/2026): thêm ITEM-12–ITEM-19, 8 đạo cụ dành riêng, 7 định nghĩa kỹ năng phụ mới (1 –T, 2 –C, 4 kỹ năng riêng cấp II). Tổng 19 đạo cụ, 12 định nghĩa kỹ năng phụ, 5 bộ khuếch đại, 7 set. Nguồn văn bản, chưa tích hợp engine; còn các đợt đạo cụ dành riêng tiếp theo.

- v1.0 (đợt 2 đạo cụ dành riêng ngày 29/11/2026): thêm ITEM-20–ITEM-28, 9 đạo cụ và 9 định nghĩa kỹ năng phụ mới (1 –T, 1 –C, 7 kỹ năng riêng, trong đó Pulse không ghi cấp II). Tổng 28 đạo cụ (11 phổ thông, 17 dành riêng), 21 định nghĩa kỹ năng phụ (7 –T, 3 –C, 11 riêng), 5 bộ khuếch đại, 7 set. Giữ nguyên nguồn văn bản, chưa tích hợp engine.

- v1.0 (đợt 3 đạo cụ dành riêng): thêm ITEM-29–ITEM-38, 10 đạo cụ, 5 định nghĩa kỹ năng phụ mới (1 –T, 4 riêng); dùng lại 5 liên kết kỹ năng phụ đã có. Tổng 38 đạo cụ (11 phổ thông, 27 dành riêng), 26 định nghĩa kỹ năng phụ (8 –T, 3 –C, 15 riêng), 5 bộ khuếch đại, 7 set. Nhóm A có 14 đạo cụ, nhóm B có 24. Nguồn văn bản; chưa tích hợp Combat Engine.

- v1.0 (kết thúc đợt thu thập đạo cụ): thêm ITEM-39 và EXSK-16. Tổng 39 đạo cụ (11 phổ thông, 28 dành riêng), 27 định nghĩa kỹ năng phụ (8 –T, 3 –C, 16 riêng), 5 bộ khuếch đại, 7 set. Nhóm A có 14, nhóm B có 25 đạo cụ. Người dùng xác nhận hết danh sách đợt này. Chờ giải đáp cơ chế và PRO; chưa tích hợp Combat Engine.

- v1.0 (xác nhận P01–P09): cập nhật cơ chế Eternatus, Arceus, Koraidon, Miraidon, Zygarde Flare, Melmetal, Pummel Urshifu, Corviknight và Marshadow; thêm ACT-01/ACT-02 Dragon Explosion và Dragon Flame. P08 phần đối tượng hút HP còn dấu hỏi; giữ các điểm chưa trả lời. Không sửa hồ sơ nền/catalog hoặc Combat Engine.

- v1.0 (PRO chung đợt 1): thêm 6 định nghĩa Lv.1, xác nhận Holy Body = Bánh Thánh; ghi Floral Healing III và Flame III chưa tìm thấy; chưa hợp nhất 4 alias còn lại. Không sửa danh mục 39 đạo cụ hoặc Combat Engine.

- v1.0 (xác nhận A02–A05, PRO17–PRO19): chuẩn hóa Liên Kích III = Double Hit III, Long Ngữ III = Draco Limit III, Quá Tự Tin III = Moxie III, Trí Tuệ III = Smart III; Draco Limit III duy trì 5 hiệp, Moxie III vĩnh viễn không giới hạn tầng, PRO đạo cụ cộng dồn PRO cùng tên ở ô thường (xác nhận lịch sử, đã bị thay thế bởi quy tắc không cộng dồn ở lần sửa PRO19 sau đó). Người dùng báo còn thiếu 2 đạo cụ đeo chưa gửi; danh mục vẫn có 39 đạo cụ. Chưa tích hợp Combat Engine.

- v1.0 (ghi chú Moxie III): trong PvP 3v3 chỉ có tối đa 3 đối thủ ban đầu; không nhầm không giới hạn tầng với khả năng tích tầng vô hạn trong một trận. Mỗi nguồn tăng 15% DAM/CRIT mỗi lần kết liễu hợp lệ; chưa xác nhận tính thêm khi đối thủ hồi sinh. Không thay đổi cơ chế đã xác nhận.

- v1.0 (sửa PRO19): PRO cùng tên từ đạo cụ và ô PRO thường không cộng dồn, thay thế xác nhận cộng dồn trước đây. Đối chiếu 15 Pokémon/dạng có PRO từ đạo cụ: phát hiện Yveltal CH trùng Machamp III; chưa thay PRO trong hồ sơ nền/catalog. Danh mục 39 đạo cụ, còn 2 món người dùng chưa gửi.

- v1.0 (làm rõ số ô PRO): mọi pet có PRO 1/2; PRO 3/4 thường do Dynamax, một số pet khác cũng có. Không suy ra thiếu dữ liệu chỉ vì hồ sơ có ít hơn 4 PRO; dùng bộ đã cung cấp. Kết quả đối chiếu hiện tại vẫn là Yveltal CH trùng Machamp III.

- v1.0 (YV-PRO-01): người dùng chọn Double Hit III thay Machamp III trong ô PRO thường của Yveltal CH. Giữ Berserk III và PRO từ Kén Hủy Diệt (Speed Boost III, Machamp III). Kết quả đối chiếu 15 Pokémon/dạng: 0 trường hợp trùng sau sửa. Hiệu chỉnh lưu riêng, chưa tích hợp catalog/engine.

- v1.0 (bổ sung 2 đạo cụ còn thiếu): ITEM-40 Kiếm mục, ITEM-41 Khiên mục, ACT-03 Behemoth Blade, ACT-04 Behemoth Bash. Tổng 41 đạo cụ (11 phổ thông, 30 dành riêng), 27 định nghĩa kỹ năng phụ, 4 kỹ năng chủ động từ đạo cụ, 7 set, 5 bộ khuếch đại. Nhóm A 14, B 27. Không phát sinh PRO chung mới, kết quả kiểm toán trùng PRO vẫn 0/15 trong cấu hình đã đối chiếu. Giữ nguyên mô tả nguồn; chưa tích hợp catalog/engine.

- v1.0 (P27): người dùng xác nhận Dragon Explosion của Miraidon có CD 3 hiệp, giống Dragon Flame và hai kỹ năng Behemoth. Giữ nguyên hiệu ứng khác; chưa tích hợp Combat Engine.

- v1.0 (xác nhận cơ chế đợt 2): thêm mục 3.20, PRO-07 Flame III, cập nhật trạng thái kiểm toán và giữ nguyên mô tả nguồn. Câu lệch mã P14/P15, D01/D02 và câu nhiều vế S06 được ghi rõ; chưa tích hợp catalog/engine.

- v1.0 (xác nhận tiếp P12/P14/P15, D01/D02, S06, T01/T02): Zygarde không trần uy lực; Zeraora +44% cả uy lực/ST khắc chế; Yveltal CD độc riêng mục tiêu, giảm trị liệu suốt trận; Đồ Ăn Thừa +20% trị liệu; Quick Claw tăng SPEED theo xác suất; sét không tự kích hoạt tiếp; Che Chở-T một lần/trận; Bảo Vệ-T/C xét từng đòn và cộng dồn. P30 vẫn chờ giải thích về debuff. Không sửa engine/catalog.

- v1.0 (P30/P36/P38): xác nhận debuff Dragon Flame/Behemoth Bash cộng dồn trong 3 hiệp; chuẩn hóa ba tên dịch cũ; Dynamax Origin không nhận kỹ năng thêm từ đạo cụ hai Vua và không chuyển hệ buff, không vô hiệu đạo cụ riêng của Eternatus. Giữ nguyên hồ sơ nguồn, chưa tích hợp catalog/engine.

- v1.0 (P28–P29, D02): xác nhận điều kiện hiệp đồng không tiêu hao sau lần hưởng +100% ST; mô hình lưu cờ từng trúng chiêu đối tác đến hết trận, áp dụng hai cặp theo P37, ngoại lệ chưa kiểm chứng. Người dùng yêu cầu đề xuất xác suất Quick Claw; đặt MODEL 50% mỗi lần xét +30% SPEED, giữ UNKNOWN tỷ lệ thật và thời điểm/thời hạn; không thay đổi Thần Tốc-T 40%. Chưa tích hợp catalog/engine.
