import argparse
import json

from apps.api.catalog import load
from .engine import simulate

parser = argparse.ArgumentParser(description="Mô hình nghiên cứu Pokeland Legends Lab")
parser.add_argument("--left", nargs="+", required=True)
parser.add_argument("--right", nargs="+", required=True)
parser.add_argument("--seed", type=int, default=1000)
parser.add_argument("--scale", type=float, choices=(.2, .4, .6, .9), default=.6)
parser.add_argument("--strategy", choices=("balanced", "defensive", "focus"), default="balanced")
parser.add_argument("--mode", choices=("strict", "research"), default="research")
args = parser.parse_args()
catalog = {p["id"]: p for p in load()["profiles"]}
try:
    result = simulate([catalog[key] for key in args.left], [catalog[key] for key in args.right],
                      seed=args.seed, scale=args.scale, strategy=args.strategy, mode=args.mode)
except (ValueError, KeyError) as exc:
    parser.error(str(exc))
print(json.dumps(result, ensure_ascii=False))
