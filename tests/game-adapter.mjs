import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BASE_STATS, DISPLAY_UNIT, battleStats, branchKit, gameBattle, gameCoverage, gameEligibility, gameKit, gameUnit, runGameBatch, runGameBattle } from "../apps/web/app/research/game/adapter.ts";
import { branchSlots } from "../apps/web/app/research/game/breakthrough.ts";
import { Result, Skill, changeIdHP } from "../apps/web/app/research/game/core.ts";
import { PRO_MISSING, PRO_SKILLS, PROFILE_PROS, profilePros } from "../apps/web/app/research/game/pros.ts";

const read = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const catalog = read("../apps/web/public/catalog/2.0.json");
const parity = read("../data/game/2024-09-14/battle-parity.json");
const by = id => catalog.profiles.find(p => p.id === id);
const S = { shot: 970001, cheer: 970002, swipe: 970003, flash: 970004, depletion: 970005, carrier: 970099 };
const B = { heavy: 690001, spotlight: 690002, swipeDamage: 690003, flash: 690005, chargeCrit: 690006, staticCollector: 690008, growthCrit: 690011 };

// Chạy trận, ép kỹ năng của Archaludon (phe trái, ô 1) theo kế hoạch; ghi HP của 6 con trước/sau mỗi hành động.
// Tắt Cộng hưởng để kiểm riêng cơ chế của Archaludon.
function drive(left, right, plan, steps = 20, time = 7) {
  const { battle, keys } = gameBattle(left.map(by), right.map(by), time, {}, {}, { resonance: false });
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

test("Đột phá k: một số nguyên dương cho mỗi con, áp cả 6 chỉ số; chỉ số vào trận = round(gốc × k × U); giá trị sai thì báo lỗi", () => {
  for (const id of ["zacian", "archaludon"]) {
    const base = gameUnit(by(id)).spec.attrs, grown = gameUnit(by(id), 3).spec.attrs;
    BASE_STATS.forEach((s, i) => assert.equal(grown[i + 1], Math.round(by(id).stats[s] * 3 * DISPLAY_UNIT[s]), `${id} ${s}`));
    for (const i of [7, 8, 9, 10, 11, 12]) assert.equal(grown[i], base[i], `${id} attr ${i}`);
  }
  assert.equal(battleStats({ id: "x", stats: { hp: 1, dam: 1, crit: 1, def: 1, arm: 1, speed: 100 } }).speed, 5591);
  assert.equal(DISPLAY_UNIT.dam, DISPLAY_UNIT.crit);
  assert.equal(DISPLAY_UNIT.def, DISPLAY_UNIT.arm);
  for (const bad of [0, 1.5, -1, 101]) assert.throws(() => gameUnit(by("zacian"), bad), String(bad));
  const request = { left: ["zacian"], right: ["koraidon"], count: 3, seed: 1, scale: 1, strategy: "balanced", mode: "diagnostic", engine: "game-core" };
  const one = runGameBatch(catalog.profiles, "2.0", request, () => {});
  const k2 = runGameBatch(catalog.profiles, "2.0", { ...request, breakthrough: { zacian: 2 } }, () => {});
  assert.ok(one.assumptions.includes("Đột phá k = 1 cho mọi con."));
  assert.ok(k2.assumptions.includes("Đột phá k: Zacian Vua Kiếm ×2."), k2.assumptions.join(" | "));
  assert.throws(() => runGameBatch(catalog.profiles, "2.0", { ...request, breakthrough: { zacian: 0 } }, () => {}));
  assert.throws(() => runGameBatch(catalog.profiles, "2.0", { ...request, breakthrough: { "khong-co": 2 } }, () => {}));
});

// Sát thương đòn đầu tiên của kỹ năng `skill` do con ở phe trái tung, cùng seed, có hoặc không có nhánh.
function firstHit(left, right, skill, seed, branches) {
  const { battle } = gameBattle([by(left)], [by(right)], seed, {}, branches);
  const me = battle.attacker[0], foe = battle.defender[0];
  for (let n = 0; n < 40 && battle.getNextAction(); n++) {
    const actor = battle.actorList[0], hp = foe.fightAttr[1];
    battle.doAction(0);
    if (actor === me && battle.action.skillId === skill) return hp - foe.fightAttr[1];
  }
  return undefined;
}

test("nhánh Đột phá: 109 nhánh Đặc tính/Skill 1–3/Nộ của 18 hồ sơ đều chạy được; kit chung không đổi", () => {
  const before = JSON.stringify(gameKit().kit.effects["7410"]);
  let branches = 0, applied = 0;
  for (const p of catalog.profiles.filter(p => p.breakthrough)) for (const slot of branchSlots(p)) for (const b of slot.choices) {
    const { plans } = branchKit([gameUnit(p)], { [p.id]: [b.id] });
    assert.equal(plans.length, 1);
    branches++; if (plans[0].applied.length) applied++;
    const r = runGameBattle([p], [by("source-25-39")], 1, 1000, undefined, {}, { [p.id]: [b.id] });
    assert.ok(r.actions > 0);
  }
  assert.equal(branches, 109);
  assert.equal(applied, 80);
  assert.equal(JSON.stringify(gameKit().kit.effects["7410"]), before);
});

test("nhánh Đột phá: uy lực nhân P3/P4 theo tỉ lệ nhánh/gốc; hệ, hồi chiêu đổi theo nhánh; gốc không sát thương thì thêm thành phần", () => {
  const sui = by("source-25-07");
  const { kit, plans } = branchKit([gameUnit(sui)], { [sui.id]: ["source-25-07-bt-2-2"] });
  const base = gameKit().effect(7410), eff = kit.effect(7410), r = 110 / 95;
  assert.ok(Math.abs(eff.EffectParameter3 - base.EffectParameter3 * r) < 1e-12);
  assert.ok(Math.abs(eff.EffectParameter4 - base.EffectParameter4 * r) < 1e-9);
  assert.ok(Math.abs(eff._lv1.EffectParameter4 - base._lv1.EffectParameter4 * r) < 1e-9);
  assert.equal(kit.skill(209812).Element, 18);
  assert.match(plans[0].applied.join(";"), /uy lực 95 → 110/);
  // Trong trận: cùng seed, đòn đầu của Tia Băng Cực Lạnh mạnh hơn đúng 110/95 (làm tròn).
  for (const seed of [0, 1, 3]) {
    const a = firstHit("source-25-07", "source-25-39", 209812, seed, {});
    const b = firstHit("source-25-07", "source-25-39", 209812, seed, { "source-25-07": ["source-25-07-bt-2-1"] });
    assert.ok(a > 0 && Math.abs(b / a - r) < 1e-3, `${seed}: ${a} → ${b}`);
  }
  const phero = by("source-25-58");
  const ice = branchKit([gameUnit(phero)], { [phero.id]: ["source-25-58-bt-1-1"] }).kit;
  const skill = ice.skill(221323);
  assert.equal(skill.Element, 16);
  assert.equal(skill.SkillCD, 0);
  assert.deepEqual(ice.effectGroup(skill.SkillEffectGroupID), [721323]);
  assert.equal(ice.effect(721323).EffectParameter3, 90 / 50);
  assert.equal(ice.effect(721323).EffectParameter4, 15 * 90);
  assert.equal(firstHit("source-25-58", "source-25-39", 221323, 0, {}), 0);
  assert.ok(firstHit("source-25-58", "source-25-39", 221323, 0, { "source-25-58": ["source-25-58-bt-1-1"] }) > 0);
});

test("nhánh Đột phá trong batch: ghi chú phần áp/chưa áp; nhánh sai, hai nhánh một ô, pet không trong trận hoặc chỉ có trong repo thì báo lỗi", () => {
  const request = { left: ["source-25-07"], right: ["source-25-39"], count: 3, seed: 1, scale: 1, strategy: "balanced", mode: "diagnostic", engine: "game-core" };
  const base = runGameBatch(catalog.profiles, "2.0", request, () => {});
  assert.ok(base.assumptions.includes("Không chọn nhánh Đột phá: kỹ năng game giữ nguyên."));
  const res = runGameBatch(catalog.profiles, "2.0", { ...request, branches: { "source-25-07": ["source-25-07-bt-1-1", "source-25-07-bt-4-2"] } }, () => {});
  const notes = res.assumptions.filter(a => /^Nhánh Đột phá .*kỹ năng game \d+\):/.test(a));
  assert.equal(notes.length, 2, res.assumptions.join(" | "));
  assert.match(notes[0], /Bão Tuyết P \(Skill 1, kỹ năng game 209813\): áp uy lực 55 → 80/);
  assert.match(notes[1], /thêm sát thương uy lực 90/);
  const bad = branches => assert.throws(() => runGameBatch(catalog.profiles, "2.0", { ...request, branches }, () => {}));
  bad({ "source-25-07": ["khong-co"] });
  bad({ "source-25-07": ["source-25-07-bt-1-1", "source-25-07-bt-1-2"] });
  bad({ "source-25-62": ["source-25-62-bt-1-1"] });
  bad({ "khong-co": [] });
  assert.throws(() => branchKit([gameUnit(by("archaludon"))], { archaludon: ["x"] }));
});

