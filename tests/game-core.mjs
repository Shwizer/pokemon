import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { KitIndex } from "../apps/web/app/research/game/kit.ts";
import { parseSkills, petSpec, traceBattle } from "../apps/web/app/research/game/trace.ts";
import { GAME_GEAR } from "../apps/web/app/research/game/gear.ts";
import { PRO_SKILLS } from "../apps/web/app/research/game/pros.ts";

// Fixture sinh bằng tools/game-oracle/battle-trace.lua (mã trận thật của game, Lua 2024-09-14): vết nguyên trận
// gồm mọi Result và trạng thái 6 con sau từng hành động. Lõi TS phải cho cùng vết với cùng thời điểm trận (seed).
const dir = new URL("../data/game/2024-09-14/", import.meta.url);
const fixture = JSON.parse(readFileSync(new URL("battle-parity.json", dir)));
const kit = new KitIndex(JSON.parse(readFileSync(new URL("battle-kit.json", dir))));
const hash = lines => createHash("sha256").update(lines.join("\n")).digest("hex").slice(0, 16);
const spec = key => { const [a, s, id] = fixture.pets[key]; return petSpec(a.split(",").map(Number), s.split(",").filter(Boolean).map(Number), 50, id); };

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

// Cùng oracle, pet có Cộng hưởng mang kỹ năng chung Resonant Power 900001 (máy chủ gắn, không có trong PetSkillList của client).
test("Resonant Power: lõi TS cho vết giống game (400 trận 3v3 có pet Cộng hưởng)", () => {
  const res = JSON.parse(readFileSync(new URL("resonance-parity.json", dir)));
  assert.equal(res.schema, "game-battle-parity/1");
  assert.equal(res.rows.length, 400);
  const rspec = key => { const [a, s, id] = res.pets[key]; return petSpec(a.split(",").map(Number), s.split(",").filter(Boolean).map(Number), 50, id); };
  assert.ok(Object.values(res.pets).filter(([, s]) => s.split(",").includes("900001")).length >= 30);
  let full = 0, prefix = 0;
  const bad = [];
  for (const [keys, time, count, digest, k, prefixDigest] of res.rows) {
    const { lines } = traceBattle(kit, { time, pets: keys.split("|").map(rspec) });
    if (k === undefined) {
      if (lines.length === count && hash(lines) === digest) full++; else bad.push(keys);
    } else if (hash(lines.slice(0, k)) === prefixDigest) prefix++; else bad.push(keys);
  }
  assert.deepEqual(bad, []);
  assert.ok(full >= 390, `chỉ ${full} trận khớp hoàn toàn`);
  assert.equal(full + prefix, res.rows.length);
});

// Cùng oracle, pet mang kỹ năng trận của đạo cụ GAME_GEAR (export-battles.mjs --gear).
test("đối chiếu nguyên trận có kỹ năng đạo cụ của game (GAME_GEAR) với mã Lua của game: 400 trận", () => {
  const res = JSON.parse(readFileSync(new URL("gear-parity.json", dir)));
  assert.equal(res.schema, "game-battle-parity/1");
  assert.equal(res.rows.length, 400);
  const rspec = key => { const [a, s, id] = res.pets[key]; return petSpec(a.split(",").map(Number), s.split(",").filter(Boolean).map(Number), 50, id); };
  const items = new Set(Object.values(GAME_GEAR).flatMap(x => x.battle));
  assert.ok(Object.values(res.pets).filter(([, s]) => s.split(",").some(id => items.has(Number(id)))).length >= 60);
  let full = 0, prefix = 0;
  const bad = [];
  for (const [keys, time, count, digest, k, prefixDigest] of res.rows) {
    const { lines } = traceBattle(kit, { time, pets: keys.split("|").map(rspec) });
    if (k === undefined) {
      if (lines.length === count && hash(lines) === digest) full++; else bad.push(keys);
    } else if (hash(lines.slice(0, k)) === prefixDigest) prefix++; else bad.push(keys);
  }
  assert.deepEqual(bad, []);
  assert.ok(full >= 390, `chỉ ${full} trận khớp hoàn toàn`);
  assert.equal(full + prefix, res.rows.length);
});

// Cùng oracle, pet mang Pro của hồ sơ bằng kỹ năng PRO cấp 1 (export-battles.mjs --pro); 1/4 số trận có đội Pro liên kết.
test("đối chiếu nguyên trận có Pro của hồ sơ với mã Lua của game: 400 trận, đủ mọi PRO đã ghép", () => {
  const res = JSON.parse(readFileSync(new URL("pro-parity.json", dir)));
  assert.equal(res.schema, "game-battle-parity/1");
  assert.equal(res.rows.length, 400);
  const rspec = key => { const [a, s, id] = res.pets[key]; return petSpec(a.split(",").map(Number), parseSkills(s), 50, id); };
  const used = new Set(res.rows.flatMap(([keys]) => keys.split("|").flatMap(k => rspec(k).skills.filter(([, lv]) => lv === 1).map(([id]) => id))));
  assert.deepEqual([...new Set(Object.values(PRO_SKILLS))].filter(id => !used.has(id)), []);
  let full = 0, prefix = 0;
  const bad = [];
  for (const [keys, time, count, digest, k, prefixDigest] of res.rows) {
    const { lines } = traceBattle(kit, { time, pets: keys.split("|").map(rspec) });
    if (k === undefined) {
      if (lines.length === count && hash(lines) === digest) full++; else bad.push(keys);
    } else if (hash(lines.slice(0, k)) === prefixDigest) prefix++; else bad.push(keys);
  }
  assert.deepEqual(bad, []);
  assert.ok(full >= 390, `chỉ ${full} trận khớp hoàn toàn`);
  assert.equal(full + prefix, res.rows.length);
});
