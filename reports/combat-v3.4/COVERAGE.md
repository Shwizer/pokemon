# Coverage cơ chế Combat Engine v3.4

Full nghĩa là phạm vi của mã PvP được mô phỏng và kiểm tra ở mức được ghi trong bảng. Cột nguồn cho biết trạng thái quy tắc trong PvP v2.0, kể cả quy tắc được thống nhất là mô hình. Bảng hiệu ứng bổ sung ghi những phần còn thiếu ngoài phạm vi hẹp của từng mã.

Mã PvP: **52 Full, 16 Partial, 0 Missing**. Nhóm hiệu ứng cần theo dõi bên dưới: **10 Partial, 5 Missing**.

| ID | Nguồn PvP | Trạng thái | Mã | Test | Phạm vi |
| --- | --- | --- | --- | --- | --- |
| G1 | [dòng 20](../../apps/web/public/catalog/mechanics.md#L20) | Full | Battle.start | G1/G5/AR12 | Tê liệt chặn cast ở ngưỡng 50%. |
| G2 | [dòng 21](../../apps/web/public/catalog/mechanics.md#L21) | Partial | Battle.cast, skillKit | G2/G6/G7/G8/G9 | 10%, ×2,5 và hệ số riêng trong kit; còn thiếu tương tác chính xác/bền của một số chiêu. |
| G3 | [dòng 22](../../apps/web/public/catalog/mechanics.md#L22) | Full | schedule | G3 | Giữ gauge, seed khi bằng thời điểm, tie cố định cho kiểm thử. |
| G4 | [dòng 23](../../apps/web/public/catalog/mechanics.md#L23) | Partial | Battle.postCast | P3/P4/P7/P8 | Roll 40% cho Dragon Royale, thêm hiệp; chưa áp cho mọi nguồn tăng lực hành động. |
| G5 | [dòng 24](../../apps/web/public/catalog/mechanics.md#L24) | Full | Battle.step, Battle.start | G1/G5/AR12 | Chạy đầu hiệp và hết hạn trước khi xét khả năng cast. |
| G6 | [dòng 25](../../apps/web/public/catalog/mechanics.md#L25) | Partial | Battle.hit, Battle.onKo, Unit.gain | G2/G6/G7/G8/G9 | Nội suy 90% HP, Nộ theo tấn công và KO; thời điểm/bù nhiều nguồn vẫn là mô hình. |
| G7 | [dòng 26](../../apps/web/public/catalog/mechanics.md#L26) | Partial | Battle.dispel, Battle.routeDebuff, Battle.cast | G7/P6/Z4 và N8/N11/N12/N13 | Miễn/chặn, buff được bảo vệ, khiên và Hộ Vệ tách riêng; còn thiếu ngoại lệ giải trừ từng chiêu và né. |
| G8 | [dòng 27](../../apps/web/public/catalog/mechanics.md#L27) | Partial | Battle.resonance, damage | G2/G6/G7/G8/G9 | Đếm CH đầu trận, giữ khi KO, bỏ qua với mục tiêu CH và Harvest; Kháng bạo/Né chưa mô phỏng. |
| G9 | [dòng 28](../../apps/web/public/catalog/mechanics.md#L28) | Partial | damage, effectiveness, sameType | G2/G6/G7/G8/G9 | Bảng hệ, STAB, ∞, tuyết và ngoại lệ đã mã hóa; chưa có đầy đủ ngoại lệ gốc của mọi chiêu. |
| G10 | [dòng 29](../../apps/web/public/catalog/mechanics.md#L29) | Full | coefficient, damage, initialBattleStats | G10 | Công thức nghiên cứu, chuẩn hóa theo K_scale, giữ F₀/r và hệ số suy ra. |
| P1 | [dòng 44](../../apps/web/public/catalog/mechanics.md#L44) | Full | opening, convert | P1/P2/P5/GA3/GA7 | Snapshot DAM→CRIT và CRIT→HP, cộng phẳng, giữ nguồn. |
| P2 | [dòng 45](../../apps/web/public/catalog/mechanics.md#L45) | Full | damage.offense, skillKit | P1/P2/P5/GA3/GA7 | Công hiệu dụng dùng DAM/DEF thực chiến; Collision Course giữ loại CRIT và dùng DAM. |
| P3 | [dòng 46](../../apps/web/public/catalog/mechanics.md#L46) | Full | Battle.cast, Battle.componentContext | P3/P4/P7/P8 | Chuỗi theo mục tiêu, AOE giữ chuỗi mục tiêu trúng, trần 3. |
| P4 | [dòng 47](../../apps/web/public/catalog/mechanics.md#L47) | Full | Battle.postCast | P3/P4/P7/P8 | Phạm vi cặp, roll ở tấn công đầu và CD4; 40% là tham số mô hình G4. |
| P5 | [dòng 48](../../apps/web/public/catalog/mechanics.md#L48) | Partial | opening, Battle.start, Battle.postCast, Battle.hit | P1/P2/P5/GA3/GA7 và P5 refresh | Power Charging/Heavy Guard phân biệt đội/cá nhân, Firm, Dragon Field, Dragon Cheer, Tụ Quang; Firm theo lượt dùng phạm vi mô hình; còn thiếu ngoại lệ Spotlight. |
| P6 | [dòng 49](../../apps/web/public/catalog/mechanics.md#L49) | Full | Battle.hit, damage | G7/P6/Z4 | Phản 60% HP thực mất, xét giảm ST của đích; khiên hấp hết không phản. |
| P7 | [dòng 50](../../apps/web/public/catalog/mechanics.md#L50) | Partial | Battle.postCast, Battle.sacrifice | P3/P4/P7/P8 | Chi phí bằng HP thực mất từ cast; thứ tự tương tác với khiên/giảm ST cần log. |
| P8 | [dòng 51](../../apps/web/public/catalog/mechanics.md#L51) | Full | Battle.postCast | P3/P4/P7/P8 | Hai loại buff vĩnh viễn theo cặp, tích >3 tầng. |
| Z1 | [dòng 57](../../apps/web/public/catalog/mechanics.md#L57) | Partial | opening, Battle.hit, Battle.bind | Z1/Z2/Z3/Z5/Z6/Z7/Z8 | Kế thừa Aura, miễn debuff, kháng hệ và Horde; còn thiếu vài điều kiện Aura Break và tương tác né. |
| Z2 | [dòng 58](../../apps/web/public/catalog/mechanics.md#L58) | Partial | opening | Z1/Z2/Z3/Z5/Z6/Z7/Z8 | Nguồn Power Construct độc lập và tồn tại khi chủ chết; đánh trúng né đặc biệt chưa chạy. |
| Z3 | [dòng 59](../../apps/web/public/catalog/mechanics.md#L59) | Full | Battle.bind | Z1/Z2/Z3/Z5/Z6/Z7/Z8 | Bind lợi refresh khiên 30%, tăng ST/bền/hai thủ, miễn debuff vẫn nhận. |
| Z4 | [dòng 60](../../apps/web/public/catalog/mechanics.md#L60) | Full | Battle.hit | G7/P6/Z4 | Từng hit thường, kể cả vào khiên, Harvest không cấp tầng, trần 10. |
| Z5 | [dòng 61](../../apps/web/public/catalog/mechanics.md#L61) | Full | Battle.postTarget, Battle.bind | Z1/Z2/Z3/Z5/Z6/Z7/Z8 và Z5 miễn Bind | Nộ trực tiếp và Nộ từ debuff độc lập. |
| Z6 | [dòng 62](../../apps/web/public/catalog/mechanics.md#L62) | Full | Battle.componentContext, damage | Z1/Z2/Z3/Z5/Z6/Z7/Z8 | Uy lực 20 và phần 200% HP đích riêng; phần HP giữ tương tác ST thường. |
| Z7 | [dòng 63](../../apps/web/public/catalog/mechanics.md#L63) | Full | Battle.dispel, Battle.cast | Z7 Core Enforcer | Chỉ xóa khiên đích chính; xóa Nộ và buff thường toàn địch, giữ buff/khiên bảo vệ. |
| Z8 | [dòng 64](../../apps/web/public/catalog/mechanics.md#L64) | Full | Battle.routeDebuff, Battle.bind | Z1/Z2/Z3/Z5/Z6/Z7/Z8 và Z5 miễn Bind | Miễn Bind và phần Nộ thuộc Bind, còn giảm Nộ trực tiếp. |
| U1 | [dòng 72](../../apps/web/public/catalog/mechanics.md#L72) | Partial | opening, Battle.cast | U1–U7 | Overclocking 80% hai hiệp; kiểm hết hạn Speed và snapshot, thiếu test riêng tỷ lệ/hệ số bạo. |
| U2 | [dòng 73](../../apps/web/public/catalog/mechanics.md#L73) | Full | opening, convert | U1–U7 | Unova lấy Current đã Overclock. |
| U3 | [dòng 74](../../apps/web/public/catalog/mechanics.md#L74) | Full | opening, convert | U1–U7 | Thêm 25% Current Speed mỗi nguồn; giữ Speed nguồn và không cập nhật khi hết buff. |
| U4 | [dòng 75](../../apps/web/public/catalog/mechanics.md#L75) | Full | Battle.start | U1–U7 và U4 solo | Kiểm tra sau ba hiệp, miễn cá nhân nếu đối tác sống hoặc +100% Speed. |
| U5 | [dòng 76](../../apps/web/public/catalog/mechanics.md#L76) | Full | Battle.start | U1–U7 | Miễn vẫn giữ khi đối tác chết sau mốc. |
| U6 | [dòng 77](../../apps/web/public/catalog/mechanics.md#L77) | Full | opening | U1–U7 | 25 điểm Nộ đúng một lần đầu trận. |
| U7 | [dòng 78](../../apps/web/public/catalog/mechanics.md#L78) | Full | Battle.crystal, Battle.cast | U1–U7 | ×2,5 chỉ nhân hai hit thường, hai hit HP thực chiến độc lập. |
| GA1 | [dòng 86](../../apps/web/public/catalog/mechanics.md#L86) | Partial | guardian, opening, Battle.postCast | GA1/GA2/GA4/GA5/GA6/GA8 | Hai Guardian Press có nguồn độc lập; ví dụ còn 9%; cần kiểm ma trận tổ hợp đội hình ngoài sáu đội. |
| GA2 | [dòng 87](../../apps/web/public/catalog/mechanics.md#L87) | Partial | opening, Battle.galarStart, Battle.postCast | GA1/GA2/GA4/GA5/GA6/GA8 | Bốn nội tại, Veteran, phạm vi và Smashing copy tắt; chưa đủ hiệu ứng kích hoạt hành động của hai vua. |
| GA3 | [dòng 88](../../apps/web/public/catalog/mechanics.md#L88) | Full | opening, convert, Battle.hit, damage | P1/P2/P5/GA3/GA7 và GA3 riêng | DAM/HP Current, Energy Charge và phản 60% HP thực mất. |
| GA4 | [dòng 89](../../apps/web/public/catalog/mechanics.md#L89) | Partial | Battle.available, Battle.postCast | GA1/GA2/GA4/GA5/GA6/GA8 | 3 cast tấn công, +25%/+40 Nộ, khóa 2 hiệp và thêm lượt; thời hạn +25% chưa xác minh. |
| GA5 | [dòng 90](../../apps/web/public/catalog/mechanics.md#L90) | Full | Battle.cast, Battle.componentContext | GA5 Intrepid | Chuỗi riêng từng đối thủ; AOE giữ chuỗi đích tiếp tục trúng, trần 3. |
| GA6 | [dòng 91](../../apps/web/public/catalog/mechanics.md#L91) | Partial | Battle.galarStart, opening, Battle.onKo | GA1/GA2/GA4/GA5/GA6/GA8 | Kế thừa đã mã hóa tồn tại khi cả hai vua chết; còn thiếu tương tác nội tại/Pro theo danh tính. |
| GA7 | [dòng 92](../../apps/web/public/catalog/mechanics.md#L92) | Full | damage.offense, skillKit | P1/P2/P5/GA3/GA7 | DAM hiệu dụng cộng 25% hai thủ theo giả định. |
| GA8 | [dòng 93](../../apps/web/public/catalog/mechanics.md#L93) | Full | Battle.galarStart | GA1/GA2/GA4/GA5/GA6/GA8 | Stack bản sao chỉ vào Eternatus, gốc vào hai vua. |
| AR1 | [dòng 101](../../apps/web/public/catalog/mechanics.md#L101) | Full | opening | AR1–AR7/AR12 | Primordial Light +50% hai công và +40% Speed dù có một Arceus. |
| AR2 | [dòng 102](../../apps/web/public/catalog/mechanics.md#L102) | Full | opening, Battle.hit | AR1–AR7/AR12 | Bất tử cá nhân chỉ một lần và tiêu hao khi chặn chết. |
| AR3 | [dòng 103](../../apps/web/public/catalog/mechanics.md#L103) | Full | Battle.postCast, Unit.protect | AR1–AR7/AR12 | Làm mới khiên 200% HP có bảo vệ 3 hiệp. |
| AR4 | [dòng 104](../../apps/web/public/catalog/mechanics.md#L104) | Full | Battle.postCast | AR1–AR7/AR12 | Void cộng vĩnh viễn 15% mỗi lần, theo số lần không giới hạn trần. |
| AR5 | [dòng 105](../../apps/web/public/catalog/mechanics.md#L105) | Full | Battle.available, skillKit | AR1–AR7/AR12 | Primal Birth kỹ năng thường, phong ấn Nộ chỉ khóa Void. |
| AR6 | [dòng 106](../../apps/web/public/catalog/mechanics.md#L106) | Full | Battle.onKo | AR1–AR7/AR12 | Void kết liễu đích đang mang dấu thì xếp lượt thêm ngay. |
| AR7 | [dòng 107](../../apps/web/public/catalog/mechanics.md#L107) | Full | Battle.postTarget, Battle.routeDebuff | AR1–AR7/AR12 | Chọn hai skill, có thể gồm Nộ; bảo vệ khỏi dispel, có tuyến phản xạ/miễn. |
| AR8 | [dòng 108](../../apps/web/public/catalog/mechanics.md#L108) | Full | Battle.cast, Battle.available | AR8–AR11 | Cấp Nộ cho đồng đội khác, riêng policy có thể không chọn. |
| AR9 | [dòng 109](../../apps/web/public/catalog/mechanics.md#L109) | Full | Battle.sacrifice, Battle.hit | AR8–AR11 | Đồng đội được cast kể cả giá HP làm Mesprit gục. |
| AR10 | [dòng 110](../../apps/web/public/catalog/mechanics.md#L110) | Full | opening, Battle.hit | AR8–AR11 | Pro đã chọn hồi sinh một lần ở mức 50%. |
| AR11 | [dòng 111](../../apps/web/public/catalog/mechanics.md#L111) | Full | Battle.cast | AR8–AR11 | Chi phí 80% max HP bất kể Nộ thiếu bao nhiêu. |
| AR12 | [dòng 112](../../apps/web/public/catalog/mechanics.md#L112) | Full | Battle.start | G1/G5/AR12 và AR1–AR7/AR12 | Xóa bất tử toàn địch trước hành động, kể cả lượt mất do khống chế. |
| N1 | [dòng 134](../../apps/web/public/catalog/mechanics.md#L134) | Full | opening, initialBattleStats | N1/N2/N3/N7/N9/N10/N15 | Catalog đã làm tròn +20%, giữ cấp và không cấp Resonant. |
| N2 | [dòng 135](../../apps/web/public/catalog/mechanics.md#L135) | Full | opening, damage | N1/N2/N3/N7/N9/N10/N15 | Hai nguồn giảm riêng, mỗi nguồn +20% hai công và +10% Speed. |
| N3 | [dòng 136](../../apps/web/public/catalog/mechanics.md#L136) | Partial | Battle.thresholds, Battle.start, opening | N1/N2/N3/N7/N9/N10/N15 và N8/N11/N12/N13 | Bốn Pro có logic; bổ sung kiểm cooldown, thứ tự hồi máu và đánh giáp ngưỡng. |
| N4 | [dòng 137](../../apps/web/public/catalog/mechanics.md#L137) | Full | Battle.componentContext | N4/N5/N6/N14 | Hệ số tuyến tính từ tầng còn hiệu lực có trước đòn. |
| N5 | [dòng 138](../../apps/web/public/catalog/mechanics.md#L138) | Full | Battle.postTarget, Battle.debuff | N4/N5/N6/N14 | Khóa Nộ 3 hiệp nếu còn dấu từ dạng khác, qua tuyến debuff. |
| N6 | [dòng 139](../../apps/web/public/catalog/mechanics.md#L139) | Full | skillKit, Battle.cast | N4/N5/N6/N14 | DAM/CRIT đúng dạng, uy lực 50, AOE, không hệ, bypass/xóa bảo vệ. |
| N7 | [dòng 140](../../apps/web/public/catalog/mechanics.md#L140) | Full | Battle.start, Unit.expire | N1/N2/N3/N7/N9/N10/N15 | Shadow đầu mỗi hiệp của Moon/Mega, hiệu lực một hiệp. |
| N8 | [dòng 141](../../apps/web/public/catalog/mechanics.md#L141) | Full | Battle.routeDebuff | N8/N11/N12/N13 | Debuff chuẩn đi chung tuyến phản xạ, thao tác tài nguyên tức thời tách riêng. |
| N9 | [dòng 142](../../apps/web/public/catalog/mechanics.md#L142) | Full | Battle.thresholds | N1/N2/N3/N7/N9/N10/N15 | Cả hai dạng dưới 50%, dạng KO tính thỏa; dạng còn sống cần đáp ứng ngưỡng. |
| N10 | [dòng 143](../../apps/web/public/catalog/mechanics.md#L143) | Full | Battle.start | N1/N2/N3/N7/N9/N10/N15 | Neuroforce cho Rồng gồm Mega, Ultra Burst lượt chẵn. |
| N11 | [dòng 144](../../apps/web/public/catalog/mechanics.md#L144) | Full | Battle.routeDebuff, opening | N8/N11/N12/N13 | Phản chắc chắn; Bền đưa vào bộ tính Kháng bạo riêng. |
| N12 | [dòng 145](../../apps/web/public/catalog/mechanics.md#L145) | Full | Battle.routeDebuff | N8/N11/N12/N13 | Hai nguồn phản cùng có thì hủy hiệu ứng. |
| N13 | [dòng 146](../../apps/web/public/catalog/mechanics.md#L146) | Full | Battle.routeDebuff | N8/N11/N12/N13 | Miễn của nguồn chặn debuff bị phản. |
| N14 | [dòng 147](../../apps/web/public/catalog/mechanics.md#L147) | Full | Battle.cast, Battle.postTarget | N4/N5/N6/N14 | Mỗi tầng tách hạn, thêm sau trúng, không refresh cả cụm. |
| N15 | [dòng 148](../../apps/web/public/catalog/mechanics.md#L148) | Full | opening | N1/N2/N3/N7/N9/N10/N15 | Prism giữ khi một dạng gục, không gắn với HP chủ. |

## Hiệu ứng ngoài phạm vi kiểm thử đầy đủ

| Đội | Hiệu ứng | Trạng thái | Phần cần xử lý |
| --- | --- | --- | --- |
| Chung | Chính xác, Né, ẩn thân và tương tác đánh xuyên né | Missing | Chưa có mô hình né đủ để kiểm định các ngoại lệ của skill. |
| Chung | Ngủ giảm hiệp khi bị đánh; phong ấn theo các ngoại lệ độc nhất | Missing | Trạng thái chặn hành động có chỗ dùng chung, thiếu cơ chế giảm hiệp khi bị đánh và ngoại lệ. |
| Chung | Nhiều sân đồng thời và ưu tiên phần uy lực/thủ | Missing | Tuyết, lực Rồng và Eternamax mới có tác dụng cục bộ; chưa có quy tắc sân tổng quát. |
| Paldea | Dragon Blast và Dragon Flame | Missing | Nguồn gốc chưa có thông số; không tạo chiêu thay thế. |
| Paldea | Cướp DEF, cướp buff, cướp ST skill, Sóng Điện và Firm theo lượt | Partial | Có xóa buff trong một số chiêu; còn thiếu chuyển chỉ số/công và trigger riêng. |
| Paldea | Spotlight, Tụ Quang, phản của Breaking Swipe, Flash Cannon | Partial | Tụ Quang một hiệp theo hồ sơ hiệu chỉnh; ngưỡng tính và sự kiện Flash còn giả định. |
| Zygarde | Flare Core Enforcer đòn 100% toàn địch bổ sung, cắt tích lực | Partial | Có pha AOE sau đòn chính, không nhận hệ số Bind; còn thiếu các loại tích lực. Test Zygarde Core. |
| Zygarde | Holy Body, Aura Break, Bind lợi/hại và miễn né | Partial | Thời hạn/tầng Bind đã mô hình; Aura Break lên Ác/Yêu đã có, né đặc biệt chưa đủ. |
| Unova | Natural Gift, Teravolt/Turboblaze, Tinh Thể Băng và tuyệt kỹ liên kết | Partial | Tuyết và các phần HP đã có; thiếu boost chéo, đủ loại miễn và hiệu ứng từng kỹ năng Black/White. |
| Galar | Beast Slash/Beast Blast | Missing | Nguồn chưa có mô tả kỹ năng. |
| Galar | Moonblast, cướp chỉ số Steel Beam, lần kích hoạt Dynamax Mystery | Partial | Moonblast có buff/mark; còn thiếu cướp DEF và kích hoạt khi HP xuống dưới 50%. |
| Arceus | Ultimate Being, Primal Birth, Void, Perish Song | Partial | Các ID PvP có test; Azure Flute đã có reset và Nộ sau Void; dấu khi nhiều nguồn và phần chống giảm vẫn cần đối chiếu. |
| Arceus | Mesprit: Weaken, Defend, Drain, Farewell và đòn phụ | Partial | Cấp Nộ/chi phí/hồi sinh có test; công đòn Drain giả định, còn thiếu cơ chế chuyên biệt của từng chiêu hỗ trợ. |
| Arceus | Ho-Oh: Afterglow, Aeroblast 2, Safeguard nền, Flamethrower 1, Sacred Fire 2 | Partial | Có Ash/Cháy và phí HP được ghi; dấu nhiều nguồn, thời điểm kết thúc bất tử và đường cong uy lực theo HP thiếu kiểm chứng. |
| Necrozma | Moongeist Beam đòn cộng thêm, Mirror Light, phủ sân và các chiêu riêng | Partial | Chuỗi Photon có test; đòn Moongeist bổ sung còn mâu thuẫn nguồn và chưa được bật. |

Các hàm nêu trong bảng nằm trong [engine Unified](../../apps/web/app/research/unified/). Ca kiểm thử nằm trong [tests/unified.mjs](../../tests/unified.mjs).
