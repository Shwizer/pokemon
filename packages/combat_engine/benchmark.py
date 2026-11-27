"""Research round robin independent from the historical benchmark."""
import argparse
import json
from itertools import combinations
from time import perf_counter

from apps.api.catalog import load
from .engine import ASSUMPTIONS, VERSION, simulate

PRESETS = {
    "Paldea": ("miraidon", "koraidon", "archaludon"),
    "Unova": ("black-kyurem", "white-kyurem", "unova-kyurem"),
    "Necrozma": ("mega-necrozma", "necrozma-sun", "necrozma-moon"),
}


def benchmark(profiles, count, seed, scales, strategies):
    teams = {name: [profiles[key] for key in ids] for name, ids in PRESETS.items()}
    results = []
    for scale in scales:
        for strategy in strategies:
            matches = []
            for (name_a, team_a), (name_b, team_b) in combinations(teams.items(), 2):
                a_wins = b_wins = draws = actions = 0
                for offset in range(count):
                    reversed_order = offset % 2 == 1
                    left, right = (team_b, team_a) if reversed_order else (team_a, team_b)
                    outcome = simulate(left, right, scale=scale, seed=seed + offset,
                                       strategy=strategy, trace=False)
                    actions += outcome["actions"]
                    if outcome["winner"] == "draw":
                        draws += 1
                    elif (outcome["winner"] == "right") == reversed_order:
                        a_wins += 1
                    else:
                        b_wins += 1
                matches.append({"a": name_a, "b": name_b, "aWins": a_wins, "bWins": b_wins,
                                "draws": draws, "meanActions": actions/count})
            results.append({"scale": scale, "strategy": strategy, "matches": matches})
    return {"teams": PRESETS, "engineVersion": VERSION, "seed": seed,
            "countPerPair": count, "scenarios": results, "assumptions": ASSUMPTIONS}


def main():
    parser = argparse.ArgumentParser(description="Benchmark nghiên cứu độc lập của Lab")
    parser.add_argument("--count", type=int, default=100)
    parser.add_argument("--seed", type=int, default=1000)
    parser.add_argument("--scales", type=float, choices=(.2,.4,.6,.9), nargs="+", default=[.4,.6,.9])
    parser.add_argument("--strategies", choices=("balanced","defensive","focus"),
                        nargs="+", default=["balanced"])
    args = parser.parse_args()
    if not 1 <= args.count <= 10000:
        parser.error("Mỗi cặp cần từ 1 đến 10.000 trận.")
    source = load()
    by_id = {p["id"]: p for p in source["profiles"]}
    started = perf_counter()
    result = benchmark(by_id, args.count, args.seed, args.scales, args.strategies)
    result["seconds"] = round(perf_counter() - started, 3)
    result["sourceVersion"] = source["version"]
    result["sourceSha256"] = source["sha256"]
    print(json.dumps(result, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
