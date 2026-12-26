import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { applyLiveProfile, applyLiveTeams, newFormIds } from "../apps/web/app/profile-confirmations.ts";
import { gameBattle, gameEligibility, runGameBatch, runGameBattle } from "../apps/web/app/research/game/adapter.ts";
import { NEW_FORM_KIT, UNOVA_X } from "../apps/web/app/research/game/new-forms.ts";

const catalog = JSON.parse(readFileSync(new URL("../apps/web/public/catalog/2.0.json", import.meta.url)));
const record = JSON.parse(readFileSync(new URL("../data/game/2026-12-26/new-forms.json", import.meta.url)));
const live = catalog.profiles.map(applyLiveProfile);
const by = id => live.find(p => p.id === id), old = id => catalog.profiles.find(p => p.id === id);
const SUN = "necrozma-sun", MOON = "necrozma-moon", ULTRA = "mega-necrozma", UNOVA = "unova-kyurem", BLACK = "black-kyurem", WHITE = "white-kyurem";
const near = (a, b, tolerance = 2) => assert.ok(Math.abs(a - b) <= tolerance, `${a} ≠ ${b}`);
const start = (left, right, options = {}, time = 1) => {
  const g = gameBattle(left.map(by), right.map(by), time, {}, {}, options);
  return { ...g, pet: (id, side = 0) => g.pets.find((p, i) => g.units[i].profile.id === id && (i < left.length ? 0 : 1) === side) };
};
/** Ép một pet hành động ngay với chiêu chỉ định (0 = AI). */
const act = (g, pet, skill) => {
  if (skill % 10 === 0) pet.fightAttr[2] = 1000;
  for (const p of g.pets) { p.fightAttr[3] = p === pet ? 99999 : 0; p.setTime(); }
  g.battle.getNextAction();
  assert.equal(g.battle.actorList[0], pet);
  g.battle.doAction(skill);
  assert.equal(g.battle.action.skillId, skill);
};
const tank = (...pets) => { for (const p of pets) { p.petAttr[1] *= 1000; p.fightAttr[1] = p.petAttr[1]; } };
const buffs = (pet, ...ids) => ids.every(id => pet.hasBuffId(id));

test("four forms replace the visible profiles; the catalog keeps the old ones", () => {
  assert.deepEqual([...newFormIds].sort(), [ULTRA, MOON, SUN, UNOVA].sort());
  assert.equal(live.length, catalog.profiles.length);
  for (const id of newFormIds) {
    const p = by(id), before = old(id), form = record.forms[id];
    assert.deepEqual(p.stats, form.stats);
    assert.equal(p.bst, Object.values(form.stats).reduce((a, b) => a + b));
    assert.ok(p.resonant && p.stage === "CH" && p.form === "1.0" && !p.archiveOnly);
    assert.deepEqual(p.previousStats.values, before.stats);
    assert.equal(before.resonant, false);
    assert.equal(gameEligibility(p), null);
    for (const skill of Object.keys(form.skills)) assert.ok(before.skills.some(s => s.id === skill), skill);
    assert.equal(new Set(p.skills.map(s => s.id)).size, p.skills.length);
    assert.equal(applyLiveProfile(p), p); // áp hai lần không đổi thêm
  }
  assert.deepEqual([SUN, MOON, ULTRA, UNOVA].map(id => by(id).bst), [1054, 1054, 1221, 1167]);
  assert.equal(by(ULTRA).name, "Ultra Necrozma");
  assert.ok(by(ULTRA).aliases.includes("Mega Necrozma"));
  const teams = Object.fromEntries(applyLiveTeams(catalog.teams, live).map(t => [t.id, t]));
  assert.deepEqual([teams.necrozma.bst, teams.necrozma.resonant], [3329, 3]);
  assert.deepEqual([teams.unova.bst, teams.unova.resonant], [3545, 3]);
  assert.equal(teams.galar, catalog.teams.find(t => t.id === "galar"));
});

