#!/usr/bin/env bash
# Chạy toàn bộ migration + seed + test SQL trên một cụm Postgres tạm.
# Cần Postgres 15+ và PostGIS. Không cần Docker hay Supabase CLI.
#   bash supabase/tests/run-local.sh            # tự dựng cụm tạm
#   DATABASE_URL=postgres://... bash supabase/tests/run-local.sh   # dùng DB có sẵn (CI)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
SUPA="$ROOT/supabase"

if [[ -z "${DATABASE_URL:-}" ]]; then
  PG_BIN="${PG_BIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
  export PATH="$PG_BIN:$PATH"
  TMP="$(mktemp -d)"
  PORT="${PGPORT_TEST:-54329}"
  trap 'pg_ctl -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT
  RUN_AS=()
  if [[ "$(id -u)" == "0" ]]; then
    chown -R postgres "$TMP"
    RUN_AS=(sudo -u postgres env "PATH=$PATH")
  fi
  "${RUN_AS[@]}" initdb -D "$TMP/data" -U postgres --auth=trust -E UTF8 --locale=C.UTF-8 >/dev/null
  "${RUN_AS[@]}" pg_ctl -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" -w start >/dev/null
  DATABASE_URL="postgresql://postgres@/postgres?host=$TMP&port=$PORT"
fi

PSQL=(psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -X)

echo "→ Supabase stubs"
"${PSQL[@]}" -f "$SUPA/tests/supabase-stubs.sql"

for f in "$SUPA"/migrations/*.sql; do
  echo "→ $(basename "$f")"
  "${PSQL[@]}" -o /dev/null -f "$f"
done

echo "→ seed.sql"
"${PSQL[@]}" -f "$SUPA/seed.sql"
"${PSQL[@]}" -f "$SUPA/seed.sql"   # chạy lại phải không lỗi

echo "→ tests"
for f in "$SUPA"/tests/*.test.sql; do
  echo "  · $(basename "$f")"
  "${PSQL[@]}" -o /dev/null -f "$f"
done

# Dữ liệu demo và list quán Hà Nội nạp sau test lõi (test lõi cần DB trống), chạy hai lần để chắc không trùng.
echo "→ seed-demo.sql"
"${PSQL[@]}" -o /dev/null -f "$SUPA/seed-demo.sql"
"${PSQL[@]}" -o /dev/null -f "$SUPA/seed-demo.sql"
echo "→ seed-hanoi-cafes.sql"
"${PSQL[@]}" -o /dev/null -f "$SUPA/seed-hanoi-cafes.sql"
"${PSQL[@]}" -o /dev/null -f "$SUPA/seed-hanoi-cafes.sql"
for f in "$SUPA"/tests/*.demo.sql; do
  echo "  · $(basename "$f")"
  "${PSQL[@]}" -o /dev/null -f "$f"
done

echo "✓ Migration và test SQL đều qua"
