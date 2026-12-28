# YFJ Matrimony — AWS EC2, S3, CloudWatch & IAM Production Guide

## 1. EC2 Setup (Ubuntu 24.04 / 26.04 LTS in `ap-south-2`)
1. Install Node.js 22+, Nginx, Git, and PM2:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
   sudo apt-get install -y nodejs nginx git
   sudo npm install -g pm2
   ```
2. Clone repository and build:
   ```bash
   git clone https://github.com/shaikmuzammil2929/yfj-matrimony.git
   cd yfj-matrimony
   npm ci
   npm run build
   ```
3. Configure `.env` on EC2 from `.env.example` (never commit `.env` to GitHub).
4. Start backend with PM2:
   ```bash
   pm2 start deploy/ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
5. Copy `deploy/nginx.conf` to `/etc/nginx/sites-available/yfj-matrimony` and enable HTTPS via Certbot (`sudo certbot --nginx`).

## 2. S3 Bucket (`yfj-matrimony-media` in `ap-south-2`)
- Profile photos, galleries, and admin banners are uploaded to `s3://yfj-matrimony-media/...` with MIME (`image/jpeg`, `image/png`, `image/webp`) and size (`<= 5 MB`) validation.

## 3. Vercel Frontend Environment Variable
- Set `VITE_API_URL=https://api.yfjmatrimony.in` (or your EC2 HTTPS endpoint) in Vercel Project Settings -> Environment Variables so `https://yfj-matrimony.vercel.app/` communicates directly with the EC2 backend.