const fakeEffect = (source, element, p2 = 5, extra = {}) => ({ config: { EffectType: 1, EffectParameter2: p2, ...extra }, source, skill: { config: { Element: element } } });

test("Cộng hưởng theo game (Resonant Power 900001/900002): mỗi nguồn −500 Né/Kháng bạo và sát thương nhận ×1,5 trên pet địch không CH; pet CH miễn; tắt được", () => {
  const sui = by("source-25-07"), rai = by("source-25-61"), jira = by("source-25-39");
  assert.equal(sui.resonant, true); assert.equal(rai.resonant, true); assert.equal(jira.resonant, false);
  const mark = (p, id) => p.hasBuffId(id);
  const on = gameBattle([sui], [jira], 1), off = gameBattle([sui], [jira], 1, {}, {}, { resonance: false });
  const [s1, j1] = on.pets, [s0, j0] = off.pets;
  assert.ok(on.units[0].spec.skills.every(([id]) => id !== 900001), "không sửa spec gốc của đơn vị");
  assert.ok(mark(s1, 602373) && !mark(s1, 602374), "Suicune: có dấu Resonant Power");
  assert.ok(mark(j1, 602374), "Jirachi: dấu chưa có Resonant Power");
  assert.equal(j1.petAttr[8], j0.petAttr[8] - 500, "Né");
  assert.equal(j1.petAttr[10], j0.petAttr[10] - 500, "Kháng bạo");
  assert.equal(j1.damageDerate[62], 1.5);
  assert.equal(j0.damageDerate[62], 1);
  assert.equal(s1.damageDerate[62], 1, "pet CH không bị chính phe mình ảnh hưởng");
  assert.equal(s1.petAttr[10], s0.petAttr[10]);
  // Hai nguồn: nhân dồn ×1,5² và −1000; pet CH phe địch miễn.
  const two = gameBattle([sui, rai], [jira, by("source-25-19")], 1), twoOff = gameBattle([sui, rai], [jira, by("source-25-19")], 1, {}, {}, { resonance: false });
  assert.equal(two.pets[2].damageDerate[62], 2.25);
  assert.equal(two.pets[2].petAttr[10], twoOff.pets[2].petAttr[10] - 1000);
  assert.equal(two.pets[0].damageDerate[62], 1, "Suicune có CH: miễn Resonant Power của Lugia");
  assert.equal(two.pets[3].damageDerate[62], 1, "Lugia có CH: miễn");
  assert.ok(on.notes[0].startsWith("Cộng hưởng (kỹ năng game 900001)"));
  assert.equal(off.notes[0], "Cộng hưởng tắt.");
});

