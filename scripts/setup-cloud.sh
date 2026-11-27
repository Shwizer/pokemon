#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

db_image=postgres:17-alpine@sha256:f9cf3e1f0066f0eb0c48707d864f0ac5941e9ff454a072077d97a4d278d07d73
if ! docker container inspect pokeland-lab-db >/dev/null 2>&1; then
  docker run -d --name pokeland-lab-db -e POSTGRES_USER=pokeland \
    -e POSTGRES_PASSWORD=local-dev-only -e POSTGRES_DB=pokeland \
    -p 127.0.0.1:55432:5432 "$db_image"
elif [[ "$(docker inspect -f '{{.State.Running}}' pokeland-lab-db)" != true ]]; then
  docker start pokeland-lab-db
fi

export DATABASE_URL="${DATABASE_URL:-postgresql://pokeland:local-dev-only@127.0.0.1:55432/pokeland}"
uv venv --allow-existing --python 3.12 --cache-dir /tmp/pokeland-uv .venv
uv pip sync --cache-dir /tmp/pokeland-uv --python .venv/bin/python apps/api/requirements.lock
for attempt in {1..30}; do
  if .venv/bin/python -c 'from apps.api.database import connect; connect().close()' 2>/dev/null; then
    break
  fi
  sleep 1
done
.venv/bin/python -m apps.api.database
npm --prefix apps/web ci --cache /tmp/pokeland-npm --no-audit --no-fund
