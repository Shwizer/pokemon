# Combat Engine Phase 2 · Unified 4.1.0-live.2

Nhánh `feature/live-unified-combat`, tiếp nối `d9af4d9b800869e456e57476d1c20fcae92c5915`. Unified chạy mô phỏng chi tiết, tối ưu và benchmark trên trình duyệt. Bản này là phần mềm nghiên cứu. Công thức của game và phần coverage còn thiếu cần nghiệm thu riêng.

## Phạm vi

- **17 → 18 dạng đủ điều kiện Live** trên 91 dạng hiện hành. Dạng mới là Deoxys CH. [Danh sách 91 dạng và từng ô kỹ năng](ROSTER.md)
- Build tùy chọn gồm một đạo cụ và một khuếch đại tương thích cho mỗi Pokémon. ACT-01 và ACT-03 có ô riêng. Các hiệu ứng P05, P08, P10–P13, P15–P18, P28–P29, P34–P38, D01, D05 và T02 có phạm vi đã thực thi được ghi theo mã. Kiểm thử bao gồm phạm vi, cộng dồn, miễn giảm và hết hạn. [Ma trận cơ chế và backlog](MECHANICS.md)
- Bền, Kháng bạo và Né bạo dùng trường riêng. Bền của Hàm Quang được ghi trong ledger và chờ công thức giảm ST bạo. Né bạo của AMP-10 bỏ toàn bộ thành phần đã bạo kích. Quick Claw bật xác suất Thần Tốc–T 40%, còn mô hình +30% Speed với xác suất 50% chờ cửa sổ xét.
- Bốn phân hệ của web dùng phiên bản dữ liệu và engine chung. Bảng điểm, ma trận và checkpoint tách theo đội, build, dữ liệu, AI và chế độ. Khi Pokédex hoặc build thay đổi, chạy lại benchmark từ giải đã chốt. Đội tùy chỉnh chỉ gồm các đội người dùng chọn. Toàn Pokédex phân tất cả dạng đủ điều kiện một lần và chỉ mượn cho đội cuối khi thiếu.

## AI và thuật toán đội hình

Hai phe dùng AI Chiến thuật. Hàm điểm xem ảnh hưởng của khiên, Hồn Hộ Vệ, khắc hệ, né đặc biệt, Nộ, dứt điểm, mục tiêu sắp dùng Nộ, hồi máu từ Prison Light và các liên kết đã có handler. Hàm chỉ đọc trạng thái hiện tại. `tests/equipment.mjs` chặn trực tiếp truy cập bộ sinh RNG khi chọn chiêu.

Tối ưu xếp ứng viên theo các liên kết lấy từ hồ sơ, phạm vi đồng minh hệ Rồng và độ phủ hệ chiêu. Thử đổi một hoặc hai Pokémon, đổi vòng ba đội, khởi đầu từ đội tự động nếu khác cấu hình hiện tại và đổi Pokémon mượn khi có. Sáu đội đối chứng cố định có build trống. Sàng lọc bằng 4 seed, lấy tối đa 3 phương án đối chứng bằng 32 seed. Mỗi seed đảo phe. Giới hạn 4 vòng, 32 ứng viên/vòng và 24.000 trận. Hai dải seed tối ưu tách riêng dải seed của vòng tròn.

Điểm xác nhận là tổng điểm trước sáu đội cố định, xét thêm liên kết thật khi bằng điểm. Mức cải thiện tổng tối thiểu là 2 điểm cho mỗi đối thủ tham chiếu. Phá một lõi yêu cầu các đội liên quan tăng điểm tổng và tăng ít nhất 6 điểm trên mỗi đối thủ trong tối thiểu hai đối đầu. Lượt chạy được báo cáo sàng lọc 32 phương án, đối chứng 3 phương án, chơi 6.048 trận, giữ nguyên cấu hình sáu đội ban đầu vì các thay đổi không vượt tiêu chí cải thiện. Mức điểm đối chứng giữ 3.381 và điểm liên kết 13. Đây là tìm kiếm có giới hạn trên các phương án đã thử.

## Vòng tròn tái lập

Engine `4.1.0-live.2`, profile `reference-v41`, AI `contextual` hai phe, F₀ = 150, r = 25%, k = 7/15, build trống. Dữ liệu dùng SHA-256 `a9c47f5c3dd68aafa2286ba4f59784ee7de642351a99a3971a126ad14b60dbc1`. Mỗi cấu hình chạy 15 cặp × 1.000 trận, 500 seed đối xứng mỗi cặp, seed gốc 1000. Bảng là kết quả của các đội đã chạy trong mô hình.