test("đạo cụ theo game (GAME_GEAR): kỹ năng đạo cụ của game trong trận, chỉ số phụ SkillType 6 cộng trước trận, AdSkill gắn kỹ năng đạo cụ", () => {
  const mira = by("miraidon"), zac = by("zacian"), corv = by("source-25-06");
  const opt = gear => ({ resonance: false, gear });
  const base = gameBattle([mira], [zac], 1, {}, {}, opt({}));
  const claw = gameBattle([mira], [zac], 1, {}, {}, opt({ "0:miraidon": { item: "ITEM-17", amplifier: "AMP-08" } }));
  const a0 = base.units[0].spec.attrs, a1 = claw.units[0].spec.attrs;
  // Chỉ số vào trận: chỉ kỹ năng chỉ số phụ 49003 (DAM, CRIT +16%).
  assert.equal(a1[2], Math.round(a0[2] * 1.16), "DAM +16%");
  assert.equal(a1[3], Math.round(a0[3] * 1.16), "CRIT +16%");
  assert.deepEqual([a1[1], a1[6], a1[9]], [a0[1], a0[6], a0[9]], "HP, Speed, CritX không đổi trước trận");
  // Trong trận: 62012 (CRIT +36%, Speed +24% theo chỉ số vào trận) và 40012 (CritX +150), Dragon Explosion qua AdSkill.
  const [m0] = base.pets, [m1] = claw.pets;
  assert.deepEqual(claw.units[0].spec.skills.map(([id]) => id), base.units[0].spec.skills.map(([id]) => id), "không sửa spec gốc của đơn vị");
  assert.equal(m1.petAttr[6], Math.floor(a1[6] * 1.24), "Speed +24%");
  assert.equal(m1.petAttr[9], m0.petAttr[9] + 150, "AMP-08: CritX +150");
  assert.ok(m1.petAttr[3] - m0.petAttr[3] > a1[3] - a0[3], "CRIT +36% trong trận");
  assert.ok(m1.skillAll.some(s => s.id === 62012) && m1.skillAll.some(s => s.id === 40012));
  assert.ok(m1.skillActive.some(s => s.id === 239925) && !m0.skillActive.some(s => s.id === 239925), "Dragon Explosion gắn qua AdSkill");
  assert.match(claw.notes.join(" "), /kỹ năng game 62012, 49003/);
  // Armor Steel Blade (Corviknight, 61512): phe ta sát thương nhận × 0,72, sát thương gây +28% (DamageDerate/DamageImprove của game), không còn hook luật repo.
  const blade = gameBattle([corv, mira], [zac], 1, {}, {}, opt({ "0:source-25-06": { item: "ITEM-38" } }));
  const [c, m, zz] = blade.pets;
  for (const p of [c, m]) { assert.equal(p.damageDerate[62], 0.72); assert.equal(p.damageImprove[62], 0.28); }
  assert.equal(zz.damageDerate[62], 1);
  assert.equal(blade.battle.hooks.damageFactor(fakeEffect(m, 14, 4), zz), 1);
  assert.equal(blade.battle.hooks.damageFactor(fakeEffect(zz, 3, 4), m), 1);
});

