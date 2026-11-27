# Kiến trúc

Next.js 16, React 19, TypeScript và CSS dùng tông tối mặc định. Các trang dùng chung catalog JSON với API được chuyển tiếp cùng origin. FastAPI và Pydantic xác thực yêu cầu. PostgreSQL 17 lưu định danh phiên bản nguồn, chỉ số, hồ sơ, từng mục kỹ năng, quy tắc trích, kiểm toán, lịch sử và mô phỏng. SQL có tham số dùng psycopg, với migration SQL và khóa giao dịch cho lần import đầu. Chọn psycopg trực tiếp vì schema và lượng truy vấn hiện nhỏ.

| Vị trí | Trách nhiệm |
|---|---|
| `apps/web/` | Giao diện, tra cứu và trực quan hóa |
| `apps/api/catalog.py` | Đọc bảng, đề mục, bullet và nguồn trích dẫn |
| `apps/api/database.py` | Migration, import và truy xuất catalog |
| `apps/api/main.py` | API, quản trị và xác thực đầu vào |
| `apps/api/jobs.py` | Worker PostgreSQL, tiến độ, hủy, tổng hợp và replay mẫu |
| `packages/combat_engine/` | Mô hình nghiên cứu, tập kỹ năng đăng ký, CLI và tối ưu tổ hợp |
| `database/migrations/` | Schema SQL |
| `data/source/` | Markdown gốc v1.8 |
| `tests/` | Unit tests và smoke test trình duyệt |

ID hồ sơ cốt lõi được khai báo cố định. ID mục bổ sung theo số mục và có namespace riêng. Skill có ID theo hồ sơ và thứ tự parse trong phiên bản. Mỗi nhóm giữ bản ghi riêng và thông tin nguồn. Những điều kiện phức tạp vẫn ở mô tả nguồn trong khi chờ phân giải có cấu trúc.

Worker lấy việc bằng `FOR UPDATE SKIP LOCKED`. Yêu cầu lưu cấu hình, thứ tự hai đội, seed, hệ số, chiến thuật và phiên bản, rồi ghi tổng hợp với một replay. Hàng đợi hiện giới hạn 8 việc hoạt động, mỗi việc tối đa 1.000 trận. Job bị bỏ dở quá 5 phút được thực hiện lại từ seed đầu. Worker lưu tiến độ theo lô 20.

Supabase, ORM, Alembic và dịch vụ queue bên thứ ba để mở rộng khi cần. Chưa có đăng nhập nhiều người dùng và cách ly dữ liệu theo tenant. Giai đoạn này dành cho môi trường riêng.
