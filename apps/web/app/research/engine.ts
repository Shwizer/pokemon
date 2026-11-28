import type { Event, Optimization, Profile, RunRequest, RunResult } from "../data";
import registry from "./moves.json" with { type: "json" };

export const ENGINE_VERSION = "0.3.0";
export const MAX_ACTIONS = 240;
export const assumptions = [
  ...registry.assumptions,
  "Dữ liệu đột phá phục vụ tra cứu và chọn nhánh. Các biến thể chưa được thực thi trong mô hình.",
];
export type Move = typeof registry.moves.miraidon[number] & {element?:string; critFactor?:number; skillId?:string; neutralAgainst?:string[]; fixedEffect?:number; defenseWeight?:number; specialDefenseWeight?:number};
export type BattleModel = {
  attacks:ReadonlyMap<string, Move[]>;
  random:(seed:number)=>()=>number;
  damage:(move:Move, source:Profile, destination:Profile, attack:number, defense:number, scale:number, roll:number)=>number;
  rageOnDamage:(lost:number, maxHp:number)=>number;
};
const moves: Record<string, Move[]> = registry.moves;
export const engineProfiles = Object.fromEntries(Object.entries(moves).map(([id, set]) => [
  id, {source: registry.sections[id as keyof typeof registry.sections], moves: set.map(m => m.name)},
]));
export const blockedPairs = [["source-25-01", "source-25-05"]];

export function teamProblem(team: Profile[]) {
  const ids = new Set(team.map(p => p.id));
  if (team.length > 3) return "Mỗi đội tối đa ba Pokémon.";
  if (team.length !== ids.size) return "Một dạng chỉ xuất hiện một lần mỗi đội.";
  if (team.some(p => p.archiveOnly)) return "Phân đội hiện hành chỉ dùng Arceus Sáng Thế CH Dynamax.";
  if (blockedPairs.some(pair => pair.every(id => ids.has(id)))) return "Ceruledge và Armarouge không thể chung đội.";
  return null;
}
export function validateTeams(left: Profile[], right: Profile[], mode: RunRequest["mode"]) {
  if (mode === "strict") throw new Error("Strict Mode bị chặn: thiếu công thức sát thương cơ sở và tương tác hệ đã xác minh.");
  if (left.length !== right.length || left.length < 1 || left.length > 3) throw new Error("Chọn hai đội cùng kích thước từ 1 đến 3.");
  for (const team of [left, right]) {
    const problem = teamProblem(team);
    if (problem) throw new Error(problem);
    if (team.some(p => !moves[p.id] || Object.values(p.stats).some(v => v === null))) {
      throw new Error("Đội có hồ sơ chưa đủ dữ liệu thực thi.");
    }
  }
}
type Unit = {
  id: string; profile: Profile; stats:Profile["stats"]; attacks:Move[]; side: number; maxHp: number; hp: number;
  clock: number; interval: number; tiebreak: number;
  rage: number; armor: number; stunned: number; guard: boolean;
  shield: number; lockedShield: boolean; cooldowns: Map<string, number>;
};
const round = (n: number) => Math.round(n * 1000) / 1000;

