# Phân đội toàn Pokédex

Mở **Phân đội** trong menu chính. Bảng gợi ý có 31 đội, phủ đủ 91 dạng hiện hành. Mỗi Pokémon có đúng một đội chính. Cả 30 đội đầu dùng Pokémon chưa có đội. Đội 31 dùng Pokémon còn lại và mượn đúng hai thành viên, mức tối thiểu để đủ 3v3.

## Quy tắc chọn

1. Giữ các cụm có kỹ năng phụ thuộc trực tiếp vào đồng đội cụ thể. Đọc kỹ năng trên toàn bộ 91 hồ sơ, đối chiếu tên và dạng được gọi trong mô tả. Bỏ tên mơ hồ hoặc chỉ dạng ngoài danh sách. Dùng nhóm liên kết đã kiểm toán của PvP v2.0 nếu hồ sơ mô tả nhiều người.
2. Giữ chỗ cho các cặp gọi tên đã nhận diện trước khi lấy thành viên thứ ba. Khi cân nhắc chỗ thứ ba, chỉ xét Pokémon chưa có đội và chưa giữ chỗ cho cặp khác.
3. Ưu tiên liên kết theo tên. Khi điền chỗ thứ ba, ưu tiên Pokémon nhận buff đúng hệ từ cặp đã giữ; tiếp theo xét phối hợp hiệu ứng, cấp Nộ và bảo vệ chung. Khi liên kết yếu hoặc thiếu dữ liệu, xét kháng hệ đã biết, vai trò, đòn đơn/AOE, DAM/CRIT và dùng BST để phân xử cuối.
4. Chỉ mở nhóm mượn khi còn dưới ba Pokémon chưa có đội. Khi điền hai ô cuối, ưu tiên mối hỗ trợ với chính Pokémon còn lại. Hiển thị đội chính của từng thành viên mượn.

Danh sách kiểm tra ràng buộc ghép 3v3 trong project, gồm loại hồ sơ lưu trữ và cấm ghép Ceruledge/Armarouge. Bộ phân tích chỉ dùng một nhánh đột phá trong mỗi ô và minh họa lý do từ kỹ năng. Các kỹ năng tương thích chỉ được nhận diện theo dấu hiệu trong hồ sơ, còn những tương tác cần chọn nhánh, timing hoặc Pro vẫn phải kiểm tra khi lập đội thực tế. 58 dạng chưa có hệ cơ thể trong catalog, nên không dựa vào hệ cơ thể của chúng để gán hỗ trợ. Đội chưa tìm được liên kết kỹ năng hiển thị là ghép theo vai trò và độ phủ đòn. Bảng benchmark của engine 17 dạng được mở riêng trong **Nâng cao**.

## Hai cặp được yêu cầu

| Cặp | Thành viên thứ ba | Nguồn |
|---|---|---|
| Overlord Lunala BC · Overlord Solgaleo BC | Mesprit | Shadow Shield buff DEF/ARM đội khi có Solgaleo BC. Full Metal Body và các kỹ năng của Solgaleo mở hiệu ứng khi có Lunala BC. [Lunala](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1555) · [Solgaleo](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1612) |
| Overlord Reshiram BC · Overlord Zekrom BC | Ho-Oh | Turboblaze buff đồng minh Lửa. Khi có đủ cặp BC, Turboblaze và Teravolt mở rộng phạm vi. [Reshiram](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1593) · [Zekrom](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1663) |

## Phạm vi Eon Red và Eon Blue

Danh sách ưu tiên **Overlord Latias · Overlord Latios · Overlord Jirachi**. Jirachi hệ Thép/Siêu nhận buff mở màn từ cả Eon Red và Eon Blue. Ho-Oh hệ Lửa/Bay có thể hưởng phần toàn đội khi đủ cặp BC; các buff mở màn dành cho Rồng/Siêu không áp lên Ho-Oh. Với tiêu chí chọn chỗ thứ ba mới, Ho-Oh sang đội Reshiram–Zekrom để hưởng phần hỗ trợ Lửa của Turboblaze. [Nguồn Latias](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1536) · [Nguồn Latios](../../data/source/Pokeland_Legends_Ho_so_Pokemon_v1.9.md#L1545)

Tái lập bằng `node tools/catalog-teams.mjs` và kiểm tra bằng `node tools/catalog-teams.mjs --check`. [Danh sách đủ 31 đội](../../apps/web/public/catalog/catalog-teams-v41.json)
