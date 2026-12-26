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

## Nguyên trận

```bash
mkdir -p /tmp/battle
```

```bash
node tools/game-oracle/export-battles.mjs --pets /tmp/battle/pets.txt
```

```bash
GAME_LUA_ROOT=/đường/dẫn/giải/nén tools/game-oracle/run.sh tools/game-oracle/export-kit.lua /tmp/battle/pets.txt 2>/dev/null | grep '^{' > /tmp/battle/kit.json
```

```bash
node tools/game-oracle/build-battle-kit.mjs /tmp/battle/kit.json
```

```bash
node tools/game-oracle/export-battles.mjs /tmp/battle/spec.txt 2000 777
```

```bash
GAME_LUA_ROOT=/đường/dẫn/giải/nén tools/game-oracle/run.sh tools/game-oracle/battle-trace.lua /tmp/battle/spec.txt 400 > /tmp/battle/lua.txt
```

```bash
node tools/game-oracle/build-battle-fixture.mjs /tmp/battle/spec.txt /tmp/battle/lua.txt
```

Đối chiếu Resonant Power (pet có Cộng hưởng trong catalog mang thêm kỹ năng chung 900001):

```bash
node tools/game-oracle/export-battles.mjs /tmp/battle/spec-res.txt 400 4242 --resonance
```

```bash
GAME_LUA_ROOT=/đường/dẫn/giải/nén tools/game-oracle/run.sh tools/game-oracle/battle-trace.lua /tmp/battle/spec-res.txt 400 > /tmp/battle/lua-res.txt
```

```bash
node tools/game-oracle/build-battle-fixture.mjs /tmp/battle/spec-res.txt /tmp/battle/lua-res.txt --resonance
```

Đối chiếu kỹ năng đạo cụ của game (hồ sơ thứ i mang kỹ năng trận của đạo cụ `GAME_GEAR` thứ i mod 12 và khuếch đại thứ i mod 4):

```bash
node tools/game-oracle/export-battles.mjs /tmp/battle/spec-gear.txt 400 5151 --gear
```

```bash
GAME_LUA_ROOT=/đường/dẫn/giải/nén tools/game-oracle/run.sh tools/game-oracle/battle-trace.lua /tmp/battle/spec-gear.txt 400 > /tmp/battle/lua-gear.txt
```

```bash
node tools/game-oracle/build-battle-fixture.mjs /tmp/battle/spec-gear.txt /tmp/battle/lua-gear.txt --gear
```

Đối chiếu Pro của hồ sơ (`pros.ts`, kỹ năng PRO cấp 1; một phần tư số trận có đội Pro liên kết):

```bash
node tools/game-oracle/export-battles.mjs /tmp/battle/spec-pro.txt 400 6161 --pro
```

```bash
GAME_LUA_ROOT=/đường/dẫn/giải/nén tools/game-oracle/run.sh tools/game-oracle/battle-trace.lua /tmp/battle/spec-pro.txt 400 > /tmp/battle/lua-pro.txt
```

```bash
node tools/game-oracle/build-battle-fixture.mjs /tmp/battle/spec-pro.txt /tmp/battle/lua-pro.txt --pro
```

Mỗi dòng `pet` của đặc tả có id PetConfig ở cột cuối. Bỏ trống thì id là 0 và hiệu ứng nhắm đích danh một con không chạy ở cả hai phía.

Chạy lại mã Lua có thể cho vết khác ở các trận đã ghi là khác thứ tự băm (game duyệt bảng theo địa chỉ bộ nhớ), nên `--check` trên vết mới có thể báo lệch ở các dòng đó dù lõi TS vẫn khớp phần đầu đã lưu.

`export-kit.lua` xuất số liệu kỹ năng, hiệu ứng, buff, bullet, AI của các pet người chơi, kèm các kỹ năng và buff mà chúng gọi tới (hỗn loạn, BeAttackingXBUFF), kỹ năng chung Resonant Power 900001/900002 mà máy chủ gắn cho pet Cộng hưởng kỹ năng đạo cụ của `GAME_GEAR` và PRO của `pros.ts` (không có trong PetSkillList của client). `build-battle-kit.mjs` đóng gói thành `data/game/2024-09-14/battle-kit.json` dạng cột. `battle-trace.lua` chạy trận PvP thật và in vết; `build-battle-fixture.mjs` chạy lõi TS (`apps/web/app/research/game/`) trên cùng đặc tả, dừng nếu có lệch không phải thứ tự băm, rồi ghi `data/game/2024-09-14/battle-parity.json` (với `--resonance`: `resonance-parity.json`; với `--gear`: `gear-parity.json`; với `--pro`: `pro-parity.json`). Thêm `--check` vào hai builder để chỉ kiểm tra tệp hiện có. Test: `tests/game-core.mjs`.

Thứ tự duyệt các bảng khoá bằng đối tượng trong game phụ thuộc bố cục bộ nhớ, tức cả đường dẫn script và `GAME_LUA_ROOT`. Chạy ở máy khác, khoảng 40 trận có đoạn sau nhóm đó khác đi; khi đó dựng lại fixture thay vì dùng `--check`. Các trận khớp hoàn toàn không đổi.
