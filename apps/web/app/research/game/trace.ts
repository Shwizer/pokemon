// Vết trận cùng định dạng với tools/game-oracle/battle-trace.lua: mọi Result theo từng hành động và trạng thái 6 con.
// Dùng để đối chiếu từng dòng với mã trận của game.
import { Battle, type Action, type PetSpec } from "./core.ts";
import { KitIndex, type CompactKit, type GameKit } from "./kit.ts";

export type TraceSpec = { time: number; pets: PetSpec[] };

const num = (value: unknown) => {
  const v = Number(value) || 0;
  if (Number.isInteger(v) && Math.abs(v) < 1e15) return String(v === 0 ? 0 : v);
  return v.toFixed(6);
};

/** Danh sách kỹ năng trong đặc tả đối chiếu: "id" (cấp 50) hoặc "id:cấp", cách nhau bằng dấu phẩy. */
export const parseSkills = (csv: string) => csv.split(",").filter(Boolean).map(s => { const [id, level] = s.split(":").map(Number); return level === undefined ? id : [id, level] as [number, number]; });

// Chỉ số pet theo thứ tự PetAttr của game (1 HP … 13 BackupSkill); CurMP = 0, CurHP = 1 (đầy máu).
export function petSpec(attrs: number[], skillIds: (number | [number, number])[], level = 50, id = 0): PetSpec {
  const t: number[] = [0, ...attrs];
  for (let i = t.length; i <= 18; i++) t[i] = 0;
  t[19] = 0; t[20] = 1;
  return { id, attrs: t, skills: skillIds.map(s => typeof s === "number" ? [s, level] as [number, number] : s) };
}

export function traceBattle(kit: KitIndex | GameKit | CompactKit, spec: TraceSpec, limit = 400) {
  const out: string[] = [];
  const dumpGroup = (action: Action) => {
    for (const k of [...action.resultGroup.keys()].sort((a, b) => a - b)) for (const r of action.resultGroup.get(k)!) {
      out.push(["R", num(k), num(r.targetId), num(r.changeId), num(r.changeValue), num(r.finalValue), num(r.hitStatus)].join(" "));
    }
  };
  const dumpState = (b: Battle) => {
    for (const p of [b.attacker[0], b.attacker[1], b.attacker[2], b.defender[0], b.defender[1], b.defender[2]]) if (p) {
      const buffs = p.bufferList.map(rv => [num(rv.effect.id || 0), num(rv.end - p.getPetRound()), num(rv.value), num(rv.count)].join(":"));
      const pa: string[] = [];
      for (let i = 1; i <= 10; i++) pa.push(num(p.petAttr[i]));
      out.push(["S", num(p.option), num(p.fightAttr[1]), num(p.fightAttr[2]), num(p.fightAttr[6] ?? 0), num(p.fightAttr[3]), num(p.getPetRound()), pa.join(","), buffs.join(",")].join(" "));
    }
  };
  const b = new Battle(kit, spec.pets.slice(0, 3), spec.pets.slice(3, 6), spec.time);
  dumpGroup(b.action); dumpState(b);
  for (let n = 0; n < limit; n++) {
    const a = b.getNextAction();
    if (!a) break;
    const actor = b.actorList[0];
    out.push(`A ${b.actionRound} ${actor ? actor.option : -1} ${num(b.time)} pre ${num(a.skillId)}`);
    if (a.resultGroup.size) dumpGroup(a);
    if (!actor) break;
    b.doAction(0);
    out.push(`D ${num(b.action.skillId)}`);
    dumpGroup(b.action); dumpState(b);
  }
  out.push(`E ${b.isEnd() ? 1 : 0} ${b.isAttackerWin() ? 1 : 0} ${b.actionRound}`);
  return { lines: out, battle: b };
}