test("đạo cụ (luật repo, đạo cụ không có bản trùng trong client): uy lực theo loại công/hệ, gấp đôi tỉ lệ khắc hệ; khóa sai báo lỗi", () => {
  const mira = by("miraidon"), zac = by("zacian"), jira = by("source-25-39");
  const opt = gear => ({ resonance: false, gear });
  // Kính Vạn Hoa: +30% uy lực cho thành phần đặc công, không cho công vật lý.
  const wise = gameBattle([jira], [zac], 1, {}, {}, opt({ "0:source-25-39": { item: "ITEM-09" } }));
  const [w, z] = wise.pets;
  assert.ok(Math.abs(wise.battle.hooks.damageFactor(fakeEffect(w, 10, 5), z) - 1.3) < 1e-12);
  assert.equal(wise.battle.hooks.damageFactor(fakeEffect(w, 10, 4), z), 1);
  assert.equal(wise.battle.hooks.damageFactor(fakeEffect(w, 10, 3), z), 1, "thành phần theo HP không nhận uy lực");
  // Metal Coat: +40% uy lực cho hệ Thép/Siêu/Thường; khắc hệ (>1) thì tỉ lệ khắc ×2 (kẹp 2000‰).
  let doubled = 0;
  for (const foe of ["source-25-07", "source-25-61", "source-25-58", "source-25-22", "zacian"]) {
    const coat = gameBattle([jira], [by(foe)], 1, {}, {}, opt({ "0:source-25-39": { item: "ITEM-04" } }));
    const [c0, c1] = coat.pets;
    assert.equal(coat.battle.hooks.damageFactor(fakeEffect(c0, 11), c1), 1, "hệ Lửa không khớp đạo cụ");
    for (const el of [10, 15, 2]) {
      const strong = c1.getElementReinforce(el) > 1; if (strong) doubled++;
      assert.ok(Math.abs(coat.battle.hooks.damageFactor(fakeEffect(c0, el), c1) - (strong ? 2.8 : 1.4)) < 1e-12, `${foe} hệ ${el}`);
    }
  }
  assert.ok(doubled > 0, "có ít nhất một cặp khắc hệ");
  // Metal Coat (luật repo) vẫn cộng +12% DAM/CRIT trước trận.
  const coat = gameBattle([jira], [zac], 1, {}, {}, opt({ "0:source-25-39": { item: "ITEM-04" } })), plain = gameBattle([jira], [zac], 1, {}, {}, opt({}));
  assert.equal(coat.units[0].spec.attrs[2], Math.round(plain.units[0].spec.attrs[2] * 1.12));
  // Lỗi đầu vào.
  assert.throws(() => gameBattle([mira], [zac], 1, {}, {}, opt({ "0:miraidon": { item: "ITEM-40" } })), /không hợp lệ/);
  assert.throws(() => gameBattle([mira], [zac], 1, {}, {}, opt({ "1:miraidon": { item: "ITEM-01" } })), /không có trong trận/);
});

test("đạo cụ trong trận: hút máu 30% của Muscle Band/Kính Vạn Hoa và hồi 20% HP của Đồ Ăn Thừa sau khi tung chiêu", () => {
  const scan = (item, check) => {
    for (let seed = 1; seed <= 40; seed++) {
      const { battle } = gameBattle([by("source-25-39")], [by("source-25-07")], seed, {}, {}, { resonance: false, gear: { "0:source-25-39": { item } } });
      const me = battle.attacker[0];
      for (let n = 0; n < 30 && battle.getNextAction(); n++) {
        const actor = battle.actorList[0], before = me.fightAttr[1];
        battle.doAction(0);
        const results = [...battle.action.resultGroup.values()].flat();
        if (actor === me && me.isAlive() && check(me, before, results)) return true;
      }
    }
    return false;
  };
  const heals = (me, results) => results.filter(r => r.targetId === me.toNumber() && r.changeId % 1e8 === changeIdHP && r.changeValue > 0);
  assert.ok(scan("ITEM-01", (me, before, results) => heals(me, results).some(r => r.changeValue === Math.floor(0.2 * 1.2 * me.petAttr[1]))), "Đồ Ăn Thừa: 20% HP × hệ số hồi +20%");
  assert.ok(scan("ITEM-09", (me, before, results) => {
    const dealt = results.filter(r => r.targetId !== me.toNumber() && r.changeId % 1e8 === changeIdHP && r.changeValue < 0);
    return dealt.length > 0 && heals(me, results).length === dealt.length;
  }), "Kính Vạn Hoa: mỗi đòn trúng một lần hồi");
});