| Hạng | Đội theo cấu hình toàn Pokédex | Điểm | Thắng / 5.000 | Điểm của đội chuẩn cùng tên |
|---|---|---:|---:|---:|
| 1 | Tam Long Paldea | 14.979 | 4.993 | 14.961 |
| 2 | Vương Giả Galar | 11.982 | 3.994 | 11.985 |
| 3 | Tam Long Unova | 9.021 | 3.007 | 9.030 |
| 4 | Arceus + Mesprit + Ho-Oh | 6.018 | 2.006 | 6.024 |
| 5 | Zygarde + Zygarde Flare + Deoxys | 3.000 | 1.000 | 3.000 với Archaludon thay Deoxys |
| 6 | Mega Necrozma + Nhật thực + Nguyệt thực | 0 | 0 | 0 |

Không có trận chạm giới hạn hành động. Trung bình 5,0378 hành động/trận ở tập toàn Pokédex và 5,0156 ở tập cố định. Kết quả Necrozma mô tả hai tập đội trên với bộ cơ chế và build đã ghi. Dữ liệu hiện tại chưa cô lập đóng góp từng cá thể hay công thức Bền/Nộ trong game. [Kết quả, ma trận và đoạn trace toàn Pokédex](benchmark-dex.json) · [Sáu đội cố định](benchmark-fixed.json)

Trong hai cặp cố định được kiểm tra thêm qua `collectOpening`, Galar có lượt đầu ở 1.000/1.000 trận trước Arceus và 1.000/1.000 trước Paldea. Cả ba thành viên Galar đều hành động trước lượt đầu của đối thủ ở 1.000 trận trước Arceus và 0 trận trước Paldea. Không có trận dọn sạch đối thủ ngay hành động đầu trong hai cặp này. Đây là quan sát trên mẫu seed của mô hình và dùng để đối chiếu định tính với thông tin người dùng.

```bash
node tools/phase2-benchmark.mjs
node tools/phase2-benchmark.mjs --fixed
node tools/live-benchmark-perf.mjs --counts 1000,10000 --workers 4
```

## Kiểm thử và tốc độ

- Node **122/122**, Python **8/8**, checkpoint Alpha 2 **20/20** và hồi quy lịch sử **27.000 trận** đạt. Ma trận 68 mã v3.6 vẫn khớp dữ liệu lưu trữ. Kiểm tra bảng roster Phase 2 và TypeScript đạt.
- Benchmark CLI toàn Pokédex thực thi 15.000 trận trong **4,617 giây**, khoảng **3.249 trận/giây**, RSS đỉnh của tiến trình **190 MiB**. Lượt benchmark sáu đội cố định chạy **6,122 giây**, khoảng **2.450 trận/giây**. Chromium với hai worker, có dừng/tiếp tục, đạt **4.152 trận/giây** ở `/` và **4.012 trận/giây** ở `/pokemon/`. Kết quả phụ thuộc máy, tải và đối thủ.
- Static export và Playwright Chromium đạt cho `/` và `/pokemon/`. Kiểm tra khóa đội, benchmark 15.000 trận có tải lại, giải tùy chỉnh có đạo cụ, replay, mobile, nhập replay v1.8, chuyển về một worker và kết quả một/nhiều worker.
- Đo 10.000 trận trên Node 24 bằng luồng worker. Một worker đạt **3.102 trận/giây**, bốn worker đạt **4.647 trận/giây**, một worker có trace đạt **2.014 trận/giây**. Kết quả đối đầu khớp cả ba chế độ. RSS đỉnh của tiến trình thử nghiệm lũy kế **421 MiB**. Ở lần đo 1.000 trận, ba cấu hình lần lượt đạt 1.547, 1.596 và 1.289 trận/giây.

## Tệp thay đổi

- `apps/web/app/research/unified/` gồm engine, config, stats, trang bị, mô phỏng, benchmark, AI và tìm đội. `apps/web/app/` gồm lớp dữ liệu Live, IndexedDB, mô phỏng, replay và giao diện đội/giải.
- `tests/equipment.mjs`, `tests/live-benchmark.mjs`, `tests/browser.cjs` gồm bằng chứng mechanic, determinism, checkpoint, một/nhiều worker, desktop/mobile và giải tùy chỉnh. `.github/workflows/checks.yml` chạy lại test mới và ma trận.
- `tools/phase2-coverage.mjs`, `tools/phase2-benchmark.mjs`, `tools/live-benchmark-perf.mjs` sinh coverage, trace, hai vòng tròn và đo hiệu năng. `reports/combat-phase2/` lưu kết quả của lần chạy. Git liệt kê đầy đủ thay đổi bằng `git diff --name-only d9af4d9..HEAD`.
