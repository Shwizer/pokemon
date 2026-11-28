# Protocol đối chiếu thực chiến v4.0

Ghi video đầy đủ cả hai phía nếu có thể. Với mỗi lần ghi, lưu bản game/máy chủ, dạng CH/BC và Dynamax, cấp, sáu chỉ số thực chiến, kỹ năng/nhánh, Pro/trang bị, HP tối đa và hiện tại, buff/debuff, Nộ, lượt của từng Pokémon, gauge nếu nhìn thấy, cùng mốc thời gian. Dùng các trận phòng tập cho phép lặp lại. Ghi cả thất bại và kết quả không phân biệt được hai giả thuyết. Các cỡ mẫu dưới đây là mục tiêu thu thập, chưa có quan sát được nhập.

Với phép đếm hit/bạo/proc, chỉ tính lần **đủ điều kiện**. Lặp độc lập ở đầu trận hoặc reset trạng thái, mỗi điều kiện tối thiểu 100 lần để dò tín hiệu. Dùng khoảng 400 lần độc lập mỗi điều kiện khi cần độ chính xác xấp xỉ ±5 điểm % ở tỷ lệ 50%. Ghi tổng số thử và số thành công. Trường hợp phụ thuộc cùng trận cần gắn ID trận để xem xét theo cụm. Khi phép đo là sự kiện có thứ tự, ưu tiên vài video nhìn rõ từng thành phần hơn nhiều ảnh chụp sau khi kết thúc.

| Ưu tiên | Phép đo |
|---|---|
| P0 | Công thức sát thương, làm tròn, chính xác/Né, Bền/Cộng hưởng, thời điểm Ultimate Being |
| P1 | Cơ chế mở màn, kênh HP, cướp buff, bạo kích Overclocking, hiệu ứng làm đổi kết quả theo đối chứng |
| P2 | Điều kiện/biên thời hạn, Pro và trang bị thiếu ảnh, các kịch bản hiếm chưa đánh giá được độ nhạy |

## Điền và nhập mẫu

Tải [mẫu JSON trống](../../apps/web/public/catalog/game-evidence-v4-template.json) hoặc mở **Dữ liệu thực chiến** trong Lab. Cả trình duyệt và CLI dùng chung bộ kiểm tra.

```sh
node tools/game-evidence-v40.mjs --input path/to/observations.json
```

Tệp có `schema: 1` và mảng `records`. Mỗi phần tử cần `id` duy nhất, `rule` từ các mục bên dưới, `type`, `source` (đường dẫn hoặc mã video), `context` gồm sáu chuỗi `gameVersion`, `teams`, `statsAndGear`, `conditions`, `skill`, `capture` (mốc thời gian), và `observed`. Các trường bên dưới mô tả dữ liệu cần điền. Các giá trị dự đoán lấy từ profile. Kết quả nhập không tự xác nhận cơ chế.

| type | observed | input |
|---|---|---|
| `damage` | `damage` trước Giáp Nặng, khiên/HP chặn tràn | `formula` là `regular`, `koraidon`, `zamazenta` hoặc `hp-component`; `defense` hiệu dụng bằng 0 nếu xuyên; `attack` và `power`, hoặc `hpBase` cho kênh HP; `ownDef` cho Koraidon/Zamazenta, `ownArm` thêm cho Zamazenta; `postFactor` là tích các yếu tố kiểm soát đã biết (chọn đòn trung tính, ghi STAB, bạo, buff). |
| `resonant-ratio` | `ratio` nhận ST thường so với đối chứng | `sources` từ 0–3 và `defenderResonant` boolean |
| `accuracy`, `critical` | `trials`, `successes` | `sources`, `defenderResonant`, `rate`, `defense` hiệu chuẩn độc lập theo tỷ lệ 0–1. Dùng `null` nếu chưa đo được một đại lượng để giữ dự đoán trống. Ghi chiêu chắc trúng và né trạng thái bằng mẫu manual. |
| `royale` | `trials`, `successes` đủ điều kiện | Có thể bỏ qua |
| `mark` | `timing` là `on-ko`, `after-cast` hoặc `indeterminate` | Có thể bỏ qua |
| `cosmic` | `recipientTurns` là số lượt cá nhân hưởng DAM/CRIT sau khi cast | Có thể bỏ qua |
| `manual` | `notes` ghi thứ tự, giá trị và kết quả | Có thể bỏ qua. Giữ quan sát để phân tích thủ công. |

