#!/usr/bin/env bash
# Hostinger VPS KVM 2 (Ubuntu 22.04 / 24.04) production bootstrap for Farminix
# Run inside your VPS SSH / Hostinger Browser Terminal as root or sudo user:
#   chmod +x deploy/setup-kvm2.sh && sudo ./deploy/setup-kvm2.sh

set -euo pipefail

DOMAIN="${DOMAIN:-farminix.in}"
APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "==> Farminix KVM 2 Setup starting in $APP_DIR (domain: $DOMAIN)"

if [ ! -f "$APP_DIR/.env" ]; then
  echo "ERROR: $APP_DIR/.env not found."
  echo "Copy .env.example to .env and fill in POSTGRES_PASSWORD, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET first."
  exit 1
fi

set -a
# shellcheck disable=SC1091
source "$APP_DIR/.env"
set +a

for var in POSTGRES_PASSWORD ADMIN_PASSWORD ADMIN_SESSION_SECRET; do
  if [ -z "${!var:-}" ]; then
    echo "ERROR: $var is empty in $APP_DIR/.env"
    exit 1
  fi
done

echo "==> Installing system dependencies (Docker, Nginx, Certbot, UFW)..."
apt-get update -y
apt-get install -y ca-certificates curl gnupg nginx certbot python3-certbot-nginx ufw

if ! command -v docker >/dev/null 2>&1; then
  curl -fsSL https://get.docker.com | sh
fi

echo "==> Configuring firewall (allow SSH 22, HTTP 80, HTTPS 443 only)..."
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

echo "==> Starting PostgreSQL + Farminix Next.js containers..."
cd "$APP_DIR"
docker compose up -d --build

echo "==> Configuring Nginx reverse proxy for $DOMAIN..."
sed "s/farminix.in/$DOMAIN/g" "$APP_DIR/deploy/nginx-farminix.conf" > "/etc/nginx/sites-available/$DOMAIN"
ln -sf "/etc/nginx/sites-available/$DOMAIN" "/etc/nginx/sites-enabled/$DOMAIN"
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx

echo "==> Waiting for app health check..."
for i in $(seq 1 30); do
  if curl -fsS http://127.0.0.1:3000/api/health >/dev/null; then
    break
  fi
  sleep 2
done
curl -fsS http://127.0.0.1:3000/api/health && echo ""

echo ""
echo "==> Done! Point DNS A records for $DOMAIN and www.$DOMAIN to this VPS IP, then run:"
echo "    sudo certbot --nginx -d $DOMAIN -d www.$DOMAIN"
echo "    curl -sS https://$DOMAIN/api/health"
