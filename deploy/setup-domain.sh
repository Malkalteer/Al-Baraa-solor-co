#!/usr/bin/env bash
# ======================================================================
#  ربط موقع البراء بدومين أو ساب دومين + شهادة HTTPS مجانية (Let's Encrypt)
#
#  الاستخدام (من مجلد المشروع):
#     bash deploy/setup-domain.sh albaraa.khfdesign.cloud
#
#  قبل التشغيل: أضف سجل DNS من نوع A للساب دومين يشير إلى IP هذا السيرفر.
#  السكربت لا يلمس إعدادات المواقع الأخرى على السيرفر (مثل khfdesign.cloud).
# ======================================================================
set -euo pipefail
cd "$(dirname "$0")/.."

say()  { printf '\n\033[1;32m%s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m⚠ %s\033[0m\n' "$*"; }
die()  { printf '\033[1;31m✖ %s\033[0m\n' "$*" >&2; exit 1; }

DOMAIN="${1:-}"
[ -n "$DOMAIN" ] || read -rp "الدومين أو الساب دومين (مثال: albaraa.khfdesign.cloud): " DOMAIN
DOMAIN="${DOMAIN#http://}"; DOMAIN="${DOMAIN#https://}"; DOMAIN="${DOMAIN%%/*}"; DOMAIN="${DOMAIN,,}"
[[ "$DOMAIN" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$ ]] || die "اسم الدومين غير صحيح: $DOMAIN"

ENV_FILE="server/.env"
[ -f "$ENV_FILE" ] || die "الملف $ENV_FILE غير موجود. شغّل أولاً: bash deploy/setup-env.sh"
[ "$(id -u)" -eq 0 ] && SUDO="" || SUDO="sudo"
command -v nginx >/dev/null || die "Nginx غير مثبت: sudo apt install -y nginx"

set_env() { # set_env KEY VALUE
  if grep -q "^$1=" "$ENV_FILE"; then sed -i "s|^$1=.*|$1=$2|" "$ENV_FILE"; else echo "$1=$2" >> "$ENV_FILE"; fi
}
port_busy() { ss -ltnH "( sport = :$1 )" 2>/dev/null | grep -q .; }

# ---------- 1) منفذ خاص بالبراء ----------
say "1) منفذ التطبيق"
PORT=$(grep -E '^PORT=' "$ENV_FILE" | cut -d= -f2 | tr -d '[:space:]' || true)
if [ -z "$PORT" ] || [ "$PORT" = 5000 ] || [ "${NEW_PORT:-}" != "" ]; then
  if [ -n "${NEW_PORT:-}" ]; then PORT="$NEW_PORT"; else
    PORT=5055
    while port_busy "$PORT"; do PORT=$((PORT + 1)); done
  fi
  set_env PORT "$PORT"
  echo "تم نقل الموقع إلى المنفذ $PORT لتجنب التعارض مع المشاريع الأخرى"
else
  echo "المنفذ الحالي: $PORT"
fi

