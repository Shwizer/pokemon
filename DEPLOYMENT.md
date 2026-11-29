# Triển khai ứng dụng tĩnh

Cài phụ thuộc bằng `bash scripts/setup-cloud.sh`, sau đó chạy `npm --prefix apps/web run build`. Xuất bản toàn bộ nội dung `apps/web/out/` lên hosting tĩnh. Dùng `npm --prefix apps/web start` để thử build tại cổng 3000.

Trên Vercel, dùng `apps/web` làm Root Directory, `npm run build` làm Build Command và `out` làm Output Directory. Dự án dùng Node.js 24. Benchmark chạy trong Web Worker trên thiết bị người dùng. Hosting chỉ phục vụ tệp tĩnh và không cần cấu hình Vercel Functions.

Khi cập nhật tài liệu nguồn, chạy `python -m tools.export_web` ở thư mục gốc và commit các tệp catalog đã xuất. Website đọc cả dữ liệu Pokémon và mã băm tài liệu trang bị. IndexedDB và Web Crypto hoạt động trên HTTPS hoặc localhost.

Khi host dưới đường dẫn `/pokemon`, ví dụ GitHub Pages của repo dự án, build với `NEXT_PUBLIC_BASE_PATH=/pokemon`. Đặt thư mục `out/` làm gốc nội dung tại đường dẫn đó. Replay và lựa chọn sẽ hiện trên cùng origin và hồ sơ trình duyệt đã lưu.

Docker là tùy chọn. `docker compose up --build -d` chỉ chạy bộ phục vụ tệp tĩnh. Nếu BuildKit cần CA tin cậy của proxy cloud, dùng:

```bash
export LAB_BUILD_CA_FILE=/etc/ssl/certs/ca-certificates.crt
docker compose -f compose.yaml -f compose.cloud.yaml up --build -d
```
