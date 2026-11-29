# Backlog combat Phase 3

Mỗi mã nhóm các điểm cần xử lý chung. Hàng đợi gồm việc triển khai đã có nguồn và câu hỏi cần thêm dữ liệu. Số hồ sơ có thể giao nhau giữa các mã. [Danh sách hồ sơ, trích dẫn và trạng thái đầy đủ](coverage.json) · [Kiểm toán chi tiết theo dòng](data-audit.json)

## BATTLE-STATUS · 73 hồ sơ · ưu tiên cao

Ánh xạ lá chắn miễn, loại CC, cơ hội và thời hạn vào state thật. Cần mục tiêu, tỷ lệ, phạm vi miễn và thời điểm theo từng hiệu ứng. So trạng thái trước/sau khi đánh mục tiêu có Holy Body hoặc phản debuff.

Ảnh hưởng đến các dạng arceus, archaludon, black-kyurem, darkrai, koraidon, mega-necrozma, miraidon và các dạng liệt kê trong coverage.json. Trích nguồn “xóa Linh Hồn Hộ Vệ, bay, đào đất, lặn, Shadow Force toàn địch” [base dòng 129](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L129).

## CRIT-HIGH · 29 hồ sơ · ưu tiên cao

Cần xác suất cho nhãn bạo cao trên từng chiêu và cơ sở cộng xác suất. Tăng điểm xác suất hoặc nhân xác suất nền. So Moongeist Beam của Deoxys với đòn cùng mục tiêu đã biết xác suất.

Ảnh hưởng đến các dạng black-kyurem, necrozma-moon, necrozma-sun, source-25-01, source-25-05, source-25-08, source-25-11 và các dạng liệt kê trong coverage.json. Trích nguồn “Tỉ lệ bạo kích cao, bạo kích gây 200% ST.” [base dòng 160](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L160).

## CUSTOM-SOURCE · 87 hồ sơ · ưu tiên vừa

Cần map chính xác hiệu ứng đặc thù trong trích dẫn và kiểm thử state. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng arceus, archaludon, black-kyurem, darkrai, eternatus, koraidon, mega-necrozma và các dạng liệt kê trong coverage.json. Trích nguồn “Ultimate Being: ở lượt đầu đánh dấu một địch ngẫu nhiên, mục tiêu chịu +100% ST từ skill Arceus” [base dòng 127](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L127).

## DAMAGE-COEFFICIENT · 5 hồ sơ · ưu tiên cao

Cần trị số và cơ sở của đòn hoặc nhánh cộng thêm. Hệ số tính từ công, HP hoặc phần nhận thêm chưa có trong dòng nguồn. So đòn phụ Sunsteel Strike khi Lunala cùng đội với khi đổi thành viên.

Ảnh hưởng đến các dạng archaludon, mega-necrozma, source-25-50, source-25-55, unown. Trích nguồn “P5 còn thiếu trị số Kháng bạo của Heavy Armor và quy tắc sát thương thay thế. | P5 | Xác nhận | Khi đối tác chết, buff làm mới sau Nộ trở về mức cá nhân: Heavy Guard X giảm ST/khán” [pvp dòng 48](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L48).

## DAMAGE-DOT · 15 hồ sơ · ưu tiên vừa

Chuẩn hóa loại DoT, nguồn, lịch tick và số tầng. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng source-25-02, source-25-03, source-25-07, source-25-11, source-25-13, source-25-14, source-25-20 và các dạng liệt kê trong coverage.json. Trích nguồn “Đầu mỗi lượt của White, Đóng băng và Bỏng một địch ngẫu nhiên” [base dòng 159](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L159).

## DEFENSIVE · 63 hồ sơ · ưu tiên cao

Ánh xạ Hồn Hộ Vệ, khiên, bất tử, phản đòn và thứ tự chạm. Hồn Hộ Vệ, khiên thường, hồi sinh và bất tử có thứ tự riêng. So Hồn Hộ Vệ 1 đòn và khiên HP khi chịu đòn hỗn hợp.

Ảnh hưởng đến các dạng arceus, archaludon, eternatus, koraidon, mega-necrozma, miraidon, necrozma-moon và các dạng liệt kê trong coverage.json. Trích nguồn “Vào sân +30% bốn chỉ số công thủ, khiên 200% HP tối đa trong 3 lượt” [base dòng 127](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L127).

## FIELD-SYNERGY · 62 hồ sơ · ưu tiên cao

Chuẩn hóa bên, hệ, điều kiện sống, nguồn và ưu tiên sân. Xét phe/hệ trước hay sau chuyển hệ, snapshot khi mở sân hay cập nhật theo trạng thái. Đối chiếu Eon Red và Eon Blue với đồng minh Rồng/Siêu chung hệ kép.

