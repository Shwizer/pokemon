# Triển khai riêng

Docker Compose chạy PostgreSQL, migration/importer một lần, API, worker và production web. Tạo giá trị mạnh cho `POSTGRES_PASSWORD` và `POKELAND_ADMIN_TOKEN` trong secret store hoặc tệp env cục bộ đã bị gitignore. Đặt `DATABASE_URL` theo mẫu `postgresql://pokeland:<password đã URL-encode>@db:5432/pokeland`.

```bash
docker compose up --build -d --wait
curl --fail http://127.0.0.1:3000/api/health
docker compose ps
```

Cổng mặc định bind loopback. Dùng `WEB_PORT` để chọn cổng khác. Giữ app sau lớp truy cập riêng của hạ tầng. PostgreSQL lưu vào volume `pgdata`. Sao lưu volume/DB trước khi nâng cấp schema hoặc nguồn. Xem log qua `docker compose logs api worker importer`.

Hiện chưa phát hành công khai. Trước khi mở truy cập ngoài môi trường riêng cần HTTPS, xác thực người dùng, phân quyền nhiều vai trò, giới hạn theo danh tính và kiểm thử bảo mật. Không chạy `docker compose down -v` trong môi trường có dữ liệu cần giữ.

Trong môi trường cloud có TLS proxy, Docker BuildKit có thể cần CA do hệ điều hành cung cấp. Dùng cấu hình bổ sung sau để truyền gói CA vào các bước cài phụ thuộc.

```bash
export LAB_BUILD_CA_FILE=/etc/ssl/certs/ca-certificates.crt
docker compose -f compose.yaml -f compose.cloud.yaml up --build -d --wait
```
