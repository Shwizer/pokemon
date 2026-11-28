# Coverage Combat Engine v3.5

**50/68 Full**, 18 Partial. Ma trận có **195** quy tắc nguyên tử, gồm 174 Verified, 12 Model và 9 Blocked.

Full yêu cầu tất cả quy tắc nguyên tử có nguồn, triển khai và test trong phạm vi của mã. Quy tắc được nguồn công bố là công thức nghiên cứu (G10/P2/GA7) được kiểm theo hợp đồng của mô hình. Mục Model ghi giả định vận hành bổ sung, giữ mã Partial. Mục Blocked ghi dữ kiện còn thiếu. Bảng [RULE_MATRIX.csv](RULE_MATRIX.csv) nêu test và vị trí nguồn theo từng quy tắc.

| Mã | v3.4 | v3.5 | Các quy tắc cần xác minh |
| --- | --- | --- | --- |
| [G1](../../apps/web/public/catalog/mechanics.md#L20) | Full | Full |  |
| [G2](../../apps/web/public/catalog/mechanics.md#L21) | Partial | Partial | G2.03 Mức chữ “cao” và cách gộp các lớp Bền/Resonant chưa có hệ số nguồn đầy đủ |
| [G3](../../apps/web/public/catalog/mechanics.md#L22) | Full | Full |  |
| [G4](../../apps/web/public/catalog/mechanics.md#L23) | Partial | Partial | G4.02 Roll 40% cho Dragon Royale theo ước lượng đã ghi<br>G4.03 Nhiều nguồn “tăng lực hành động” thiếu mốc đầu, phạm vi gộp hoặc độ lớn |
| [G5](../../apps/web/public/catalog/mechanics.md#L24) | Full | Full |  |
| [G6](../../apps/web/public/catalog/mechanics.md#L25) | Partial | Partial | G6.04 Nội suy theo 90% maxHP là mô hình, thứ tự nhiều nguồn còn thiếu bằng chứng |
| [G7](../../apps/web/public/catalog/mechanics.md#L26) | Partial | Partial | G7.04 Cướp/thao tác stat phức hợp, quy tắc phản và bảo vệ riêng chưa đầy đủ mọi chiêu |
| [G8](../../apps/web/public/catalog/mechanics.md#L27) | Partial | Partial | G8.03 Chưa biết cách áp/ghép −50% Bền và Né từ nhiều nguồn |
| [G9](../../apps/web/public/catalog/mechanics.md#L28) | Partial | Partial | G9.04 Có profile đối chứng p = accuracy − evasion, mặc định ordinary unquantified<br>G9.05 Chưa có tỷ lệ Né mặc định và đầy đủ ngoại lệ theo từng chiêu |
| [G10](../../apps/web/public/catalog/mechanics.md#L29) | Full | Full |  |
| [P1](../../apps/web/public/catalog/mechanics.md#L44) | Full | Full |  |
| [P2](../../apps/web/public/catalog/mechanics.md#L45) | Full | Full |  |
| [P3](../../apps/web/public/catalog/mechanics.md#L46) | Full | Partial | P3.03 Reset đích bỏ lỡ ở lượt đánh xen giữa là diễn giải |
| [P4](../../apps/web/public/catalog/mechanics.md#L47) | Full | Full |  |
| [P5](../../apps/web/public/catalog/mechanics.md#L48) | Partial | Full |  |
| [P6](../../apps/web/public/catalog/mechanics.md#L49) | Full | Full |  |
| [P7](../../apps/web/public/catalog/mechanics.md#L50) | Partial | Partial | P7.02 Mặc định lấy tổng HP đích thực mất làm chi phí<br>P7.03 Chưa xác minh thứ tự và lớp bảo vệ của tự sát thương |
| [P8](../../apps/web/public/catalog/mechanics.md#L51) | Full | Full |  |
| [Z1](../../apps/web/public/catalog/mechanics.md#L57) | Partial | Full |  |
| [Z2](../../apps/web/public/catalog/mechanics.md#L58) | Partial | Full |  |
| [Z3](../../apps/web/public/catalog/mechanics.md#L59) | Full | Partial | Z3.03 Nguồn đồng minh duy nhất trong roster; cách hết hạn từng tầng vẫn chưa có dữ kiện rõ |
| [Z4](../../apps/web/public/catalog/mechanics.md#L60) | Full | Full |  |
| [Z5](../../apps/web/public/catalog/mechanics.md#L61) | Full | Full |  |
| [Z6](../../apps/web/public/catalog/mechanics.md#L62) | Full | Partial | Z6.03 Phần HP đi qua F0 và hiệu ứng thường theo mô hình damage |
| [Z7](../../apps/web/public/catalog/mechanics.md#L63) | Full | Full |  |
| [Z8](../../apps/web/public/catalog/mechanics.md#L64) | Full | Full |  |
| [U1](../../apps/web/public/catalog/mechanics.md#L72) | Partial | Partial | U1.03 +80 điểm xác suất và nhân 1,8 hệ số theo cách gộp tạm, có test trước/sau expiry |
| [U2](../../apps/web/public/catalog/mechanics.md#L73) | Full | Full |  |
| [U3](../../apps/web/public/catalog/mechanics.md#L74) | Full | Full |  |
| [U4](../../apps/web/public/catalog/mechanics.md#L75) | Full | Full |  |
| [U5](../../apps/web/public/catalog/mechanics.md#L76) | Full | Full |  |
| [U6](../../apps/web/public/catalog/mechanics.md#L77) | Full | Full |  |
| [U7](../../apps/web/public/catalog/mechanics.md#L78) | Full | Full |  |
| [GA1](../../apps/web/public/catalog/mechanics.md#L86) | Partial | Full |  |
| [GA2](../../apps/web/public/catalog/mechanics.md#L87) | Partial | Partial | GA2.03 Mốc đầu và cách ghép lần cấp lực của Sword/Shield King chưa xác nhận, copy Smashing mặc định tắt |
| [GA3](../../apps/web/public/catalog/mechanics.md#L88) | Full | Full |  |
| [GA4](../../apps/web/public/catalog/mechanics.md#L89) | Partial | Partial | GA4.04 Hai hiệp của buff đồng đội là mặc định đối chứng |
| [GA5](../../apps/web/public/catalog/mechanics.md#L90) | Full | Partial | GA5.03 Reset chuỗi khi bỏ đích trong cast xen giữa như P3 |
| [GA6](../../apps/web/public/catalog/mechanics.md#L91) | Partial | Partial | GA6.03 Một số Pro/trang bị và tương tác danh tính chưa đủ nguồn |
| [GA7](../../apps/web/public/catalog/mechanics.md#L92) | Full | Full |  |
| [GA8](../../apps/web/public/catalog/mechanics.md#L93) | Full | Full |  |
| [AR1](../../apps/web/public/catalog/mechanics.md#L101) | Full | Full |  |
| [AR2](../../apps/web/public/catalog/mechanics.md#L102) | Full | Full |  |
| [AR3](../../apps/web/public/catalog/mechanics.md#L103) | Full | Full |  |
| [AR4](../../apps/web/public/catalog/mechanics.md#L104) | Full | Full |  |
| [AR5](../../apps/web/public/catalog/mechanics.md#L105) | Full | Full |  |
| [AR6](../../apps/web/public/catalog/mechanics.md#L106) | Full | Partial | AR6.03 Dời dấu ngay giữa AOE, thứ tự chi tiết trong game chưa được chốt |
| [AR7](../../apps/web/public/catalog/mechanics.md#L107) | Full | Full |  |
| [AR8](../../apps/web/public/catalog/mechanics.md#L108) | Full | Full |  |
| [AR9](../../apps/web/public/catalog/mechanics.md#L109) | Full | Full |  |
| [AR10](../../apps/web/public/catalog/mechanics.md#L110) | Full | Full |  |
| [AR11](../../apps/web/public/catalog/mechanics.md#L111) | Full | Full |  |
| [AR12](../../apps/web/public/catalog/mechanics.md#L112) | Full | Full |  |
| [N1](../../apps/web/public/catalog/mechanics.md#L134) | Full | Full |  |
| [N2](../../apps/web/public/catalog/mechanics.md#L135) | Full | Full |  |
| [N3](../../apps/web/public/catalog/mechanics.md#L136) | Partial | Partial | N3.03 CD2 và ưu tiên phản ứng cùng tick hiện dựa trên hiệp cá nhân, thiếu trace game ở ranh giới |
| [N4](../../apps/web/public/catalog/mechanics.md#L137) | Full | Full |  |
| [N5](../../apps/web/public/catalog/mechanics.md#L138) | Full | Full |  |
| [N6](../../apps/web/public/catalog/mechanics.md#L139) | Full | Full |  |
| [N7](../../apps/web/public/catalog/mechanics.md#L140) | Full | Full |  |
| [N8](../../apps/web/public/catalog/mechanics.md#L141) | Full | Partial | N8.03 Cướp thuộc tính, thao tác trực tiếp không đồng nghĩa debuff, cần dữ liệu ranh giới |
| [N9](../../apps/web/public/catalog/mechanics.md#L142) | Full | Full |  |
| [N10](../../apps/web/public/catalog/mechanics.md#L143) | Full | Full |  |
| [N11](../../apps/web/public/catalog/mechanics.md#L144) | Full | Full |  |
| [N12](../../apps/web/public/catalog/mechanics.md#L145) | Full | Full |  |
| [N13](../../apps/web/public/catalog/mechanics.md#L146) | Full | Full |  |
| [N14](../../apps/web/public/catalog/mechanics.md#L147) | Full | Full |  |
| [N15](../../apps/web/public/catalog/mechanics.md#L148) | Full | Full |  |