Ảnh hưởng đến các dạng arceus, archaludon, darkrai, koraidon, mega-necrozma, miraidon, source-25-02 và các dạng liệt kê trong coverage.json. Trích nguồn “Vào sân +30% bốn chỉ số công thủ, khiên 200% HP tối đa trong 3 lượt” [base dòng 127](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L127).

## GEAR-INCOMPLETE · 0 hồ sơ · ưu tiên vừa

Đối chiếu các mục EQ/IT. Từng hiệu ứng và trích dẫn của trang bị có thể đọc trong bảng. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến phần build trang bị. Trích nguồn “- Nhóm chỉ số: A; 2 sao tối đa, Truyền Cấp 30.” [gear dòng 222](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L222).

## HEAL · 36 hồ sơ · ưu tiên vừa

Ánh xạ lượng hồi, nguồn HP, kháng hồi và scope. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng archaludon, darkrai, eternatus, necrozma-moon, source-25-03, source-25-04, source-25-05 và các dạng liệt kê trong coverage.json. Trích nguồn “Mọi Pokémon hệ Băng mất điểm yếu, +30% ST gây ra, −20% ST phải nhận, hồi HP bằng 30% ST gây ra” [base dòng 203](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L203).

## HIT-EXTRA · 23 hồ sơ · ưu tiên cao

Cần diễn giải điều kiện mục tiêu và chống lặp khi tạo hit mới. Đòn phụ độc lập hoặc tác động cùng cast, có thể hay không tạo đòn phụ tiếp. Ghi Air Slash của Corviknight khi có nhiều mục tiêu còn sống.

Ảnh hưởng đến các dạng arceus, darkrai, source-25-01, source-25-05, source-25-06, source-25-07, source-25-15 và các dạng liệt kê trong coverage.json. Trích nguồn “Nếu đã dùng Primal Birth trong trận, thêm đòn kép 100% uy lực bỏ qua phòng thủ.” [base dòng 128](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L128).

## HP-DAMAGE · 61 hồ sơ · ưu tiên vừa

Chuẩn hóa chủ sở hữu HP, kênh ST, xuyên thủ và thứ tự hit trước khi nối. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng arceus, archaludon, black-kyurem, darkrai, miraidon, necrozma-moon, source-25-01 và các dạng liệt kê trong coverage.json. Trích nguồn “Vào sân +30% bốn chỉ số công thủ, khiên 200% HP tối đa trong 3 lượt” [base dòng 127](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L127).

## PARSED-SLOT · 91 hồ sơ · ưu tiên vừa

Có primitive sát thương hoặc hồi chiêu. Cần ánh xạ cấu hình đầy đủ và nội tại. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng arceus, archaludon, black-kyurem, darkrai, eternatus, koraidon, mega-necrozma và các dạng liệt kê trong coverage.json. Trích nguồn “Realm of Origin · ∞ / đơn thể / 80” [base dòng 128](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L128).

## PRO-HOLY · 32 hồ sơ · ưu tiên vừa

Đã có miễn giảm DAM/CRIT/DEF/ARM/Speed. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng source-25-01, source-25-03, source-25-05, source-25-07, source-25-08, source-25-09, source-25-11 và các dạng liệt kê trong coverage.json. Trích nguồn “Holy Body (miễn giảm DAM/CRIT/DEF/ARM/Speed)” [base dòng 1106](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1106).

## PRO-LEVITATE · 2 hồ sơ · ưu tiên vừa

Đã có kiểm tra miễn sát thương Đất và ngoại lệ xuyên. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng source-25-08, source-25-28. Trích nguồn “Levitate (miễn ST skill Đất)” [base dòng 1188](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1188).

## PRO-MACHAMP · 3 hồ sơ · ưu tiên vừa

Đã có tăng DAM và miễn giảm DAM. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng source-25-50, source-25-55, source-25-60. Trích nguồn “Machamp III (+16% DAM, miễn giảm DAM)” [base dòng 1615](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1615).

## PRO-SMART · 11 hồ sơ · ưu tiên vừa

Đã có tăng CRIT và miễn giảm CRIT. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng source-25-02, source-25-31, source-25-44, source-25-47, source-25-48, source-25-49, source-25-56 và các dạng liệt kê trong coverage.json. Trích nguồn “Smart III (+16% CRIT, miễn giảm CRIT)” [base dòng 1118](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1118).

## PRO-STACKS · 4 hồ sơ · ưu tiên vừa

