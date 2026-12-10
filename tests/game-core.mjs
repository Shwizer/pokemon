import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { KitIndex } from "../apps/web/app/research/game/kit.ts";
import { petSpec, traceBattle } from "../apps/web/app/research/game/trace.ts";

// Fixture sinh bằng tools/game-oracle/battle-trace.lua (mã trận thật của game, Lua 2024-09-14): vết nguyên trận
// gồm mọi Result và trạng thái 6 con sau từng hành động. Lõi TS phải cho cùng vết với cùng thời điểm trận (seed).
const dir = new URL("../data/game/2024-09-14/", import.meta.url);
const fixture = JSON.parse(readFileSync(new URL("battle-parity.json", dir)));
const kit = new KitIndex(JSON.parse(readFileSync(new URL("battle-kit.json", dir))));
const hash = lines => createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 16);
const spec = key => { const [a, s] = fixture.pets[key]; return petSpec(a.split(",").map(Number), s.split(",").filter(Boolean).map(Number)); };

test("lõi trận TS cho vết nguyên trận giống game (2000 trận 3v3, AI game, seed theo thời điểm trận)", () => {
  assert.equal(fixture.schema, "game-battle-parity/1");
  assert.ok(fixture.rows.length >= 2000);
  let full = 0, prefix = 0;
  const bad = [];
  for (const [keys, time, count, digest, k, prefixDigest] of fixture.rows) {
    const { lines } = traceBattle(kit, { time, pets: keys.split("|").map(spec) });
    if (k === undefined) {
      if (lines.length === count && hash(lines) === digest) full++; else bad.push(keys);
    } else if (hash(lines.slice(0, k)) === prefixDigest) prefix++; else bad.push(keys);
  }
  assert.deepEqual(bad, []);
  assert.ok(full >= 1950, `chỉ ${full} trận khớp hoàn toàn`);
  assert.equal(full + prefix, fixture.rows.length);
});

test("trận kết thúc và có người thắng; kỹ năng chủ động của game được dùng rộng", () => {
  const cast = new Set();
  let ended = 0;
  for (const [keys, time] of fixture.rows.slice(0, 300)) {
    const { lines, battle } = traceBattle(kit, { time, pets: keys.split("|").map(spec) });
    if (battle.isEnd()) ended++;
    for (const l of lines) if (l.startsWith("D ")) cast.add(l.slice(2));
  }
  assert.equal(ended, 300);
  assert.ok(cast.size >= 200, `chỉ ${cast.size} kỹ năng`);
});
