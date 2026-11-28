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

33 dạng dùng hệ đã có trong catalog, 10 dạng dùng hệ người dùng xác nhận và 48 dạng dùng hệ gốc tham chiếu. Phân đội có hệ cho cả 91 Pokémon. Giao diện đánh dấu **Hệ gốc** và liên kết đến bản ghi tham chiếu. [Hồ sơ v1.9](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L460) · [PvP G9](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L28) · [Dữ liệu dạng PokéAPI](https://github.com/PokeAPI/pokeapi/blob/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv/pokemon.csv) · [Dữ liệu hệ PokéAPI](https://github.com/PokeAPI/pokeapi/blob/de6760be38b60a3024f1d9054330ff265f0dc619/data/v2/csv/pokemon_types.csv)

Armor Mewtwo, Primal Dialga và Shadow Lugia lấy theo loài gốc. Ocean Devil hệ Nước vì hồ sơ PvP xác nhận nó mô phỏng Kyogre, cả Kyogre thường và Nguyên Thủy đều hệ Nước. Người dùng xác nhận Quái vật lòng đất (Earth Devil) hệ Đất/Lửa. [Nguồn Earth Devil và Ocean Devil](../../data/source/Pokeland_Legends_Co_che_PvP_v2.0.md#L200)

Xác nhận v1.0 ngày 29/11/2026 áp dụng cho Pokédex hiện hành và Phân đội. Quái vật lòng đất và Bậc thầy ảo ảnh giữ tên tiếng Anh làm alias tìm kiếm. Hệ Nham đối chiếu với Đá khi kiểm tra buff. [Bản ghi xác nhận](../../apps/web/app/profile-confirmations.ts)

Cơ chế nhận buff kiểm tra hệ cơ thể của đồng minh. Tăng sát thương đòn theo hệ, tác động địch và phần buff toàn phe được phân biệt với buff theo hệ cơ thể. Ví dụ Desolate Land liệt kê buff Đất/Lửa sau phần mô tả sân phe ta. [Nguồn Groudon](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1499)

## Ví dụ từ kết quả

| Đội hình | Phối hợp | Nguồn |
|---|---|---|
| Overlord Latias · Overlord Latios · Overlord Jirachi | Eon Red và Eon Blue buff Jirachi qua hệ Siêu. | [Latias](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1536) · [Latios](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1545) |
| Entei · Overlord Dark Ho-Oh · Quái vật lòng đất | Dung Nham Nóng Chảy buff hai đồng minh Lửa. | [Entei](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1222) |
| MetalGarurumon X · Palkia · Pummel Urshifu | Mirror water stop hỗ trợ MetalGarurumon X và Palkia qua hệ Nước. | [Pummel Urshifu](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1717) |
| Bậc thầy ảo ảnh · Overlord Zoroark · Darkrai | Giữ cặp Ảo Ảnh. Cả Bậc thầy ảo ảnh và Darkrai nhận buff hệ Ác từ Taunt của Zoroark. | [Bậc thầy ảo ảnh](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1564) · [Zoroark](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1675) |
| Stakataka · Overlord Aerodactyl · Overlord Crystal Onix | Sandstorm buff đồng minh hệ Nham/Đất. | [Stakataka](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1766) |

23 đội có ít nhất một buff đúng hệ. Tái lập bằng `node tools/catalog-teams.mjs` và kiểm tra bằng `node tools/catalog-teams.mjs --check`. [Danh sách đủ 31 đội](../../apps/web/public/catalog/catalog-teams-v41.json)

## Xếp hạng theo điểm vòng tròn

Mở **Xếp hạng đội hình** từ menu chính hoặc từ trang **Phân đội**. **Chạy lại benchmark** tải Pokédex hiện hành, ghép lại tất cả đội rồi chạy vòng tròn trong Web Worker. Kết quả mới thay bảng điểm trong trình duyệt và được dùng khi mở lại cùng roster. Khi dữ liệu đã có Pokémon mới, bấm chạy lại để tính cả đội của Pokémon đó.

Mỗi cặp chạy 12 seed từ 1000 đến 1011. Mỗi seed đấu hai lượt đảo phe. AI Cân bằng dùng cùng hệ số sát thương 0,6 cho mọi đội. Thắng 3 điểm, hòa 1 điểm, thua 0 điểm. Đội bằng điểm đồng hạng. Benchmark với 91 Pokémon có 31 đội, 465 cặp và 11.160 trận. Miraidon · Koraidon · Archaludon dẫn đầu với 2.076 điểm. [Bảng điểm và kết quả từng cặp](../../apps/web/public/catalog/catalog-league-v1.json)

Bảng điểm dùng mô hình nghiên cứu roster-1.0 với hệ cơ thể từ bước phân đội. Mô hình mô phỏng uy lực và tương khắc, còn các buff, nội tại đội, thời tiết và hồi sinh mới được mô phỏng một phần. Cổng xếp hạng chính thức vẫn theo tiêu chí nghiệm thu độ chính xác game. Bảng mặc định được tạo bằng `node tools/catalog-league.mjs` và tái lập bằng `node tools/catalog-league.mjs --check`.
