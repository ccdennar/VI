#!/bin/sh
# Nightly backup for the Veritas Imperium stack.
# - Database: consistent online copy using SQLite's .backup command
# - Uploads: compressed tarball
# - Old backups are deleted after RETENTION_DAYS
#
# Backups land in BACKUP_PATH on the host (default /var/backups/veritas-imperium).
# Copy them off the server too (e.g. rclone / restic to object storage).
set -eu

apk add --no-cache sqlite tar gzip > /dev/null

BACKUP_HOUR="${BACKUP_HOUR:-3}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

run_backup() {
  stamp="$(date -u +%Y%m%dT%H%M%SZ)"
  if [ -f /data/veritas.db ]; then
    sqlite3 /data/veritas.db ".backup '/backups/veritas-$stamp.db'"
    gzip -f "/backups/veritas-$stamp.db"
    echo "[backup] database  -> veritas-$stamp.db.gz"
  else
    echo "[backup] no database yet, skipping"
  fi
  tar -czf "/backups/media-$stamp.tar.gz" -C /media .
  echo "[backup] uploads   -> media-$stamp.tar.gz"
  find /backups -maxdepth 1 -type f \( -name 'veritas-*.db.gz' -o -name 'media-*.tar.gz' \) \
    -mtime +"$RETENTION_DAYS" -print -delete | sed 's/^/[backup] expired   -> /'
}

echo "[backup] started; daily run at ${BACKUP_HOUR}:00 (${TZ:-UTC}), keeping ${RETENTION_DAYS} days"
last_run=""
while true; do
  today="$(date +%Y-%m-%d)"
  hour="$(date +%H | sed 's/^0//')"
  if [ "${hour:-0}" -ge "$BACKUP_HOUR" ] && [ "$last_run" != "$today" ]; then
    run_backup || echo "[backup] FAILED"
    last_run="$today"
  fi
  sleep 300
done