# ---------- 2) فحص DNS ----------
say "2) فحص DNS للدومين $DOMAIN"
SERVER_IP=$(curl -4 -s --max-time 8 https://ifconfig.me || curl -4 -s --max-time 8 https://api.ipify.org || true)
DNS_IP=$(getent ahostsv4 "$DOMAIN" 2>/dev/null | awk 'NR==1{print $1}' || true)
echo "IP السيرفر: ${SERVER_IP:-غير معروف}"
echo "IP الدومين: ${DNS_IP:-لا يوجد سجل بعد}"
DNS_OK=false
if [ -n "$DNS_IP" ] && [ "$DNS_IP" = "$SERVER_IP" ]; then
  DNS_OK=true; echo "✔ الدومين يشير إلى هذا السيرفر"
elif [ -z "$DNS_IP" ]; then
  warn "لا يوجد سجل DNS للدومين $DOMAIN بعد."
  warn "أضف سجل A:  الاسم = ${DOMAIN%%.*}   القيمة = ${SERVER_IP:-IP السيرفر}  ثم انتظر بضع دقائق وأعد تشغيل السكربت."
else
  warn "الدومين يشير إلى $DNS_IP وليس إلى هذا السيرفر ($SERVER_IP)."
  warn "إن كنت تستخدم Cloudflare فاجعل السحابة رمادية (DNS only) لهذا السجل أثناء إصدار الشهادة."
fi

# ---------- 3) إعداد Nginx ----------
say "3) إعداد Nginx للدومين $DOMAIN"
SITE="/etc/nginx/sites-available/$DOMAIN"
# على السيرفرات التي لا تدعم IPv6 نحذف سطر listen [::]:80
if [ -s /proc/net/if_inet6 ]; then NO_V6='/^$/!b'; else NO_V6='/listen \[::\]/d'; fi
sed -e "s/__DOMAIN__/$DOMAIN/g" -e "s/__PORT__/$PORT/g" -e "$NO_V6" deploy/nginx.conf | $SUDO tee "$SITE" >/dev/null
$SUDO ln -sf "$SITE" "/etc/nginx/sites-enabled/$DOMAIN"
# إزالة إعداد قديم باسم albaraa (من النسخة السابقة للتعليمات) إن وُجد
if [ -L /etc/nginx/sites-enabled/albaraa ] && grep -q "example.com" /etc/nginx/sites-available/albaraa 2>/dev/null; then
  $SUDO rm -f /etc/nginx/sites-enabled/albaraa
fi
if ! $SUDO nginx -t; then
  $SUDO rm -f "/etc/nginx/sites-enabled/$DOMAIN" "$SITE"   # التراجع حتى لا يتأثر أي موقع آخر
  die "يوجد خطأ في إعدادات Nginx. تم التراجع عن ملف $DOMAIN ولم يتغير شيء في المواقع الأخرى."
fi
$SUDO systemctl reload nginx
echo "✔ Nginx جاهز"

# ---------- 4) إعادة تشغيل التطبيق على المنفذ الجديد ----------
say "4) إعادة تشغيل التطبيق"
if command -v pm2 >/dev/null; then
  # نعيد إنشاء العملية من ملف PM2 حتى تُطبَّق الإعدادات الصحيحة (المجلد، وضع fork)
  pm2 delete albaraa >/dev/null 2>&1 || true
  pm2 start deploy/ecosystem.config.cjs >/dev/null
  pm2 save >/dev/null
  for _ in $(seq 1 20); do curl -s "http://127.0.0.1:$PORT/api/health" | grep -q '"ok":true' && break; sleep 1; done
  if curl -s "http://127.0.0.1:$PORT/api/health" | grep -q '"db":true'; then echo "✔ التطبيق يعمل على المنفذ $PORT ومتصل بقاعدة البيانات"
  else warn "التطبيق لا يستجيب بعد. افحص السجلات: pm2 logs albaraa --lines 30"; fi
else
  warn "PM2 غير مثبت. شغّل: sudo npm i -g pm2 && pm2 start deploy/ecosystem.config.cjs"
fi

# ---------- 5) شهادة HTTPS ----------
say "5) شهادة HTTPS"
if [ "$DNS_OK" != true ]; then
  warn "تم تخطي الشهادة لأن DNS غير جاهز. بعد إضافة السجل أعد تشغيل: bash deploy/setup-domain.sh $DOMAIN"
  echo "يمكنك الآن تجربة الموقع عبر: http://$DOMAIN (بعد انتشار DNS)"
  exit 0
fi
if ! command -v certbot >/dev/null; then
  echo "تثبيت certbot..."
  $SUDO apt-get update -qq && $SUDO apt-get install -y -qq certbot python3-certbot-nginx
fi
CERT_ARGS=(--nginx -d "$DOMAIN" --redirect --non-interactive --agree-tos)
if [ -d /etc/letsencrypt/accounts ] && [ -n "$(ls -A /etc/letsencrypt/accounts 2>/dev/null)" ]; then
  :  # يوجد حساب Let's Encrypt مسبقاً على السيرفر
else
  EMAIL="${CERT_EMAIL:-$(grep -E '^ADMIN_EMAIL=' "$ENV_FILE" | cut -d= -f2)}"
  CERT_ARGS+=(-m "$EMAIL")
fi
$SUDO certbot "${CERT_ARGS[@]}" || die "فشل إصدار الشهادة. تأكد أن المنفذين 80 و443 مفتوحان: sudo ufw allow 'Nginx Full'"

set_env COOKIE_SECURE true
pm2 restart albaraa --update-env >/dev/null 2>&1 || true

say "✅ تم! الموقع يعمل الآن على:"
cat <<DONE
  الموقع       : https://$DOMAIN
  لوحة التحكم  : https://$DOMAIN/admin
  الشهادة تتجدد تلقائياً كل 90 يوماً.
DONE
