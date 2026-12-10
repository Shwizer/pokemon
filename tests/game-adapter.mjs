import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { gameBattle, gameEligibility, gameUnit, runGameBatch, runGameBattle } from "../apps/web/app/research/game/adapter.ts";
import { Result, Skill, changeIdHP } from "../apps/web/app/research/game/core.ts";

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const catalog = read("../apps/web/public/catalog/2.0.json");
const parity = read("../data/game/2024-09-14/battle-parity.json");
const by = id => catalog.profiles.find(p => p.id === id);
const S = { shot: 970001, cheer: 970002, swipe: 970003, flash: 970004, depletion: 970005, carrier: 970099 };
const B = { heavy: 690001, spotlight: 690002, swipeDamage: 690003, flash: 690005, chargeCrit: 690006, staticCollector: 690008, growthCrit: 690011 };

// Chạy trận, ép kỹ năng của Archaludon (phe trái, ô 1) theo kế hoạch; ghi HP của 6 con trước/sau mỗi hành động.
function drive(left, right, plan, steps = 20, time = 7) {
  const { battle, keys } = gameBattle(left.map(by), right.map(by), time);
  const pets = [...battle.attacker, ...battle.defender], arch = battle.attacker[0];
  const log = [];
  let k = 0;
  for (let n = 0; n < steps && battle.getNextAction(); n++) {
    const actor = battle.actorList[0];
    const before = pets.map(p => p.fightAttr[1]);
    battle.doAction(actor === arch ? plan[k++] ?? 0 : 0);
    log.push({ actor, skill: battle.action.skillId, loss: pets.map((p, i) => before[i] - p.fightAttr[1]), results: [...battle.action.resultGroup.values()].flat() });
  }
  return { battle, arch, pets, log, keys };
}

test("91/91 hồ sơ chạy được trong lõi game; pet có trong game dùng đúng đặc tả của fixture đối chiếu", () => {
  assert.deepEqual(catalog.profiles.filter(p => gameEligibility(p)).map(p => p.id), []);
  let checked = 0;
  for (const [key, [attrs, skills]] of Object.entries(parity.pets)) {
    const unit = gameUnit(by(key));
    assert.equal(unit.source, "game");
    assert.deepEqual(unit.spec.attrs.slice(1, 14), attrs.split(",").map(Number), key);
    assert.deepEqual(unit.spec.skills.map(s => s[0]), skills.split(",").filter(Boolean).map(Number), key);
    checked++;
  }
  assert.equal(checked, 90);
  assert.equal(gameUnit(by("archaludon")).source, "repo");
});

test("đội trộn: 600 trận ngẫu nhiên có Archaludon kết thúc, không lỗi, HP luôn là số hữu hạn", () => {
  let x = 99, ended = 0;
  const rnd = n => { x = (Math.imul(x, 1103515245) + 12345) >>> 0; return (x >>> 8) % n; };
  const others = catalog.profiles.filter(p => p.id !== "archaludon");
  for (let i = 0; i < 600; i++) {
    const pick = [];
    while (pick.length < 5) { const p = others[rnd(others.length)]; if (!pick.includes(p)) pick.push(p); }
    pick.splice(rnd(6), 0, by("archaludon"));
    const { battle, actions } = runGameBattle(pick.slice(0, 3), pick.slice(3), rnd(100000));
    for (const p of [...battle.attacker, ...battle.defender]) assert.ok(Number.isFinite(p.fightAttr[1]) && Number.isFinite(p.fightAttr[2]));
    assert.ok(actions > 0);
    if (battle.isEnd()) ended++;
  }
  assert.equal(ended, 600);
});

