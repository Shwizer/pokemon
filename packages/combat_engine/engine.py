"""Bounded, deterministic research model with a structured event stream."""
import math
import random
from dataclasses import dataclass, field

from .moves import MOVES, Move

VERSION = "0.1.0"
MAX_ACTIONS = 240
ASSUMPTIONS = [
    "Mô hình nghiên cứu; sát thương cơ sở theo xấp xỉ mục 19.2, không dùng công thức máy chủ.",
    "Đồng hồ 1000 / Speed; giới hạn 240 hành động tính hòa; seed phân thứ tự khi đồng tốc.",
    "Tất cả tương tác hệ trung tính; chưa áp dụng STAB, né, bạo kích, nội tại riêng, Pro hay trang bị.",
    "Dùng sáu chỉ số gốc; Nộ thử nghiệm chỉ tăng 30 khi tấn công và 50 khi kết liễu.",
    "Sát thương hỗn hợp dùng từng cặp công/thủ; riêng mẫu Collision Course dùng DAM cho đòn đặc biệt.",
    "Mỗi chiêu chỉ thực thi phần được ghi trong danh mục độ bao phủ. Thiếu lựa chọn hợp lệ thì chờ.",
    "Hồi chiêu và thời hạn tính theo lượt người sở hữu; Giáp Nặng áp trước hấp thụ khiên.",
    "Resonant Power chỉ đếm chủ sở hữu còn trụ; tương tác khi gục chưa xác minh.",
]


@dataclass
class Combatant:
    profile: dict
    side: int
    slot: int
    hp: float = field(init=False)
    rage: int = 0
    armor: int = 0
    stunned: int = 0
    guard: bool = False
    shield: float = 0
    locked_shield: bool = False
    cooldowns: dict = field(default_factory=dict)
    clock: float = 0

    def __post_init__(self):
        self.hp = self.max_hp
        self.clock = self.interval

    @property
    def max_hp(self):
        return self.profile["stats"]["hp"]

    @property
    def interval(self):
        return 1000 / self.profile["stats"]["speed"]

    @property
    def id(self):
        return f"{self.side}:{self.slot}:{self.profile['id']}"


def damage_component(amount, max_hp, kind="normal", *, increases=(), reductions=(),
                     resonance=0, immune=False, armor=False):
    if kind == "normal":
        amount *= math.prod(1 + x for x in increases) * math.prod(1 - x for x in reductions)
        if not immune:
            amount *= 1 + 0.5 * resonance
    if armor and kind != "true":
        amount = min(amount, .25 * max_hp)
    return max(0, amount)


def matchup_multiplier(multiplier, increases=(), reductions=()):
    excess = max(0, multiplier - 1)
    return min(multiplier, 1) + excess * math.prod(1 + x for x in increases) * math.prod(
        1 - x for x in reductions
    )


def resolve_hit(move, actor, target, resonance, scale):
    if move.dispel_shield and not target.locked_shield:
        target.shield = 0
    guarded = target.guard and not move.ignore_guard
    if guarded or move.dispel_guard:
        target.guard = False
    if guarded:
        return [{"kind": "guard", "hpDamage": 0, "absorbed": 0}]
    parts = []
    for kind in move.kinds:
        attack_kind = "dam" if move.special_uses_dam else kind
        defense = "arm" if kind == "crit" else "def"
        divisor = 180 if move.pierce_defense else target.profile["stats"][defense] + 80
        parts.append(("normal", scale * move.power * actor.profile["stats"][attack_kind] / divisor))
    if move.harvest:
        parts.append(("harvest", move.harvest * target.max_hp))
    events = []
    for kind, amount in parts:
        amount = damage_component(amount, target.max_hp, kind, resonance=resonance,
                                  immune=target.profile["resonant"], armor=target.armor > 0)
        absorbed = 0 if move.pierce_shield else min(amount, target.shield)
        target.shield -= absorbed
        dealt = min(target.hp, amount - absorbed)
        target.hp -= dealt
        events.append({"kind": kind, "hpDamage": round(dealt, 3), "absorbed": round(absorbed, 3)})
    if move.stun and target.hp > 0:
        target.stunned = 1
    return events