function random(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}
export function damageComponent(amount: number, hp: number, kind: string, resonance: number, immune: boolean, armor: boolean,
                                increases: number[] = [], reductions: number[] = []) {
  if (kind === "normal") {
    amount *= increases.reduce((s, x) => s * (1 + x), 1) * reductions.reduce((s, x) => s * (1 - x), 1);
    if (!immune) amount *= 1 + .5 * resonance;
  }
  if (armor && kind !== "true") amount = Math.min(amount, .25 * hp);
  return Math.max(0, amount);
}
function attackStat(move:Move, actor:Unit, kind:string) {
  const usePhysical=move.special_uses_dam || kind==="dam";
  return actor.stats[usePhysical?"dam":"crit"]!
    + (kind==="dam" ? (move.defenseWeight??0)*actor.stats.def!+(move.specialDefenseWeight??0)*actor.stats.arm! : 0);
}
function hit(move: Move, actor: Unit, target: Unit, resonance: number, scale: number, model?:BattleModel, rng?:()=>number) {
  if (move.dispel_shield && !target.lockedShield) target.shield = 0;
  const guarded = target.guard && !move.ignore_guard;
  if (guarded || move.dispel_guard) target.guard = false;
  if (guarded) return [{kind:"guard", hpDamage:0, absorbed:0}];
  const criticalRoll = model ? rng!() : 1;
  const parts = move.kinds.map((kind): [string, number] => {
    const attack = attackStat(move,actor,kind);
    const defense = target.stats[kind === "crit" ? "arm" : "def"]!;
    const base = model ? model.damage(move,actor.profile,target.profile,attack,defense,scale,criticalRoll)
      : scale * move.power * attack / (move.pierce_defense ? 180 : defense + 80);
    return ["normal", base];
  });
  if (move.harvest) parts.push(["harvest", move.harvest * target.maxHp]);
  const events = parts.map(([kind, value]) => {
    const amount = damageComponent(value, target.maxHp, kind, resonance, target.profile.resonant, !!target.armor);
    const absorbed = move.pierce_shield ? 0 : Math.min(amount, target.shield);
    target.shield -= absorbed;
    const dealt = Math.min(target.hp, amount - absorbed);
    target.hp -= dealt;
    if (model) target.rage = Math.min(100, target.rage + model.rageOnDamage(dealt,target.maxHp));
    return {kind, hpDamage: round(dealt), absorbed: round(absorbed)};
  });
  if (move.stun && target.hp > 0) target.stunned = 1;
  return events;
}
function choose(actor: Unit, enemies: Unit[], allies: Unit[], strategy: RunRequest["strategy"], model?:BattleModel) {
  const possible = actor.attacks.filter(m => !actor.cooldowns.get(m.name) && (!m.rage || actor.rage === 100));
  if (strategy === "defensive" && !allies.some(a => a.armor)) {
    const support = possible.find(m => m.armor);
    if (support) return {move: support, targets: allies};
  }
  const priority = (u: Unit) => {
    if (strategy === "focus") return u.hp;
    if (model && strategy === "defensive") return -Math.max(u.stats.dam!,u.stats.crit!);
    return u.hp / u.maxHp;
  };
  const focus = enemies.reduce((a,b) => priority(b)<priority(a) ? b : a);
  let move:Move|undefined;
  let best=-1;
  for (const candidate of possible) {
    if (!candidate.kinds.length) continue;
    const targets = candidate.target === "all" ? enemies : [focus];
    const score = model ? targets.reduce((sum,target)=>sum+candidate.kinds.reduce((damage,kind)=>{
      const attack=attackStat(candidate,actor,kind);
      const defense=target.stats[kind==="crit"?"arm":"def"]!;
      return damage+model.damage(candidate,actor.profile,target.profile,attack,defense,1,1);
    },0),0)
      : (candidate.power*candidate.kinds.length+100*candidate.harvest)*targets.length;
    if (score > best) {move=candidate;best=score;}
  }
  return {move, targets: !move ? [] : move.target === "all" ? enemies : [focus]};
}

type Winner = "left" | "right" | "draw";
const blankTotals = () => ({damage:0, harvest:0, received:0, absorbed:0, actions:0});
type Totals = ReturnType<typeof blankTotals>;
const totalKeys = ["damage", "harvest", "received", "absorbed", "actions"] as const;

export function openingStats(profile:Profile) {
  const stats = {...profile.stats};
  if (profile.id === "miraidon" && stats.crit !== null && stats.dam !== null) stats.crit += .36 * stats.dam;
  if (profile.id === "koraidon" && stats.hp !== null && stats.crit !== null) stats.hp += .50 * stats.crit;
  return stats;
}

