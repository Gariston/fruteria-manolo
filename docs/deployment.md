# Deployment Guide

This guide provides detailed instructions for deploying Frutería Manolo on various platforms.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Environment Setup](#environment-setup)
- [Deployment Options](#deployment-options)
- [Platform-Specific Instructions](#platform-specific-instructions)
- [Post-Deployment](#post-deployment)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

- Node.js 14+ installed
- npm or yarn package manager
- Git installed and configured
- Domain name (for production)
- SSL certificate (recommended for production)
- Gmail account with 2FA enabled (for email functionality)

## Environment Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/fruteria-manolo.git
cd fruteria-manolo
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Edit `.env` with your production values:

```env
# Server Configuration
PORT=3001
NODE_ENV=production

# Database Configuration
DB_PATH=./database.sqlite

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_production

# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CALLBACK_URL=https://your-domain.com/auth/google/callback

# Email Configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=Frutería Manolo <noreply@your-domain.com>

# Frontend URL (for CORS)
FRONTEND_URL=https://your-domain.com
```

### 4. Build for Production

```bash
npm run build
```

## Deployment Options

### Option 1: Vercel (Frontend) + Heroku (Backend)

#### Frontend Deployment (Vercel)

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Login to Vercel**
```bash
vercel login
```

3. **Deploy Frontend**
```bash
vercel --prod
```

4. **Configure Environment Variables**
```bash
vercel env add FRONTEND_URL production
vercel env add API_URL production
```

#### Backend Deployment (Heroku)

1. **Install Heroku CLI**
```bash
# Download from https://devcenter.heroku.com/articles/heroku-cli
```

2. **Login to Heroku**
```bash
heroku login
```

3. **Create Heroku App**
```bash
heroku create fruteria-manolo-api
```

4. **Set Environment Variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set PORT=3001
heroku config:set JWT_SECRET=your_secret_key
heroku config:set GOOGLE_CLIENT_ID=your_client_id
heroku config:set GOOGLE_CLIENT_SECRET=your_client_secret
heroku config:set EMAIL_USER=your_email@gmail.com
heroku config:set EMAIL_PASS=your_app_password
```

5. **Deploy Backend**
```bash
git push heroku main
```

### Option 2: Docker Deployment

#### 1. Create Dockerfile

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3001

CMD ["node", "server-gmail-definitivo.js"]
```

#### 2. Create docker-compose.yml

```yaml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "3001:3001"
    environment:
      - NODE_ENV=production
      - PORT=3001
      - JWT_SECRET=${JWT_SECRET}
      - EMAIL_USER=${EMAIL_USER}
      - EMAIL_PASS=${EMAIL_PASS}
    volumes:
      - ./database.sqlite:/app/database.sqlite
    restart: unless-stopped
```

#### 3. Build and Run

```bash
# Build image
docker build -t fruteria-manolo .

# Run container
docker run -p 3001:3001 fruteria-manolo

# Or use docker-compose
docker-compose up -d
```

### Option 3: AWS Deployment

#### 1. Deploy to AWS Elastic Beanstalk

```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init

# Create environment
eb create production

# Deploy
eb deploy
```

#### 2. Configure AWS RDS for Database

```bash
# Create RDS instance through AWS Console
# Update .env with RDS connection string
```

### Option 4: DigitalOcean Deployment

#### 1. Create Droplet

- Choose Ubuntu 20.04
- Select appropriate size (2GB RAM recommended)
- Enable SSH keys

#### 2. SSH into Droplet

```bash
ssh root@your-droplet-ip
```

#### 3. Install Dependencies

```bash
# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | bash -
apt install -y nodejs

# Install PM2
npm install -g pm2
```

#### 4. Clone Repository

```bash
git clone https://github.com/your-username/fruteria-manolo.git
cd fruteria-manolo
npm install
```

#### 5. Configure Environment

```bash
nano .env
# Add your production environment variables
```

#### 6. Start with PM2

```bash
pm2 start server-gmail-definitivo.js --name fruteria-manolo
pm2 save
pm2 startup
```

#### 7. Configure Nginx

```bash
# Install Nginx
apt install -y nginx

# Configure Nginx
nano /etc/nginx/sites-available/fruteria-manolo
```

Nginx configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
# Enable site
ln -s /etc/nginx/sites-available/fruteria-manolo /etc/nginx/sites-enabled/
nginx -t
systemctl restart nginx
```

## Platform-Specific Instructions

### Vercel Deployment

#### Automatic Deployment

1. Connect your GitHub repository to Vercel
2. Configure build settings:
   - **Framework Preset**: Other
   - **Build Command**: `npm run build`
   - **Output Directory**: `frontend`
3. Add environment variables in Vercel dashboard
4. Deploy automatically on push to main branch

#### Custom Domain

1. Go to project settings in Vercel
2. Add custom domain
3. Update DNS records:
   - **A Record**: `76.76.21.21`
   - **CNAME**: `cname.vercel-dns.com`

### Heroku Deployment

#### Database Persistence

Heroku has an ephemeral filesystem. Use PostgreSQL instead of SQLite:

```bash
# Add PostgreSQL addon
heroku addons:create heroku-postgresql:hobby-dev

# Update database.js to use PostgreSQL
```

#### Logging

```bash
# View logs
heroku logs --tail

# Set log drain
heroku drains:add https://your-log-service.com
```

### Docker Deployment

#### Volume Persistence

```yaml
volumes:
  - ./data:/app/data
```

#### Health Checks

```dockerfile
HEALTHCHECK --interval=30s --timeout=3s \
  CMD curl -f http://localhost:3001/health || exit 1
```

## Post-Deployment

### 1. Verify Deployment

```bash
# Check backend health
curl https://your-domain.com/health

# Test API endpoints
curl https://your-domain.com/api/health
```

### 2. Configure SSL Certificate

#### Using Let's Encrypt (Free)

```bash
# Install Certbot
apt install certbot python3-certbot-nginx

# Generate certificate
certbot --nginx -d your-domain.com

# Auto-renewal
certbot renew --dry-run
```

### 3. Set Up Monitoring

#### Uptime Monitoring

- Use UptimeRobot or Pingdom
- Monitor: `https://your-domain.com`
- Set up alerts for downtime

#### Application Monitoring

```bash
# Install monitoring tools
npm install --save-dev @sentry/node
```

### 4. Configure Backups

```bash
# Database backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp database.sqlite backups/database_$DATE.sqlite

# Keep last 7 days
find backups/ -name "database_*.sqlite" -mtime +7 -delete
```

### 5. Set Up CI/CD

#### GitHub Actions

```yaml
name: Deploy

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "fruteria-manolo-api"
          heroku_email: "your-email@example.com"
```

## Troubleshooting

### Common Issues

#### 1. Port Already in Use

```bash
# Find process using port
lsof -i :3001

# Kill process
kill -9 <PID>
```

#### 2. Database Connection Errors

```bash
# Check database file permissions
ls -la database.sqlite

# Fix permissions
chmod 644 database.sqlite
```

#### 3. Email Sending Failures

```bash
# Verify Gmail app password
# Check SMTP settings in .env
# Test email configuration
```

#### 4. CORS Errors

```bash
# Verify FRONTEND_URL in .env
# Check CORS configuration in server.js
```

### Performance Issues

#### 1. Slow Response Times

```bash
# Enable compression
npm install compression

# Add to server.js
const compression = require('compression');
app.use(compression());
```

#### 2. High Memory Usage

```bash
# Monitor with PM2
pm2 monit

# Restart if memory exceeds limit
pm2 start server.js --max-memory-restart 500M
```

### Security Issues

#### 1. Vulnerability Scanning

```bash
# Run security audit
npm audit

# Fix vulnerabilities
npm audit fix
```

#### 2. Environment Variable Exposure

```bash
# Never commit .env file
# Add to .gitignore
echo ".env" >> .gitignore
```

## Scaling

### Horizontal Scaling

```bash
# Use load balancer
# Deploy multiple instances
# Configure session store (Redis)
```

### Vertical Scaling

```bash
# Increase server resources
# Optimize database queries
# Implement caching
```

## Cost Optimization

### Free Tier Options

- **Vercel**: Free tier available
- **Heroku**: Free tier (with limitations)
- **Railway**: Free tier available
- **Render**: Free tier available

### Cost Reduction Tips

- Use CDN for static assets
- Optimize images
- Implement caching
- Use serverless functions

## Maintenance

### Regular Tasks

- **Daily**: Monitor logs and uptime
- **Weekly**: Review security updates
- **Monthly**: Database backup verification
- **Quarterly**: Performance review

### Update Process

```bash
# Pull latest changes
git pull origin main

# Install new dependencies
npm install

# Restart application
pm2 restart fruteria-manolo
```

---

For additional support, see the [API Documentation](api.md) or [Contributing Guide](../CONTRIBUTING.md).
