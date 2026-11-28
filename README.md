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

Có thể đưa thư mục `apps/web/out/` lên hosting tĩnh. Trình duyệt đọc catalog v2.0 từ JSON đi kèm, chạy mô phỏng và tìm đội thử nghiệm trong Web Worker, lưu nhánh đã chọn, replay và ghi chú duyệt bằng IndexedDB. Dữ liệu cá nhân thuộc hồ sơ trình duyệt và địa chỉ web đang dùng.

## Phân đội

Mở **Phân đội** để tìm đội của cả 91 Pokémon và xem nguồn kỹ năng dùng khi ghép. **Nâng cao** chứa benchmark, so sánh, các công cụ nghiên cứu và quản trị. [Phương pháp phân đội](reports/combat-v4.1/CATALOG_TEAM_PLAN.md)

## Cập nhật dữ liệu và kiểm thử

Bản JSON đã lưu trong repo để build chỉ cần Node.js. Python 3.12 dùng khi cập nhật nguồn hoặc kiểm tra bản xuất.

```bash
python -m tools.export_web
python -m unittest discover -s tests -v
node --test tests/engine.mjs tests/unified.mjs tests/experimental.mjs tests/research-release.mjs
node tools/unified-coverage-v36.mjs --check
bash tools/check-legacy-v40.sh
node tools/audit-combat-v41.mjs --check
node tools/research-release-v41.mjs --check
node tools/round-robin.mjs --check
node tools/catalog-teams.mjs --check
npm --prefix apps/web run typecheck
```

Mở tab **Đột phá v1.0** trong Pokédex để xem và lưu nhánh. **Mô phỏng trận đấu** có 17 dạng từ sáu đội mẫu, chọn hồ sơ cơ chế, AI và seed, so sánh cùng trận, xem nhật ký và replay. **Xếp hạng thử nghiệm**, **Tối ưu đội thử nghiệm**, **Quét đội hình thử nghiệm** và **So sánh đội hình** dùng roster hỗ trợ với các giới hạn được ghi trong UI. [Bản nghiên cứu v4.1](reports/combat-v4.1/RELEASE.md)

Vào **Cài đặt → Replay từ bản v1.8** để nhập replay hoàn tất từ bản sao lưu JSON cũ với trường `dataVersion: "1.8"` và mảng `jobs`. Nhập lại tệp giữ nguyên các replay đã có. Ghi chú cũ vẫn nằm trong tệp sao lưu.

Trong **Xếp hạng thử nghiệm**, bảng mặc định phân đội theo kỹ năng bổ trợ, mỗi Pokémon có một đội chính. Có thể đổi sang cách chia chỉ theo điểm. Mục **Toàn bộ tổ hợp** có kết quả 680 đội đấu vòng tròn, hai lượt đổi bên và tính điểm thắng 3, hòa 1, thua 0. [Phương pháp vòng tròn](reports/combat-v4.1/ROUND_ROBIN.md)

**Xếp hạng đội hình** trong menu chính hiển thị bảng điểm thử nghiệm cho toàn Pokédex. Sau khi cập nhật dữ liệu Pokémon, bấm **Chạy lại benchmark** để ghép lại đội, chạy vòng tròn có đảo phe và xếp theo điểm. Thắng được 3 điểm, hòa 1 điểm, thua 0 điểm. Dùng `node tools/catalog-league.mjs` để tạo bảng điểm mặc định khi phát hành web. [Quy trình và dữ liệu benchmark](reports/combat-v4.1/CATALOG_TEAM_PLAN.md)

**Xếp hạng đội hình chính thức** đang khóa theo nghiệm thu độ chính xác game. Trong **Benchmark lưu trữ**, mục **Lưu trữ roster-1.0** hiển thị báo cáo 31 đội qua 9 kịch bản. Dùng `node tools/benchmark.mjs --legacy --check` để tái lập báo cáo đó. Mục **Lịch sử v1.7** dẫn tới benchmark trong tài liệu cũ.

[Kiến trúc](ARCHITECTURE.md) · [Triển khai](DEPLOYMENT.md) · [Trạng thái](PROJECT_STATUS.md) · [Kiểm thử](TEST_REPORT.md)