Có primitive tầng riêng. Cần nối nguồn PRO và so trùng alias. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng source-25-37, source-25-51, source-25-58, source-25-59. Trích nguồn “Speed Boost III (đầu lượt +12% Speed 3 lượt tối đa 3)” [base dòng 1492](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1492).

## RAGE-CHANGE · 49 hồ sơ · ưu tiên vừa

Ánh xạ số Nộ, trước/sau phí và điều kiện nhận. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng arceus, eternatus, koraidon, mega-necrozma, miraidon, necrozma-moon, source-25-02 và các dạng liệt kê trong coverage.json. Trích nguồn “Lần đầu dùng: +100% Nộ, +30% DAM/CRIT/Speed vĩnh viễn, miễn nhiễm mọi debuff 1 lượt” [base dòng 129](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L129).

## RAGE-SLOT · 74 hồ sơ · ưu tiên cao

Cần xác nhận ô dùng Nộ. Hiện các phép thử có thể dùng ô dự kiến nếu đã ghi cấu hình. Ô Nộ theo thứ tự nhận diện hoặc chiêu thường. Cần ảnh ô và phí Nộ. Ghi Nộ trước/sau khi Charizard X dùng Flare Blitz.

Ảnh hưởng đến các dạng source-25-01, source-25-02, source-25-03, source-25-04, source-25-05, source-25-06, source-25-07 và các dạng liệt kê trong coverage.json. Trích nguồn “- Nộ dự kiến Armor Cannon (Lửa, Nhóm, 100, DAM): xuyên/xóa Hồn Hộ Vệ và khiên; mỗi tầng Lửa Đỏ +20% ST; 3 tầng +100% ST bạo, 6 tầng +100% bạo kích cao và +100% uy lực skill bản thâ” [base dòng 1105](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1105).

## SOURCE-CONFLICT · 9 hồ sơ · ưu tiên cao

Cần đối chiếu ảnh gốc hoặc xác nhận sửa trị số, ngưỡng hoặc tên trong dòng dẫn. Giữ dữ liệu gốc và yêu cầu nguồn xử lý xung đột. Cả hai trị số vẫn truy ngược được. Đếm tầng Volt Absorb trước Plasma Fists của Zeraora.

Ảnh hưởng đến các dạng necrozma-moon, necrozma-sun, source-25-01, source-25-61, source-25-65, source-25-67, source-25-72 và các dạng liệt kê trong coverage.json. Trích nguồn “Khi mục tiêu chịu Photon Geyser lần nữa, ảnh ghi “chịu thêm 200 lần sát thương 3%” (nghi lỗi dịch, giữ nguyên, chưa sử dụng tính toán)” [base dòng 1900](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1900).

## STAT-CHANGE · 91 hồ sơ · ưu tiên cao

Gắn phạm vi, cơ sở chỉ số thực chiến, thời hạn, lớp cộng dồn và điều kiện. Xác định chỉ số thực chiến ban đầu hay hiện tại và nhóm cộng dồn. Đo khi cộng buff công trước và sau sao chép chỉ số của Dialga.

Ảnh hưởng đến các dạng arceus, archaludon, black-kyurem, darkrai, eternatus, koraidon, mega-necrozma và các dạng liệt kê trong coverage.json. Trích nguồn “DAM + CRIT cùng uy lực” [base dòng 128](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L128).

## TENACITY · 8 hồ sơ · ưu tiên cao

Cần công thức giảm sát thương bạo cho Bền, riêng với kháng và né bạo. Giảm sát thương bạo sau hệ số bạo hoặc chỉ giảm phần thưởng bạo. Đo cùng đòn bạo trên Necrozma có/không có Hàm Quang.

Ảnh hưởng đến các dạng necrozma-sun, source-25-09, source-25-29, source-25-32, source-25-33, source-25-35, source-25-46 và các dạng liệt kê trong coverage.json. Trích nguồn “Mọi Necrozma Nhật thực/Nguyệt thực phe ta +50% Bền và phản xạ hiệu quả bất lợi.” [base dòng 1905](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1905).

## TRIGGER-WINDOW · 28 hồ sơ · ưu tiên cao

Cần phạm vi, lịch kích hoạt, thời hạn hoặc điều kiện cụ thể trong dòng dẫn. Trước/sau tác động, một lần mỗi lượt cá nhân hoặc hiệp chung. Ghi thời điểm phát động lại Poseidon trong ba lượt đầu.

Ảnh hưởng đến các dạng arceus, darkrai, eternatus, koraidon, miraidon, necrozma-moon, source-25-01 và các dạng liệt kê trong coverage.json. Trích nguồn “AR6 chưa phân biệt cách chuyển dấu lúc KO hoặc sau cả cast Void. | AR6 | Xác nhận | Hư Vô kết liễu mục tiêu đang bị dấu ấn Ultimate Being thì Arceus hành động ngay, không chỉ tăng ” [pvp dòng 106](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L106).