test("Archaludon: Cheer cho Giáp nặng (tối đa 25% HP mỗi đòn) cho đồng minh Rồng và khiêu khích; Firm Growth khi đồng minh Rồng tới lượt", () => {
  const { battle, arch, log } = drive(["archaludon", "miraidon", "koraidon"], ["zamazenta", "zacian", "arceus"], [S.cheer], 3);
  assert.equal(log[0].skill, S.cheer);
  const castBuffs = log[0].results.filter(r => r.changeId % 1e8 === 8000000 + B.heavy).map(r => r.targetId);
  assert.equal(castBuffs.length, 3, "Giáp nặng cho 3 con hệ Rồng");
  assert.ok(arch.bufferList.some(rv => rv.effect.id === B.spotlight));
  const mira = battle.attacker[1];
  assert.ok(arch.bufferList.some(rv => rv.effect.id === B.growthCrit), "Miraidon (Rồng) tới lượt → Archaludon +CRIT");
  // Charge: địch đánh Archaludon mất máu trước lượt kế của nó → đồng minh Rồng +20% CRIT mỗi thành phần.
  const hit = log.find(l => battle.defender.includes(l.actor) && l.loss[0] > 0);
  assert.ok(hit, "có đòn địch trúng Archaludon trong cửa sổ Charge");
  const stacks = mira.bufferList.filter(rv => rv.effect.id === B.chargeCrit).length;
  assert.ok(stacks >= 1);
  assert.equal(arch.bufferList.filter(rv => rv.effect.id === B.chargeCrit).length, stacks);
  // Giới hạn sát thương của Giáp nặng (LifeProtection của game, EffectParameter7 = phần trăm).
  battle.applyBuff(arch, mira, B.heavy, new Skill(battle, S.carrier, 50, arch));
  const hp = mira.fightAttr[1], list = [];
  mira.changeHPResult(new Result(mira.toNumber(), changeIdHP, -1e9), list);
  // Game lấy phần nguyên của số âm (Math.floor), nên máu mất làm tròn lên.
  assert.equal(hp - mira.fightAttr[1], Math.ceil(0.25 * mira.petAttr[1]));
});

test("Archaludon: Depletion cho hành động liền sau và giữ hồi chiêu của chính nó; Static Collector tối đa 6 tầng", () => {
  const { battle, arch, log } = drive(["archaludon", "miraidon", "koraidon"], ["zamazenta", "zacian", "arceus"], [S.depletion, S.shot], 4);
  const i = log.findIndex(l => l.actor === arch && l.skill === S.depletion);
  assert.ok(i >= 0);
  assert.equal(log[i + 1].actor, arch, "hành động ngay sau Depletion vẫn là Archaludon");
  assert.notEqual(log[i + 1].skill, S.depletion);
  assert.ok(arch.bufferList.some(rv => rv.effect.id === B.staticCollector), "Archaludon đánh trúng → Static Collector");
  const carrier = new Skill(battle, S.carrier, 50, arch);
  for (let n = 0; n < 8; n++) battle.applyBuff(arch, arch, B.staticCollector, carrier);
  assert.equal(arch.bufferList.filter(rv => rv.effect.id === B.staticCollector).length, 6);
  assert.equal(arch.petAttr[10], arch.petAttrBase[10] + 600);
});

test("Archaludon: Swipe phản 60% máu đã mất về kẻ đánh", () => {
  const { battle, arch, pets, log } = drive(["archaludon", "miraidon", "koraidon"], ["zacian", "zamazenta", "eternatus"], [S.swipe], 12, 1);
  const swipe = log.findIndex(l => l.actor === arch && l.skill === S.swipe);
  const hit = log.findIndex((l, j) => j > swipe && pets.indexOf(l.actor) >= 3 && l.loss[0] > 0);
  assert.ok(swipe >= 0 && hit > swipe, "có đòn địch trúng Archaludon sau Swipe");
  const attacker = pets.indexOf(log[hit].actor);
  const reflect = log[hit].results.filter(r => r.targetId === log[hit].actor.toNumber() && r.changeId === changeIdHP).map(r => -r.changeValue);
  assert.ok(reflect.length >= 1);
  assert.equal(reflect.at(-1), Math.floor(log[hit].loss[0] * 0.6 * (log[hit].actor.damageDerate[62] ?? 1)), "phản 60% máu mất");
  assert.ok(attacker >= 3);
  assert.ok(battle.isEnd() || log.length === 12);
});

