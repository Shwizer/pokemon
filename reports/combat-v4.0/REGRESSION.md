# Kiểm thử và hồi quy v4.0

## Kết quả kiểm thử

| Kiểm tra | Kết quả |
|---|---|
| Node, 3 bộ | 68/68 test qua, gồm 13 test v4. Bao gồm cấu hình của mọi profile, RNG, deterministic replay, coverage, đối chứng, seed/đảo bên và evidence import. |
| Python catalog | 8/8 test qua, gồm ưu tiên nguồn, tọa độ trích dẫn và snapshot static. |
| Python Alpha 2 | 20/20 test qua. SHA zip và hai CSV snapshot khớp từng byte. |
| TypeScript và Next static build | Qua. Route chính build tĩnh. |
| Playwright trên Chromium | Qua. Worker và Node trả cùng payload khi so profile, replay vẫn có sau reload, trace tải được, bảng thử nghiệm và evidence import hoạt động. Giữ các kiểm tra catalog, backup v1.8, mobile và yêu cầu không dùng API. |
| Legacy benchmark cũ | Snapshot benchmark roster và bảng coverage v3.6 qua chế độ kiểm tra. |
| Experimental Ranking | 198.720 trận, 23 × 8.640, 0 timeout. CLI xác minh snapshot và trace nghiên cứu theo byte. |

## Checkpoint bất biến

| Engine | Mẫu | Trận | ≤3 hành động | First-action wipe | Timeout |
|---|---|---:|---:|---:|---:|
| Alpha 2 | Smoke | 270 | 60 | 18 | 0 |
| Alpha 2 | Hồi quy | 27.000 | 6.249 | 1.662 | 0 |
| Legacy v3.6 chạy bằng engine v4 | Smoke | 270 | 138 | 24 | 0 |
| Legacy v3.6 chạy bằng engine v4 | Hồi quy | 27.000 | 11.221 | 2.256 | 0 |

Với Legacy v3.6, CSV trận (kể cả gzip), bảng đảo bên/AI, bảng kỹ năng và hit-to-kill, mở màn và full trace smoke đều khớp từng byte. Script cũng đối chiếu số liệu, catalog, coverage, build và cảnh báo trong summary. Summary ghi hash mã nguồn đang chạy và các trường cấu hình đã mở rộng nên khác file summary của v3.6. [Checkpoint gốc](../combat-v3.6/REGRESSION.md)

## Tái lập

    node --test tests/engine.mjs tests/unified.mjs tests/experimental.mjs
    python -m unittest discover -s tests -v
    bash tools/alpha2-checkpoint.sh
    bash tools/check-legacy-v40.sh
    node tools/unified-coverage-v36.mjs --check
    node tools/benchmark.mjs --legacy --check
    node tools/experimental-v40.mjs --check
    node tools/game-evidence-v40.mjs --input apps/web/public/catalog/game-evidence-v4-template.json
    npm --prefix apps/web run typecheck
    NEXT_TELEMETRY_DISABLED=1 npm --prefix apps/web run build

Chạy static server trỏ vào apps/web/out. Dùng LAB_URL và CHROMIUM_PATH cho node tests/browser.cjs, cùng LEGACY_REPLAYS nếu kiểm tra thêm tệp replay v1.8.

Bản nghiên cứu dùng Node 24, seed 0–31, catalog 2.0. Tạo lại JSON và trace bằng node tools/experimental-v40.mjs. Khi lấy trace, giải nén opening-comparison.ndjson.gz rồi đọc mỗi dòng JSON theo profile/cặp đối thủ. [JSON](../../apps/web/public/catalog/experimental-ranking-v4.json) · [Trace](opening-comparison.ndjson.gz)
