# Deployment Guide

## Production Deployment

### Prerequisites

- Linux server (Ubuntu 20.04 recommended)
- Nginx or Apache for reverse proxy
- SSL certificate (Let's Encrypt recommended)
- Domain name
- Git, Node.js 16+, PostgreSQL 12+, Redis 6+

### Step 1: Server Setup

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install dependencies
sudo apt-get install -y git nodejs npm postgresql postgresql-contrib redis-server nginx

# Create application user
sudo useradd -m -s /bin/bash appuser
sudo su - appuser
```

### Step 2: Clone Repository

```bash
git clone https://github.com/rasheedawesu5-byte/smart-library-space-management.git
cd smart-library-space-management
```

### Step 3: Setup Database

```bash
sudo su - postgres
psql
CREATE DATABASE smart_library;
CREATE USER app_user WITH PASSWORD 'strong_password_here';
ALTER ROLE app_user SET client_encoding TO 'utf8';
ALTER ROLE app_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE app_user SET default_transaction_deferrable TO on;
ALTER ROLE app_user SET default_transaction_deferrable TO on;
GRANT ALL PRIVILEGES ON DATABASE smart_library TO app_user;
\q
exit
```

Load schema:

```bash
psql -U app_user -d smart_library -f database/schema.sql
```

### Step 4: Backend Setup

```bash
cd backend
cp .env.example .env
```

Edit `.env` with production values:

```env
NODE_ENV=production
PORT=3001
DATABASE_URL=postgresql://app_user:strong_password_here@localhost:5432/smart_library
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-super-secret-production-key
CLIENT_URL=https://yourdomain.com
SERVER_URL=https://yourdomain.com/api
```

Install and build:

```bash
npm install --production
npm run build
```

### Step 5: Setup PM2 for Process Management

```bash
sudo npm install -g pm2
pm2 start src/index.js --name "smart-library-api"
pm2 save
pm2 startup systemd -u appuser --hp /home/appuser
```

### Step 6: Frontend Build

```bash
cd ../frontend
NODE_ENV=production npm run build
```

### Step 7: Nginx Configuration

Create `/etc/nginx/sites-available/smart-library`:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend
    location / {
        root /home/appuser/smart-library-space-management/frontend/build;
        try_files $uri /index.html;
    }

    # API Backend
    location /api/ {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket
    location /socket.io {
        proxy_pass http://localhost:3001/socket.io;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/smart-library /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### Step 8: SSL Certificate (Let's Encrypt)

```bash
sudo apt-get install -y certbot python3-certbot-nginx
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com
```

### Step 9: Enable Auto-Update

```bash
sudo crontab -e

# Add this line for weekly updates
0 2 * * 0 cd /home/appuser/smart-library-space-management && git pull && cd backend && npm install && pm2 restart smart-library-api
```

## Monitoring & Maintenance

### Monitor with PM2

```bash
pm2 monit
pm2 logs smart-library-api
pm2 restart smart-library-api
```

### Database Backups

```bash
# Daily backup
0 2 * * * pg_dump -U app_user smart_library > /backup/smart_library_$(date +\%Y-\%m-\%d).sql

# Keep last 30 days
find /backup -name "smart_library_*.sql" -mtime +30 -delete
```

### Log Rotation

Create `/etc/logrotate.d/smart-library`:

```
/home/appuser/smart-library-space-management/backend/error.log
/home/appuser/smart-library-space-management/backend/combined.log
{
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 appuser appuser
}
```

## Performance Optimization

### Redis Configuration

```bash
# Edit /etc/redis/redis.conf
maxmemory 512mb
maxmemory-policy allkeys-lru
tcp-keepalive 60
```

### PostgreSQL Tuning

```bash
# Edit /etc/postgresql/12/main/postgresql.conf
max_connections = 200
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
```

### Nginx Optimization

```nginx
# Add to nginx config
gzip on;
gzip_types text/plain text/css text/javascript application/json;
gzip_min_length 1000;

client_max_body_size 50M;
keepalive_timeout 65;
sendfile on;
tcp_nopush on;
```

## Security

### Firewall Setup

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Security Headers

Add to Nginx config:

```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
add_header Content-Security-Policy "default-src 'self'" always;
```

### Environment Security

```bash
# Secure .env file
chmod 600 .env
chown appuser:appuser .env
```

## Troubleshooting

### PM2 Issues

```bash
# Restart all processes
pm2 restart all

# View logs
pm2 logs

# Kill all
pm2 kill
```

### Nginx Issues

```bash
# Test config
sudo nginx -t

# View logs
sudo tail -f /var/log/nginx/error.log
```

### Database Issues

```bash
# Connect to database
psql -U app_user -d smart_library

# Check connections
SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;

# Kill idle connections
SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE state = 'idle';
```

## Rollback Procedure

```bash
# Stop application
pm2 stop smart-library-api

# Revert to previous commit
git revert HEAD

# Reinstall dependencies if needed
cd backend && npm install

# Restart
pm2 start smart-library-api
```

## Monitoring Tools

### New Relic (Optional)

```bash
npm install newrelic
```

Add to top of `backend/src/index.js`:

```javascript
require('newrelic');
```

### DataDog (Optional)

```bash
npm install dd-trace
```

### Sentry (Error Tracking)

```bash
npm install @sentry/node
```

For more details, refer to individual documentation.

---

**Congratulations! Your Smart Library system is now deployed to production.** 🚀