test("old profiles still run without any new-form buff", () => {
  const { battle } = gameBattle([SUN, MOON, ULTRA].map(old), [BLACK, WHITE, UNOVA].map(old), 1);
  for (const p of [...battle.attacker, ...battle.defender]) for (const id of Object.keys(NEW_FORM_KIT.buffs)) assert.equal(p.hasBuffId(Number(id)), false);
});

test("Necrozma team auras: attack adds up, damage reductions multiply", () => {
  const g = start([SUN, MOON, ULTRA], ["arceus"]);
  const base = gameBattle([SUN, MOON, ULTRA].map(id => ({ ...by(id), form: undefined })), [by("arceus")], 1);
  const [sun, moon, ultra] = g.pets, [s0, m0, u0] = base.pets;
  near(sun.petAttr[2] - s0.petAttr[2], sun.petAttrBase[2] * (0.5 + 0.35 + 0.15), 4);
  near(moon.petAttr[3] - m0.petAttr[3], moon.petAttrBase[3] * (0.5 + 0.35 + 0.15), 4);
  near(ultra.petAttr[2] - u0.petAttr[2], ultra.petAttrBase[2] * 0.85, 4);
  assert.equal(ultra.petAttr[8] - u0.petAttr[8], 280);
  const cut = 0.6 * 0.7 * 0.85;
  near(ultra.damageDerate[62] / u0.damageDerate[62], cut, 1e-9);
  near(sun.damageDerate[62] / s0.damageDerate[62], cut * 0.35, 1e-9);
  near(moon.damageDerate[62] / m0.damageDerate[62], cut * 0.4, 1e-9);
  for (const el of [51, 54, 56]) near(moon.damageDerate[el] / m0.damageDerate[el], 0.6, 1e-9);
  near(sun.damageImprove[62] - s0.damageImprove[62], 0.6, 1e-9);
  near(moon.damageImprove[62] - m0.damageImprove[62], 0.8, 1e-9);
  assert.equal(ultra.petAttr[15] - u0.petAttr[15], -300);
  assert.equal(ultra.skillTrigger.some(s => s.id === 226516), false);
});

test("Nhật thực: shield of 20% max HP and +20% DAM once, when HP first drops under 50%, for 2 of its turns", () => {
  const g = start([SUN], ["arceus"]), sun = g.pet(SUN), foe = g.pet("arceus", 1);
  tank(foe);
  sun.fightAttr[1] = Math.floor(sun.petAttr[1] * 0.4); sun.fightAttr[10] = 0.4;
  const dam = sun.petAttr[2];
  foe.petAttr[2] = foe.petAttr[3] = 1; // đòn yếu, chỉ để sang lượt
  act(g, sun, 225812); // đầu lượt của chính nó: kiểm tra ngưỡng
  assert.ok(buffs(sun, 691011, 691012));
  near(sun.damageAbsorb[0][1], sun.petAttr[1] * 0.2);
  near(sun.petAttr[2] - dam, sun.petAttrBase[2] * 0.2);
  const hp = sun.fightAttr[1];
  sun.changeHPResult({ targetId: 0, changeId: 0, changeValue: -100, finalValue: 0, hitStatus: 1 }, []);
  assert.equal(sun.fightAttr[1], hp);
  act(g, sun, 225812); act(g, sun, 225812);
  assert.equal(buffs(sun, 691011) || buffs(sun, 691012), false);
  assert.equal(sun.damageAbsorb.length, 0);
});

