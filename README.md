# AutoService POS System

A professional automotive POS and repair center dashboard built with React and a cool, cohesive theme.

## Development
- Start: `npm start`
- Build: `npm run build`

## Deploy to Ubuntu with Nginx + Certbot
See `scripts/README_DEPLOY.md` for detailed instructions, or run the one-line deploy script:

```bash
curl -fsSL https://raw.githubusercontent.com/<your-user>/<your-repo>/main/scripts/deploy.sh | sudo bash -s -- \
  --domain yourdomain.com \
  --email admin@yourdomain.com \
  --repo-url https://github.com/<your-user>/<your-repo>.git \
  --branch main \
  --node-version 18 \
  --dir /var/www/auto-pos
```

## Environment
None required for basic static build. If you later add API endpoints, configure CORS and proxies as needed.