test("đạo cụ luật repo còn lại: khiên Lustrous Orb, PRO Machamp III và độc của Kén Hủy Diệt, Thần Tốc–T, Bảo Vệ–T, hệ số hồi vào HealImprove", () => {
  const opt = gear => ({ resonance: false, gear });
  // ITEM-28: buff khiên 602919 của game = 30% HP tối đa ngay đầu trận.
  const orb = gameBattle([by("source-25-57")], [by("zacian")], 3, {}, {}, opt({ "0:source-25-57": { item: "ITEM-28" } }));
  const palkia = orb.pets[0];
  assert.deepEqual(palkia.damageAbsorb.map(([e, v]) => [e.id, v]), [[602919, Math.floor(palkia.petAttr[1] * 0.3)]]);
  // ITEM-32: PRO 20192 của game cấp 1 (DAM +16% trong trận, miễn giảm DAM), không cộng DAM trước trận; địch hồi máu −48% qua HealImprove.
  const plain = gameBattle([by("source-25-73")], [by("source-25-58")], 1, {}, {}, opt({}));
  const g = gameBattle([by("source-25-73")], [by("source-25-58")], 1, {}, {}, opt({ "0:source-25-73": { item: "ITEM-32" } }));
  const [y, z] = g.pets, [y0] = plain.pets;
  assert.equal(g.units[0].spec.attrs[2], plain.units[0].spec.attrs[2], "không cộng DAM trước trận");
  assert.ok(y.skillAll.some(s => s.id === 20192 && s.level === 1));
  assert.equal(y.petAttr[2], y0.petAttr[2] + Math.floor(y0.petAttrBase[2] * 0.16), "DAM +16% theo PropertyChange của game");
  assert.equal(y.immune.size, 1);
  assert.equal(z.fightAttr[7], -0.48);
  // Độc: kẻ tấn công bị Trúng độc (10% HP tối đa mỗi lượt, 3 lượt), mỗi lần tung chiêu xét một lần, chờ 5 lượt riêng từng kẻ tấn công.
  const hit = { source: z, config: { EffectType: 1 } }, first = [], again = [];
  g.battle.hooks.beforeCast(z, {}); g.battle.hooks.onHpLoss(y, hit, 10, first); g.battle.hooks.onHpLoss(y, hit, 10, first);
  g.battle.hooks.beforeCast(z, {}); g.battle.hooks.onHpLoss(y, hit, 10, again);
  assert.deepEqual(first.filter(r => r.changeId % 1e6 === 979003).map(r => [r.targetId, r.changeValue]), [[z.toNumber(), 3]]);
  assert.equal(again.length, 0, "đang chờ 5 lượt");
  assert.deepEqual([...z.fightStatus.keys()], [7], "trạng thái Trúng độc của game");
  assert.equal(z.bufferList.find(rv => rv.effect.id === 979003).value, -0.1 * z.petAttr[1]);
  // ITEM-08 Thần Tốc–T: 40% tỉ lệ +100% Speed lúc vào trận (bộ sinh số riêng của luật repo), gỡ sau lần hành động đầu.
  let boosted = 0, removed = 0;
  for (let t = 1; t <= 200; t++) {
    const q = gameBattle([by("zacian")], [by("source-25-07")], t, {}, {}, opt({ "0:zacian": { item: "ITEM-08" } })), p = q.pets[0];
    if (p.petAttr[6] !== 2 * p.petAttrBase[6]) continue;
    boosted++;
    for (let n = 0; n < 4 && q.battle.getNextAction(); n++) { const a = q.battle.actorList[0]; q.battle.doAction(0); if (a === p) break; }
    if (p.petAttr[6] < 1.5 * p.petAttrBase[6]) removed++; // kỹ năng của Zacian tự cộng thêm Speed trong lượt đầu
  }
  assert.ok(boosted >= 60 && boosted <= 100, `kích hoạt ${boosted}/200`);
  assert.equal(removed, boosted);
  // ITEM-01 Bảo Vệ–T: mỗi lần bị đánh 50% tỉ lệ +30% DEF và ARM (buff game 2 lượt), cộng dồn; Đồ Ăn Thừa +20% hồi máu vào HealImprove.
  const l = gameBattle([by("source-25-39")], [by("zacian")], 1, {}, {}, opt({ "0:source-25-39": { item: "ITEM-01" } }));
  const [j, zz] = l.pets, base = j.petAttr[4];
  assert.equal(j.fightAttr[7], 0.2);
  let procs = 0;
  for (let n = 0; n < 120; n++) {
    const list = [];
    l.battle.hooks.beforeCast(zz, {}); l.battle.hooks.onHpLoss(j, { source: zz, config: { EffectType: 1 } }, 10, list);
    if (list.some(r => r.changeId % 1e6 === 979001)) procs++;
  }
  assert.ok(procs >= 40 && procs <= 80, `Bảo Vệ–T ${procs}/120`);
  const stacks = j.bufferList.filter(rv => rv.effect.id === 979001).length;
  assert.equal(stacks, procs, "cộng dồn");
  assert.equal(j.petAttr[4], base + stacks * Math.floor(j.petAttrBase[4] * 0.3));
});

