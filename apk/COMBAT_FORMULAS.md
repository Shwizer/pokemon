# Công thức combat trong Pokeland World Beta 0.1.4

Ghi chú này dựa trên phân tích tĩnh gói Lua `lua2024072600_SF.xxx` trong OBB của client Beta 0.1.4. APK chứa thư viện native gọi các hàm combat Lua. Mã Lua, APK và OBB dùng để đối chiếu được giữ cục bộ. Các kết quả dưới đây thuộc client Beta 0.1.4. Chưa xác nhận chúng áp dụng cho bộ dữ liệu PvP v2.0 hoặc engine của Pokeland Legends Lab.

## Sát thương và phòng thủ

Trong nhánh sát thương vật lý hoặc đặc biệt thông thường, chọn cặp công/thủ cùng loại. Nếu cấu hình hiệu ứng bật bỏ qua phòng thủ, dùng 0 cho chỉ số thủ ở bước này.

~~~text
Sát thương cơ sở = max(Công − Thủ, Công / 10)
Sát thương sau tham số kỹ năng = Sát thương cơ sở × P3(cấp kỹ năng) + P4(cấp kỹ năng)
~~~

`P3` và `P4` là `EffectParameter3` và `EffectParameter4` trong bản ghi hiệu ứng. Chúng phụ thuộc vào cấu hình và cấp kỹ năng. Ví dụ tổng hợp dùng Công 1.000, Thủ 700, P3 bằng 1,5 và P4 bằng 50 thì bước này cho `300 × 1,5 + 50 = 500`. Các hệ số trạng thái, giảm/tăng sát thương và các nhánh riêng sau đó có thể tiếp tục thay đổi kết quả.

Bằng chứng tại `lua/fight/effect.lua`, hàm `countDamageValue` dòng 34–64. Các hệ số tiếp theo nằm trong cùng hàm.

## Bạo kích, độ bền và tương khắc

Với hiệu ứng có tham số bạo kích, client đưa `CritX của bên đánh + bonus crit của hiệu ứng − Tness của bên đỡ` vào phép thử RNG với thang 1.000. Ví dụ tổng hợp `120 + 40 − 80 = 80` tương ứng 8% trong nhánh này. `Tness` là chỉ số kháng bạo kích tại điểm tính đó. `CritX` của client Beta là chỉ số bạo kích. Trường `CRIT` trong bộ dữ liệu của repo này chỉ đặc công.

Khi phép thử thành công và đích không miễn crit, hệ số nhân ở bước này là `EffectParameter5 + bonus sát thương bạo kích của nguồn`. Với thay đổi HP âm, bước kế tiếp xét tương khắc hệ. Code dùng bảng tương khắc của hệ kỹ năng, kết hợp hệ của đích, rồi đi qua các điều chỉnh theo trạng thái.

Bằng chứng tại `lua/fight/pet.lua`, hàm `Pet:changeHP` dòng 925–954, và `lua/common/base.lua`, hàm `randCompare` dòng 72–82.

## Nguồn chỉ số Công

Khi nhận mảng thuộc tính trận, client đọc chỉ số từ mảng đó. Nhánh dựng pet từ cấu hình dùng các trường `Attack` và `SpeAtt` của `PetConfig`. Chưa xác minh công thức tăng Công theo cấp, sao hay trang bị. Bằng chứng tại `lua/fight/pet.lua`, hàm `Pet:setFightInfo` dòng 539–565.

Các ví dụ trên chỉ tính từng bước. Chưa kiểm chứng một trận bằng dữ liệu chạy thực tế hoặc quyền quyết định kết quả của máy chủ. Ghi chú này không thay đổi bất kỳ luật mô phỏng hay catalog nào của Pokeland Legends Lab.
