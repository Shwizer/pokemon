#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
# Lưu trữ: so khớp kết quả v3.6 chỉ đúng với engine ≤ v4.1 (công thức F₀/K). Chạy tại commit cfb9d11.
echo "check-legacy-v40.sh là kiểm tra lưu trữ của engine ≤ v4.1; chạy tại commit cfb9d11 (git worktree add ../pokemon-v41 cfb9d11)." >&2
exit 1
output=$(mktemp -d)
trap 'rm -rf "$output"' EXIT
node tools/unified-diagnostic.mjs --diagnostic --out "$output/smoke"
node tools/unified-diagnostic.mjs --diagnostic --regression --n 100 --out "$output/regression"
for scope in smoke regression; do
  for file in "$output/$scope"/*; do
    name=$(basename "$file")
    if [[ $name != summary.json ]]; then
      cmp "$file" "reports/combat-v3.6/$scope/$name"
    fi
  done
  node --input-type=module - "$output/$scope/summary.json" "reports/combat-v3.6/$scope/summary.json" <<'JS'
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const [actual,baseline]=process.argv.slice(2).map(path=>JSON.parse(readFileSync(path)));
for (const key of ["mode","version","k","firstSeed","lastSeed","catalog","coverageSha256","coverage","builds","total",
  "endReasons","warnings","timeoutGroups","aiSideChecks"]) assert.deepEqual(actual[key],baseline[key],key);
JS
done
printf '%s\n' 'Legacy v3.6 games, metrics, openings and full smoke traces match.'