Với `accuracy` và `critical`, tỷ lệ `rate` và `defense` đưa vào là giá trị **trước Cộng hưởng**, cùng trạng thái với nhóm quan sát. Dữ liệu đếm có khoảng Wilson 95% cho mẫu. `damage` trả sai lệch dự đoán trừ quan sát. `mark` trả mức khớp phân loại. Với các điều kiện chưa mô hình hóa, chọn `manual`, ghi thứ tự đối chứng và lý do không thể dự đoán tự động.

## Quy trình cho từng mã

### G2.03 · Bạo cao, Bền và Cộng hưởng · P0

- Dùng Pokémon có chiêu ghi “bạo kích cao” và chiêu thường tương đương, điều kiện hoặc nhánh được ghi trong ảnh. Chọn mục tiêu BC có thể đổi duy nhất Pro Bền, rồi thêm đối chứng CH. Ghi cả tỷ lệ bạo gốc và buff Bạo của bên đánh.
- Đánh riêng từng chiêu tại mỗi mức Bền và số nguồn Cộng hưởng, không để HP thấp, biến hệ, hoặc buff mở đầu làm đổi nhóm. Ghi số lần trúng thường và bạo trên đòn đã trúng, tách tên chiêu.
- Bền trừ điểm sẽ có giao điểm chặn về 0 sớm hơn Bền nhân tương đối. Bonus “cao” chung cho nhiều chiêu cho phần chênh về giống nhau sau khi kiểm soát. Mỗi nhóm 100 lần dò và khoảng 400 lần để phân biệt chênh nhỏ. Nhập `critical` khi có controls độc lập.

### G4.02 · Dragon Royale · P1

- Đội Miraidon/Koraidon và một đồng đội không cấp lượt; phía đối thủ dùng phòng thủ đủ sống và không gây Khóa lượt thêm. Giữ Speed/gauge, quy tắc hết CD, tách lượt do Tuyệt kỹ.
- Cho từng Rồng đánh ở lần hợp lệ, ghi thứ tự trước/sau cast, đối tác nhận lượt hay không và gauge. Đếm riêng các lần không có đồng đội sống.
- 20%, 40% và 60% dự đoán khác tần suất ở cửa kích hoạt. Lấy ít nhất 100 lần hợp lệ mỗi caster, tăng đến 400 nếu quan sát nằm gần giữa hai profile. Nhập `royale`.

### G4.03 · Điểm hành động từ các nguồn khác · P1

- Kiểm riêng Sword/Shield King, KO Giga Impact cho đồng minh Thép và Dynamax Mystery của Eternatus. Dùng đối thủ sống dai và một đồng đội chứng Speed; tắt buff tốc/khóa lượt ngoài tương tác thử.
- Quay gauge ngay trước/sau cast hoặc khi HP Eternatus đi từ ≥50% xuống <50%. Ghi lần kích hoạt đầu, CD, đối tượng và số lần nhận từ hai nguồn trong cùng cửa.
- Gauge cộng sẽ dịch một phần thanh kể cả khi chưa đến lượt; lượt thêm trực tiếp có thể xuất hiện khi gauge chưa đầy. Lấy 10 lần đọc rõ mỗi nguồn/điều kiện, 100 nếu nghi ngờ proc. Nhập `manual`.

### G6.04 · HP mất, lượng Nộ và thứ tự · P1

- Mục tiêu đủ HP có thể đổi phòng thủ và khiên. Dùng cùng đòn đơn mục tiêu, tắt khóa Nộ khi đo đường cong, giữ Nộ đầu giống nhau. Đo riêng mất HP 10%, 30%, 60%, 90% và một đòn qua khiên.
- Ghi HP trước/sau, khiên, Nộ trước/sau và các mốc tấn công/KO. Lặp mỗi mức ít nhất 5 clip. Sau đó lập tình huống có khóa Nộ và hai nguồn cấp trong cùng cast.
- Nội suy checkpoint cho 30% HP mất khoảng 33,33 điểm Nộ trước mức trần; một đường phi tuyến có thể lệch ở nhiều mức dù cùng đạt 100 ở 90%. Đòn chỉ tiêu khiên phân biệt công thức theo incoming/HP mất. Nhập `manual`.