test("nhánh Đột phá: hiệu ứng chữ và Đặc tính theo bảng đối chiếu (neo số gốc repo, chỉ thêm hàng game khớp, bỏ khi chữ nói rõ)", async () => {
  const { TEXT_PATCHES } = await import("../apps/web/app/research/game/breakthrough-text.ts");
  const kit = gameKit().kit;
  // Mọi thao tác set/remove/add/same trong bảng đều áp được trên kỹ năng game (không rơi vào nhánh "khác gốc").
  for (const [bid, ops] of Object.entries(TEXT_PATCHES)) {
    const pid = bid.replace(/-bt-.*/, "");
    const { plans } = branchKit([gameUnit(by(pid))], { [pid]: [bid] });
    for (const op of ops) {
      const where = op.op === "skip" ? plans[0].skipped : plans[0].applied;
      assert.ok(where.some(t => t.startsWith(op.what)), `${bid}: ${op.what}`);
    }
  }
  // Buff chỉnh tại chỗ chỉ được tham chiếu bởi kỹ năng của đúng một pet game (kỹ năng phụ không thuộc pet nào khác).
  const owner = {};
  for (const [pid, pet] of Object.entries(kit.pets)) for (const s of pet.skills ?? []) (owner[s] ??= []).push(pid);
  const groupSkills = {};
  for (const [id, s] of Object.entries(kit.skills)) (groupSkills[s.SkillEffectGroupID] ??= []).push(+id);
  for (const ops of Object.values(TEXT_PATCHES)) for (const op of ops) if (op.op === "set" && op.table === "buffs") {
    const pets = new Set();
    for (const e of Object.values(kit.effects)) if ([e.EffectParameter8, e.TargetNumber, e.TargetParameter1].includes(op.id))
      for (const s of groupSkills[e.EffectGroupID] ?? []) for (const p of owner[s] ?? []) pets.add(p);
    assert.equal(pets.size, 1, `buff ${op.id}`);
  }
  // Ô Đặc tính chọn được; hàng thay thế đúng giá trị nhánh, kit chung không đổi.
  assert.ok(branchSlots(by("source-25-09")).some(s => s.label === "Đặc tính"));
  const dialga = branchKit([gameUnit(by("source-25-09"))], { "source-25-09": ["source-25-09-bt-0-1"] }).kit;
  assert.equal(dialga.kit.buffs["602187"].EffectParameter3, 1.5);
  assert.equal(dialga.kit.buffs["602980"].EffectParameter4, 500);
  assert.equal(kit.buffs["602187"].EffectParameter3, 1.2);
  const palkia = branchKit([gameUnit(by("source-25-57"))], { "source-25-57": ["source-25-57-bt-2-1"] }).kit;
  assert.ok(!palkia.effectGroup(kit.skills["210532"].SkillEffectGroupID).includes(20727));
  assert.ok(gameKit().effectGroup(kit.skills["210532"].SkillEffectGroupID).includes(20727));
  const kartana = branchKit([gameUnit(by("source-25-18"))], { "source-25-18": ["source-25-18-bt-4-1"] }).kit;
  assert.deepEqual([kartana.kit.effects["16140"].EffectType, kartana.kit.effects["16140"].EffectParameter6], [4, 0.2]);

  // Trong trận: Tornadus Đặc tính +15% thay +5% SPEED.
  const speed = br => gameBattle([by("source-25-52")], [by("source-25-68")], 1, {}, br).battle.attacker[0].petAttr[6];
  assert.ok(speed({ "source-25-52": ["source-25-52-bt-0-1"] }) > speed({}));
  // Ép pet trái dùng một kỹ năng ở lượt đầu của nó (Nộ đặt sẵn qua prep trước mỗi lượt), trả trạng thái mục tiêu sau đòn.
  function cast(me, br, skill, prep) {
    const { battle } = gameBattle([by(me)], [by("source-25-68")], 3, {}, br, { resonance: false });
    const a = battle.attacker[0], d = battle.defender[0];
    for (let n = 0; n < 40; n++) {
      prep(a, d);
      if (!battle.getNextAction()) break;
      if (battle.actorList[0] === a) {
        battle.doAction(skill);
        assert.equal(battle.action.skillId, skill);
        const rage = [...battle.action.resultGroup.values()].flat().filter(r => r.changeId === 111000002).map(r => r.changeValue);
        return { mp: d.fightAttr[2], own: a.fightAttr[2], charm: d.isInStatus(5), xhp: d.isInStatus(14), confusion: d.isInStatus(11), rage };
      }
      battle.doAction(0);
    }
    assert.fail("không tới lượt pet trái");
  }
  const full = (a, d) => { a.fightAttr[2] = 1000; d.fightAttr[2] = 800; };
  const empty = (a, d) => { a.fightAttr[2] = 0; d.fightAttr[2] = 800; };
  const mar = "source-25-22";
  const ultBase = cast(mar, {}, 225420, full), ult = cast(mar, { [mar]: ["source-25-22-bt-4-1"] }, 225420, full);
  assert.ok(!ultBase.charm && !ultBase.xhp && ultBase.mp > 800);
  assert.ok(ult.charm && ult.xhp && ult.mp < 100);
  assert.ok(cast(mar, { [mar]: ["source-25-22-bt-1-1"] }, 225423, full).mp < 100);
  assert.ok(cast(mar, {}, 225423, full).mp > 800);
  assert.equal(cast(mar, { [mar]: ["source-25-22-bt-3-1"] }, 225421, empty).own - cast(mar, {}, 225421, empty).own, 300);
  const jir = "source-25-39";
  // Kết quả đổi Nộ −200 (20% thanh Nộ 1000) chỉ có khi chọn nhánh; Nộ còn lại lệch thêm do Nộ nhận khi bị đánh theo HP mất.
  assert.ok(cast(jir, { [jir]: ["source-25-39-bt-3-1"] }, 214021, empty).rage.includes(-200));
  assert.ok(!cast(jir, {}, 214021, empty).rage.includes(-200));
  assert.ok(cast(jir, { [jir]: ["source-25-39-bt-4-1"] }, 214020, full).charm);
  assert.ok(!cast(jir, {}, 214020, full).charm);
  assert.ok(cast("source-25-64", { "source-25-64": ["source-25-64-bt-1-2"] }, 230663, full).confusion);
});

test("nhánh Đột phá Dark Mewtwo X: Skill 2 neo Shadow Ball 80, Skill 3 neo Psystrike 70", () => {
  const p = by("source-25-64");
  for (const [slot, from, to] of [[1, 80, 90], [2, 80, 90], [3, 70, 80]]) for (const n of [1, 2, 3]) {
    const { plans: [plan], kit } = branchKit([gameUnit(p)], { [p.id]: [`${p.id}-bt-${slot}-${n}`] });
    assert.equal(plan.base.power, from);
    assert.match(plan.applied.join("; "), new RegExp(`uy lực ${from} → ${to} `));
    const id = kit.effectGroup(kit.skill(plan.gameSkill).SkillEffectGroupID).find(e => gameKit().effect(e)?.EffectType === 1);
    assert.ok(Math.abs(kit.effect(id).EffectParameter3 / gameKit().effect(id).EffectParameter3 - to / from) < 1e-12);
  }
});