test("Nhật thực: Psycho Cut buffs the team without stacking; the rage steals one buff and lowers every foe's defenses", () => {
  const g = start([SUN, ULTRA], ["arceus", "zacian"]), sun = g.pet(SUN), ultra = g.pet(ULTRA), foes = [g.pet("arceus", 1), g.pet("zacian", 1)];
  tank(...g.pets);
  const def = ultra.petAttr[4], speed = ultra.petAttr[6];
  act(g, sun, 225811);
  near(ultra.petAttr[4] - def, ultra.petAttrBase[4] * 0.08); near(ultra.petAttr[6] - speed, ultra.petAttrBase[6] * 0.03);
  act(g, sun, 225811);
  near(ultra.petAttr[4] - def, ultra.petAttrBase[4] * 0.08);
  for (const f of foes) { f.immune.clear(); g.battle.applyBuff(f, f, 691012, f.skillAll[0]); }
  const before = foes.map(f => f.petAttr[5]);
  act(g, sun, 225810);
  foes.forEach((f, i) => near(before[i] - f.petAttr[5], f.petAttrBase[5] * 0.25, 3));
  assert.equal(sun.bufferList.filter(rv => rv.effect.id === 691012).length, 1);
  assert.equal(foes.filter(f => f.hasBuffId(691012)).length, 1); // chỉ mục tiêu của Nộ mất buff
});

test("Harvest (Lưỡi Hái) is blocked for the first 3 turns only", () => {
  for (const id of [SUN, MOON]) {
    const g = start([id], [UNOVA]), pet = g.pet(id), unova = g.pet(UNOVA, 1);
    tank(unova); pet.fightAttr[1] = pet.petAttr[1];
    const sickle = unova.skillAll.find(s => s.id === 234321).getEffect().find(e => e.config.EffectType === 7);
    const loss = () => { const hp = pet.fightAttr[1]; pet.takeEffect(sickle); const l = hp - pet.fightAttr[1]; pet.fightAttr[1] = pet.petAttr[1]; pet.damageAbsorb = []; return l; };
    assert.equal(loss(), 0);
    for (let i = 0; i < 3; i++) act(g, pet, id === SUN ? 225812 : 225912);
    near(loss(), pet.petAttr[1] * 0.2);
  }
});

test("Nguyệt thực: +20% power for 2 turns, Psycho Cut slows, the rage makes about 38% of foes lose a turn", () => {
  const g = start([MOON], ["arceus"]), moon = g.pet(MOON), foe = g.pet("arceus", 1);
  tank(moon, foe); foe.immune.clear();
  assert.ok(buffs(moon, 691028));
  const speed = foe.petAttr[6], dodge = moon.petAttr[8];
  act(g, moon, 225911);
  near(speed - foe.petAttr[6], foe.petAttrBase[6] * 0.4);
  assert.equal(moon.petAttr[8] - dodge, 30);
  act(g, moon, 225911);
  assert.equal(moon.hasBuffId(691028), false);
  let falter = 0, total = 0;
  for (let time = 0; time < 400; time++) {
    const h = start([MOON], ["zacian", "zamazenta"], {}, time);
    tank(...h.pets); for (const p of h.pets) p.immune.clear();
    act(h, h.pet(MOON), 225910);
    for (const p of h.battle.defender) { total++; if (p.hasBuffId(691033)) falter++; assert.ok(p.hasBuffId(691034)); }
  }
  assert.ok(Math.abs(falter / total - 0.38) < 0.06, `${falter}/${total}`);
});

test("Ultra: each fallen foe heals 10% max HP and gives +20% power without stacking; +30% weakness only inside the rage", () => {
  const g = start([ULTRA], ["arceus", "zacian", "zamazenta"]), ultra = g.pet(ULTRA), foes = g.battle.defender;
  ultra.fightAttr[1] = Math.floor(ultra.petAttr[1] * 0.5); ultra.fightAttr[10] = 0.5;
  const improve = ultra.damageImprove[62], weak = ultra.petAttr[15];
  tank(ultra); ultra.fightAttr[1] = Math.floor(ultra.petAttr[1] * 0.5);
  for (const f of foes) { f.petAttr[2] = f.petAttr[3] = 1; }
  foes[0].fightAttr[1] = foes[1].fightAttr[1] = 1;
  const hp = ultra.fightAttr[1];
  for (const f of foes.slice(0, 2)) f.changeHPResult({ targetId: f.toNumber(), changeId: 0, changeValue: -9e9, finalValue: 0, hitStatus: 1 }, []);
  near(ultra.fightAttr[1] - hp, ultra.petAttr[1] * 0.2, 4);
  near(ultra.damageImprove[62] - improve, 0.2, 1e-9);
  let inside;
  const hook = g.battle.hooks.beforeCast;
  g.battle.hooks.beforeCast = (a, s) => { hook(a, s); inside = ultra.petAttr[15]; };
  tank(foes[2]); foes[2].immune.clear();
  act(g, ultra, 226510);
  assert.deepEqual([inside - weak, ultra.petAttr[15]], [300, weak]);
  assert.ok(buffs(foes[2], 691043, 691044));
});