def choose(actor, enemies, allies, strategy):
    possible = [m for m in MOVES[actor.profile["id"]] if not actor.cooldowns.get(m.name)
                and (not m.rage or actor.rage == 100)]
    target = min(enemies, key=lambda x: x.hp if strategy == "focus" else x.hp / x.max_hp)
    if strategy == "defensive":
        support = next((m for m in possible if m.armor), None)
        if support and not any(a.armor for a in allies):
            return support, allies
    strikes = [m for m in possible if m.kinds]
    if not strikes:
        return None, []
    action = max(strikes, key=lambda m: (m.power * len(m.kinds) + 100 * m.harvest) *
                 (len(enemies) if m.target == "all" else 1))
    return action, enemies if action.target == "all" else [target]


def validate_teams(left, right, mode):
    if mode == "strict":
        raise ValueError("Strict Mode bị chặn: thiếu công thức sát thương cơ sở và tương tác hệ đã xác minh.")
    if len(left) != len(right) or not 1 <= len(left) <= 3:
        raise ValueError("Chọn hai đội cùng kích thước từ 1 đến 3.")
    for team in (left, right):
        if len({p["id"] for p in team}) != len(team):
            raise ValueError("Một dạng chỉ xuất hiện một lần mỗi đội.")
        if len(team) > 1 and any(p["soloOnly"] for p in team):
            raise ValueError("Arceus chỉ được đánh giá solo.")
        if any(p["id"] not in MOVES or any(v is None for v in p["stats"].values()) for p in team):
            raise ValueError("Đội có hồ sơ chưa đủ dữ liệu thực thi.")


def simulate(left, right, *, seed=1000, scale=.6, strategy="balanced", mode="research", trace=True):
    validate_teams(left, right, mode)
    rng = random.Random(seed)
    units = [Combatant(p, side, i) for side, team in enumerate((left, right)) for i, p in enumerate(team)]
    tie = {u.id: rng.random() for u in units}
    log = []
    totals = {u.id: {"damage": 0, "harvest": 0, "received": 0, "absorbed": 0, "actions": 0}
              for u in units}
    winner = "draw"
    for turn in range(1, MAX_ACTIONS + 1):
        active = [u for u in units if u.hp > 0]
        actor = min(active, key=lambda u: (u.clock, tie[u.id]))
        allies = [u for u in active if u.side == actor.side]
        enemies = [u for u in active if u.side != actor.side]
        if not enemies:
            winner = "left" if actor.side == 0 else "right"
            break
        actor.clock += actor.interval
        totals[actor.id]["actions"] += 1
        event = {"turn": turn, "actor": actor.id, "move": None, "targets": [], "state": None}
        previous_armor = actor.armor
        actor.cooldowns = {name: max(0, n - 1) for name, n in actor.cooldowns.items()}
        if actor.stunned:
            actor.stunned -= 1
            event["state"] = "stunned"
        else:
            move, targets = choose(actor, enemies, allies, strategy)
            if move:
                event["move"] = move.name
                actor.cooldowns[move.name] = move.cooldown
                actor.rage = 0 if move.rage else min(100, actor.rage + (30 if move.kinds else 0))
                for target in targets:
                    if move.armor and "Rồng" in target.profile["types"]:
                        target.armor = 1
                    parts = resolve_hit(move, actor, target, sum(u.profile["resonant"] for u in allies),
                                        scale) if move.kinds else []
                    for part in parts:
                        totals[actor.id]["damage"] += part["hpDamage"]
                        totals[target.id]["received"] += part["hpDamage"]
                        totals[target.id]["absorbed"] += part["absorbed"]
                        if part["kind"] == "harvest":
                            totals[actor.id]["harvest"] += part["hpDamage"]
                    if not target.hp:
                        actor.rage = min(100, actor.rage + 50)
                    event["targets"].append({"id": target.id, "hp": round(target.hp, 3),
                                             "maxHp": target.max_hp, "parts": parts,
                                             "rage": target.rage})
                if move.reset_self:
                    actor.cooldowns.clear()
            if previous_armor or not move or not move.armor:
                actor.armor = 0
        if actor.stunned == 0 and event["state"] == "stunned":
            actor.armor = 0
        event["rage"] = actor.rage
        if trace:
            log.append(event)
        if not any(u.hp > 0 for u in enemies):
            winner = "left" if actor.side == 0 else "right"
            break
    return {"winner": winner, "actions": turn, "events": log, "seed": seed, "totals": totals}
