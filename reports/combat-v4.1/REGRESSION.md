# Kiểm thử v4.1

| Tập kiểm tra | Kết quả cục bộ |
|---|---|
| Node | 76/76. Bảo toàn v3.6/v4.0, kiểm Moongeist/Nộ Mega, Prism, Dusk/Dawn, phạm vi Smashing, AI theo trạng thái, roster hợp lệ, đối chứng cặp và giới hạn quét. |
| Python | Catalog 8/8; Alpha 2 20/20 và SHA fixture chính xác. |
| Hồi quy bất biến | Alpha 2 và Legacy v3.6 tái lập cả smoke 270 và 27.000 trận. Log, bảng kỹ năng, hit-to-kill và trace giữ nguyên. Snapshot 198.720 trận v4.0 khớp byte. |
| Typecheck / Next static | Qua. Xuất route chính và fallback tĩnh. |
| Playwright / Chromium | Qua trên desktop và mobile 390 px. Kết quả mô phỏng/replay và tối ưu đội từ Worker khớp bản chạy Node. Kiểm giới hạn tài nguyên, quét đủ 680 đội, so sánh đội, nhập tệp evidence hợp lệ/lỗi và backup v1.8, không gọi API ứng dụng. |
| Kiểm toán trọng điểm | JSON và trace, tái lập bằng công cụ audit. |
| Xếp hạng v4.1 | 1.060.992 trận với snapshot tự kiểm bằng công cụ nghiên cứu. Các trường hợp chạm trần được ghi riêng. |
| GitHub Actions | Workflow chạy Python/Alpha 2, Node, snapshot, build và Playwright trên push/PR. Trong môi trường hiện tại, đọc và tạo PR qua API GitHub cần cấp truy cập. |

## Hiệu năng đo tại môi trường kiểm thử

- Quét mặc định 8.160 trận qua Worker Chromium mất 2,38 giây từ lúc bấm đến lúc bảng xuất hiện. Chạy qua Node trong một lần đo riêng mất 4,74 giây, đỉnh RSS toàn tiến trình 142,9 MiB; input roster khoảng 272 KiB, kết quả khoảng 199 KiB JSON. Đây là số đo trên máy kiểm thử, tùy thiết bị và tải.
- Tệp bảng v4.1 khoảng 916 kB JSON, 116 kB gzip. Lab chỉ yêu cầu khi mở xếp hạng, hiển thị 24 đội mỗi trang. Công cụ quét chạy trong Worker, thông báo tiến độ theo cụm, cho hủy và áp giới hạn 12.000 trận × tối đa 300 hành động mỗi trận.
- Sinh toàn bộ dữ liệu v4.1 mất khoảng 5 phút trong lần chạy phát hành cục bộ.

## Lệnh tái lập

    node --test tests/engine.mjs tests/unified.mjs tests/experimental.mjs tests/research-release.mjs
    python -m unittest discover -s tests -v
    bash tools/alpha2-checkpoint.sh
    bash tools/check-legacy-v40.sh
    node tools/experimental-v40.mjs --check
    node tools/audit-combat-v41.mjs --check
    node tools/research-release-v41.mjs --check
    npm --prefix apps/web run typecheck
    NEXT_TELEMETRY_DISABLED=1 npm --prefix apps/web run build

Chạy static server cho apps/web/out. Dùng LAB_URL, CHROMIUM_PATH nếu dùng Chromium hệ thống, NODE_PATH nếu Playwright cài riêng, và LEGACY_REPLAYS nếu có bản sao replay v1.8. Lệnh kiểm tra qua Playwright là node tests/browser.cjs. [Workflow](../../.github/workflows/checks.yml)
