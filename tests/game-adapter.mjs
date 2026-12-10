import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BASE_STATS, DISPLAY_UNIT, battleStats, gameBattle, gameEligibility, gameUnit, runGameBatch, runGameBattle } from "../apps/web/app/research/game/adapter.ts";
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

test("91/91 hồ sơ chạy được; pet có trong game giữ Hit/Dodge/CritX/Tness, hệ, AI, kỹ năng của fixture; chỉ số chính = gốc × U", () => {
  assert.deepEqual(catalog.profiles.filter(p => gameEligibility(p)).map(p => p.id), []);
  let checked = 0, calibrated = 0;
  for (const [key, [attrs, skills]] of Object.entries(parity.pets)) {
    const unit = gameUnit(by(key)), fixture = attrs.split(",").map(Number);
    assert.equal(unit.source, "game");
    assert.deepEqual(unit.spec.attrs.slice(7, 14), fixture.slice(6, 13), key);
    assert.deepEqual(unit.spec.attrs.slice(1, 7), BASE_STATS.map(s => Math.round(by(key).stats[s] * DISPLAY_UNIT[s])), key);
    assert.deepEqual(unit.spec.skills.map(s => s[0]), skills.split(",").filter(Boolean).map(Number), key);
    if (BASE_STATS.every((_, i) => Math.abs(unit.spec.attrs[i + 1] / fixture[i] - 1) <= 0.015)) calibrated++;
    checked++;
  }
  assert.equal(checked, 90);
  // U được khớp trên nhóm này (báo cáo: 37 hồ sơ); PetConfig 2024 của các hồ sơ còn lại lệch với hồ sơ v1.9.
  assert.equal(calibrated, 37);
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

// Thứ tự hành động phụ thuộc chỉ số; dò seed (thời điểm trận) 1–40 và lấy kịch bản đầu tiên thỏa điều kiện.
function scenario(make) {
  for (let time = 1; time <= 40; time++) { const found = make(time); if (found) return found; }
  assert.fail("không tìm thấy kịch bản trong seed 1–40");
}

test("Archaludon: Cheer cho Giáp nặng (tối đa 25% HP mỗi đòn) cho đồng minh Rồng và khiêu khích; Firm Growth khi đồng minh Rồng tới lượt", () => {
  const { battle, arch, log, c, hit } = scenario(time => {
    const run = drive(["archaludon", "miraidon", "koraidon"], ["zamazenta", "zacian", "arceus"], [S.cheer], 8, time);
    const c = run.log.findIndex(l => l.actor === run.arch);
    if (c < 0 || run.log[c].skill !== S.cheer) return null;
    const next = run.log.findIndex((l, j) => j > c && l.actor === run.arch);
    const window = run.log.slice(c + 1, next < 0 ? undefined : next);
    const hit = window.find(l => run.battle.defender.includes(l.actor) && l.loss[0] > 0);
    const miraTurn = window.some(l => l.actor === run.battle.attacker[1]);
    return hit && miraTurn ? { ...run, c, hit } : null;
  });
  const castBuffs = log[c].results.filter(r => r.changeId % 1e8 === 8000000 + B.heavy).map(r => r.targetId);
  assert.equal(castBuffs.length, 3, "Giáp nặng cho 3 con hệ Rồng");
  assert.ok(log[c].results.some(r => r.targetId === arch.toNumber() && r.changeId % 1e8 === 8000000 + B.spotlight), "khiêu khích lên chính Archaludon");
  const mira = battle.attacker[1];
  assert.ok(arch.bufferList.some(rv => rv.effect.id === B.growthCrit), "Miraidon (Rồng) tới lượt → Archaludon +CRIT");
  // Charge: địch đánh Archaludon mất máu trước lượt kế của nó → đồng minh Rồng +20% CRIT mỗi thành phần.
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
  const { battle, pets, log, swipe, hit } = scenario(time => {
    const run = drive(["archaludon", "miraidon", "koraidon"], ["mega-necrozma", "necrozma-sun", "necrozma-moon"], [S.swipe], 12, time);
    const swipe = run.log.findIndex(l => l.actor === run.arch && l.skill === S.swipe);
    const hit = swipe < 0 ? -1 : run.log.findIndex((l, j) => j > swipe && run.pets.indexOf(l.actor) >= 3 && l.loss[0] > 0);
    return hit > swipe && swipe >= 0 ? { ...run, swipe, hit } : null;
  });
  assert.ok(swipe >= 0 && hit > swipe, "có đòn địch trúng Archaludon sau Swipe");
  const attacker = pets.indexOf(log[hit].actor);
  const reflect = log[hit].results.filter(r => r.targetId === log[hit].actor.toNumber() && r.changeId === changeIdHP).map(r => -r.changeValue);
  assert.ok(reflect.length >= 1);
  // Đòn lan có thể kích phản đòn khác (kit game của đồng minh); phản đòn của Archaludon là một trong các Result HP lên kẻ đánh.
  assert.ok(reflect.includes(Math.floor(log[hit].loss[0] * 0.6 * (log[hit].actor.damageDerate[62] ?? 1))), "phản 60% máu mất: " + reflect.join(","));
  assert.equal(reflect.reduce((a, b) => a + b, 0), log[hit].loss[attacker], "tổng phản đòn = máu kẻ đánh mất");
  assert.ok(attacker >= 3);
  assert.ok(battle.isEnd() || log.length === 12);
});

test("Archaludon: Flash Cannon tự mất máu bằng sát thương gây ra, buff +100% sát thương cho đồng minh Rồng; buff hết khi Rồng cùng phe tung chiêu sát thương", () => {
  const { battle, loss, allies } = scenario(time => {
    const { battle } = gameBattle(["archaludon", "miraidon", "koraidon"].map(by), ["white-kyurem", "black-kyurem", "unova-kyurem"].map(by), time);
    const arch = battle.attacker[0], pets = [...battle.attacker, ...battle.defender];
    arch.fightAttr[2] = 1000;
    for (let n = 0; n < 30 && battle.getNextAction(); n++) {
      const actor = battle.actorList[0], before = pets.map(p => p.fightAttr[1]);
      battle.doAction(actor === arch ? S.flash : 0);
      if (actor !== arch) continue;
      if (battle.action.skillId !== S.flash) return null;
      const loss = pets.map((p, i) => before[i] - p.fightAttr[1]);
      const allies = battle.attacker.slice(1).filter(p => p.isAlive());
      return loss.slice(3).some(x => x > 0) && allies.length ? { battle, loss, allies } : null;
    }
    return null;
  });
  const dealt = loss.slice(3).reduce((a, b) => a + b, 0);
  assert.ok(dealt > 0);
  assert.equal(loss[0], dealt);
  for (const p of allies) assert.equal(p.bufferList.filter(rv => rv.effect.id === B.flash).length, 1);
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

test("Đột phá k: số nguyên dương theo từng chỉ số, chỉ số vào trận = round(gốc × k × U); giá trị sai thì báo lỗi", () => {
  for (const id of ["zacian", "archaludon"]) {
    const base = gameUnit(by(id)).spec.attrs, grown = gameUnit(by(id), { speed: 2, crit: 3 }).spec.attrs;
    assert.equal(grown[6], Math.round(by(id).stats.speed * 2 * DISPLAY_UNIT.speed));
    assert.equal(grown[3], Math.round(by(id).stats.crit * 3 * DISPLAY_UNIT.crit));
    for (const i of [1, 2, 4, 5, 7, 8, 9, 10, 11, 12]) assert.equal(grown[i], base[i], `${id} attr ${i}`);
  }
  assert.equal(battleStats({ id: "x", stats: { hp: 1, dam: 1, crit: 1, def: 1, arm: 1, speed: 100 } }, { speed: 1 }).speed, 5591);
  for (const bad of [{ speed: 0 }, { speed: 1.5 }, { speed: -1 }, { luck: 2 }, { hp: 101 }]) assert.throws(() => gameUnit(by("zacian"), bad), JSON.stringify(bad));
  const request = { left: ["zacian"], right: ["koraidon"], count: 3, seed: 1, scale: 1, strategy: "balanced", mode: "diagnostic", engine: "game-core" };
  const one = runGameBatch(catalog.profiles, "2.0", request, () => {});
  const k2 = runGameBatch(catalog.profiles, "2.0", { ...request, breakthrough: { zacian: { speed: 2 } } }, () => {});
  assert.ok(one.assumptions.includes("Đột phá k = 1 cho mọi chỉ số."));
  assert.ok(k2.assumptions.some(a => a.startsWith("Đột phá k: ") && a.includes("SPEED×2")));
  assert.throws(() => runGameBatch(catalog.profiles, "2.0", { ...request, breakthrough: { zacian: { hp: 0 } } }, () => {}));
  assert.throws(() => runGameBatch(catalog.profiles, "2.0", { ...request, breakthrough: { "khong-co": { hp: 2 } } }, () => {}));
});
