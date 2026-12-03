#!/usr/bin/env bash
# نسخ احتياطي يومي لقاعدة بيانات البراء والصور المرفوعة.
# يقرأ الإعدادات من server/.env (MONGO_URI, UPLOADS_DIR, BACKUP_DIR)
# أضفه إلى crontab:
#   30 3 * * * /var/www/albaraa/deploy/backup.sh >> /var/lib/albaraa/backups/backup.log 2>&1
set -euo pipefail
DIR="$(cd "$(dirname "$0")/.." && pwd)"

if [ -f "$DIR/server/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  . "$DIR/server/.env"
  set +a
fi

MONGO_URI="${MONGO_URI:-mongodb://127.0.0.1:27017/albaraa}"
UPLOADS_DIR="${UPLOADS_DIR:-$DIR/server/uploads}"
DEST="${BACKUP_DIR:-/var/lib/albaraa/backups}"
KEEP="${BACKUP_KEEP:-14}"
STAMP="$(date +%Y-%m-%d_%H%M)"
mkdir -p "$DEST"

# تمرير الرابط عبر ملف مؤقت حتى لا تظهر كلمة المرور في قائمة العمليات
CFG="$(mktemp)"
trap 'rm -f "$CFG"' EXIT
chmod 600 "$CFG"
printf 'uri: "%s"\n' "$MONGO_URI" > "$CFG"

mongodump --config="$CFG" --archive="$DEST/db-$STAMP.gz" --gzip --quiet
[ -d "$UPLOADS_DIR" ] && tar -czf "$DEST/uploads-$STAMP.tar.gz" -C "$(dirname "$UPLOADS_DIR")" "$(basename "$UPLOADS_DIR")"
chmod 600 "$DEST"/db-"$STAMP".gz

# الاحتفاظ بآخر $KEEP نسخة فقط
ls -1t "$DEST"/db-*.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm --
ls -1t "$DEST"/uploads-*.tar.gz 2>/dev/null | tail -n +$((KEEP + 1)) | xargs -r rm --
echo "[$(date '+%F %T')] backup done: $DEST/db-$STAMP.gz"

# الاستعادة عند الحاجة:
#   mongorestore --uri="<MONGO_URI>" --gzip --archive=/var/lib/albaraa/backups/db-XXXX.gz --drop
#   tar -xzf /var/lib/albaraa/backups/uploads-XXXX.tar.gz -C /var/lib/albaraa
