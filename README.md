# Pokeland Legends Lab

Pokédex và phòng nghiên cứu PvP tiếng Việt. Hồ sơ nền v1.9 có 92 mục. Hồ sơ Đột phá v1.0 có 18 Pokémon và 109 nhánh, ưu tiên các xác nhận mới khi dữ liệu mâu thuẫn.

## Chạy web

Cần Node.js 24 và npm. Từ thư mục gốc:

```bash
bash scripts/setup-cloud.sh
bash scripts/start-cloud.sh
```

Web phát triển mặc định ở cổng 3000. Để thử bản xuất tĩnh:

```bash
npm --prefix apps/web run build
npm --prefix apps/web start
```

Có thể đưa thư mục `apps/web/out/` lên hosting tĩnh. Trình duyệt đọc catalog từ JSON đi kèm, chạy mô phỏng và tối ưu trong Web Worker, lưu nhánh đã chọn, replay và ghi chú duyệt bằng IndexedDB. Dữ liệu cá nhân thuộc hồ sơ trình duyệt và địa chỉ web đang dùng.

## Cập nhật dữ liệu và kiểm thử

Bản JSON đã lưu trong repo để build chỉ cần Node.js. Python 3.12 dùng khi cập nhật nguồn hoặc kiểm tra bản xuất.

```bash
python -m tools.export_web
python -m unittest discover -s tests -v
node --test tests/engine.mjs
node tools/benchmark.mjs --count 100 --seed 1000
npm --prefix apps/web run typecheck
```

Mở tab **Đột phá v1.0** trong Pokédex để xem và lưu nhánh. Tab **Kỹ năng gốc** lưu bằng chứng lịch sử. Các nhánh đột phá chưa được tính trong engine. Battle Simulator và Team Optimizer hiện dùng mô hình Research trên 10 dạng có nhánh thực thi riêng.

Vào **Cài đặt → Replay từ bản v1.8** để nhập replay hoàn tất từ bản sao lưu JSON cũ với trường `dataVersion: "1.8"` và mảng `jobs`. Nhập lại tệp giữ nguyên các replay đã có. Ghi chú cũ vẫn nằm trong tệp sao lưu.

[Kiến trúc](ARCHITECTURE.md) · [Triển khai](DEPLOYMENT.md) · [Trạng thái](PROJECT_STATUS.md) · [Kiểm thử](TEST_REPORT.md)