### G7.04 · Cướp buff, bảo vệ và khóa stat · P1

- Dùng Zacian Bite, Zamazenta Crunch, Miraidon Dragon Surge, Koraidon Outrage hoặc Unova Volt Flame. Mục tiêu mang một buff gỡ được, một buff có khóa và một debuff rõ nguồn. Lặp riêng với caster bị Shadow khóa tăng chỉ số.
- Ghi buff và chỉ số của cả hai trước cast, trước component nếu có, ngay sau và trước/sau hết hạn. Giữ nhánh kỹ năng, Power và HP giống nhau.
- Chuyển thật cho caster sẽ tăng đúng chỉ số hoặc hiện icon và mục tiêu mất buff. Xóa đơn thuần chỉ đổi phía mục tiêu. Chỉ số hết sau 1 hoặc 2 lượt phân biệt thời hạn còn lại với cấp lại mới. Lấy 5 clip mỗi biến thể, trường hợp nhiều buff và khóa ghi riêng. Nhập `manual`.

### G8.03 · Bền/Né của Cộng hưởng · P0

- Dùng đòn thường đã hiệu chuẩn trên mục tiêu BC có Né/Bền đo được và mục tiêu CH chứng miễn. Thay số đồng đội CH từ 0, 1, 2, 3; không để các đồng đội khác cấp buff. Lặp sau khi một nguồn CH gục.
- Tách mất HP đòn thường, số lần né và bạo trên hit. Làm thêm đối chứng Harvest trên cùng mục tiêu, tránh Giáp Nặng, khiên và hiệu ứng gây chặn tràn.
- ST thường dự kiến ×1/1,5/2/2,5 theo nguồn; Harvest và mục tiêu CH giữ hệ số 1. Với hai nguồn, mô hình trừ cho 0% Bền/Né gốc, mô hình nhân cho 25%. Ghi 5 clip mỗi tỷ số ST và khoảng 400 lần hit/bạo mỗi nhóm để đo giảm Bền/Né. Nhập `resonant-ratio`, `accuracy` hoặc `critical`.

### G9.04 · Hàm Chính xác/Né thường · P0

- Chọn đòn thường thiếu bảo đảm và mục tiêu không bay/lặn/độn/Shadow, khoá CH ở cả hai phía. Dùng trang bị hoặc buff có số ghi trong game để đổi lần lượt Chính xác và Né. Giữ nguyên kháng hệ, cấp, nhánh, buff.
- Đo lưới ít nhất 3 mức Chính xác × 3 mức Né. Ghi hit/miss trước guardian/khiên và danh tính công cụ cấp chỉ số.
- Mô hình phép trừ dự đoán các cặp có cùng hiệu cho cùng tỷ lệ. Mô hình tỷ số có thể còn khác. Ưu tiên khoảng 400 lần đủ điều kiện mỗi cặp khi vùng dự đoán gần. Nhập `accuracy`; ghi `rate`/ `defense` null nếu thiếu controls.

### G9.05 · Mặc định và ngoại lệ từng chiêu · P0

- Đối chứng đòn thường trung tính, Sacred Sword bảo đảm đã ghi, và Unova Volt Flame khi có/không Black Kyurem. Đo riêng mục tiêu đứng thường và từng trạng thái né đặc biệt.
- Đếm trúng/hụt theo chiêu, ghi các phụ tố Chính xác/Né/CH, tránh guardian làm sai nhãn. Nếu có mặc định hiển thị chụp cả chỉ số.
- Một chiêu bảo đảm có thể vẫn không chạm trạng thái ngoài phạm vi mô tả; việc +200% cần kiểm tra trên mẫu né thường có chênh lệch. Dò 100 lần mỗi nhóm, khoảng 400 cho nhóm thường cần ước tính sát. Nhập `accuracy` hoặc `manual` cho ngoại lệ trạng thái.

### G10.01 · Hàm sát thương và làm tròn · P0

