#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
export NEXT_TELEMETRY_DISABLED=1
exec npm --prefix apps/web run dev -- --port "${WEB_PORT:-3000}"
