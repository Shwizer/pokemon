# Phân đội toàn Pokédex

Mở **Phân đội** trong menu chính. Bảng gợi ý có 31 đội, phủ đủ 91 dạng hiện hành. Mỗi Pokémon có đúng một đội chính. Cả 30 đội đầu dùng Pokémon chưa có đội. Đội 31 dùng Pokémon còn lại và mượn đúng hai thành viên, mức tối thiểu để đủ 3v3.

## Quy tắc chọn

1. Giữ các cụm có kỹ năng phụ thuộc trực tiếp vào đồng đội cụ thể. Đọc kỹ năng trên toàn bộ 91 hồ sơ, đối chiếu tên và dạng được gọi trong mô tả. Bỏ tên mơ hồ hoặc chỉ dạng ngoài danh sách. Dùng nhóm liên kết đã kiểm toán của PvP v2.0 nếu hồ sơ mô tả nhiều người.
2. Giữ chỗ cho các cặp gọi tên đã nhận diện trước khi lấy thành viên thứ ba. Khi cân nhắc chỗ thứ ba, chỉ xét Pokémon chưa có đội và chưa giữ chỗ cho cặp khác.
3. Ưu tiên Pokémon nhận buff đúng hệ từ cặp đã giữ. Với mọi đội, xét số thành viên thực sự đúng hệ nhận buff và số liên kết giữa các thành viên. Khi ít liên kết trực tiếp, ưu tiên phối hợp hiệu ứng, hệ chung, cấp Nộ và bảo vệ chung, rồi xét kháng hệ, vai trò, đòn đơn/AOE, DAM/CRIT và BST.
4. Thử hoán đổi Pokémon giữa các đội đã đủ ba người để tăng độ phủ buff trên toàn bảng. Giữ nguyên các thành viên thuộc cặp hoặc bộ ba đã đặt chỗ, đồng thời kiểm tra lại ràng buộc 3v3 sau mỗi hoán đổi. Đây là tìm kiếm hoán đổi cục bộ có thể tái lập.
5. Chỉ mở nhóm mượn khi còn dưới ba Pokémon chưa có đội. Khi điền hai ô cuối, ưu tiên mối hỗ trợ với chính Pokémon còn lại. Hiển thị đội chính của từng thành viên mượn.

Danh sách kiểm tra các ràng buộc 3v3 trong dự án, gồm loại hồ sơ lưu trữ và cấm ghép Ceruledge/Armarouge. Bộ phân tích dùng một nhánh đột phá trong mỗi ô. Lý do ghép dẫn về kỹ năng nguồn. Buff có thể phụ thuộc thời điểm, trạng thái, lựa chọn nhánh hoặc Pro. Bảng benchmark của engine 17 dạng nằm ở **Nâng cao**.

## Hệ cơ thể dùng để ghép đội

33 dạng dùng hệ đã có trong catalog, bao gồm ngoại lệ Dark Mewtwo X (Hồn/Ác). 48 dạng dùng hệ gốc tham chiếu. Giao diện đánh dấu **Hệ gốc** và liên kết đến bản ghi tham chiếu. Bảng hệ chỉ dùng trong phân đội. [Hồ sơ v1.9](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L460) · [PvP G9](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L28) · [Dữ liệu dạng PokéAPI](https://github.com/PokeAPI/pokeapi/blob/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv/pokemon.csv) · [Dữ liệu hệ PokéAPI](https://github.com/PokeAPI/pokeapi/blob/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv/pokemon_types.csv)

Armor Mewtwo, Primal Dialga và Shadow Lugia lấy theo loài gốc. Ocean Devil hệ Nước vì hồ sơ PvP xác nhận nó mô phỏng Kyogre, cả Kyogre thường và Nguyên Thủy đều hệ Nước. Earth Devil chờ xác nhận vì Groudon thường hệ Đất còn Groudon Nguyên Thủy hệ Đất/Lửa. [Nguồn Earth Devil và Ocean Devil](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L200)

10 dạng chờ hệ trong game gồm Hoopa BC, Pummel Urshifu BC Dynamax, Overlord Earth Devil, Overlord Crystal Onix, Overlord Dark Ho-Oh, Lusamine Nihilego, Overlord Master of Illusions, Hồn Tâm, MetalGarurumon X và WarGreymon X.

Cơ chế nhận buff kiểm tra hệ cơ thể của đồng minh. Tăng sát thương đòn theo hệ, tác động địch và phần buff toàn phe được phân biệt với buff theo hệ cơ thể. Ví dụ Desolate Land liệt kê buff Đất/Lửa sau phần mô tả sân phe ta. [Nguồn Groudon](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1499)

## Ví dụ từ kết quả

| Đội hình | Phối hợp | Nguồn |
|---|---|---|
| Overlord Latias · Overlord Latios · Overlord Primal Dialga | Eon Red và Eon Blue buff Primal Dialga qua hệ Rồng. | [Latias](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1536) · [Latios](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1545) |
| Entei · Blacephalon · Ho-Oh | Dung Nham Nóng Chảy buff đồng minh Lửa. | [Entei](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1222) |
| Suicune · Pummel Urshifu · Overlord Ocean Devil | Mirror water stop hỗ trợ Suicune và Ocean Devil qua hệ Nước. | [Pummel Urshifu](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1717) |
| Overlord Reshiram · Overlord Zekrom · Overlord Charizard X | Giữ cặp BC. Charizard X nhận phần buff hệ Lửa của Turboblaze. | [Reshiram](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1593) · [Zekrom](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1663) |
| Tapu Koko · Raikou · Xurkitree | Electric Terrain buff đồng minh Điện. | [Tapu Koko](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1775) |

21 đội có ít nhất một buff đúng hệ. Tái lập bằng `node tools/catalog-teams.mjs` và kiểm tra bằng `node tools/catalog-teams.mjs --check`. [Danh sách đủ 31 đội](../../apps/web/public/catalog/catalog-teams-v41.json)
