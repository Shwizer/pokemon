# Oracle Lua của game

Các script này chạy hàm chiến đấu thật của client game (gói Lua `lua2024072600_SF`, bản 2024-09-14) để sinh fixture đối chiếu `data/game/2024-09-14/damage-parity.json`. Test `tests/game-parity.mjs` dùng fixture đó, nên chạy test không cần mã game.

Repo không chứa mã Lua, APK hay OBB của game. Muốn sinh lại fixture, bạn cần tự giải nén gói Lua từ OBB của mình.

## Yêu cầu

- `lua5.3`, `faketime`, `setarch`.
- `GAME_LUA_ROOT`: thư mục chứa `lua/` (có `lua/requireInMemory.lua`, `lua/fight/`, `lua/config/`).

`run.sh` cố định địa chỉ bộ nhớ (`setarch -R`) và thời gian (`faketime`). Thiếu một trong hai, thứ tự `pairs()` và băm chuỗi của Lua thay đổi, nên cùng seed vẫn cho kết quả khác.

## Sinh lại fixture

```bash
mkdir -p /tmp/parity
```

```bash
node tools/game-oracle/export-cases.mjs /tmp/parity
```

```bash
GAME_LUA_ROOT=/đường/dẫn/giải/nén tools/game-oracle/run.sh tools/game-oracle/parity-cases.lua /tmp/parity/cases.tsv 2>/dev/null | grep -P '^\d+\t' > /tmp/parity/oracle.tsv
```

```bash
node tools/game-oracle/build-fixture.mjs /tmp/parity
```

## Phạm vi

- `export-cases.mjs` tạo các trường hợp cần đối chiếu. Mỗi trường hợp là một thành phần sát thương lấy từ game, của kỹ năng ghép tốt hoặc khá, đánh vào từng hồ sơ có dữ liệu game. Chỉ số và hệ là chỉ số khởi tạo của engine.
- `parity-cases.lua` gọi `countDamageValue` (nền × P7) và `Pet:getReinforce` (khắc hệ × tỉ lệ khắc chế) với cấp kỹ năng 50.
- Điều kiện đối chiếu: không bạo kích, không dao động, đầy máu, MP 0, không buff. Bạo kích, dao động, Nộ, thanh hành động và hiệu ứng ngoài sát thương chưa có trong fixture.
- `dump-chart.lua` in bảng ElementReinforceList. Bảng hệ đơn của repo đã được đối chiếu với bảng này và khớp hoàn toàn.
- `boot.lua` thay `randInt` bằng cùng công thức LCG của game nhưng có seed cố định qua `ORACLE_SEED`.

## Thứ tự lượt

```bash
mkdir -p /tmp/schedule
```

```bash
node tools/game-oracle/export-schedule.mjs /tmp/schedule
```

```bash
GAME_LUA_ROOT=/đường/dẫn/giải/nén tools/game-oracle/run.sh tools/game-oracle/schedule-cases.lua /tmp/schedule/schedule-cases.tsv 60 2>/dev/null | awk -F'\t' 'NF==3' > /tmp/schedule/schedule-oracle.tsv
```

```bash
node tools/game-oracle/build-schedule-fixture.mjs /tmp/schedule
```

`schedule-cases.lua` dựng một trận PvP thật (`Battle:init`, `defenderJoin`) với 6 pet không kỹ năng, gọi `getNextAction`/`doAction` và ghi vị trí cùng thời điểm hành động. Thay đổi giữa trận đặt `petAttr[Speed]` hoặc cộng `fightAttr[AP]` rồi gọi `Pet:setTime`, giống `changeAttr` của game. Fixture: `data/game/2024-09-14/schedule-parity.json`, test: `tests/game-schedule.mjs`.
