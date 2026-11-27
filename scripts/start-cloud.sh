#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
docker start pokeland-lab-db >/dev/null
export DATABASE_URL="${DATABASE_URL:-postgresql://pokeland:local-dev-only@127.0.0.1:55432/pokeland}"
export NEXT_TELEMETRY_DISABLED=1

api_pid=''
worker_pid=''
trap 'for pid in "$api_pid" "$worker_pid"; do if [[ -n "$pid" ]]; then kill "$pid" 2>/dev/null || true; fi; done' EXIT
for attempt in {1..30}; do
  if .venv/bin/python -c 'from apps.api.database import connect; connect().close()' 2>/dev/null; then
    break
  fi
  sleep 1
done
.venv/bin/uvicorn apps.api.main:app --host 127.0.0.1 --port 8000 &
api_pid=$!
for attempt in {1..30}; do
  kill -0 "$api_pid"
  if curl --silent --fail http://127.0.0.1:8000/api/health >/dev/null; then
    break
  fi
  sleep 1
done
curl --silent --fail http://127.0.0.1:8000/api/health >/dev/null
.venv/bin/python -m apps.api.jobs &
worker_pid=$!
npm --prefix apps/web run dev -- --port "${WEB_PORT:-3000}"
