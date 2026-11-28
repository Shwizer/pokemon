# Pokeland Legends Lab

Pokédex và phòng nghiên cứu PvP tiếng Việt. Danh sách hiện hành có 91 mục từ hồ sơ nền v1.9. Hồ sơ Đột phá v1.0 có 18 Pokémon và 109 nhánh. Phụ lục Cơ chế PvP v2.0 bổ sung 68 mã giải đáp và cập nhật ba dạng Necrozma.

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

Có thể đưa thư mục `apps/web/out/` lên hosting tĩnh. Trình duyệt đọc catalog v2.0 từ JSON đi kèm, chạy mô phỏng diagnostic trong Web Worker, lưu nhánh đã chọn, replay và ghi chú duyệt bằng IndexedDB. Dữ liệu cá nhân thuộc hồ sơ trình duyệt và địa chỉ web đang dùng.

## Cập nhật dữ liệu và kiểm thử

Bản JSON đã lưu trong repo để build chỉ cần Node.js. Python 3.12 dùng khi cập nhật nguồn hoặc kiểm tra bản xuất.

```bash
python -m tools.export_web
python -m unittest discover -s tests -v
node --test tests/engine.mjs tests/unified.mjs
node tools/unified-coverage-v36.mjs --check
node tools/unified-diagnostic.mjs --diagnostic
# Hồi quy 27.000 trận, seed 0–99
node tools/unified-diagnostic.mjs --diagnostic --regression --n 100
npm --prefix apps/web run typecheck
```

Mở tab **Đột phá v1.0** trong Pokédex để xem và lưu nhánh. Battle Simulator dùng bộ kỹ năng diagnostic đã ghi trong [báo cáo v3.6](reports/combat-v3.6/REPORT.md) cho 17 hồ sơ từ sáu đội. Có thể chạy cùng seed và xem replay cục bộ.

Vào **Cài đặt → Replay từ bản v1.8** để nhập replay hoàn tất từ bản sao lưu JSON cũ với trường `dataVersion: "1.8"` và mảng `jobs`. Nhập lại tệp giữ nguyên các replay đã có. Ghi chú cũ vẫn nằm trong tệp sao lưu.

**Xếp hạng đội hình** mở trang trạng thái v3.6. Mục **Lưu trữ roster-1.0** xem lại báo cáo 31 đội, gồm 9 kịch bản có cùng seed đảo bên. Dùng `node tools/benchmark.mjs --legacy --check` để tái lập báo cáo lưu trữ. Mục **Lịch sử v1.7** dẫn tới benchmark trong tài liệu cũ.

[Kiến trúc](ARCHITECTURE.md) · [Triển khai](DEPLOYMENT.md) · [Trạng thái](PROJECT_STATUS.md) · [Kiểm thử](TEST_REPORT.md)
