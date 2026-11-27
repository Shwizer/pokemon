"""Small exhaustive search over explicitly executable profiles."""
from itertools import combinations

from .engine import simulate, validate_teams
from .moves import MOVES


def optimize(profiles, opponent_ids, locked_ids, seed, scale):
    candidates = {p["id"]: p for p in profiles if p["id"] in MOVES and not p["soloOnly"]}
    if any(key not in candidates for key in (*opponent_ids, *locked_ids)):
        raise ValueError("Chỉ sử dụng hồ sơ thực thi được trong PvP 3v3.")
    if len(set(locked_ids)) != len(locked_ids):
        raise ValueError("Danh sách khóa chứa dạng trùng.")
    opponents = [candidates[key] for key in opponent_ids]
    validate_teams(opponents, opponents, "research")
    locked = set(locked_ids)
    scores = []
    for ids in combinations(sorted(candidates), 3):
        if not locked.issubset(ids):
            continue
        proposed = [candidates[key] for key in ids]
        outcomes = [simulate(proposed, opponents, seed=seed + i, scale=scale, trace=False)
                    for i in range(3)]
        wins = sum(result["winner"] == "left" for result in outcomes)
        draws = sum(result["winner"] == "draw" for result in outcomes)
        scores.append({"ids": ids, "wins": wins, "draws": draws, "losses": 3-wins-draws})
    scores.sort(key=lambda row: (-row["wins"], -row["draws"], row["ids"]))
    return {"candidates": len(scores), "trialsPerTeam": 3, "leaders": scores[:12]}
