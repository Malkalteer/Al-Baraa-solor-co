#!/usr/bin/env bash
# ======================================================================
#  إعداد قاعدة بيانات خاصة بشركة البراء على نفس السيرفر + إنشاء server/.env
#
#  ما يفعله السكربت:
#   1) ينشئ قاعدة بيانات منفصلة اسمها "albaraa" داخل MongoDB المثبت لديك
#   2) ينشئ مستخدم MongoDB خاص بها (albaraa_app) بكلمة مرور عشوائية قوية،
#      صلاحيته على قاعدة البراء فقط
#   3) ينشئ مجلداً خاصاً للبيانات: /var/lib/albaraa (الصور + النسخ الاحتياطية)
#   4) يولّد JWT_SECRET عشوائياً، ويكتب كل الإعدادات في server/.env (صلاحية 600)
#
#  التشغيل (من مجلد المشروع):   bash deploy/setup-env.sh
#  آمن للتكرار: إعادة تشغيله تجدد كلمة مرور مستخدم القاعدة دون حذف أي بيانات.
# ======================================================================
set -euo pipefail

cd "$(dirname "$0")/.."
ENV_FILE="server/.env"
DB_NAME="${DB_NAME:-albaraa}"
DB_USER="${DB_USER:-albaraa_app}"
DATA_DIR="${DATA_DIR:-/var/lib/albaraa}"
MONGO_HOST="${MONGO_HOST:-127.0.0.1:27017}"

