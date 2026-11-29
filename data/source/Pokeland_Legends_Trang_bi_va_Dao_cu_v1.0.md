# Pokeland Legends — Set trang bị và đạo cụ đeo

**Phiên bản 1.0 — 29/11/2026**

Nguồn: 7 ảnh giao diện thưởng đủ bộ và kỹ năng của bộ do người dùng cung cấp ngày 29/11/2026. Nội dung ghi lại mô tả trong game và quy ước người dùng; chưa kiểm thử thực chiến. Tài liệu độc lập với hồ sơ Pokémon và cơ chế PvP.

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
- USER_CONFIRMED: hiệu ứng tăng DEF/ARM toàn đội từ nhiều pet cùng mặc bộ Trụ Thần được cộng dồn. Chưa xác nhận phép cộng tuyến tính hay phép nhân và trần cộng dồn.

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

USER_CONFIRMED: xác suất phát động đòn phụ của Sấm Sét (50%) và Thiên Kiếp (40%) được xét theo từng hit đánh trúng, không phải mỗi lần sử dụng kỹ năng. Chưa xác nhận cách đếm hit đa mục tiêu và đòn phụ có tự kích hoạt tiếp hay không.

Ảnh chỉ hiển thị 2 kỹ năng của bộ Sấm Sét; không tự thêm kỹ năng thứ ba.

## 3. Đạo cụ đeo

Chưa nhận được dữ liệu đạo cụ đeo trong đợt ảnh này. Không đồng nhất đạo cụ đeo với món trang sức thuộc set.

## 4. Những điểm chưa xác nhận để tích hợp mô phỏng

| Mã | Phạm vi | Điểm cần làm rõ |
|---|---|---|
| EQ1 | Toàn bộ | Cơ sở tính thưởng % chỉ số đủ bộ; thứ tự so với tăng chỉ số, đầu tư và nội tại; giới hạn trang bị trùng giữa các pet. |
| EQ2 | Vĩnh Hằng | Công thức áp dụng Bền +10% lên sát thương bạo kích; hộ thuẫn Bá Thể làm mới hay cộng dồn, phát động trước/sau đòn và cách đếm CD. |
| EQ3 | Nguyên Thủy | Xác suất phát động của giảm thương 50% và Né 50% chưa ghi và người dùng chưa biết; 50% là cường độ hiệu ứng, không phải xác suất kích hoạt. Cách đếm “mỗi hiệp đầu”. |
| EQ4 | Trụ Thần | Phạm vi hiệu quả Quang Diệu, cách cộng dồn nhiều hiệu quả ánh sáng; Triều Thánh đã xác nhận cộng dồn giữa các pet; còn thiếu công thức và trần cộng dồn. |
| EQ5 | Ho-Oh | Đã xác nhận “sát thương chí mạng” là đòn gây tử trận; còn thiếu thứ tự ngăn đòn/hồi máu và kích hoạt các mốc HP dưới 50%, dưới 30% khi cùng một đòn vượt ngưỡng. |
| EQ6 | Sấm Sét | Đã xác nhận phát động theo từng hit; còn thiếu cách đếm hit đa mục tiêu hoặc nhiều thành phần sát thương; loại sát thương của đòn phụ, cách chọn 1 kẻ địch, khả năng kích hoạt đồng thời và tự kích hoạt lại; phạm vi cộng dồn SPEED. |
| EQ7 | Toàn bộ | Quan hệ với các hiệu ứng gốc Hộ Thể, Chiến Ý, Thịnh Nộ, Ban Sơ, Thành Kính, Dục Hỏa, Thần Phạt; không tự bổ sung hiệu ứng gốc ngoài ảnh. |
| EQ8 | Toàn bộ | Cách đếm hiệp (lượt pet hay hiệp toàn trận), các trần tỉ lệ bạo kích/trúng/né, cộng dồn với buff khác, khả năng xóa hiệu ứng và ngoại lệ Harvest/ST chuẩn. |

## 5. Nhật ký

- v1.0: ghi nhận 7 set Sen Đỏ, 20 kỹ năng hiển thị, quy ước full set 3/3; chưa có đạo cụ đeo.

- v1.0 (bổ sung xác nhận ngày 29/11/2026): Bền giảm sát thương bạo kích phải nhận; Triều Thánh cộng dồn giữa các pet; Ho-Oh ngăn đòn gây tử trận; Sấm Sét và Thiên Kiếp xét kích hoạt theo từng hit. Xác suất phát động của Nguyên Thủy/Hỗn Độn vẫn UNKNOWN.