test("Unova: Heart of Unova, tri-life and links", () => {
  const g = start([BLACK, WHITE, UNOVA], ["arceus"]);
  const base = gameBattle([BLACK, WHITE, UNOVA].map(id => ({ ...by(id), form: undefined })), [by("arceus")], 1);
  const [black, white, unova] = g.pets, [b0, w0, u0] = base.pets;
  for (const [p, q] of [[black, b0], [white, w0]]) {
    for (const [i, rate] of [[1, 0.4], [2, 0.4], [3, 0.4], [6, 0.2]]) near(p.petAttr[i] - q.petAttr[i], unova.petAttrBase[i] * rate);
    near(p.damageDerate[62] / q.damageDerate[62], 0.8, 1e-9); near(p.damageImprove[62] - q.damageImprove[62], 0.3, 1e-9);
    assert.equal(p.fightAttr[1], p.petAttr[1]);
    assert.ok(p.skillAll.some(s => s.id === 234315));
  }
  near(unova.petAttr[1] - u0.petAttr[1], unova.petAttrBase[1] * 0.15); near(unova.petAttr[2] - u0.petAttr[2], unova.petAttrBase[2] * 0.2);
  assert.ok(buffs(unova, 691056, 691057));
  tank(...g.pets);
  // Black gục: Liên Kết Đen hết sau 2 lượt của Unova; White còn sống tiếp tục làm mới Liên Kết Trắng.
  black.fightAttr[1] = 0;
  for (let i = 0; i < 3; i++) { act(g, white, 0 || white.skillActive[0].id); act(g, unova, 234322); }
  assert.deepEqual([unova.hasBuffId(691056), unova.hasBuffId(691057)], [false, true]);
  assert.ok(buffs(white, 603178, 603179)); // Diamond Dust chạy trên White
});

test("Unova: moves restore rage, weaken foes and scale the rage with 30% of max HP", () => {
  const g = start([BLACK, WHITE, UNOVA], ["arceus"]), unova = g.pet(UNOVA), foe = g.pet("arceus", 1);
  tank(...g.pets); foe.immune.clear();
  const others = [g.pet(BLACK), g.pet(WHITE)];
  unova.fightAttr[2] = 0; for (const p of others) p.fightAttr[2] = 0;
  act(g, unova, 234322);
  assert.equal(unova.fightAttr[2] >= 200, true);
  assert.equal(others.reduce((a, p) => a + p.fightAttr[2], 0), 100);
  const dam = foe.petAttr[2];
  act(g, unova, 234321);
  near(dam - foe.petAttr[2], foe.petAttrBase[2] * 0.2);
  act(g, unova, 234323);
  assert.ok(others.every(p => p.hasBuffId(691058)) && !unova.hasBuffId(691058));
  act(g, unova, 234320);
  assert.ok(others.every(p => p.fightAttr[2] >= 1000));
  const skill = unova.skillAll.find(s => s.id === 234320), factor = g.battle.hooks.damageFactor;
  const damage = skill.getEffect().filter(e => e.config.EffectType === 1);
  assert.deepEqual(damage.map(e => factor(e, foe) / (e.config.EffectParameter2 === 3 ? 1.5 : 1)), damage.map(() => factor(damage[0], foe)));
  assert.equal(g.battle.kit.buff(603310).EffectParameter3, 0.1);
});