test("tên kỹ năng: 4 ô chủ động và Nộ của mọi pet có tên theo hồ sơ, không hiện mã game", () => {
  for (const p of catalog.profiles) {
    const moves = gameCoverage(p).moves;
    assert.ok(!moves.some(m => /^Kỹ năng game \d+[0-3]$/.test(m)), `${p.id}: ${moves.join(", ")}`);
  }
  assert.deepEqual(gameCoverage(by("source-25-64")).moves.slice().sort(), ["Dark Nova", "Psystrike", "Shadow", "Shadow Ball", "Thunder"]);
});

test("PRO của đạo cụ theo kỹ năng game: ITEM-39 Double Hit III + Draco Limit III, ITEM-20 Long Ngữ III + Quá Tự Tin III, ITEM-32 Speed Boost III + Machamp III", () => {
  const opt = gear => ({ resonance: false, gear });
  const pros = (id, item) => {
    const g = gameBattle([by(id)], [by("source-25-58")], 1, {}, {}, opt({ [`0:${id}`]: { item } }));
    return { g, me: g.pets[0], ids: [...new Map([...g.pets[0].skillAll, ...g.pets[0].skillTrigger].filter(s => s.config.Releaseer === 4).map(s => [s.id, s.level]))].sort((a, b) => a[0] - b[0]) };
  };
  assert.deepEqual(pros("eternatus", "ITEM-39").ids, [[20182, 1], [20542, 1]]);
  assert.deepEqual(pros("zygarde-flare", "ITEM-20").ids, [[20182, 1], [20862, 1]]);
  const y = pros("source-25-73", "ITEM-32");
  assert.deepEqual(y.ids, [[20112, 1], [20192, 1]]);
  // Speed Boost III: mỗi đầu lượt +12% Speed gốc, 3 lượt, tối đa 3 tầng.
  let most = 0;
  for (let n = 0; n < 60 && y.g.battle.getNextAction(); n++) { y.g.battle.doAction(0); most = Math.max(most, y.me.bufferList.filter(rv => rv.effect.id === 600235).length); }
  assert.ok(most >= 1 && most <= 3, `${most} tầng`);
});

test("phe công chọn được: Đội B làm phe công = trận đảo phe của lõi, kết quả và khóa vẫn theo Đội A/Đội B", () => {
  const base = { left: ["zacian", "source-25-39"], right: ["miraidon", "source-25-22"], count: 6, seed: 40, scale: 1, strategy: "balanced", mode: "diagnostic",
    engine: "game-core", gear: { "0:zacian": { item: "ITEM-02" }, "1:miraidon": { item: "ITEM-17" } } };
  const a = runGameBatch(catalog.profiles, "2.0", base, () => {});
  const b = runGameBatch(catalog.profiles, "2.0", { ...base, openingSide: 1 }, () => {});
  assert.match(a.assumptions.join(" "), /Phe công: Đội A/);
  assert.match(b.assumptions.join(" "), /Phe công: Đội B/);
  // Đội B công: từng trận bằng runGameBattle(Đội B, Đội A) với đạo cụ đổi khóa phe.
  let rightWins = 0;
  for (let t = 0; t < base.count; t++) {
    const r = runGameBattle(base.right.map(by), base.left.map(by), base.seed + t, 1000, undefined, {}, {},
      { gear: { "1:zacian": { item: "ITEM-02" }, "0:miraidon": { item: "ITEM-17" } } });
    if (r.winner === "left") rightWins++;
  }
  assert.equal(b.counts.right, rightWins);
  assert.equal(b.counts.left + b.counts.right, base.count);
  assert.deepEqual(Object.keys(b.meanTotals).sort(), Object.keys(a.meanTotals).sort());
  assert.ok(b.example.events.every(e => /^[01]:0:/.test(e.actor)));
  assert.ok(b.example.events.some(e => e.actor.startsWith("1:0:")));
  assert.throws(() => runGameBatch(catalog.profiles, "2.0", { ...base, openingSide: 2 }, () => {}));
});

test("bảng Pro khớp catalog: mọi Pro của 90 hồ sơ có trong bảng, đã ghép PRO của client hoặc ghi là thiếu", () => {
  const names = new Set([...Object.keys(PRO_SKILLS), ...PRO_MISSING]);
  assert.equal(names.size, Object.keys(PRO_SKILLS).length + PRO_MISSING.length, "không vừa ghép vừa thiếu");
  for (const [name, id] of Object.entries(PRO_SKILLS)) assert.equal(gameKit().skill(id)?.Releaseer, 4, `${name} ${id} là kỹ năng PRO`);
  const strip = text => { let depth = 0, out = ""; for (const c of text) { if (c === "(") depth++; if (!depth) out += c; if (c === ")") depth--; } return out; };
  let mapped = 0, missing = 0;
  for (const p of catalog.profiles.filter(p => p.id !== "archaludon")) {
    const own = p.skills.flatMap(s => s.category === "pro" ? strip(s.description).split(",").map(x => x.trim().replace(/\s*(Lv10)?\s*\.?$/, ""))
      : s.category === "passive" && !/^(Unknown Totem|Ecological Watcher) — /.test(s.name) ? [s.name.replace(/ — bị động\/Pro$/, "")] : []);
    const expected = own.map(n => n === "Dragon Royale" ? `${n} (${p.id === "koraidon" ? "Koraidon" : "Miraidon"})` : p.id === "source-25-73" && n === "Machamp III" ? "Double Hit III" : n);
    assert.deepEqual([...(PROFILE_PROS[p.id] ?? [])], expected, p.id);
    for (const n of expected) { assert.ok(names.has(n), `${p.id}: ${n}`); if (PRO_SKILLS[n]) mapped++; else missing++; }
  }
  assert.deepEqual([mapped, missing], [233, 16]);
  assert.equal(PROFILE_PROS.archaludon, undefined, "Pro của Archaludon đã nằm trong repo-pets.ts");
});