- Lấy đòn DAM hoặc CRIT đơn thành phần, uy lực xác nhận, đích không buff giảm ST, không CH chênh, không guardian/khiên/giáp. Giữ bạo và hệ cố định; khi cần chỉ lấy hits thường. Thay riêng ATK và DEF/ARM thật bằng vài mốc trang bị có ảnh.
- Ghi HP trước/sau và từng thành phần UI, chỉ số tại thời điểm đánh. Có ít nhất 3 mức thủ và 3 mức công; 5 lần mỗi điểm nếu thấy biến động. Thêm đòn xuyên thủ để ước lượng k, đòn kép sát điểm nguyên để xác định làm tròn thành phần hay cuối cast.
- Với F₀=150 so với F₀=200, đường suy giảm theo thủ khác ngay cả giữ k. Đòn xuyên cùng P,A tách được k. Nếu phần lẻ biến mất theo từng component, tổng HP có thể khác làm tròn một lần sau cast. Nhập `damage`.

### P2.01 · Tỷ lệ DEF của Koraidon · P1

- Chọn Ancient Power/Broken Waves, giữ DAM và buff P5, thay riêng DEF bằng trang bị hoặc kiểm soát buff. Mục tiêu giống nhau và không khiên.
- Ghi nguồn DAM và DEF thực chiến và đúng thành phần DAM, dùng ít nhất 3 mốc DEF, 5 lần/mốc.
- Độ dốc ST theo DEF phân biệt hệ số .25/.5/.75 sau hiệu chuẩn G10. Tách thành phần CRIT dùng làm kiểm soát. Nhập `damage`, formula `koraidon`.

### P3.03 · Electric Trace khi xen đích/đòn hụt · P1

- Miraidon đối đầu hai đích cùng hệ và phòng thủ. Tắt combo Koraidon hoặc giữ dấu liên kết giống nhau. Dùng cùng chiêu và kiểm soát buff đầu hiệp.
- Thực hiện A→A→B→A, rồi biến thể cast xen bị hụt hoặc AOE chạm A và B. Ghi từng stack/icon và sát thương sau khi đã kiểm soát hệ số.
- Reset cho lần quay lại A ở tầng mở đầu, giữ chuỗi cho sát thương cao hơn theo tầng trước. Ít nhất 5 chuỗi rõ mỗi biến thể. Nhập `manual`.

### P7.02 · Flash Cannon tự nhận bao nhiêu · P1

- Archaludon dùng Flash Cannon cùng chỉ số/cấp và HP. Chọn đích đủ HP, rồi lần lượt bật khiên đích, Giáp Nặng hoặc dùng đích gần KO. Bỏ phản ST khỏi phép đo.
- Ghi incoming, khiên hấp thụ, HP đích mất và HP Archaludon ngay trước/sau khoản tự nhận. Với nhóm vừa đủ kết liễu, ghi tràn.
- Mô hình incoming giữ phí cao khi đích chặn; mô hình HP mất giảm phí. Chọn điều kiện nơi hai giá trị khác rõ, 5 clip cho mỗi điều kiện. Nhập `manual`.

### P7.03 · Flash Cannon và bảo vệ phía caster · P1

- Dùng lại đích ở P7.02. Đổi riêng khiên, giảm ST, Giáp Nặng hoặc bất tử của Archaludon, một điều kiện mỗi lần, giữ charge và đầu tư.
- So thứ tự HP/khiên của hai phía và log tự nhận sau cast. Chụp ngay cả khi caster gục.
- Nếu tự nhận xuyên bảo vệ, lá chắn vẫn nguyên; nếu dùng kênh thường, bắt được khấu trừ hoặc mức trần Giáp Nặng. Khoảng 5 clip mỗi loại bảo vệ. Nhập `manual`.

### Z3.03 · Hết hạn từng tầng Bind · P2

- Zygarde Flare và đồng minh không phải Flare, ví dụ Archaludon. Xác định skill đặt Bind, giữ trang bị và phòng thủ, quay trước/sau các lượt người nhận.
- Đặt 1 tầng, để qua 2–3 lượt người nhận, đặt tiếp một tầng. Ghi số tầng, DAM/DEF, ST hoặc Bền ở các lượt quanh hai hạn. Khiên được ghi riêng.
- Nếu theo từng tầng, tầng đầu giảm trước. Nếu làm mới tất cả, cả hai giữ đến hạn sau. Lặp 5 chuỗi và thêm trường hợp trần 5. Nhập `manual`.

### Z6.03 · Thành phần 200% HP của Dragon Pulse · P1

