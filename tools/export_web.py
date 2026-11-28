"""Generate versioned, static data consumed by the browser."""
import json
from pathlib import Path
import shutil

from .breakthrough import integrate
from .catalog import load
from .mechanics import integrate_pvp

ROOT = Path(__file__).resolve().parents[1]


def main():
    data = integrate_pvp(integrate(load()))
    destination = ROOT / "apps/web/public/catalog"
    destination.mkdir(parents=True, exist_ok=True)
    for kind, document in data["documents"].items():
        source = ROOT / "data/source" / document["filename"]
        shutil.copyfile(source, destination / f"{kind}.md")
    (destination / f"{data['version']}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n",
                                           encoding="utf-8")
    variants = sum(len(slot["choices"]) for p in data["profiles"]
                   for slot in p.get("breakthrough", {}).get("slots", []))
    print(f"{len(data['profiles'])} profiles; {variants} breakthrough branches; {len(data['issues'])} audit records")


if __name__ == "__main__":
    main()
