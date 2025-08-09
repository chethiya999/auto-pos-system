#!/usr/bin/env bash
# Deploy React app (Create React App) to Ubuntu server with Nginx + Certbot
# Usage:
#   ./deploy.sh --domain example.com --email admin@example.com --repo-url https://github.com/USER/REPO.git \
#               [--branch main] [--node-version 18] [--dir /var/www/auto-pos] [--extra-domains www.example.com,app.example.com]
# Idempotent: can be re-run safely.
set -euo pipefail

# Defaults
BRANCH="main"
NODE_VERSION="18"
APP_DIR="/var/www/auto-pos"
DOMAIN=""
EMAIL=""
REPO_URL=""
EXTRA_DOMAINS=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain) DOMAIN="$2"; shift 2;;
    --email) EMAIL="$2"; shift 2;;
    --repo-url) REPO_URL="$2"; shift 2;;
    --branch) BRANCH="$2"; shift 2;;
    --node-version) NODE_VERSION="$2"; shift 2;;
    --dir) APP_DIR="$2"; shift 2;;
    --extra-domains) EXTRA_DOMAINS="$2"; shift 2;;
    *) echo "Unknown arg: $1"; exit 1;;
  esac
done

if [[ -z "$DOMAIN" || -z "$EMAIL" || -z "$REPO_URL" ]]; then
  echo "Usage: $0 --domain <domain> --email <email> --repo-url <repo> [--branch main] [--node-version 18] [--dir /var/www/auto-pos] [--extra-domains csv]"
  exit 1
fi

log() { echo -e "\033[1;34m[deploy]\033[0m $*"; }

req_root() {
  if [[ $EUID -ne 0 ]]; then
    echo "Please run as root: sudo $0 $*"
    exit 1
  fi
}

req_root "$@"

# Detect the non-root deploy user (falls back to root if unavailable)
DEPLOY_USER=${SUDO_USER:-$(logname 2>/dev/null || echo root)}
DEPLOY_GROUP=$(id -gn "$DEPLOY_USER" 2>/dev/null || echo "$DEPLOY_USER")
log "Using deploy user: $DEPLOY_USER"

log "Updating apt and installing dependencies"
apt-get update -y
apt-get install -y git curl nginx ufw ca-certificates gnupg unzip jq build-essential

# Setup UFW firewall (optional, safe if already configured)
ufw allow OpenSSH || true
ufw allow 'Nginx Full' || true
ufw --force enable || true

# Install Node via NodeSource (or skip if already exists with required version)
if ! command -v node >/dev/null 2>&1 || [[ $(node -v | sed 's/v//' | cut -d. -f1) -lt $NODE_VERSION ]]; then
  log "Installing Node.js $NODE_VERSION"
  curl -fsSL https://deb.nodesource.com/setup_$NODE_VERSION.x | bash -
  apt-get install -y nodejs build-essential
fi

# Create app directory
mkdir -p "$APP_DIR"
chown -R "$DEPLOY_USER":"$DEPLOY_GROUP" "$APP_DIR"

# Clone or update repo
if [[ ! -d "$APP_DIR/.git" ]]; then
  log "Cloning repo"
  sudo -u "$DEPLOY_USER" git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
else
  log "Pulling latest code"
  pushd "$APP_DIR" >/dev/null
  sudo -u "$DEPLOY_USER" git fetch --all
  sudo -u "$DEPLOY_USER" git checkout "$BRANCH"
  sudo -u "$DEPLOY_USER" git pull --ff-only origin "$BRANCH"
  popd >/dev/null
fi

# Build app
pushd "$APP_DIR" >/dev/null
log "Installing dependencies"
sudo -u "$DEPLOY_USER" npm ci || sudo -u "$DEPLOY_USER" npm install

log "Building production"
sudo -u "$DEPLOY_USER" npm run build
popd >/dev/null

# Nginx site config
NGINX_CONF="/etc/nginx/sites-available/$DOMAIN.conf"
WWW_DOMAIN="www.$DOMAIN"
log "Configuring Nginx for $DOMAIN"
cat > "$NGINX_CONF" <<EOF
# Redirect www to root
server {
  listen 80;
  listen [::]:80;
  server_name $WWW_DOMAIN;
  return 301 http://$DOMAIN\$request_uri;
}

# Main site
server {
  listen 80;
  listen [::]:80;
  server_name $DOMAIN;
  root $APP_DIR/build;
  index index.html;

  # Security headers
  add_header X-Content-Type-Options "nosniff" always;
  add_header X-Frame-Options "SAMEORIGIN" always;
  add_header Referrer-Policy "strict-origin-when-cross-origin" always;
  add_header X-XSS-Protection "1; mode=block" always;
  add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;

  location / {
    try_files \$uri /index.html;
  }

  location ~* \.(?:manifest|appcache|html?|xml|json)$ {
    expires -1;
  }

  location ~* \.(?:css|js)$ {
    try_files \$uri =404;
    expires 1y;
    add_header Cache-Control "public, immutable";
  }

  location ~* \.(?:png|jpg|jpeg|gif|ico|svg|webp)$ {
    try_files \$uri =404;
    expires 1M;
    add_header Cache-Control "public";
  }

  gzip on;
  gzip_types text/plain text/css application/json application/javascript application/x-javascript text/xml application/xml application/xml+rss application/rss+xml image/svg+xml;
  gzip_comp_level 5;
}
EOF

ln -sf "$NGINX_CONF" "/etc/nginx/sites-enabled/$DOMAIN.conf"

# Test and reload Nginx
nginx -t
systemctl restart nginx
systemctl enable nginx

# Install Certbot and obtain SSL
if ! command -v certbot >/dev/null 2>&1; then
  log "Installing Certbot"
  apt-get install -y certbot python3-certbot-nginx
fi

# Build certbot domain args (include www.<domain> by default)
CERTBOT_ARGS=( -d "$DOMAIN" -d "$WWW_DOMAIN" )
if [[ -n "$EXTRA_DOMAINS" ]]; then
  IFS=',' read -ra _DOM_ARR <<< "$EXTRA_DOMAINS"
  for d in "${_DOM_ARR[@]}"; do
    d_trimmed=$(echo "$d" | xargs)
    [[ -n "$d_trimmed" ]] && CERTBOT_ARGS+=( -d "$d_trimmed" )
  done
fi

log "Requesting SSL certificate for: ${CERTBOT_ARGS[*]}"
certbot --nginx "${CERTBOT_ARGS[@]}" --non-interactive --agree-tos -m "$EMAIL" --redirect --no-eff-email

log "Setting up auto-renewal"
SYSTEMD_TIMER="/etc/systemd/system/certbot-renew.timer"
SYSTEMD_SERVICE="/etc/systemd/system/certbot-renew.service"

cat > "$SYSTEMD_SERVICE" <<EOT
[Unit]
Description=Certbot Renewal

[Service]
Type=oneshot
ExecStart=/usr/bin/certbot renew --quiet --post-hook "systemctl reload nginx"
EOT

cat > "$SYSTEMD_TIMER" <<EOT
[Unit]
Description=Run certbot twice daily

[Timer]
OnCalendar=*-*-* 00,12:00:00
Persistent=true

[Install]
WantedBy=timers.target
EOT

systemctl daemon-reload
systemctl enable --now certbot-renew.timer

log "Deployment complete! Visit: https://$DOMAIN"