test("Pro theo game: mặc định tắt; bật thì gắn PRO cấp 1, PRO trùng đạo cụ không cộng thêm, Pro thiếu được ghi chú", () => {
  const lv1 = g => g.pets[0].skillAll.filter(s => s.level === 1).map(s => s.id).sort((a, b) => a - b);
  const run = (id, extra) => gameBattle([by(id)], [by("source-25-39")], 1, {}, {}, { resonance: false, ...extra });
  const off = run("source-25-03", {}), on = run("source-25-03", { pro: true }); // Buzzwole: Holy Body, Giãn Nở
  assert.deepEqual(lv1(off), []);
  assert.deepEqual(lv1(on), [20230, 22160]);
  assert.ok(off.notes.some(n => n.startsWith("Pro tắt")));
  assert.ok(on.units[0].spec.skills.every(([, lv]) => lv === 50), "không sửa spec gốc của đơn vị");
  // Giãn Nở: sát thương Bay (hệ 4 → mã 40 + 4) nhận × 0,5.
  assert.equal(on.pets[0].damageDerate[44], off.pets[0].damageDerate[44] * 0.5);
  // Battle Armor III của Heatran: HP tối đa +16%.
  const h0 = run("source-25-14", {}), h1 = run("source-25-14", { pro: true });
  assert.ok(Math.abs(h1.pets[0].petAttr[1] / h0.pets[0].petAttr[1] - 1.16) < 1e-6);
  // PRO19: PRO đã có từ đạo cụ thì ô thường không gắn lần hai.
  // Đá C.H Sáng 49911 mang 20230 (Holy Body) và 20182 qua AdSkill. Hiện chưa build hợp lệ nào trùng Pro của người đeo.
  const dup = profilePros(gameKit(), by("source-25-14"), [[49911, 50]]);
  assert.deepEqual([dup.duplicate, dup.skills], [["Holy Body"], [[20663, 1], [21222, 1]]]);
  const y = run("source-25-73", { pro: true, gear: { "0:source-25-73": { item: "ITEM-32" } } }); // Yveltal: Double Hit III, Berserk III (YV-PRO-01)
  assert.deepEqual(lv1(y).filter(id => id === 20192 || id === 20542 || id === 20952), [20192, 20542, 20952]);
  // Pro không có trong client: không chạy, có ghi chú.
  const m = run("source-25-24", { pro: true });
  assert.deepEqual(lv1(m), [20230, 20832]);
  assert.ok(m.notes.some(n => /không có trong client.*Sức Mạnh Thần Bí, Hộ Thần Bí Ẩn X/.test(n)));
});

test("Pro liên kết: Eternatus (Dynamax Origin) nhận Pro của Zacian; Zamazenta trong đội nâng Speed của Zacian qua Smashing Blade X", () => {
  const start = (ids, pro) => { const g = gameBattle(ids.map(by), [by("source-25-39")], 1, {}, {}, { resonance: false, pro }); return g.pets.map((p, i) => ({ petAttr: p.petAttr, base: g.units[i].spec.attrs })); };
  const [e0] = start(["eternatus", "zacian"], false), [e1] = start(["eternatus", "zacian"], true), [solo] = start(["eternatus"], true), [solo0] = start(["eternatus"], false);
  const gain = (a, b) => (b.petAttr[2] - a.petAttr[2]) / a.base[2];
  // DAM so với chỉ số vào trận: Dynamax Mystery +20% khi đứng một mình; có Zacian thì thêm Sword of Fairy King +30%.
  assert.ok(Math.abs(gain(solo0, solo) - 0.2) < 1e-3, String(gain(solo0, solo)));
  assert.ok(Math.abs(gain(e0, e1) - 0.5) < 1e-3, String(gain(e0, e1)));
  const [z1] = start(["zacian", "source-25-07"], true), [z2] = start(["zacian", "zamazenta"], true);
  assert.ok(Math.abs((z2.petAttr[6] - z1.petAttr[6]) / z1.base[6] - 0.4) < 1e-3, String((z2.petAttr[6] - z1.petAttr[6]) / z1.base[6])); // 10% → 50%
});

test("batch: request.pro bật Pro của hồ sơ và ghi vào giả định", () => {
  const base = { left: ["necrozma-sun", "necrozma-moon"], right: ["source-25-39", "arceus"], count: 4, seed: 3, scale: 1, strategy: "balanced", mode: "diagnostic", engine: "game-core" };
  const off = runGameBatch(catalog.profiles, "2.0", base, () => {}), on = runGameBatch(catalog.profiles, "2.0", { ...base, pro: true }, () => {});
  assert.match(off.assumptions.join(" "), /Pro tắt/);
  assert.match(on.assumptions.join(" "), /Pro bật.*Hàm Quang.*Thừa Ảnh/);
  assert.match(on.assumptions.join(" "), /The Creator, To Ashes, Primordial Light X/);
  assert.notDeepEqual(on.meanTotals, off.meanTotals);
});