- Flare đánh đích đúng 3 Bind, thay riêng ARM và giữ HP tối đa, hệ, CH giống nhau. Ghi mẫu đối chứng 0–2 Bind để nhận diện thành phần uy lực 20.
- Ghi HP tối đa và sát thương riêng mỗi component. Dùng khiên/hồi hoặc đích đủ HP nếu clip UI vẫn đọc được ST trước bảo vệ; tách mẫu không khiên cho hàm cơ sở.
- Thành phần HP có F₀ sẽ giảm khi ARM tăng. Mô hình bỏ F₀ vẫn giữ hệ, bạo, giảm ST và nhãn thường. Dùng 3 mức ARM và 5 clip/mức. Nhập `damage` với `hp-component`, `hpBase` = 2 × HP tối đa.

### U1.03 · Overclocking bạo kích · P1

- Black/White cùng trận, chiêu thường không ghi bạo riêng, đích ít Bền hoặc CH có mức Bền biết rõ. Dùng đối chứng thiếu đối tác và sau khi buff hết. Giữ buff từ đối tác được ghi riêng.
- Đếm bạo trên số trúng ở đúng hai hiệp đầu và tách ST của hits bạo/thường cùng điều kiện. Ghi cả Sun/Moon hoặc các nội tại nếu dùng đối chứng CH.
- +80 điểm % và +8 điểm % ở rate cơ sở 10% dự đoán chênh mạnh trước khi chạm trần; tỷ số ST bạo/thường kiểm tra riêng ×1,8 trên hệ số. Tối thiểu 100 hits/nhóm, 400 nếu chồng Bền. Nhập `critical` và `manual` cho hệ số sát thương bạo.

### GA2.03 · Hai Vua cấp lực và copy Smashing · P1

- Dùng Zacian/Zamazenta, rồi thêm Eternatus. Cố định Speed, trang bị và cùng đối thủ. Quay mở màn, đòn đủ điều kiện thứ nhất, Tuyệt Kỹ Zacian/Eternatus và khi hai Vua đã gục.
- Ghi buff Speed/ST xuất hiện theo nguồn và thời hạn, gauge cả hai Vua, số lượt cá nhân kể từ lần trước, phạm vi đồng đội. Có thể dùng hiệu chuẩn Speed ở phần cuối.
- Nếu nguồn copy độc lập, buff thành lớp riêng hoặc chênh tỷ số khi cùng tồn tại. Gauge tăng và hành động thêm là quan sát riêng với Speed. Thu 5 clip mỗi mở màn/Tuyệt Kỹ, 20–100 cơ hội cho điểm hành động nếu ngẫu nhiên. Nhập `manual`.

### GA4.04 · Hạn buff đồng đội của Cosmic Power · P2

- Eternatus có hai đồng minh chênh Speed. Không dùng buff DAM/CRIT khác, hoặc ghi rõ từng nguồn. Đủ ba lần tấn công và cast Cosmic Power.
- Ghi Nộ, chỉ số và lượt thêm của Eternatus, rồi đánh dấu trước/sau từng lượt người nhận, cùng banner khóa tăng chỉ số của đối thủ.
- Buff một hoặc hai hiệp khác nhau tại lần hành động thứ hai của người nhận. Phép đo hết hạn khóa địch tách riêng. Lấy 5 cast đọc được cho mỗi nhóm Speed. Nhập `cosmic`.

### GA5.03 · Chuỗi Intrepid · P2

- Zacian đánh A→A→B→A bằng cùng chiêu, giữ đồng đội Zamazenta và dấu liên kết cố định. Lặp ở tổ đội có Eternatus kế thừa, đích không đổi phòng thủ.
- Đo mất HP và icon tầng trước/sau lượt xen, thử cả lần cast bị chặn bởi guardian, né đặc biệt hoặc choáng.
- Tầng reset sẽ về mức đòn đầu khi quay lại. Tầng giữ cho chênh tăng dần. Lấy 5 chuỗi mỗi dạng xen, đối chứng hiệu ứng copy độc lập. Nhập `manual`.

### GA6.03 · Pro và trang bị Galar · P2

- Chụp bản thân Pokémon, danh sách Pro đã trang bị, và dữ liệu Rusted Sword/Shield, Beast Slash/Blast nếu mở khóa. So Eternatus đội ba và sau khi Vua gục, giữ gear và mode PvP.
- Quay Dynamax Mystery lần đầu HP qua 50%, đòn gây HP mất có hút, qua ngưỡng lần hai trước/sau CD, cùng thời điểm gauge. Ghi điều kiện có và không có hồi sinh.
- Thừa hưởng nội tại có thể tồn tại sau khi Vua gục; chiêu trang bị cần ảnh nhận dạng và không tự suy từ nội tại. Hút 50% nếu nguồn đúng. Thu 5 clip mỗi trường hợp và 1 ảnh đầy đủ/phiên bản cho từng gear. Nhập `manual`.

