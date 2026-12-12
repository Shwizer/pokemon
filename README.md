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

Có thể đưa `apps/web/out/` lên Vercel hoặc hosting tĩnh. Trình duyệt đọc catalog từ JSON, chạy lõi trận theo game trong Web Worker và lưu checkpoint, đội hình và replay trong IndexedDB.

## Sử dụng

- **Pokédex** có 91 hồ sơ hiện hành, gồm dữ liệu đột phá và liên kết tới tài liệu cơ chế.
- **Quản lý đội hình** có chế độ toàn Pokédex đủ điều kiện và giải tùy chỉnh. Chọn đạo cụ, khóa thành viên hoặc đội, rồi chốt thủ công hoặc tối ưu trước sáu đội đối chứng.
- **Mô phỏng trận đấu** chạy 3v3 với build tùy chọn và lưu nhật ký chi tiết cùng nguồn kỹ năng.
- **Benchmark & Ranking** mặc định chạy 1.000 trận mỗi cặp, có đảo phe, tạm dừng và tiếp tục. Giải hoàn tất trên thiết bị tạo bảng điểm và ma trận. Giải chạy trong lõi trận theo game với mọi hồ sơ chạy được (91/91). [Benchmark, vòng tròn và Tối ưu đội hình](reports/combat-game-2024-09-14/REPORT.md#benchmark-vòng-tròn-và-tối-ưu-đội-hình)

Vào **Cài đặt → Replay từ bản v1.8** để nhập replay hoàn tất từ bản sao lưu JSON cũ có trường `dataVersion: "1.8"` và mảng `jobs`.

## APK

[Lab phân tích APK và ghi chú công thức combat](apk/README.md) cho Pokeland World Beta 0.1.4.

## Cập nhật dữ liệu và kiểm thử

Python 3.12 dùng để tái xuất dữ liệu khi nguồn thay đổi. Các báo cáo cũ nằm trong kho lưu trữ nhà phát triển.

```bash
python -m tools.export_web
python -m unittest discover -s tests -v
node --test tests/live-benchmark.mjs tests/solo-benchmark.mjs tests/league-support.mjs tests/game-core.mjs tests/game-adapter.mjs
npm --prefix apps/web run typecheck
npm --prefix apps/web run build
```

[Kiến trúc](ARCHITECTURE.md) · [Triển khai](DEPLOYMENT.md) · [Trạng thái](PROJECT_STATUS.md) · [Kiểm thử](TEST_REPORT.md)