export function simulate(left: Profile[], right: Profile[], request: Pick<RunRequest,"scale"|"strategy">, seed: number, trace: boolean, model?:BattleModel) {
  const rng = model ? model.random(seed) : random(seed);
  const units: Unit[] = [left, right].flatMap((team, side) => team.map((profile, i) => {
    const stats = openingStats(profile);
    const maxHp = stats.hp!;
    const interval = 1000 / stats.speed!;
    return {stats, attacks:model?.attacks.get(profile.id)??moves[profile.id], id:`${side}:${i}:${profile.id}`, profile, side, maxHp, hp:maxHp, interval, clock:interval,
      tiebreak:rng(), rage:0, armor:0, stunned:0, guard:false, shield:0, lockedShield:false, cooldowns:new Map()};
  }));
  const resonanceBySide = [left, right].map(team => team.filter(p => p.resonant).length);
  const totals: Record<string, Totals> = Object.fromEntries(units.map(unit => [unit.id, blankTotals()]));
  const events: Event[] = [];
  let winner: Winner = "draw";
  let actions = 0;
  for (let turn = 1; turn <= MAX_ACTIONS; turn++) {
    const active = units.filter(u => u.hp > 0);
    const actor = [...active].sort((a, b) => a.clock - b.clock || a.tiebreak - b.tiebreak)[0];
    const allies = active.filter(u => u.side === actor.side);
    const enemies = active.filter(u => u.side !== actor.side);
    actor.clock += actor.interval;
    actions++;
    totals[actor.id].actions++;
    const event: Event = {turn, actor:actor.id, move:null, targets:[], state:null, rage:actor.rage};
    const previousArmor = actor.armor;
    for (const [name, cd] of actor.cooldowns) actor.cooldowns.set(name, Math.max(0, cd - 1));
    if (actor.stunned) {
      actor.stunned--;
      actor.armor = 0;
      event.state = "stunned";
    } else {
      const {move, targets} = choose(actor, enemies, allies, request.strategy,model);
      if (move) {
        event.move = move.name;
        actor.cooldowns.set(move.name, move.cooldown);
        actor.rage = move.rage ? 0 : Math.min(100, actor.rage + (move.kinds.length ? 30 : 0));
        const resonance = resonanceBySide[actor.side];
        for (const target of targets) {
          if (move.armor && target.profile.types.includes("Rồng")) target.armor = 1;
          const parts = move.kinds.length ? hit(move,actor,target,resonance,request.scale,model,rng) : [];
          for (const part of parts) {
            totals[actor.id].damage += part.hpDamage;
            totals[target.id].received += part.hpDamage;
            totals[target.id].absorbed += part.absorbed;
            if (part.kind === "harvest") totals[actor.id].harvest += part.hpDamage;
          }
          if (!target.hp) actor.rage = Math.min(100, actor.rage + 50);
          event.targets.push({id:target.id, hp:round(target.hp), maxHp:target.maxHp, parts});
        }
        if (move.reset_self) actor.cooldowns.clear();
      }
      if (previousArmor || !move?.armor) actor.armor = 0;
    }
    event.rage = actor.rage;
    if (trace) events.push(event);
    if (enemies.every(u => u.hp <= 0)) {
      winner = actor.side === 0 ? "left" : "right";
      break;
    }
  }
  return {winner, actions, events, seed, totals};
}
export function runBatch(profiles: Profile[], version: string, request: RunRequest, progress: (n:number)=>void): RunResult {
  const lookup = new Map(profiles.map(profile => [profile.id, profile]));
  const get = (ids: string[]) => ids.map(id => {
    const profile = lookup.get(id);
    if (!profile) throw new Error("Không tìm thấy hồ sơ đã chọn.");
    return profile;
  });
  const left = get(request.left), right = get(request.right);
  validateTeams(left, right, request.mode);
  if (!Number.isInteger(request.count) || request.count < 1 || request.count > 1000 ||
      !Number.isSafeInteger(request.seed) || request.seed < 0 || request.seed > 2 ** 32 - 1 ||
      !Number.isFinite(request.scale) || request.scale < .2 || request.scale > .9) {
    throw new Error("Kiểm tra số trận, seed và hệ số trước khi chạy.");
  }
  const counts = {left:0, right:0, draw:0};
  const totals: Record<string, Totals> = {};
  let actions = 0;
  const first = simulate(left, right, request, request.seed, true);
  for (let i = 0; i < request.count; i++) {
    const result = i === 0 ? first : simulate(left, right, request, request.seed + i, false);
    counts[result.winner]++;
    actions += result.actions;
    for (const [id, values] of Object.entries(result.totals)) {
      const acc = totals[id] ??= blankTotals();
      for (const key of totalKeys) acc[key] += values[key] / request.count;
    }
    if ((i + 1) % 20 === 0 || i + 1 === request.count) progress(i + 1);
  }
  const n = request.count, p = counts.left / n, z = 1.96;
  const center = p + z*z/ (2*n), radius = z * Math.sqrt(p*(1-p)/n + z*z/(4*n*n));
  const denominator = 1 + z*z/n;
  return {counts, example:first, actionsMean:actions/n, meanTotals:totals, assumptions,
    dataVersion:version, engineVersion:ENGINE_VERSION,
    leftWinInterval:[Math.max(0,(center-radius)/denominator), Math.min(1,(center+radius)/denominator)]};
}

export function optimize(profiles: Profile[], version: string, opponents: string[], locked: string[], seed: number, scale: number): Optimization {
  const pool = Object.fromEntries(profiles.filter(p => !p.archiveOnly && p.id in moves).map(p => [p.id, p]));
  if ([...opponents, ...locked].some(id=>!pool[id]) || new Set(locked).size !== locked.length ||
      !Number.isSafeInteger(seed) || seed < 0 || seed > 2**32-1 || !Number.isFinite(scale) || scale < .2 || scale > .9) {
    throw new Error("Kiểm tra đội đối thủ, thành viên khóa, seed và hệ số.");
  }
  const right = opponents.map(id => pool[id]);
  validateTeams(right, right, "research");
  if (right.length !== 3) throw new Error("Chọn đủ ba đối thủ.");
  const ids = Object.keys(pool).sort();
  const leaders: Optimization["leaders"] = [];
  const request: RunRequest = {left:[], right:opponents, count:3, seed, scale, strategy:"balanced", mode:"research"};
  for (let a = 0; a < ids.length - 2; a++) {
    for (let b = a + 1; b < ids.length - 1; b++) {
      for (let c = b + 1; c < ids.length; c++) {
        const team = [ids[a], ids[b], ids[c]];
        const left = team.map(id => pool[id]);
        if (!locked.every(id => team.includes(id)) || teamProblem(left)) continue;
        const outcomes = Array.from({length:3}, (_, i) => simulate(left, right, request, seed + i, false).winner);
        const wins = outcomes.filter(w => w === "left").length;
        const draws = outcomes.filter(w => w === "draw").length;
        leaders.push({ids:team, wins, draws, losses:3-wins-draws});
      }
    }
  }
  leaders.sort((a, b) => b.wins - a.wins || b.draws - a.draws);
  return {candidates:leaders.length, trialsPerTeam:3, version, engineVersion:ENGINE_VERSION, seed, scale, leaders:leaders.slice(0,12)};
}
