#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
fixture="$PWD/tests/fixtures/Combat_Engine_v3_3_Alpha2.zip"
printf '%s  %s\n' 'd906ec3b94e1875623970538499c6e3e5065e213be7eb15bf9dca6b2b1a6a77a' "$fixture" | sha256sum -c -
directory=$(mktemp -d)
trap 'rm -rf "$directory"' EXIT
unzip -q "$fixture" -d "$directory"
cd "$directory/Combat_Engine_v3_3_Alpha2"
export PYTHONDONTWRITEBYTECODE=1
python -m unittest discover -v
python benchmark.py --diagnostic --n 1 --out "$directory/smoke.csv"
python benchmark.py --diagnostic --n 100 --out "$directory/n100.csv"
cmp smoke_alpha2.csv "$directory/smoke.csv"
cmp diagnostic_n100.csv "$directory/n100.csv"
python - "$directory" <<'PY'
import csv
import json
import sys
from pathlib import Path

for filename in ("smoke.csv", "n100.csv"):
    with (Path(sys.argv[1]) / filename).open(encoding="utf-8-sig", newline="") as stream:
        rows = list(csv.DictReader(stream))
    result = {key: sum(int(row[key]) for row in rows) for key in ("n", "timeouts", "short_le3", "first_action_wipes")}
    result["galar_games"] = sum(int(row["n"]) for row in rows if "Galar" in (row["side0"], row["side1"]))
    result["galar_wins"] = sum(int(row["wins0"]) if row["side0"] == "Galar" else int(row["wins1"])
                              for row in rows if "Galar" in (row["side0"], row["side1"]))
    if filename == "n100.csv":
        assert result == {"n": 27000, "timeouts": 0, "short_le3": 6249, "first_action_wipes": 1662,
                          "galar_games": 9000, "galar_wins": 1856}
    else:
        assert result["n"] == 270
    print(json.dumps({"checkpoint": filename, **result}))
PY
