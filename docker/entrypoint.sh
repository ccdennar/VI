#!/bin/sh
# Veritas Imperium container entrypoint.
# Before the app starts (and applies any database migrations), take a snapshot
# of the SQLite database. The previous container has already stopped at this
# point, so a plain file copy is consistent.
set -e

DB_FILE="${DATABASE_URL#file:}"
BACKUP_DIR="${BACKUP_DIR:-/app/data/backups}"
KEEP="${PRESTART_BACKUPS_KEEP:-10}"

if [ -f "$DB_FILE" ]; then
  mkdir -p "$BACKUP_DIR"
  STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
  cp "$DB_FILE" "$BACKUP_DIR/prestart-$STAMP.db"
  [ -f "$DB_FILE-wal" ] && cp "$DB_FILE-wal" "$BACKUP_DIR/prestart-$STAMP.db-wal"
  echo "[entrypoint] Database snapshot: $BACKUP_DIR/prestart-$STAMP.db"
  # Keep only the newest $KEEP snapshots
  ls -1t "$BACKUP_DIR"/prestart-*.db 2>/dev/null | tail -n +"$((KEEP + 1))" | while read -r old; do
    rm -f "$old" "$old-wal"
  done
fi

exec node server.js