## TURN-QUEUE · 37 hồ sơ · ưu tiên vừa

Nối vào Scheduler theo lượng gauge hoặc lượt thêm đã được xác nhận. Đọc đúng phạm vi và thời điểm theo dòng nguồn, sau đó kiểm chứng bằng trace chung engine. Chạy hai lần cùng seed và đổi riêng một điều kiện trong trích dẫn.

Ảnh hưởng đến các dạng archaludon, black-kyurem, eternatus, koraidon, miraidon, necrozma-sun, source-25-01 và các dạng liệt kê trong coverage.json. Trích nguồn “Sau đó Black phe ta nhận nhiều điểm hành động.” [base dòng 163](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L163).

## GEAR-TENACITY · 3 hồ sơ · ưu tiên cao

Công thức Bền và thứ tự áp so với lớp bạo kích. Đo biến đổi trên cùng chỉ số thực chiến, ghi build và thứ tự sự kiện. So một đòn bạo với cùng DEF/ARM có và thiếu Hàm Quang.

Ảnh hưởng đến các dạng mega-necrozma, necrozma-sun, necrozma-moon. Trích nguồn “Công thức Bền và thứ tự áp so với lớp bạo kích.” [gear dòng 41](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L41).

## GEAR-PAIR-DAMAGE · 4 hồ sơ · ưu tiên cao

ACT-02 và ACT-04 thiếu hệ số DAM/DEF, trần và cách cộng debuff. Đo biến đổi trên cùng chỉ số thực chiến, ghi build và thứ tự sự kiện. Cùng người dùng, đổi riêng DEF để đo phần tăng của Dragon Flame hoặc Behemoth Bash.

Ảnh hưởng đến các dạng miraidon, koraidon, zacian, zamazenta. Trích nguồn “ACT-02 và ACT-04 thiếu hệ số DAM/DEF, trần và cách cộng debuff.” [gear dòng 835](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L835).

## GEAR-CLAW-WINDOW · 0 hồ sơ · ưu tiên cao

Quick Claw 50% là mô hình. +30% Speed thiếu cửa sổ xét và thời hạn. Đo biến đổi trên cùng chỉ số thực chiến, ghi build và thứ tự sự kiện. Ghi gauge và Speed từng lượt qua vài lần trang bị Quick Claw.

Ảnh hưởng đến phần build trang bị. Trích nguồn “Quick Claw 50% là mô hình. +30% Speed thiếu cửa sổ xét và thời hạn.” [gear dòng 843](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L843).

## GEAR-THUNDER-HIT · 0 hồ sơ · ưu tiên cao

Sấm Sét thiếu target, kênh ST và số cơ hội từ một cast có AOE. Đo biến đổi trên cùng chỉ số thực chiến, ghi build và thứ tự sự kiện. Dùng chiêu hai thành phần lên ba mục tiêu. Ghi từng lần xét và đòn phụ.

Ảnh hưởng đến phần build trang bị. Trích nguồn “Sấm Sét thiếu target, kênh ST và số cơ hội từ một cast có AOE.” [gear dòng 856](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L856).

## GEAR-SHIELD-TURN · 2 hồ sơ · ưu tiên cao

Che Chở–T kích một lần. Chưa biết thời hạn và thứ tự với cứu tử. Đo biến đổi trên cùng chỉ số thực chiến, ghi build và thứ tự sự kiện. Đẩy Tapu Bulu từ trên xuống dưới nửa HP rồi đo điểm vỡ khiên.

Ảnh hưởng đến các dạng source-25-68, source-25-28. Trích nguồn “Che Chở–T kích một lần. Chưa biết thời hạn và thứ tự với cứu tử.” [gear dòng 847](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L847).

## GEAR-DISTINCT-FORM · 1 hồ sơ · ưu tiên cao

Xác minh Echo Zeraora và dạng CH có cùng danh tính trước khi gắn Round Flash. Đo biến đổi trên cùng chỉ số thực chiến, ghi build và thứ tự sự kiện. Xem đạo cụ và chỉnh riêng hai hệ số của chiêu có khắc hệ.

Ảnh hưởng đến các dạng source-25-74. Trích nguồn “Xác minh Echo Zeraora và dạng CH có cùng danh tính trước khi gắn Round Flash.” [gear dòng 823](../../data/source/Pokeland_Legends_Trang_bi_va_Dao_cu_v1.0.md#L823).