### GA7.01 · Hệ số DEF/ARM của Zamazenta · P1

- Dùng Close Combat lên đích cố định, loại trường hợp đặc hiệu khắc hệ và buff. Dùng một dãy thay riêng DEF và một dãy thay riêng ARM, giữ DAM/Speed.
- Đo DAM, DEF, ARM thực chiến và ST từng hit thường ở ít nhất 3 mốc mỗi trục, 5 lần/mốc.
- Hai độ dốc sau khi hiệu chuẩn G10 phân biệt .125/.25/.375 hoặc hai hệ số thật khác nhau. Nhập `damage` với formula `zamazenta`.

### AR6.03 · Dấu Ultimate Being trong Void · P0

- Arceus CH Dynamax với hai địch sau đích có dấu theo thứ tự AOE. Địch có dấu đủ thấp để KO ở thành phần sớm, các đích sau đủ sống, không hồi sinh/guardian/bất tử. Giữ hệ, nguồn Prism và CH.
- Quay chậm UI dấu, ST từng thành phần trên đích sau và thanh/lượt kế tiếp. Chọn mẫu có ít nhất một đích sống sau cast; ghi cả clip thiếu khả năng phân biệt.
- Nếu chuyển ngay, đích sống nhận dấu có thể nhận hệ số dấu trong cùng cast. Nếu chờ cuối cast, hệ số chỉ bắt đầu ở cast sau. Thu ít nhất 10 Void đủ điều kiện với vị trí KO sớm, đến khi có 3 clip phân biệt rõ. Nhập `mark`.

### N3.03 · Dusk/Dawn đồng thời và CD2 · P1

- Mega + Sun + Moon. Chuẩn bị cả hai dạng ở gần 50%. Địch dùng đòn kép/AOE có component khiến cả hai thấp HP trước khi phần còn lại chạm, có thêm đối chứng một dạng gục.
- Quay trước/sau từng component, hiệu lực giảm ST và hút máu, thanh lượt, dạng nào nhận lượt thêm và thứ tự. Thử qua đúng hai lượt cá nhân và xen KO reset kỹ năng.
- Phản ứng trong component có thể giảm ST thành phần sau trong cùng cast, phản ứng cuối cast chỉ áp dụng sau. CD Pro riêng sẽ không đổi vì KO reset skill. Ít nhất 5 clip mỗi biến thể. Nhập `manual`.

### N8.03 · Phản thao tác cướp chỉ số · P1

- Dùng Steel Beam của Zamazenta và một đòn cướp buff thường lên Necrozma đang có Hàm Quang. Đối chứng không có Hàm Quang hoặc chỉ miễn giảm chỉ số; giữ DEF và buff.
- Ghi chỉ số/ledger UI trước đánh, giữa lúc chuyển DEF, sau cast, tác dụng bảo vệ, cùng icon phản debuff. Thực hiện khi caster cũng có nguồn kháng/phản nếu cấu hình cho phép.
- Nếu chỉ phản debuff, thao tác cướp số trực tiếp có thể xảy ra dù debuff thử riêng phản lại. Nếu cướp thuộc phạm vi phản, số liệu sẽ quan sát được ở phía caster hoặc hiệu ứng bị triệt. Lấy 5 clip mỗi nhóm. Nhập `manual`.

## Đối chiếu mở màn Galar

Đối chiếu hai trận Galar–Arceus và Galar–Paldea cùng cấp và trang bị. Ghi cả sáu Speed khởi tạo, Speed sau buff mở màn, gauge hoặc hoạt ảnh lượt và lượt miễn phí. Ghi 10–20 clip mỗi cặp với cấu hình cố định và ghi rõ mất lượt do KO hoặc CC. Dấu hiệu người chơi cung cấp là Galar thường đi trước cả đội Arceus và không thường đi trước toàn bộ Paldea. Dùng để kiểm tra giả thuyết mở màn. Không quy đổi thành tỷ lệ thắng hoặc một mốc xác suất cố định.
