#!/usr/bin/env bash
# نسخ احتياطي يومي لقاعدة البيانات والصور المرفوعة. أضفه إلى crontab:
#   30 3 * * * /path/to/project/deploy/backup.sh >> /var/log/albaraa-backup.log 2>&1
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"
DEST="${BACKUP_DIR:-$HOME/backups/albaraa}"
STAMP="$(date +%Y-%m-%d_%H%M)"
mkdir -p "$DEST"
mongodump --uri="${MONGO_URI:-mongodb://127.0.0.1:27017/albaraa}" --archive="$DEST/db-$STAMP.gz" --gzip
tar -czf "$DEST/uploads-$STAMP.tar.gz" -C "$DIR/server" uploads
# الاحتفاظ بآخر 14 نسخة فقط
ls -1t "$DEST"/db-*.gz | tail -n +15 | xargs -r rm --
ls -1t "$DEST"/uploads-*.tar.gz | tail -n +15 | xargs -r rm --
echo "backup done: $STAMP"
