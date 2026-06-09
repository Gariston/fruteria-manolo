# Online Demo Deployment Guide

This guide provides step-by-step instructions for deploying Frutería Manolo as an online demo.

## Deployment Options

### Option 1: Render (Recommended - Free Tier)

Render provides a free tier that supports both frontend and backend deployment.

#### Backend Deployment

1. **Create Render Account**
   - Go to [render.com](https://render.com)
   - Sign up with GitHub

2. **Create Web Service**
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Configure:
     - **Name**: `fruteria-manolo-api`
     - **Branch**: `main`
     - **Runtime**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `node server-gmail-definitivo.js`

3. **Environment Variables**
   Add these environment variables in Render dashboard:
   ```env
   NODE_ENV=production
   PORT=3001
   JWT_SECRET=your_jwt_secret_here
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_client_secret
   CALLBACK_URL=https://fruteria-manolo-api.onrender.com/auth/google/callback
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_gmail_app_password
   EMAIL_FROM=Frutería Manolo <noreply@fruteriamanolo.com>
   FRONTEND_URL=https://fruteria-manolo.onrender.com
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (2-3 minutes)
   - Copy the URL: `https://fruteria-manolo-api.onrender.com`

#### Frontend Deployment

1. **Create Static Site**
   - Click "New +" → "Static Site"
   - Connect your GitHub repository
   - Configure:
     - **Name**: `fruteria-manolo`
     - **Branch**: `main`
     - **Publish Directory**: `.`
     - **Build Command**: (leave empty)

2. **Environment Variables**
   ```env
   API_URL=https://fruteria-manolo-api.onrender.com
   ```

3. **Deploy**
   - Click "Create Static Site"
   - Wait for deployment (1-2 minutes)
   - Access at: `https://fruteria-manolo.onrender.com`

### Option 2: Railway (Alternative Free Tier)

Railway provides excellent free tier for full-stack applications.

#### Deployment Steps

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Configure Services**
   Railway will automatically detect Node.js project
   - **Backend Service**: `server-gmail-definitivo.js`
   - **Frontend Service**: Static files

4. **Environment Variables**
   Add in Railway dashboard:
   ```env
   NODE_ENV=production
   PORT=3001
   JWT_SECRET=your_jwt_secret
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   ```

5. **Deploy**
   - Click "Deploy"
   - Railway provides URLs for both services

### Option 3: Vercel (Frontend) + Render (Backend)

#### Frontend on Vercel

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy**
   ```bash
   vercel --prod
   ```

3. **Configure Environment**
   - Add `API_URL` in Vercel dashboard
   - Point to Render backend URL

#### Backend on Render
Follow Option 1 backend deployment steps.

### Option 4: Netlify (Frontend) + Render (Backend)

#### Frontend on Netlify

1. **Connect to Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Sign up with GitHub

2. **New Site from Git**
   - Select your repository
   - Configure:
     - **Build command**: (empty)
     - **Publish directory**: `.`

3. **Environment Variables**
   - Add `API_URL` in Netlify dashboard

#### Backend on Render
Follow Option 1 backend deployment steps.

## Pre-Deployment Checklist

Before deploying, ensure:

- [ ] All environment variables are set
- [ ] Gmail app password is correct
- [ ] Google OAuth callback URL is updated
- [ ] Database file is excluded from git (.gitignore)
- [ ] .env file is in .gitignore
- [ ] CORS is configured for production domain
- [ ] Security headers are configured
- [ ] Error handling is production-ready

## Post-Deployment Configuration

### Update Google OAuth Callback

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select your project
3. Go to APIs & Services → Credentials
4. Edit OAuth 2.0 client ID
5. Add production callback URL:
   - Render: `https://fruteria-manolo-api.onrender.com/auth/google/callback`
   - Railway: `https://your-railway-url.railway.app/auth/google/callback`

### Update Frontend API URL

Update `js/script.js` to use production API:

```javascript
// Development
const API_URL = 'http://localhost:3001';

// Production (uncomment for deployment)
const API_URL = 'https://fruteria-manolo-api.onrender.com';
```

Or use environment variable:

```javascript
const API_URL = process.env.API_URL || 'http://localhost:3001';
```

## Testing the Deployment

### 1. Backend Health Check

```bash
curl https://fruteria-manolo-api.onrender.com/health
```

### 2. Frontend Access

Visit your frontend URL:
- Render: `https://fruteria-manolo.onrender.com`
- Railway: `https://your-railway-url.railway.app`
- Vercel: `https://your-vercel-url.vercel.app`

### 3. Authentication Test

1. Click user icon
2. Try Google OAuth
3. Verify redirect works
4. Check user session

### 4. Email Test

1. Login with authenticated user
2. Submit contact form
3. Check email delivery
4. Verify email content

## Monitoring

### Render Monitoring

- **Dashboard**: Check deployment status
- **Logs**: View real-time logs
- **Metrics**: Monitor CPU, memory usage
- **Alerts**: Set up downtime alerts

### Railway Monitoring

- **Dashboard**: Service health
- **Logs**: Application logs
- **Metrics**: Resource usage
- **Deployments**: Deployment history

## Troubleshooting

### Common Issues

#### 1. Backend Not Starting

**Symptoms**: 502 Bad Gateway
**Solutions**:
- Check logs in Render/Railway dashboard
- Verify environment variables
- Ensure port configuration is correct
- Check database file permissions

#### 2. CORS Errors

**Symptoms**: Network errors in browser console
**Solutions**:
- Verify FRONTEND_URL in backend .env
- Check CORS configuration in server.js
- Ensure both frontend and backend are HTTPS

#### 3. Email Not Sending

**Symptoms**: Contact form submission fails
**Solutions**:
- Verify Gmail app password
- Check EMAIL_USER and EMAIL_PASS
- Ensure 2FA is enabled on Gmail
- Check backend logs for SMTP errors

#### 4. OAuth Failing

**Symptoms**: Google OAuth redirect fails
**Solutions**:
- Verify callback URL in Google Console
- Check GOOGLE_CLIENT_ID and SECRET
- Ensure HTTPS is used
- Verify CORS settings

#### 5. Database Issues

**Symptoms**: User registration fails
**Solutions**:
- Check database file permissions
- Ensure database directory exists
- Verify SQLite is installed
- Check database schema

## Performance Optimization

### Frontend Optimization

1. **Enable Caching**
   - Configure CDN caching
   - Use browser caching headers
   - Optimize image loading

2. **Minify Assets**
   - Minify CSS and JavaScript
   - Compress images
   - Use modern image formats (WebP)

3. **Lazy Loading**
   - Implement lazy loading for images
   - Load components on demand
   - Use code splitting

### Backend Optimization

1. **Database Optimization**
   - Add indexes to frequently queried fields
   - Optimize SQL queries
   - Use connection pooling

2. **Caching**
   - Implement Redis for session storage
   - Cache frequently accessed data
   - Use CDN for static assets

3. **Load Balancing**
   - Use multiple instances
   - Implement horizontal scaling
   - Configure auto-scaling

## Security Hardening

### Production Security

1. **HTTPS Only**
   - Force HTTPS redirects
   - Use SSL certificates
   - Enable HSTS

2. **Security Headers**
   ```javascript
   app.use(helmet());
   app.use(helmet.contentSecurityPolicy({
     directives: {
       defaultSrc: ["'self'"],
       scriptSrc: ["'self'", "'unsafe-inline'"],
       styleSrc: ["'self'", "'unsafe-inline'"],
       imgSrc: ["'self'", "data:", "https:"],
     },
   }));
   ```

3. **Rate Limiting**
   ```javascript
   const limiter = rateLimit({
     windowMs: 15 * 60 * 1000, // 15 minutes
     max: 100 // limit each IP to 100 requests per windowMs
   });
   app.use('/api/', limiter);
   ```

4. **Input Validation**
   - Validate all user inputs
   - Sanitize data before processing
   - Use parameterized queries

## Cost Management

### Free Tier Limits

**Render Free Tier**:
- 750 hours/month
- 512 MB RAM
- Shared CPU
- Sleeps after 15 min inactivity

**Railway Free Tier**:
- $5 free credit/month
- 512 MB RAM
- 0.5 vCPU
- Sleeps after inactivity

**Vercel Free Tier**:
- 100GB bandwidth/month
- Unlimited deployments
- Serverless functions
- No sleep time

### Cost Optimization

1. **Use Free Tiers**: Start with free tiers
2. **Optimize Resources**: Reduce memory usage
3. **Implement Caching**: Reduce API calls
4. **Monitor Usage**: Track resource consumption

## Scaling Strategy

### When to Scale

- Consistent high traffic (>1000 users/day)
- Slow response times (>3s)
- High CPU usage (>80%)
- Memory issues

### Scaling Options

1. **Vertical Scaling**
   - Upgrade to paid tier
   - Increase RAM and CPU
   - Better performance

2. **Horizontal Scaling**
   - Add multiple instances
   - Use load balancer
   - Better reliability

3. **Database Scaling**
   - Migrate to PostgreSQL
   - Use managed database
   - Implement read replicas

## Backup and Recovery

### Database Backup

```bash
# Backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
cp database.sqlite backups/database_$DATE.sqlite

# Upload to cloud storage
aws s3 cp database.sqlite s3://backups/fruteria-manolo/
```

### Disaster Recovery

1. **Regular Backups**: Daily automated backups
2. **Off-site Storage**: Cloud storage for backups
3. **Recovery Plan**: Documented recovery procedures
4. **Testing**: Regular recovery testing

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

# Install dependencies
npm install

# Restart service
# (Render/Railway auto-restart on push)
```

## Analytics

### Implement Analytics

1. **Google Analytics**
   - Add tracking code to frontend
   - Monitor user behavior
   - Track conversion rates

2. **Application Monitoring**
   - Use Sentry for error tracking
   - Monitor API performance
   - Track user sessions

3. **Business Metrics**
   - User registration rate
   - Contact form submissions
   - Email delivery rate
   - User engagement

---

## Quick Start Deployment

### Fastest Deployment (Render)

```bash
# 1. Push to GitHub
git add .
git commit -m "Ready for deployment"
git push origin main

# 2. Go to render.com
# 3. Create account and connect GitHub
# 4. Deploy backend (Web Service)
# 5. Deploy frontend (Static Site)
# 6. Configure environment variables
# 7. Update Google OAuth callback
# 8. Test deployment
```

**Total Time**: ~15 minutes
**Cost**: Free (with limitations)

---

For additional support, see the [Deployment Guide](deployment.md) and [API Documentation](api.md).
