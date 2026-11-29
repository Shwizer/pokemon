# Phân đội toàn Pokédex

Tài liệu lưu trữ của v4.1. Bảng đang hoạt động dùng Unified live. [Báo cáo hiện hành](../combat-live/REPORT.md)

Mở **Phân đội** trong menu chính. Bảng gợi ý có 31 đội, phủ đủ 91 dạng hiện hành. Mỗi Pokémon có đúng một đội chính. Cả 30 đội đầu dùng Pokémon chưa có đội. Đội 31 dùng Pokémon còn lại và mượn đúng hai thành viên, mức tối thiểu để đủ 3v3.

## Quy tắc chọn

1. Giữ các cụm có kỹ năng phụ thuộc trực tiếp vào đồng đội cụ thể. Đọc kỹ năng trên toàn bộ 91 hồ sơ, đối chiếu tên và dạng được gọi trong mô tả. Bỏ tên mơ hồ hoặc chỉ dạng ngoài danh sách. Dùng nhóm liên kết đã kiểm toán của PvP v2.0 nếu hồ sơ mô tả nhiều người.
2. Giữ chỗ cho các cặp gọi tên đã nhận diện trước khi lấy thành viên thứ ba. Khi cân nhắc chỗ thứ ba, chỉ xét Pokémon chưa có đội và chưa giữ chỗ cho cặp khác.
3. Ưu tiên Pokémon nhận buff đúng hệ từ cặp đã giữ. Với mọi đội, xét số thành viên thực sự đúng hệ nhận buff và số liên kết giữa các thành viên. Khi ít liên kết trực tiếp, ưu tiên phối hợp hiệu ứng, hệ chung, cấp Nộ và bảo vệ chung, rồi xét kháng hệ, vai trò, đòn đơn/AOE, DAM/CRIT và BST.
4. Thử hoán đổi Pokémon giữa các đội đã đủ ba người để tăng độ phủ buff trên toàn bảng. Giữ nguyên các thành viên thuộc cặp hoặc bộ ba đã đặt chỗ, đồng thời kiểm tra lại ràng buộc 3v3 sau mỗi hoán đổi. Đây là tìm kiếm hoán đổi cục bộ có thể tái lập.
5. Chỉ mở nhóm mượn khi còn dưới ba Pokémon chưa có đội. Khi điền hai ô cuối, ưu tiên mối hỗ trợ với chính Pokémon còn lại. Hiển thị đội chính của từng thành viên mượn.

Danh sách kiểm tra các ràng buộc 3v3 trong dự án, gồm loại hồ sơ lưu trữ và cấm ghép Ceruledge/Armarouge. Bộ phân tích dùng một nhánh đột phá trong mỗi ô. Lý do ghép dẫn về kỹ năng nguồn. Buff có thể phụ thuộc thời điểm, trạng thái, lựa chọn nhánh hoặc Pro. Bảng benchmark của engine 17 dạng nằm ở **Nâng cao**.

## Hệ cơ thể dùng để ghép đội

Sau xác nhận v1.1, 53 dạng có hệ trong Pokédex và 38 dạng dùng hệ gốc tham chiếu khi phân đội. Giao diện đánh dấu **Hệ gốc** và liên kết đến bản ghi tham chiếu. [Hồ sơ v1.9](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L460) · [PvP G9](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L28) · [Dữ liệu dạng PokéAPI](https://github.com/PokeAPI/pokeapi/blob/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv/pokemon.csv) · [Dữ liệu hệ PokéAPI](https://github.com/PokeAPI/pokeapi/blob/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv/pokemon_types.csv)

Xác nhận v1.1 ngày 29/11/2026 cập nhật các hệ như Quái vật biển cả (Nước/Băng), Shadow Lugia (Ác/Bay), Primal Dialga (Rồng/Ác), Armor Mewtwo (Siêu/Thép) và Groudon Bá Chủ (Đất/Lửa). Vua Tháp Pha Lê (Lửa/Hồn) là dạng riêng, giữ tên nguồn Spell of the Unown để tra cứu. Hệ Nham đối chiếu với Đá khi kiểm tra buff. [Bản ghi xác nhận](../../apps/web/app/profile-confirmations.ts)

Cơ chế nhận buff kiểm tra hệ cơ thể của đồng minh. Tăng sát thương đòn theo hệ, tác động địch và phần buff toàn phe được phân biệt với buff theo hệ cơ thể. Ví dụ Desolate Land liệt kê buff Đất/Lửa sau phần mô tả sân phe ta. [Nguồn Groudon](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1499)

## Ví dụ từ kết quả

| Đội hình | Phối hợp | Nguồn |
|---|---|---|
| Quái vật biển cả · Overlord Kyogre · Pummel Urshifu | Primordial Sea của Kyogre hỗ trợ hai đồng minh. | [Kyogre](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1528) |
| Overlord Dark Ho-Oh · Overlord Primal Dialga · Yveltal | Dark Aura của Yveltal buff hai đồng minh hệ Ác. | [Yveltal](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1844) |
| Melmetal · Overlord Armor Mewtwo · WarGreymon X | Magnetic Storm hỗ trợ hai đồng minh hệ Thép. | [Melmetal](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1350) |
| Giratina · Marshadow · Vua Tháp Pha Lê | Ominous Wind hỗ trợ hai đồng minh hệ Hồn. | [Giratina](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1231) |

23 đội có ít nhất một buff đúng hệ. Tái lập bằng `node tools/catalog-teams.mjs` và kiểm tra bằng `node tools/catalog-teams.mjs --check`. [Danh sách đủ 31 đội](../../reports/archive/catalog/catalog-teams-v41.json)

## Xếp hạng theo điểm vòng tròn

Mở **Xếp hạng đội hình** từ menu chính hoặc từ trang **Phân đội**. **Chạy lại benchmark** tải Pokédex hiện hành, ghép lại tất cả đội rồi chạy vòng tròn trong Web Worker. Kết quả mới thay bảng điểm trong trình duyệt và được dùng khi mở lại cùng roster. Khi dữ liệu đã có Pokémon mới, bấm chạy lại để tính cả đội của Pokémon đó.

Mỗi cặp chạy 12 seed từ 1000 đến 1011. Mỗi seed đấu hai lượt đảo phe. AI Cân bằng dùng cùng hệ số sát thương 0,6 cho mọi đội. Thắng 3 điểm, hòa 1 điểm, thua 0 điểm. Đội bằng điểm đồng hạng. Bản xác nhận v1.1 có 31 đội từ 91 Pokémon, 465 cặp và 11.160 trận. Miraidon · Koraidon · Archaludon dẫn đầu với 2.118 điểm. [Bảng điểm và kết quả từng cặp](../../reports/archive/catalog/catalog-league-v1.json)

Bảng điểm dùng mô hình nghiên cứu roster-1.0 với hệ cơ thể từ bước phân đội. Mô hình mô phỏng uy lực và tương khắc, còn các buff, nội tại đội, thời tiết và hồi sinh mới được mô phỏng một phần. Cổng xếp hạng chính thức vẫn theo tiêu chí nghiệm thu độ chính xác game. Bảng mặc định được tạo bằng `node tools/catalog-league.mjs` và tái lập bằng `node tools/catalog-league.mjs --check`.