say()  { printf '\n\033[1;32m%s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m⚠ %s\033[0m\n' "$*"; }
die()  { printf '\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }

command -v mongosh >/dev/null || die "mongosh غير مثبت. ثبّته: https://www.mongodb.com/docs/mongodb-shell/install/"
command -v openssl >/dev/null || die "openssl غير مثبت: sudo apt install -y openssl"

if [ -f "$ENV_FILE" ] && [ "${FORCE:-}" != "1" ]; then
  read -rp "الملف $ENV_FILE موجود. هل تريد استبداله؟ (البيانات لن تُحذف) [y/N]: " ans
  [[ "$ans" =~ ^[Yy]$ ]] || die "تم الإلغاء."
  cp "$ENV_FILE" "$ENV_FILE.bak.$(date +%s)"
fi

# ---------- 1) بيانات المدير ----------
say "1) حساب مدير لوحة التحكم"
[ -n "${ADMIN_EMAIL:-}" ] || read -rp "البريد الإلكتروني للمدير: " ADMIN_EMAIL
[[ "$ADMIN_EMAIL" == *@*.* ]] || die "البريد الإلكتروني غير صحيح"
if [ -z "${ADMIN_PASSWORD:-}" ]; then
  read -rsp "كلمة مرور المدير (8 أحرف على الأقل): " ADMIN_PASSWORD; echo
  read -rsp "أعد كتابة كلمة المرور: " p2; echo
  [ "$ADMIN_PASSWORD" = "$p2" ] || die "كلمتا المرور غير متطابقتين"
fi
[ "${#ADMIN_PASSWORD}" -ge 8 ] || die "كلمة المرور قصيرة (8 أحرف على الأقل)"
[[ "$ADMIN_PASSWORD" != *"'"* && "$ADMIN_PASSWORD" != *$'\n'* ]] || die "كلمة المرور لا يجب أن تحتوي على علامة '"
[ -n "${ADMIN_NAME:-}" ] || read -rp "اسم المدير [مدير الموقع]: " ADMIN_NAME
ADMIN_NAME="${ADMIN_NAME:-مدير الموقع}"
ADMIN_NAME="${ADMIN_NAME//\'/}"
[ -n "${GEMINI_API_KEY+x}" ] || read -rp "مفتاح Gemini للمستشار الذكي (اختياري، اضغط Enter للتخطي): " GEMINI_API_KEY
[ -n "${DOMAIN_HTTPS+x}" ] || read -rp "هل سيعمل الموقع عبر HTTPS (دومين + شهادة)؟ [Y/n]: " DOMAIN_HTTPS
[[ "${DOMAIN_HTTPS:-Y}" =~ ^[Nn]$ ]] && COOKIE_SECURE=false || COOKIE_SECURE=true

# ---------- 2) الاتصال بـ MongoDB ----------
say "2) الاتصال بـ MongoDB على $MONGO_HOST"
MONGO_ADMIN=()
probe=$(mongosh --quiet "mongodb://$MONGO_HOST/admin" --eval 'try { print(db.runCommand({listDatabases:1}).ok) } catch(e) { print("AUTH") }' 2>&1 || true)
if [ "$probe" = "1" ]; then
  AUTH_ENABLED=false
elif [[ "$probe" == *AUTH* || "$probe" == *"requires authentication"* || "$probe" == *Unauthorized* ]]; then
  AUTH_ENABLED=true
  echo "MongoDB يعمل بنظام المصادقة. أدخل حساب مدير MongoDB (الذي أنشأته عند تثبيت MongoDB):"
  [ -n "${MONGO_ADMIN_USER:-}" ] || read -rp "اسم مستخدم مدير MongoDB: " MONGO_ADMIN_USER
  MONGO_ADMIN=(-u "$MONGO_ADMIN_USER" --authenticationDatabase admin)
  # لا تُمرَّر كلمة المرور في سطر الأوامر؛ mongosh سيطلبها. (للاختبار الآلي فقط: MONGO_ADMIN_PASSWORD)
  [ -n "${MONGO_ADMIN_PASSWORD:-}" ] && MONGO_ADMIN+=(-p "$MONGO_ADMIN_PASSWORD")
else
  die "تعذر الاتصال بـ MongoDB على $MONGO_HOST:
$probe
تأكد أن الخدمة تعمل: sudo systemctl status mongod"
fi

# ---------- 3) قاعدة البيانات والمستخدم الخاص بالبراء ----------
say "3) إنشاء قاعدة البيانات '$DB_NAME' والمستخدم '$DB_USER'"
DB_PASS="$(openssl rand -hex 24)"
out=$(mongosh --quiet "${MONGO_ADMIN[@]}" "mongodb://$MONGO_HOST/$DB_NAME" --eval "
  const roles = [{ role: 'readWrite', db: '$DB_NAME' }];
  if (db.getUser('$DB_USER')) { db.updateUser('$DB_USER', { pwd: '$DB_PASS', roles }); print('USER_UPDATED'); }
  else { db.createUser({ user: '$DB_USER', pwd: '$DB_PASS', roles }); print('USER_CREATED'); }
  try { const net = db.adminCommand({ getCmdLineOpts: 1 }).parsed?.net || {}; print('BIND_IP=' + (net.bindIpAll ? '0.0.0.0' : (net.bindIp ?? '127.0.0.1'))); } catch (e) {}
" 2>&1 || true)
[[ "$out" == *USER_CREATED* || "$out" == *USER_UPDATED* ]] || die "فشل إنشاء المستخدم:
$out"
[[ "$out" == *USER_CREATED* ]] && echo "✔ تم إنشاء المستخدم $DB_USER" || echo "✔ تم تحديث كلمة مرور المستخدم $DB_USER (البيانات كما هي)"
BIND_IP=$(printf '%s\n' "$out" | sed -n 's/^BIND_IP=//p')
if [[ "$BIND_IP" == *0.0.0.0* || "$BIND_IP" == *"::"* || "$BIND_IP" == "*" ]]; then
  BIND_WARN=1
fi

MONGO_URI="mongodb://$DB_USER:$DB_PASS@$MONGO_HOST/$DB_NAME?authSource=$DB_NAME"

# تحقق أن المستخدم الجديد يستطيع الكتابة في قاعدته
mongosh --quiet "$MONGO_URI" --eval "const c = db.getCollection('setup_check'); c.insertOne({ at: new Date() }); c.drop(); print('ok')" | grep -q ok \
  || die "تم إنشاء المستخدم لكن تعذر الاتصال به"
echo "✔ قاعدة '$DB_NAME' جاهزة ويصل إليها المستخدم '$DB_USER' فقط"

# ---------- 4) مجلد البيانات ----------
say "4) مجلد البيانات الخاص بالبراء: $DATA_DIR"
SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
$SUDO mkdir -p "$DATA_DIR/uploads" "$DATA_DIR/backups"
$SUDO chown -R "$(id -un):$(id -gn)" "$DATA_DIR"
chmod 750 "$DATA_DIR"
# نقل الصور القديمة إن وجدت في server/uploads
if compgen -G "server/uploads/*.*" >/dev/null; then
  cp -n server/uploads/*.* "$DATA_DIR/uploads/" 2>/dev/null || true
  echo "تم نسخ الصور الموجودة إلى $DATA_DIR/uploads"
fi

# ---------- 5) كتابة server/.env ----------
say "5) كتابة $ENV_FILE"
JWT_SECRET="$(openssl rand -hex 48)"
# منفذ خاص بالبراء: نحتفظ بالمنفذ الحالي إن وُجد، وإلا نختار أول منفذ فارغ من 5055
OLD_PORT=$(grep -hs '^PORT=' "$ENV_FILE.bak."* 2>/dev/null | tail -1 | cut -d= -f2 || true)
port_busy() { ss -ltnH "( sport = :$1 )" 2>/dev/null | grep -q .; }
if [ -n "${PORT:-}" ]; then APP_PORT="$PORT"
elif [ -n "$OLD_PORT" ] && [ "$OLD_PORT" != 5000 ]; then APP_PORT="$OLD_PORT"
else
  APP_PORT=5055
  while port_busy "$APP_PORT"; do APP_PORT=$((APP_PORT + 1)); done
fi
echo "منفذ التطبيق: $APP_PORT"
umask 077
cat > "$ENV_FILE" <<ENV
# أُنشئ بواسطة deploy/setup-env.sh بتاريخ $(date '+%Y-%m-%d %H:%M')
# ⚠ هذا الملف يحتوي كلمات مرور: لا ترفعه إلى GitHub ولا تشاركه
PORT=$APP_PORT
NODE_ENV=production

# قاعدة البيانات الخاصة بالبراء (على نفس السيرفر)
MONGO_URI=$MONGO_URI

# مجلد بيانات البراء (الصور المرفوعة + النسخ الاحتياطية)
UPLOADS_DIR=$DATA_DIR/uploads
BACKUP_DIR=$DATA_DIR/backups

JWT_SECRET=$JWT_SECRET

ADMIN_NAME='$ADMIN_NAME'
ADMIN_EMAIL=$ADMIN_EMAIL
ADMIN_PASSWORD='$ADMIN_PASSWORD'

GEMINI_API_KEY=${GEMINI_API_KEY:-}
GEMINI_MODEL=gemini-2.5-flash

COOKIE_SECURE=$COOKIE_SECURE
ENV
chmod 600 "$ENV_FILE"

say "✅ تم الإعداد بنجاح"
cat <<DONE
  قاعدة البيانات : $DB_NAME  (المستخدم: $DB_USER)
  منفذ التطبيق   : $APP_PORT (داخلي، يمر عبر Nginx)
  مجلد البيانات  : $DATA_DIR
  ملف الإعدادات  : $ENV_FILE  (صلاحية 600)

الخطوة التالية:
  npm run build
  pm2 start deploy/ecosystem.config.cjs   (أو: pm2 restart albaraa --update-env)
  bash deploy/setup-domain.sh albaraa.your-domain.com   (ربط الدومين + HTTPS)
  ثم ادخل إلى /admin بالبريد: $ADMIN_EMAIL
DONE

if [ "${BIND_WARN:-}" = 1 ]; then
  warn "MongoDB يستمع على كل الشبكات (bindIp: $BIND_IP)، أي أنه مكشوف للإنترنت."
  warn "اجعل bindIp: 127.0.0.1 في /etc/mongod.conf ثم: sudo systemctl restart mongod"
fi
if [ "$AUTH_ENABLED" = false ]; then
  warn "MongoDB لديك يعمل بدون نظام مصادقة، أي أن أي برنامج على السيرفر يستطيع قراءة القاعدة دون كلمة مرور."
  warn "المستخدم الخاص بالبراء جاهز، ولتفعيل الحماية الكاملة اتبع قسم \"تفعيل المصادقة في MongoDB\" في README.md"
fi
