# Pokeland Legends Lab

Không gian nghiên cứu PvP tiếng Việt với Pokédex v1.8, tra cứu nguồn, kiểm toán, so sánh, Team Builder, mô phỏng nghiên cứu theo seed và Battle Replay.

## Chạy local

Cần Docker, Node 24 và uv với Python 3.12. Chạy từ thư mục gốc của repo.

```bash
bash scripts/setup-cloud.sh
bash scripts/start-cloud.sh
```

Mở web tại cổng 3000. API bind loopback cổng 8000, PostgreSQL loopback cổng 55432. Tiến trình web chạy foreground. Terminal khác có thể xác nhận dữ liệu truy cập được qua Next.js.

```bash
curl -fsS http://127.0.0.1:3000/api/health
```

Có cấu hình Docker Compose cho cả stack trong [DEPLOYMENT.md](DEPLOYMENT.md).

## Dữ liệu và mô phỏng

```bash
.venv/bin/python -m apps.api.database --dry-run
.venv/bin/python -m packages.combat_engine --left miraidon koraidon archaludon \
  --right black-kyurem white-kyurem unova-kyurem --seed 1000
.venv/bin/python -m packages.combat_engine.benchmark --count 100 --seed 1000
.venv/bin/python -m unittest discover -s tests -v
```

Pokédex có 92 mục nguồn. Trạng thái danh tính còn chờ đối chiếu ở một số mục. Trong Battle Simulator, chọn Research để chạy mô hình giới hạn và mở giả định của phiên bản. Strict sẽ chỉ ra dữ liệu còn thiếu. Tier List hiện hiển thị Unranked do chưa đủ bằng chứng chấm tier. Xếp hạng đội hình lịch sử lấy từ mục 19 của v1.8.

## Quản trị dữ liệu

Đặt `POKELAND_ADMIN_TOKEN` qua môi trường chạy API để mở thao tác duyệt. Trong trang Quản trị, nhập token, mở vấn đề và ghi lý do. API kiểm tra quyền và revision, rồi ghi bản ghi trước/sau trong một giao dịch. Token chỉ giữ trong bộ nhớ trang hiện tại. Chức năng quản trị hiện tập trung vào ghi chú kiểm toán và thay đổi trạng thái duyệt. Người dùng có thể xuất Markdown nguyên bản, JSON và CSV.

Xem [ARCHITECTURE.md](ARCHITECTURE.md), [PROJECT_STATUS.md](PROJECT_STATUS.md), [DATA_AUDIT.md](DATA_AUDIT.md) và [ENGINE_COVERAGE.md](ENGINE_COVERAGE.md).