test("Unova Pro 1: cannot drop under 1 HP and gets one extra turn, only while Black and White both live", () => {
  const g = start([BLACK, WHITE, UNOVA], ["arceus"], { pro: true }), unova = g.pet(UNOVA), black = g.pet(BLACK), foe = g.pet("arceus", 1);
  tank(foe);
  const kill = p => p.changeHPResult({ targetId: p.toNumber(), changeId: 0, changeValue: -9e12, finalValue: 0, hitStatus: 1 }, []);
  kill(unova);
  assert.equal(unova.fightAttr[1], 1);
  assert.ok(unova.isImmuneCritical());
  act(g, unova, 234322);
  assert.equal(unova.fightAttr[3] >= 99999, true);
  g.battle.getNextAction(); assert.equal(g.battle.actorList[0], unova);
  unova.fightAttr[1] = 1; g.battle.doAction(234322);
  assert.ok(unova.fightAttr[3] < 99999); // lượt thêm không tạo thêm lượt khác
  kill(black);
  assert.equal(unova.hasBuffId(691061), false);
  unova.damageSkillNodie = undefined; kill(unova);
  assert.equal(unova.isAlive(), false);
});

test("Unova Pros 2–4: steal twice at most, copied Pros, +10% dodge, exactly one Pro X", () => {
  const g = start([BLACK, WHITE, UNOVA], ["arceus", "zacian"], { pro: true }), unova = g.pet(UNOVA), foe = g.pet("arceus", 1);
  const plain = start([BLACK, WHITE, UNOVA], ["arceus", "zacian"]);
  assert.equal(unova.petAttr[8] - plain.pet(UNOVA).petAttr[8] >= 100, true);
  for (const id of [22211, 22212, 22213, 21272]) assert.equal(unova.skillAll.filter(s => s.id === id).length, 1);
  assert.equal(unova.skillAll.some(s => s.id === 24219 || s.id === 24209), false);
  tank(...g.pets);
  const top = by("arceus").bst > by("zacian").bst ? foe : g.pet("zacian", 1), def = top.petAttr[4], own = unova.petAttr[4];
  for (let i = 0; i < 12; i++) { unova.fightAttr[1] = unova.petAttr[1]; act(g, unova, 234322); }
  near(def - top.petAttr[4], top.petAttrBase[4] * 0.16, 3);
  near(unova.petAttr[4] - own, top.petAttrBase[4] * 0.16 + unova.petAttrBase[4] / 178 * 50, 8);
  const frost = start([BLACK, WHITE, UNOVA], ["arceus"], { pro: true, proX: UNOVA_X[1] });
  for (const p of frost.battle.attacker) assert.ok(buffs(p, 691064, 691065, 691066));
  assert.throws(() => start([UNOVA], ["arceus"], { pro: true, proX: "khác" }), /Pro 4/);
});

test("battles with the new forms are repeatable, end, and report their assumptions", () => {
  const teams = [[SUN, MOON, ULTRA], [BLACK, WHITE, UNOVA]];
  for (const pro of [false, true]) for (let time = 0; time < 20; time++) {
    const run = () => { const r = runGameBattle(teams[0].map(by), teams[1].map(by), time, 1000, undefined, {}, {}, { pro }); return [r.winner, r.actions, ...r.battle.attacker.map(p => p.fightAttr[1])]; };
    assert.deepEqual(run(), run());
  }
  const request = { left: teams[1], right: teams[0], count: 5, seed: 1, scale: 1, strategy: "balanced", mode: "diagnostic", engine: "game-core", pro: true, proX: UNOVA_X[1] };
  const result = runGameBatch(live, "2.0", request, () => {});
  assert.ok(result.assumptions.some(a => a.includes("Pro theo ảnh của Unova Kyurem") && a.includes(UNOVA_X[1])));
  assert.ok(result.assumptions.some(a => a.startsWith("Ultra CH")));
});
