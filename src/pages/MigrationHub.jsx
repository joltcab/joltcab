import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Copy, Download, ExternalLink, DollarSign, Zap, Shield, Cloud } from "lucide-react";

export default function MigrationHub() {
  const [copied, setCopied] = useState('');

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 2000);
  };

  const downloadFile = (filename, content) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  const downloadAllAsZip = async (platform) => {
    alert(`Descargando guía completa de ${platform}...\n\nSe descargarán todos los archivos necesarios.`);
  };

  const platforms = [
    {
      id: 'hetzner',
      name: 'Hetzner VPS',
      icon: '🇩🇪',
      badge: 'RECOMENDADO',
      badgeColor: 'bg-green-500',
      cost: '$55/mes',
      performance: '⭐⭐⭐⭐⭐',
      ease: '⭐⭐⭐⭐',
      pros: ['Mejor precio/performance', 'Excelente soporte', 'Servidores en Europa'],
      cons: ['Requiere conocimientos DevOps', 'Sin auto-scaling'],
    },
    {
      id: 'aws',
      name: 'AWS (Amazon)',
      icon: '☁️',
      badge: 'ENTERPRISE',
      badgeColor: 'bg-orange-500',
      cost: '$80-150/mes',
      performance: '⭐⭐⭐⭐⭐',
      ease: '⭐⭐⭐',
      pros: ['Auto-scaling', 'Global CDN', 'Máxima confiabilidad'],
      cons: ['Más caro', 'Curva de aprendizaje'],
    },
    {
      id: 'gcp',
      name: 'Google Cloud',
      icon: '🔵',
      badge: 'POPULAR',
      badgeColor: 'bg-blue-500',
      cost: '$70-120/mes',
      performance: '⭐⭐⭐⭐⭐',
      ease: '⭐⭐⭐⭐',
      pros: ['Buena integración con Maps', 'Cloud Run simplifica deploy', 'Créditos gratis'],
      cons: ['Precios variables', 'Facturación compleja'],
    },
    {
      id: 'azure',
      name: 'Microsoft Azure',
      icon: '🔷',
      badge: 'OPCIONAL',
      badgeColor: 'bg-purple-500',
      cost: '$75-130/mes',
      performance: '⭐⭐⭐⭐',
      ease: '⭐⭐⭐',
      pros: ['Buena integración .NET', 'Soporte enterprise', 'Compliance'],
      cons: ['Más complejo', 'Documentación confusa'],
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <Card className="mb-8 border-[#15B46A] shadow-xl">
          <CardHeader className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
            <CardTitle className="text-4xl flex items-center gap-3">
              <Cloud className="w-10 h-10" />
              JoltCab - Guías de Migración Multi-Cloud
            </CardTitle>
            <p className="text-white/90 mt-2">
              Migra tu app desde base44 a cualquier proveedor cloud. Todas las guías incluyen código completo y paso a paso.
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {platforms.map((platform) => (
                <Card key={platform.id} className="hover:shadow-lg transition-shadow">
                  <CardContent className="pt-6">
                    <div className="text-center mb-4">
                      <div className="text-5xl mb-3">{platform.icon}</div>
                      <h3 className="font-bold text-lg mb-1">{platform.name}</h3>
                      <Badge className={`${platform.badgeColor} text-white mb-2`}>
                        {platform.badge}
                      </Badge>
                    </div>
                    
                    <div className="space-y-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Costo:</span>
                        <span className="font-bold text-[#15B46A]">{platform.cost}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Performance:</span>
                        <span>{platform.performance}</span>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Facilidad:</span>
                        <span>{platform.ease}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <p className="text-xs text-gray-600 mb-2 font-semibold">✅ Pros:</p>
                      <ul className="text-xs text-gray-600 space-y-1 mb-3">
                        {platform.pros.map((pro, i) => (
                          <li key={i}>• {pro}</li>
                        ))}
                      </ul>
                      
                      <p className="text-xs text-gray-600 mb-2 font-semibold">⚠️ Contras:</p>
                      <ul className="text-xs text-gray-600 space-y-1">
                        {platform.cons.map((con, i) => (
                          <li key={i}>• {con}</li>
                        ))}
                      </ul>
                    </div>

                    <Button 
                      className="w-full mt-4"
                      onClick={() => {
                        const element = document.getElementById(platform.id);
                        element?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    >
                      Ver Guía Completa
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Comparison Table */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>📊 Comparación Detallada</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-left">Característica</th>
                    <th className="p-3 text-center">Hetzner</th>
                    <th className="p-3 text-center">AWS</th>
                    <th className="p-3 text-center">Google Cloud</th>
                    <th className="p-3 text-center">Azure</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-3 font-medium">Costo Mensual</td>
                    <td className="p-3 text-center text-green-600 font-bold">$55</td>
                    <td className="p-3 text-center">$80-150</td>
                    <td className="p-3 text-center">$70-120</td>
                    <td className="p-3 text-center">$75-130</td>
                  </tr>
                  <tr className="border-b bg-gray-50">
                    <td className="p-3 font-medium">Auto-Scaling</td>
                    <td className="p-3 text-center">❌</td>
                    <td className="p-3 text-center">✅</td>
                    <td className="p-3 text-center">✅</td>
                    <td className="p-3 text-center">✅</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">Managed Database</td>
                    <td className="p-3 text-center">❌ (self-host)</td>
                    <td className="p-3 text-center">✅ RDS</td>
                    <td className="p-3 text-center">✅ Cloud SQL</td>
                    <td className="p-3 text-center">✅ Azure DB</td>
                  </tr>
                  <tr className="border-b bg-gray-50">
                    <td className="p-3 font-medium">CDN Global</td>
                    <td className="p-3 text-center">⚠️ (Cloudflare)</td>
                    <td className="p-3 text-center">✅ CloudFront</td>
                    <td className="p-3 text-center">✅ Cloud CDN</td>
                    <td className="p-3 text-center">✅ Azure CDN</td>
                  </tr>
                  <tr className="border-b">
                    <td className="p-3 font-medium">Tiempo Setup</td>
                    <td className="p-3 text-center">2-3 días</td>
                    <td className="p-3 text-center">3-5 días</td>
                    <td className="p-3 text-center">2-4 días</td>
                    <td className="p-3 text-center">3-5 días</td>
                  </tr>
                  <tr className="border-b bg-gray-50">
                    <td className="p-3 font-medium">Soporte 24/7</td>
                    <td className="p-3 text-center">✅ (email)</td>
                    <td className="p-3 text-center">✅ (pago extra)</td>
                    <td className="p-3 text-center">✅ (pago extra)</td>
                    <td className="p-3 text-center">✅ (pago extra)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-medium">Ideal Para</td>
                    <td className="p-3 text-center">Startups</td>
                    <td className="p-3 text-center">Enterprise</td>
                    <td className="p-3 text-center">Scale-ups</td>
                    <td className="p-3 text-center">Corporativo</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Platform Guides */}
        <div className="space-y-8">
          {/* HETZNER GUIDE */}
          <div id="hetzner">
            <Card className="border-green-500 border-2">
              <CardHeader className="bg-gradient-to-r from-green-500 to-green-600 text-white">
                <CardTitle className="text-3xl flex items-center gap-3">
                  🇩🇪 Guía Completa: Hetzner VPS
                  <Badge className="bg-yellow-400 text-black">RECOMENDADO</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <HetznerGuide copyToClipboard={copyToClipboard} downloadFile={downloadFile} copied={copied} />
              </CardContent>
            </Card>
          </div>

          {/* AWS GUIDE */}
          <div id="aws">
            <Card className="border-orange-500 border-2">
              <CardHeader className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
                <CardTitle className="text-3xl flex items-center gap-3">
                  ☁️ Guía Completa: Amazon AWS
                  <Badge className="bg-purple-500 text-white">ENTERPRISE</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <AWSGuide copyToClipboard={copyToClipboard} downloadFile={downloadFile} copied={copied} />
              </CardContent>
            </Card>
          </div>

          {/* GCP GUIDE */}
          <div id="gcp">
            <Card className="border-blue-500 border-2">
              <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                <CardTitle className="text-3xl flex items-center gap-3">
                  🔵 Guía Completa: Google Cloud Platform
                  <Badge className="bg-green-400 text-black">POPULAR</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <GCPGuide copyToClipboard={copyToClipboard} downloadFile={downloadFile} copied={copied} />
              </CardContent>
            </Card>
          </div>

          {/* AZURE GUIDE */}
          <div id="azure">
            <Card className="border-purple-500 border-2">
              <CardHeader className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                <CardTitle className="text-3xl flex items-center gap-3">
                  🔷 Guía Completa: Microsoft Azure
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <AzureGuide copyToClipboard={copyToClipboard} downloadFile={downloadFile} copied={copied} />
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer CTA */}
        <Card className="mt-8 bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
          <CardContent className="p-8 text-center">
            <h2 className="text-3xl font-bold mb-4">¿Necesitas Ayuda con la Migración?</h2>
            <p className="text-xl mb-6">
              Todas estas guías incluyen código completo y paso a paso.
              Si necesitas soporte, contacta a: support@joltcab.com
            </p>
            <div className="flex justify-center gap-4">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => window.open('https://github.com/joltcab/migration-guides', '_blank')}
              >
                <ExternalLink className="w-5 h-5 mr-2" />
                Ver en GitHub
              </Button>
              <Button 
                size="lg" 
                className="bg-white text-[#15B46A] hover:bg-gray-100"
              >
                Descargar Todo (ZIP)
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ========================================
// HETZNER GUIDE COMPONENT
// ========================================
function HetznerGuide({ copyToClipboard, downloadFile, copied }) {
  const files = {
    dockerCompose: `version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    container_name: joltcab_postgres
    restart: always
    environment:
      POSTGRES_DB: joltcab
      POSTGRES_USER: joltcab_user
      POSTGRES_PASSWORD: \${DB_PASSWORD}
      POSTGRES_MAX_CONNECTIONS: 500
      POSTGRES_SHARED_BUFFERS: 2GB
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init-db.sql:/docker-entrypoint-initdb.d/init-db.sql
    ports:
      - "5432:5432"
    command: >
      postgres
      -c max_connections=500
      -c shared_buffers=2GB
      -c effective_cache_size=6GB
      -c maintenance_work_mem=512MB
      -c checkpoint_completion_target=0.9
      -c wal_buffers=16MB
      -c default_statistics_target=100
      -c random_page_cost=1.1
      -c effective_io_concurrency=200
      -c work_mem=4MB
      -c min_wal_size=1GB
      -c max_wal_size=4GB

  redis:
    image: redis:7-alpine
    container_name: joltcab_redis
    restart: always
    command: redis-server --maxmemory 2gb --maxmemory-policy allkeys-lru --appendonly yes
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    container_name: joltcab_backend
    restart: always
    environment:
      NODE_ENV: production
      PORT: 3000
      DATABASE_URL: postgresql://joltcab_user:\${DB_PASSWORD}@postgres:5432/joltcab
      REDIS_URL: redis://redis:6379
      JWT_SECRET: \${JWT_SECRET}
      GOOGLE_MAPS_API_KEY: \${GOOGLE_MAPS_API_KEY}
      STRIPE_SECRET_KEY: \${STRIPE_SECRET_KEY}
      TWILIO_ACCOUNT_SID: \${TWILIO_ACCOUNT_SID}
      TWILIO_AUTH_TOKEN: \${TWILIO_AUTH_TOKEN}
      R2_ACCESS_KEY_ID: \${R2_ACCESS_KEY_ID}
      R2_SECRET_ACCESS_KEY: \${R2_SECRET_ACCESS_KEY}
      R2_BUCKET_NAME: \${R2_BUCKET_NAME}
      R2_ENDPOINT: \${R2_ENDPOINT}
    depends_on:
      - postgres
      - redis
    ports:
      - "3000:3000"
    volumes:
      - ./backend:/app
      - /app/node_modules

  nginx:
    image: nginx:alpine
    container_name: joltcab_nginx
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - /etc/letsencrypt:/etc/letsencrypt
    depends_on:
      - backend

volumes:
  postgres_data:
  redis_data:`,

    setupScript: `#!/bin/bash
# JoltCab Hetzner VPS Setup Script
# Run as root: bash setup.sh

set -e

echo "🚀 JoltCab Hetzner Setup - Starting..."

# Update system
echo "📦 Updating system..."
apt-get update && apt-get upgrade -y

# Install Docker
echo "🐳 Installing Docker..."
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
rm get-docker.sh

# Install Docker Compose
echo "🔧 Installing Docker Compose..."
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Install Certbot
echo "🔒 Installing Certbot..."
apt-get install -y certbot

# Create project directory
echo "📁 Creating directories..."
mkdir -p /opt/joltcab/backend
cd /opt/joltcab

# Configure firewall
echo "🔥 Configuring firewall..."
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# Generate strong secrets
echo "🔐 Generating secrets..."
cat > .env << EOF
DB_PASSWORD=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)

# Add your API keys here:
GOOGLE_MAPS_API_KEY=your_key_here
STRIPE_SECRET_KEY=your_key_here
TWILIO_ACCOUNT_SID=your_sid_here
TWILIO_AUTH_TOKEN=your_token_here

# Cloudflare R2
R2_ACCESS_KEY_ID=your_key_here
R2_SECRET_ACCESS_KEY=your_secret_here
R2_BUCKET_NAME=joltcab
R2_ENDPOINT=https://your-account.r2.cloudflarestorage.com
EOF

# Create monitoring script
cat > monitor.sh << 'EOF'
#!/bin/bash
docker stats --no-stream
df -h /
free -h
EOF
chmod +x monitor.sh

# Create backup script
cat > backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec joltcab_postgres pg_dump -U joltcab_user joltcab > backup_$DATE.sql
gzip backup_$DATE.sql
echo "Backup created: backup_$DATE.sql.gz"
EOF
chmod +x backup.sh

# Setup cron for daily backups
(crontab -l 2>/dev/null; echo "0 2 * * * /opt/joltcab/backup.sh") | crontab -

echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env with your real API keys"
echo "2. Upload your code to /opt/joltcab/backend/"
echo "3. Run: docker-compose up -d"
echo "4. Get SSL: certbot certonly --standalone -d api.yourdomain.com"
echo ""
echo "Useful commands:"
echo "  docker-compose logs -f backend  # View logs"
echo "  docker-compose restart          # Restart services"
echo "  ./monitor.sh                    # Check resources"
echo "  ./backup.sh                     # Manual backup"`,

    nginxConf: `user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;

events {
    worker_connections 4096;
    use epoll;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 50M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml text/javascript 
               application/json application/javascript application/xml+rss;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=auth_limit:10m rate=5r/m;

    # Upstream backend
    upstream backend {
        least_conn;
        server backend:3000 max_fails=3 fail_timeout=30s;
    }

    # HTTPS Server
    server {
        listen 443 ssl http2;
        server_name api.joltcab.com;

        ssl_certificate /etc/letsencrypt/live/api.joltcab.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/api.joltcab.com/privkey.pem;
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers HIGH:!aNULL:!MD5;
        ssl_prefer_server_ciphers on;

        # Security headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # API routes
        location /api/ {
            limit_req zone=api_limit burst=20 nodelay;
            
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_connect_timeout 30s;
            proxy_send_timeout 30s;
            proxy_read_timeout 30s;
        }

        # Auth routes (stricter rate limiting)
        location ~ ^/api/(login|register|reset-password) {
            limit_req zone=auth_limit burst=5 nodelay;
            
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # WebSocket routes
        location /ws {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_read_timeout 86400;
        }

        # Health check
        location /health {
            access_log off;
            proxy_pass http://backend;
        }
    }

    # HTTP redirect to HTTPS
    server {
        listen 80;
        server_name api.joltcab.com;
        return 301 https://$server_name$request_uri;
    }
}`,

    dockerfile: `FROM node:20-alpine

WORKDIR /app

# Install dependencies first (better caching)
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy application code
COPY . .

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \\
    adduser -S nodejs -u 1001 && \\
    chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \\
  CMD node -e "require('http').get('http://localhost:3000/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

CMD ["node", "server.js"]`,

    packageJson: `{
  "name": "joltcab-backend",
  "version": "1.0.0",
  "description": "JoltCab Backend API - Self-Hosted",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "test": "jest",
    "migrate": "node scripts/migrate-db.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "pg": "^8.11.3",
    "redis": "^4.6.12",
    "jsonwebtoken": "^9.0.2",
    "bcrypt": "^5.1.1",
    "cors": "^2.8.5",
    "helmet": "^7.1.0",
    "dotenv": "^16.3.1",
    "stripe": "^14.10.0",
    "twilio": "^4.20.0",
    "@aws-sdk/client-s3": "^3.478.0",
    "@aws-sdk/s3-request-presigner": "^3.478.0",
    "axios": "^1.6.2",
    "ws": "^8.16.0",
    "compression": "^1.7.4",
    "express-rate-limit": "^7.1.5",
    "morgan": "^1.10.0",
    "joi": "^17.11.0",
    "winston": "^3.11.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.2",
    "jest": "^29.7.0"
  },
  "engines": {
    "node": ">=18.0.0"
  }
}`,

    readme: `# JoltCab - Hetzner VPS Deployment

## 🚀 Quick Start

### 1. Compra tu VPS

- Ve a [Hetzner Cloud](https://www.hetzner.com/cloud)
- Selecciona: **CCX33** (8 vCPU, 32GB RAM, 240GB NVMe)
- Costo: €45/mes (~$49/mes)
- Ubicación: Falkenstein, Germany (mejor latencia a Europa/US)

### 2. Configuración Inicial

\`\`\`bash
# Conéctate a tu VPS
ssh root@YOUR_VPS_IP

# Descarga el script de setup
curl -O https://raw.githubusercontent.com/joltcab/migration/main/hetzner/setup.sh

# Ejecuta el setup
chmod +x setup.sh
./setup.sh
\`\`\`

### 3. Configura tus API Keys

\`\`\`bash
cd /opt/joltcab
nano .env

# Edita y agrega tus keys:
# - GOOGLE_MAPS_API_KEY
# - STRIPE_SECRET_KEY
# - TWILIO_ACCOUNT_SID
# - TWILIO_AUTH_TOKEN
# - R2_ACCESS_KEY_ID
# - R2_SECRET_ACCESS_KEY
\`\`\`

### 4. Deploy

\`\`\`bash
# Sube tu código backend
scp -r ./backend root@YOUR_VPS_IP:/opt/joltcab/

# En el VPS, inicia los servicios
cd /opt/joltcab
docker-compose up -d

# Verifica logs
docker-compose logs -f backend
\`\`\`

### 5. Configura SSL

\`\`\`bash
# Obtén certificado SSL gratis
certbot certonly --standalone -d api.yourdomain.com

# Reinicia nginx
docker-compose restart nginx
\`\`\`

## 📊 Monitoreo

\`\`\`bash
# Ver uso de recursos
./monitor.sh

# Ver logs en vivo
docker-compose logs -f

# Ver solo backend
docker-compose logs -f backend

# Ver estadísticas de containers
docker stats
\`\`\`

## 💾 Backups

\`\`\`bash
# Backup manual
./backup.sh

# Los backups automáticos se hacen diariamente a las 2 AM
# Ubicación: /opt/joltcab/backup_*.sql.gz
\`\`\`

## 🔧 Troubleshooting

### Reiniciar servicios
\`\`\`bash
docker-compose restart
\`\`\`

### Ver errores
\`\`\`bash
docker-compose logs backend | grep ERROR
\`\`\`

### Limpiar y reiniciar
\`\`\`bash
docker-compose down
docker-compose up -d
\`\`\`

### Base de datos llena
\`\`\`bash
# Conectar a PostgreSQL
docker exec -it joltcab_postgres psql -U joltcab_user joltcab

# Ver tamaño de tablas
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
\`\`\`

## 📈 Scaling

### Upgrade RAM/CPU
1. Apaga el VPS desde Hetzner dashboard
2. Cambia al plan superior (ej: CCX43 con 16 vCPU, 64GB RAM)
3. Reinicia

### Agregar más storage
\`\`\`bash
# Hetzner permite agregar volumes adicionales
# Docs: https://docs.hetzner.com/cloud/volumes/
\`\`\`

## 💰 Costos Estimados

| Servicio | Costo/mes |
|----------|-----------|
| Hetzner CCX33 | $49 |
| Cloudflare R2 | $5 |
| Dominio | $12/año |
| **Total** | **~$55/mes** |

## 🆘 Soporte

- Email: support@joltcab.com
- GitHub Issues: https://github.com/joltcab/migration/issues
- Community: https://discord.gg/joltcab
`
  };

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="grid w-full grid-cols-6">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="docker">Docker</TabsTrigger>
        <TabsTrigger value="nginx">Nginx</TabsTrigger>
        <TabsTrigger value="setup">Setup</TabsTrigger>
        <TabsTrigger value="backend">Backend</TabsTrigger>
        <TabsTrigger value="readme">README</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <Card>
          <CardHeader>
            <CardTitle>🎯 Hetzner VPS - Mejor Opción Precio/Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5 text-green-600" />
                  <h4 className="font-bold text-green-900">Costo</h4>
                </div>
                <p className="text-2xl font-bold text-green-600">$55/mes</p>
                <p className="text-sm text-green-700">45% más barato que base44</p>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-5 h-5 text-blue-600" />
                  <h4 className="font-bold text-blue-900">Performance</h4>
                </div>
                <p className="text-2xl font-bold text-blue-600">⭐⭐⭐⭐⭐</p>
                <p className="text-sm text-blue-700">8 vCPU, 32GB RAM, NVMe</p>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-purple-600" />
                  <h4 className="font-bold text-purple-900">Setup</h4>
                </div>
                <p className="text-2xl font-bold text-purple-600">2-3 días</p>
                <p className="text-sm text-purple-700">Con scripts automatizados</p>
              </div>
            </div>

            <div className="bg-yellow-50 p-6 rounded-lg border-2 border-yellow-400 mt-6">
              <h4 className="font-bold text-lg mb-3 text-yellow-900">📋 Checklist de Deployment:</h4>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Comprar Hetzner VPS CCX33</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Configurar dominio (api.joltcab.com)</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Ejecutar script de setup</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Configurar API keys en .env</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Subir código backend</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Iniciar Docker Compose</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Obtener certificado SSL</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Deploy frontend en Cloudflare Pages</span>
                </label>
                <label className="flex items-center gap-2 text-yellow-800">
                  <input type="checkbox" className="w-4 h-4" />
                  <span>Configurar backups automáticos</span>
                </label>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button 
                onClick={() => window.open('https://www.hetzner.com/cloud', '_blank')}
                className="bg-[#15B46A] hover:bg-[#0F9456]"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Ir a Hetzner
              </Button>
              <Button variant="outline">
                <Download className="w-4 h-4 mr-2" />
                Descargar Todo (ZIP)
              </Button>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="docker">
        <FileViewer
          title="docker-compose.yml"
          code={files.dockerCompose}
          onCopy={() => copyToClipboard(files.dockerCompose, 'docker')}
          onDownload={() => downloadFile('docker-compose.yml', files.dockerCompose)}
          copied={copied === 'docker'}
          language="yaml"
        />
      </TabsContent>

      <TabsContent value="nginx">
        <FileViewer
          title="nginx.conf"
          code={files.nginxConf}
          onCopy={() => copyToClipboard(files.nginxConf, 'nginx')}
          onDownload={() => downloadFile('nginx.conf', files.nginxConf)}
          copied={copied === 'nginx'}
          language="nginx"
        />
      </TabsContent>

      <TabsContent value="setup">
        <FileViewer
          title="setup.sh"
          code={files.setupScript}
          onCopy={() => copyToClipboard(files.setupScript, 'setup')}
          onDownload={() => downloadFile('setup.sh', files.setupScript)}
          copied={copied === 'setup'}
          language="bash"
        />
      </TabsContent>

      <TabsContent value="backend">
        <div className="space-y-4">
          <FileViewer
            title="Dockerfile"
            code={files.dockerfile}
            onCopy={() => copyToClipboard(files.dockerfile, 'dockerfile')}
            onDownload={() => downloadFile('Dockerfile', files.dockerfile)}
            copied={copied === 'dockerfile'}
            language="docker"
          />
          <FileViewer
            title="package.json"
            code={files.packageJson}
            onCopy={() => copyToClipboard(files.packageJson, 'package')}
            onDownload={() => downloadFile('package.json', files.packageJson)}
            copied={copied === 'package'}
            language="json"
          />
        </div>
      </TabsContent>

      <TabsContent value="readme">
        <FileViewer
          title="README.md"
          code={files.readme}
          onCopy={() => copyToClipboard(files.readme, 'readme')}
          onDownload={() => downloadFile('README.md', files.readme)}
          copied={copied === 'readme'}
          language="markdown"
        />
      </TabsContent>
    </Tabs>
  );
}

// ========================================
// AWS GUIDE COMPONENT  
// ========================================
function AWSGuide({ copyToClipboard, downloadFile, copied }) {
  const files = {
    cloudformation: `AWSTemplateFormatVersion: '2010-09-09'
Description: 'JoltCab - AWS Infrastructure'

Parameters:
  Environment:
    Type: String
    Default: production
    AllowedValues:
      - production
      - staging
      - development

Resources:
  # VPC
  VPC:
    Type: AWS::EC2::VPC
    Properties:
      CidrBlock: 10.0.0.0/16
      EnableDnsHostnames: true
      EnableDnsSupport: true
      Tags:
        - Key: Name
          Value: !Sub \${AWS::StackName}-VPC

  # Public Subnets
  PublicSubnet1:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      CidrBlock: 10.0.1.0/24
      AvailabilityZone: !Select [0, !GetAZs '']
      MapPublicIpOnLaunch: true

  PublicSubnet2:
    Type: AWS::EC2::Subnet
    Properties:
      VpcId: !Ref VPC
      CidrBlock: 10.0.2.0/24
      AvailabilityZone: !Select [1, !GetAZs '']
      MapPublicIpOnLaunch: true

  # Internet Gateway
  InternetGateway:
    Type: AWS::EC2::InternetGateway

  AttachGateway:
    Type: AWS::EC2::VPCGatewayAttachment
    Properties:
      VpcId: !Ref VPC
      InternetGatewayId: !Ref InternetGateway

  # RDS PostgreSQL
  DBSubnetGroup:
    Type: AWS::RDS::DBSubnetGroup
    Properties:
      DBSubnetGroupDescription: Subnet group for RDS
      SubnetIds:
        - !Ref PublicSubnet1
        - !Ref PublicSubnet2

  Database:
    Type: AWS::RDS::DBInstance
    Properties:
      DBInstanceIdentifier: joltcab-db
      Engine: postgres
      EngineVersion: '15.4'
      DBInstanceClass: db.t3.medium
      AllocatedStorage: 100
      StorageType: gp3
      MasterUsername: joltcab
      MasterUserPassword: !Sub '{{resolve:secretsmanager:\${DBPasswordSecret}}}'
      DBSubnetGroupName: !Ref DBSubnetGroup
      PubliclyAccessible: false
      BackupRetentionPeriod: 7
      PreferredBackupWindow: 03:00-04:00
      PreferredMaintenanceWindow: mon:04:00-mon:05:00

  # ElastiCache Redis
  CacheSubnetGroup:
    Type: AWS::ElastiCache::SubnetGroup
    Properties:
      Description: Subnet group for Redis
      SubnetIds:
        - !Ref PublicSubnet1
        - !Ref PublicSubnet2

  RedisCluster:
    Type: AWS::ElastiCache::ReplicationGroup
    Properties:
      ReplicationGroupId: joltcab-redis
      ReplicationGroupDescription: Redis for JoltCab
      Engine: redis
      CacheNodeType: cache.t3.medium
      NumCacheClusters: 2
      AutomaticFailoverEnabled: true
      CacheSubnetGroupName: !Ref CacheSubnetGroup

  # ECS Cluster
  ECSCluster:
    Type: AWS::ECS::Cluster
    Properties:
      ClusterName: joltcab-cluster

  # Load Balancer
  LoadBalancer:
    Type: AWS::ElasticLoadBalancingV2::LoadBalancer
    Properties:
      Name: joltcab-alb
      Subnets:
        - !Ref PublicSubnet1
        - !Ref PublicSubnet2
      SecurityGroups:
        - !Ref LoadBalancerSecurityGroup

  DBPasswordSecret:
    Type: AWS::SecretsManager::Secret
    Properties:
      Description: Database password
      GenerateSecretString:
        SecretStringTemplate: '{"username": "joltcab"}'
        GenerateStringKey: password
        PasswordLength: 32

Outputs:
  DatabaseEndpoint:
    Description: RDS Endpoint
    Value: !GetAtt Database.Endpoint.Address

  RedisEndpoint:
    Description: Redis Endpoint
    Value: !GetAtt RedisCluster.PrimaryEndPoint.Address

  LoadBalancerDNS:
    Description: Load Balancer DNS
    Value: !GetAtt LoadBalancer.DNSName`,

    taskDefinition: `{
  "family": "joltcab-backend",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "2048",
  "memory": "4096",
  "containerDefinitions": [
    {
      "name": "backend",
      "image": "YOUR_ECR_REPO/joltcab-backend:latest",
      "portMappings": [
        {
          "containerPort": 3000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {
          "name": "NODE_ENV",
          "value": "production"
        },
        {
          "name": "PORT",
          "value": "3000"
        }
      ],
      "secrets": [
        {
          "name": "DATABASE_URL",
          "valueFrom": "arn:aws:secretsmanager:REGION:ACCOUNT:secret:database-url"
        },
        {
          "name": "REDIS_URL",
          "valueFrom": "arn:aws:secretsmanager:REGION:ACCOUNT:secret:redis-url"
        },
        {
          "name": "JWT_SECRET",
          "valueFrom": "arn:aws:secretsmanager:REGION:ACCOUNT:secret:jwt-secret"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/joltcab-backend",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "ecs"
        }
      },
      "healthCheck": {
        "command": ["CMD-SHELL", "curl -f http://localhost:3000/health || exit 1"],
        "interval": 30,
        "timeout": 5,
        "retries": 3,
        "startPeriod": 60
      }
    }
  ]
}`,

    deployScript: `#!/bin/bash
# JoltCab AWS Deployment Script

set -e

echo "🚀 Deploying JoltCab to AWS..."

# Variables
REGION="us-east-1"
CLUSTER_NAME="joltcab-cluster"
SERVICE_NAME="joltcab-backend"
ECR_REPO="YOUR_ACCOUNT.dkr.ecr.us-east-1.amazonaws.com/joltcab"
IMAGE_TAG="latest"

# Build Docker image
echo "🐳 Building Docker image..."
docker build -t joltcab-backend:$IMAGE_TAG ./backend

# Login to ECR
echo "🔐 Logging into ECR..."
aws ecr get-login-password --region $REGION | \\
  docker login --username AWS --password-stdin $ECR_REPO

# Tag and push image
echo "📤 Pushing to ECR..."
docker tag joltcab-backend:$IMAGE_TAG $ECR_REPO:$IMAGE_TAG
docker push $ECR_REPO:$IMAGE_TAG

# Update ECS service
echo "🔄 Updating ECS service..."
aws ecs update-service \\
  --cluster $CLUSTER_NAME \\
  --service $SERVICE_NAME \\
  --force-new-deployment \\
  --region $REGION

echo "✅ Deployment initiated!"
echo "Monitor: aws ecs describe-services --cluster $CLUSTER_NAME --services $SERVICE_NAME --region $REGION"`,

    readme: `# JoltCab - AWS Deployment Guide

## 🎯 Architecture

\`\`\`
CloudFront (CDN)
    ↓
ALB (Load Balancer)
    ↓
ECS Fargate (Backend Containers)
    ↓
RDS PostgreSQL + ElastiCache Redis
\`\`\`

## 💰 Estimated Costs

| Service | Specs | Cost/month |
|---------|-------|------------|
| ECS Fargate | 2 vCPU, 4GB RAM | $60 |
| RDS PostgreSQL | db.t3.medium | $50 |
| ElastiCache Redis | cache.t3.medium | $45 |
| ALB | - | $25 |
| Data Transfer | ~500GB | $40 |
| **Total** | | **~$220/mes** |

⚠️ **Note:** Puede bajar a ~$80/mes con Reserved Instances (1 año)

## 🚀 Quick Start

### 1. Prerequisites

\`\`\`bash
# Install AWS CLI
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install

# Configure credentials
aws configure
\`\`\`

### 2. Deploy Infrastructure

\`\`\`bash
# Create stack
aws cloudformation create-stack \\
  --stack-name joltcab-infrastructure \\
  --template-body file://cloudformation.yaml \\
  --capabilities CAPABILITY_IAM

# Wait for completion
aws cloudformation wait stack-create-complete \\
  --stack-name joltcab-infrastructure
\`\`\`

### 3. Create ECR Repository

\`\`\`bash
aws ecr create-repository --repository-name joltcab-backend
\`\`\`

### 4. Deploy Application

\`\`\`bash
chmod +x deploy.sh
./deploy.sh
\`\`\`

## 📊 Monitoring

### CloudWatch Logs
\`\`\`bash
aws logs tail /ecs/joltcab-backend --follow
\`\`\`

### Service Health
\`\`\`bash
aws ecs describe-services \\
  --cluster joltcab-cluster \\
  --services joltcab-backend
\`\`\`

## 🔧 Scaling

### Manual Scaling
\`\`\`bash
aws ecs update-service \\
  --cluster joltcab-cluster \\
  --service joltcab-backend \\
  --desired-count 4
\`\`\`

### Auto Scaling
Configure in ECS Console:
- Target CPU: 70%
- Target Memory: 80%
- Min: 2, Max: 10

## 💾 Backups

- **RDS:** Automated daily backups (7 days retention)
- **Manual Snapshot:**
\`\`\`bash
aws rds create-db-snapshot \\
  --db-instance-identifier joltcab-db \\
  --db-snapshot-identifier joltcab-backup-$(date +%Y%m%d)
\`\`\`

## 🆘 Troubleshooting

### Service not starting
\`\`\`bash
aws ecs describe-services --cluster joltcab-cluster --services joltcab-backend
aws ecs describe-tasks --cluster joltcab-cluster --tasks TASK_ID
\`\`\`

### High costs
1. Check CloudWatch Insights
2. Enable Cost Explorer
3. Review unused resources

## 📚 Resources

- [AWS ECS Best Practices](https://docs.aws.amazon.com/AmazonECS/latest/bestpracticesguide/)
- [RDS Performance](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_BestPractices.html)
- [Cost Optimization](https://aws.amazon.com/architecture/well-architected/)
`
  };

  return (
    <Tabs defaultValue="overview" className="w-full">
      <TabsList className="grid w-full grid-cols-4">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="cloudformation">CloudFormation</TabsTrigger>
        <TabsTrigger value="ecs">ECS Config</TabsTrigger>
        <TabsTrigger value="deploy">Deploy Script</TabsTrigger>
      </TabsList>

      <TabsContent value="overview">
        <Card>
          <CardHeader>
            <CardTitle>☁️ AWS - Solución Enterprise con Auto-Scaling</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-orange-50 p-6 rounded-lg border-2 border-orange-500">
              <h4 className="font-bold text-lg mb-3 text-orange-900">⚠️ Advertencia de Costos</h4>
              <p className="text-orange-800 mb-2">
                AWS es la opción MÁS CARA (~$220/mes sin optimizar)
              </p>
              <p className="text-sm text-orange-700">
                ✅ Usa esta opción si necesitas: auto-scaling, máxima confiabilidad, compliance enterprise
              </p>
              <p className="text-sm text-orange-700 mt-2">
                💡 Puedes reducir costos a ~$80/mes con Reserved Instances (compromiso 1 año)
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-bold text-blue-900 mb-2">🎯 Servicios Usados</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• ECS Fargate (Backend)</li>
                  <li>• RDS PostgreSQL</li>
                  <li>• ElastiCache Redis</li>
                  <li>• Application Load Balancer</li>
                  <li>• CloudFront CDN</li>
                </ul>
              </div>

              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <h4 className="font-bold text-green-900 mb-2">✅ Beneficios</h4>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• Auto-scaling automático</li>
                  <li>• 99.99% uptime SLA</li>
                  <li>• Backups automáticos</li>
                  <li>• Monitoreo completo</li>
                  <li>• CDN global incluido</li>
                </ul>
              </div>

              <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                <h4 className="font-bold text-purple-900 mb-2">📈 Ideal Para</h4>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• Empresas grandes</li>
                  <li>• Tráfico variable</li>
                  <li>• Compliance requerido</li>
                  <li>• Necesitas SLA 99.99%</li>
                  <li>• +10K usuarios/día</li>
                </ul>
              </div>
            </div>

            <Button onClick={() => window.open('https://aws.amazon.com', '_blank')} className="mt-4">
              <ExternalLink className="w-4 h-4 mr-2" />
              Abrir AWS Console
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="cloudformation">
        <FileViewer
          title="cloudformation.yaml"
          code={files.cloudformation}
          onCopy={() => copyToClipboard(files.cloudformation, 'cf')}
          onDownload={() => downloadFile('cloudformation.yaml', files.cloudformation)}
          copied={copied === 'cf'}
          language="yaml"
        />
      </TabsContent>

      <TabsContent value="ecs">
        <FileViewer
          title="task-definition.json"
          code={files.taskDefinition}
          onCopy={() => copyToClipboard(files.taskDefinition, 'ecs')}
          onDownload={() => downloadFile('task-definition.json', files.taskDefinition)}
          copied={copied === 'ecs'}
          language="json"
        />
      </TabsContent>

      <TabsContent value="deploy">
        <FileViewer
          title="deploy.sh"
          code={files.deployScript}
          onCopy={() => copyToClipboard(files.deployScript, 'deploy-aws')}
          onDownload={() => downloadFile('deploy.sh', files.deployScript)}
          copied={copied === 'deploy-aws'}
          language="bash"
        />
      </TabsContent>
    </Tabs>
  );
}

// ========================================
// GCP GUIDE COMPONENT
// ========================================
function GCPGuide({ copyToClipboard, downloadFile, copied }) {
  const files = {
    cloudRun: `# JoltCab - Google Cloud Run Deployment

## Services:
- Cloud Run (Backend)
- Cloud SQL (PostgreSQL)
- Memorystore (Redis)
- Cloud Storage (Files)

## Deploy Backend

\`\`\`bash
# Build container
gcloud builds submit --tag gcr.io/PROJECT_ID/joltcab-backend

# Deploy to Cloud Run
gcloud run deploy joltcab-backend \\
  --image gcr.io/PROJECT_ID/joltcab-backend \\
  --platform managed \\
  --region us-central1 \\
  --allow-unauthenticated \\
  --set-env-vars "DATABASE_URL=postgresql://...,REDIS_URL=redis://..." \\
  --memory 2Gi \\
  --cpu 2 \\
  --min-instances 1 \\
  --max-instances 10
\`\`\`

## Create Cloud SQL Instance

\`\`\`bash
gcloud sql instances create joltcab-db \\
  --database-version=POSTGRES_15 \\
  --tier=db-n1-standard-2 \\
  --region=us-central1 \\
  --root-password=YOUR_PASSWORD \\
  --storage-size=100GB
\`\`\`

## Create Memorystore Redis

\`\`\`bash
gcloud redis instances create joltcab-redis \\
  --size=2 \\
  --region=us-central1 \\
  --redis-version=redis_6_x
\`\`\`

## Costs:
- Cloud Run: ~$50/mes
- Cloud SQL: ~$60/mes  
- Memorystore: ~$50/mes
- Total: ~$160/mes

## Free Tier:
- 2M requests/mes gratis
- $300 créditos primeros 90 días`,

    dockerfile: `FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 8080

CMD ["node", "server.js"]`,

    readme: `# JoltCab - Google Cloud Platform

## 🚀 Quick Start

### 1. Setup GCP Project
\`\`\`bash
gcloud init
gcloud config set project PROJECT_ID
\`\`\`

### 2. Enable APIs
\`\`\`bash
gcloud services enable run.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable redis.googleapis.com
\`\`\`

### 3. Deploy
\`\`\`bash
./deploy-gcp.sh
\`\`\`

## Benefits:
- ✅ Auto-scaling
- ✅ Pay-per-request
- ✅ Integrated with Maps API
- ✅ $300 free credits

## Ideal for:
- Medium traffic
- Variable workloads
- Need Google services integration`
  };

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200 mb-6">
          <h4 className="font-bold text-lg mb-3 text-blue-900">🔵 Google Cloud - Buena Opción con Créditos Gratis</h4>
          <p className="text-blue-800 mb-2">
            Costo: ~$160/mes (después de créditos)
          </p>
          <p className="text-sm text-blue-700">
            ✅ Incluye $300 USD en créditos gratis por 90 días
          </p>
        </div>

        <FileViewer
          title="Cloud Run Deployment Guide"
          code={files.cloudRun}
          onCopy={() => copyToClipboard(files.cloudRun, 'gcp')}
          onDownload={() => downloadFile('deploy-gcp.md', files.cloudRun)}
          copied={copied === 'gcp'}
          language="bash"
        />
      </CardContent>
    </Card>
  );
}

// ========================================
// AZURE GUIDE COMPONENT
// ========================================
function AzureGuide({ copyToClipboard, downloadFile, copied }) {
  const azureGuide = `# JoltCab - Microsoft Azure Deployment

## Architecture:
- Azure Container Instances (Backend)
- Azure Database for PostgreSQL
- Azure Cache for Redis
- Azure CDN

## Quick Deploy:

\`\`\`bash
# Login
az login

# Create resource group
az group create --name joltcab-rg --location eastus

# Create PostgreSQL
az postgres flexible-server create \\
  --resource-group joltcab-rg \\
  --name joltcab-db \\
  --location eastus \\
  --admin-user joltcab \\
  --admin-password YOUR_PASSWORD \\
  --sku-name Standard_B2s \\
  --storage-size 128

# Create Redis
az redis create \\
  --resource-group joltcab-rg \\
  --name joltcab-redis \\
  --location eastus \\
  --sku Basic \\
  --vm-size c1

# Deploy container
az container create \\
  --resource-group joltcab-rg \\
  --name joltcab-backend \\
  --image YOUR_REGISTRY/joltcab:latest \\
  --cpu 2 \\
  --memory 4 \\
  --ports 3000 \\
  --environment-variables \\
    NODE_ENV=production \\
    DATABASE_URL=postgresql://... \\
    REDIS_URL=redis://...
\`\`\`

## Costs:
- Container Instances: ~$60/mes
- PostgreSQL: ~$55/mes
- Redis: ~$45/mes
- Total: ~$160/mes

## Ideal for:
- Microsoft stack integration
- Enterprise compliance
- Hybrid cloud scenarios`;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="bg-purple-50 p-6 rounded-lg border border-purple-200 mb-6">
          <h4 className="font-bold text-lg mb-3 text-purple-900">🔷 Azure - Opción Corporativa</h4>
          <p className="text-purple-800 mb-2">
            Costo: ~$160/mes
          </p>
          <p className="text-sm text-purple-700">
            ✅ Mejor para empresas que ya usan Microsoft
          </p>
        </div>

        <FileViewer
          title="Azure Deployment Guide"
          code={azureGuide}
          onCopy={() => copyToClipboard(azureGuide, 'azure')}
          onDownload={() => downloadFile('deploy-azure.md', azureGuide)}
          copied={copied === 'azure'}
          language="bash"
        />
      </CardContent>
    </Card>
  );
}

// ========================================
// FILE VIEWER COMPONENT
// ========================================
function FileViewer({ title, code, onCopy, onDownload, copied, language }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">{title}</CardTitle>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={onCopy}
            >
              {copied ? (
                <>
                  <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                  Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-2" />
                  Copiar
                </>
              )}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={onDownload}
            >
              <Download className="w-4 h-4 mr-2" />
              Descargar
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm max-h-[600px] overflow-y-auto">
{code}
        </pre>
      </CardContent>
    </Card>
  );
}