test("Archaludon: Flash Cannon tự mất máu bằng sát thương gây ra, buff +100% sát thương cho đồng minh Rồng; buff hết khi Rồng cùng phe tung chiêu sát thương", () => {
  const { battle, keys } = gameBattle(["archaludon", "miraidon", "koraidon"].map(by), ["white-kyurem", "black-kyurem", "unova-kyurem"].map(by), 1);
  const arch = battle.attacker[0], pets = [...battle.attacker, ...battle.defender];
  arch.fightAttr[2] = 1000;
  let flashed = false;
  for (let n = 0; n < 30 && battle.getNextAction() && !flashed; n++) {
    const actor = battle.actorList[0], before = pets.map(p => p.fightAttr[1]);
    battle.doAction(actor === arch ? S.flash : 0);
    const loss = pets.map((p, i) => before[i] - p.fightAttr[1]);
    if (actor === arch && battle.action.skillId === S.flash) {
      flashed = true;
      const dealt = loss.slice(3).reduce((a, b) => a + b, 0);
      assert.ok(dealt > 0);
      assert.equal(loss[0], dealt, keys.get(actor.toNumber()));
      const allies = battle.attacker.slice(1).filter(p => p.isAlive());
      assert.ok(allies.length > 0);
      for (const p of allies) assert.equal(p.bufferList.filter(rv => rv.effect.id === B.flash).length, 1);
    }
  }
  assert.ok(flashed);
  // Một con Rồng cùng phe tung chiêu sát thương (gọi trực tiếp điểm gắn sau khi tung chiêu) → buff Flash bị gỡ.
  const koraidon = battle.attacker[2], skill = koraidon.skillActive.find(s => s.config.SkillEffectType === 1);
  battle.hooks.beforeCast(koraidon, skill);
  battle.hooks.afterCast(koraidon, skill, []);
  for (const p of battle.attacker) assert.ok(!p.bufferList.some(rv => rv.effect.id === B.flash));
});

test("batch lõi game trả RunResult: tổng thắng đúng số trận, khoảng Wilson, nhật ký trận đầu", () => {
  const result = runGameBatch(catalog.profiles, catalog.version, { left: ["miraidon", "koraidon", "archaludon"], right: ["zacian", "zamazenta", "eternatus"],
    count: 20, seed: 3, scale: 1, strategy: "balanced", mode: "diagnostic" }, () => {});
  assert.equal(result.counts.left + result.counts.right + result.counts.draw, 20);
  assert.equal(result.counts.draw, 0);
  assert.ok(result.leftWinInterval[0] <= result.counts.left / 20 && result.counts.left / 20 <= result.leftWinInterval[1]);
  assert.ok(result.example.events.length > 0);
  assert.ok(result.example.events.some(e => e.targets.length > 0));
  assert.match(result.engineVersion, /^game-core-/);
});

test("Hệ số phát triển k nhân HP, DAM, CRIT, DEF, ARM; giữ Speed, Hit, Dodge, CritX, Tness; ngoài 1–100 thì báo lỗi", () => {
  for (const id of ["zacian", "archaludon"]) {
    const base = gameUnit(by(id)).spec.attrs, grown = gameUnit(by(id), 3).spec.attrs;
    for (const i of [1, 2, 3, 4, 5]) assert.equal(grown[i], Math.round(base[i] * 3), `${id} attr ${i}`);
    for (const i of [6, 7, 8, 9, 10, 11, 12]) assert.equal(grown[i], base[i], `${id} attr ${i}`);
  }
  assert.throws(() => gameUnit(by("zacian"), 0.5));
  assert.throws(() => gameUnit(by("zacian"), 101));
  const request = { left: ["zacian"], right: ["koraidon"], count: 3, seed: 1, scale: 1, strategy: "balanced", mode: "diagnostic", engine: "game-core" };
  const one = runGameBatch(catalog.profiles, "2.0", request, () => {});
  const k2 = runGameBatch(catalog.profiles, "2.0", { ...request, growth: 2 }, () => {});
  assert.ok(one.assumptions.some(a => a.startsWith("Chỉ số nền (k = 1)")));
  assert.ok(k2.assumptions.some(a => a.startsWith("Hệ số phát triển k = 2")));
  assert.throws(() => runGameBatch(catalog.profiles, "2.0", { ...request, growth: 0 }, () => {}));
});
