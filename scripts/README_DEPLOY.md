# AutoService POS - Server Deployment Guide

This guide helps you deploy the demo to a new Ubuntu server with Nginx and Let's Encrypt (Certbot).

## Prerequisites
- Ubuntu 20.04/22.04 server
- A domain pointing to the server's public IP (A record)
- A GitHub repository URL for this project
- SSH access with sudo privileges

## One-line deploy (recommended)
```bash
curl -fsSL https://raw.githubusercontent.com/<your-user>/<your-repo>/main/scripts/deploy.sh | sudo bash -s -- \
  --domain yourdomain.com \
  --email admin@yourdomain.com \
  --repo-url https://github.com/<your-user>/<your-repo>.git \
  --branch main \
  --node-version 18 \
  --dir /var/www/auto-pos
```

## Manual steps (alternative)
1. Copy the repo to the server:
```bash
ssh ubuntu@server
sudo apt update -y
sudo apt install -y git
sudo git clone https://github.com/<your-user>/<your-repo>.git /var/www/auto-pos
cd /var/www/auto-pos
```

2. Build the app:
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs build-essential
npm ci || npm install
npm run build
```

3. Configure Nginx:
```bash
sudo tee /etc/nginx/sites-available/yourdomain.com.conf > /dev/null <<'CONF'
server {
  listen 80;
  listen [::]:80;
  server_name yourdomain.com;
  root /var/www/auto-pos/build;
  index index.html;
  location / { try_files $uri /index.html; }
}
CONF

sudo ln -sf /etc/nginx/sites-available/yourdomain.com.conf /etc/nginx/sites-enabled/yourdomain.com.conf
sudo nginx -t && sudo systemctl restart nginx
```

4. Enable HTTPS with Certbot:
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -m admin@yourdomain.com --agree-tos --no-eff-email --redirect
```

5. Auto-renew TLS certificates (systemd timer is set by the script).

## Updating the deployment
For future updates:
```bash
cd /var/www/auto-pos
sudo -u $SUDO_USER git pull --ff-only origin main
sudo -u $SUDO_USER npm ci || npm install
sudo -u $SUDO_USER npm run build
sudo systemctl reload nginx
```

## Notes
- The app is a static build (Create React App). Nginx serves files from `build/`.
- SPA routing is handled by `try_files $uri /index.html;`.
- Caching headers are set for JS/CSS/assets for better performance.
