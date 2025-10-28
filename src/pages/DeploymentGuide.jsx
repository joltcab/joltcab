import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Copy, Download } from "lucide-react";

export default function DeploymentGuide() {
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copiado al portapapeles!');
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

  // ===================================
  // DOCKER COMPOSE
  // ===================================
  const dockerCompose = `version: '3.8'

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
    ports:
      - "5432:5432"
    command: >
      postgres
      -c max_connections=500
      -c shared_buffers=2GB
      -c effective_cache_size=6GB
      -c maintenance_work_mem=512MB

  redis:
    image: redis:7-alpine
    container_name: joltcab_redis
    restart: always
    command: redis-server --maxmemory 2gb --maxmemory-policy allkeys-lru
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
  redis_data:`;

  // ===================================
  // DOCKERFILE
  // ===================================
  const dockerfile = `FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["npm", "start"]`;

  // ===================================
  // NGINX CONFIG
  // ===================================
  const nginxConf = `user nginx;
worker_processes auto;

events {
    worker_connections 4096;
}

http {
    upstream backend {
        server backend:3000;
    }

    server {
        listen 443 ssl http2;
        server_name api.joltcab.com;

        ssl_certificate /etc/letsencrypt/live/api.joltcab.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/api.joltcab.com/privkey.pem;

        location /api/ {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }

        location /ws {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
        }
    }

    server {
        listen 80;
        server_name api.joltcab.com;
        return 301 https://$server_name$request_uri;
    }
}`;

  // ===================================
  // SETUP SCRIPT
  // ===================================
  const setupScript = `#!/bin/bash
set -e

echo "🚀 JoltCab VPS Setup"

# Update system
apt-get update && apt-get upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
rm get-docker.sh

# Install Docker Compose
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

# Install Certbot
apt-get install -y certbot

# Create directories
mkdir -p /opt/joltcab/backend
cd /opt/joltcab

# Firewall
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# Generate secrets
cat > .env << EOF
DB_PASSWORD=$(openssl rand -base64 32)
JWT_SECRET=$(openssl rand -base64 64)

GOOGLE_MAPS_API_KEY=TU_KEY_AQUI
STRIPE_SECRET_KEY=TU_KEY_AQUI
TWILIO_ACCOUNT_SID=TU_SID_AQUI
TWILIO_AUTH_TOKEN=TU_TOKEN_AQUI

R2_ACCESS_KEY_ID=TU_KEY_AQUI
R2_SECRET_ACCESS_KEY=TU_SECRET_AQUI
R2_BUCKET_NAME=joltcab
R2_ENDPOINT=https://tu-account.r2.cloudflarestorage.com
EOF

echo "✅ Setup complete!"
echo "Next: Upload your code and run 'docker-compose up -d'"`;

  // ===================================
  // PACKAGE.JSON
  // ===================================
  const packageJson = `{
  "name": "joltcab-backend",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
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
    "axios": "^1.6.2",
    "ws": "^8.16.0",
    "compression": "^1.7.4",
    "express-rate-limit": "^7.1.5"
  }
}`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-6xl mx-auto">
        <Card className="mb-6 border-[#15B46A]">
          <CardHeader>
            <CardTitle className="text-3xl text-[#15B46A]">
              🚀 Guía de Deployment - Hetzner VPS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 mb-6">
              <h3 className="font-bold text-blue-900 mb-2">📋 Antes de Empezar:</h3>
              <ol className="text-blue-800 space-y-1 list-decimal list-inside">
                <li>Compra Hetzner VPS CCX33 (8 vCPU, 32GB RAM) - €45/mes</li>
                <li>Configura dominio: api.joltcab.com</li>
                <li>Ten tus API keys listas (Google Maps, Stripe, Twilio)</li>
              </ol>
            </div>

            <div className="bg-green-50 p-4 rounded-lg border border-green-200">
              <h3 className="font-bold text-green-900 mb-2">💰 Costo Total:</h3>
              <p className="text-green-800">
                <strong>~$55/mes</strong> (vs $100/mes en base44 Pro) = <strong>45% ahorro</strong>
              </p>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="step1" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="step1">1. Setup VPS</TabsTrigger>
            <TabsTrigger value="step2">2. Docker</TabsTrigger>
            <TabsTrigger value="step3">3. Backend</TabsTrigger>
            <TabsTrigger value="step4">4. Nginx</TabsTrigger>
            <TabsTrigger value="step5">5. Deploy</TabsTrigger>
          </TabsList>

          {/* STEP 1: Setup Script */}
          <TabsContent value="step1">
            <Card>
              <CardHeader>
                <CardTitle>Paso 1: Configurar VPS</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-bold mb-2">Conéctate a tu VPS:</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto">
ssh root@TU-VPS-IP
                  </pre>
                </div>

                <div>
                  <h3 className="font-bold mb-2">Guarda este archivo como <code>setup.sh</code>:</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm max-h-96">
{setupScript}
                  </pre>
                  <div className="flex gap-2 mt-2">
                    <Button
                      onClick={() => copyToClipboard(setupScript)}
                      size="sm"
                      variant="outline"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copiar
                    </Button>
                    <Button
                      onClick={() => downloadFile('setup.sh', setupScript)}
                      size="sm"
                      variant="outline"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Descargar
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold mb-2">Ejecuta el script:</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto">
chmod +x setup.sh
./setup.sh
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* STEP 2: Docker Compose */}
          <TabsContent value="step2">
            <Card>
              <CardHeader>
                <CardTitle>Paso 2: Docker Compose</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-bold mb-2">Crea <code>docker-compose.yml</code> en <code>/opt/joltcab/</code>:</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm max-h-96">
{dockerCompose}
                  </pre>
                  <div className="flex gap-2 mt-2">
                    <Button
                      onClick={() => copyToClipboard(dockerCompose)}
                      size="sm"
                      variant="outline"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copiar
                    </Button>
                    <Button
                      onClick={() => downloadFile('docker-compose.yml', dockerCompose)}
                      size="sm"
                      variant="outline"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Descargar
                    </Button>
                  </div>
                </div>

                <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
                  <p className="text-yellow-800">
                    ⚠️ <strong>Importante:</strong> Edita el archivo <code>.env</code> generado por el script
                    y agrega tus API keys reales.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* STEP 3: Backend */}
          <TabsContent value="step3">
            <Card>
              <CardHeader>
                <CardTitle>Paso 3: Backend Files</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-bold mb-2">1. Dockerfile (<code>/opt/joltcab/backend/Dockerfile</code>):</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm">
{dockerfile}
                  </pre>
                  <Button
                    onClick={() => copyToClipboard(dockerfile)}
                    size="sm"
                    variant="outline"
                    className="mt-2"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar
                  </Button>
                </div>

                <div>
                  <h3 className="font-bold mb-2">2. package.json (<code>/opt/joltcab/backend/package.json</code>):</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm max-h-64">
{packageJson}
                  </pre>
                  <Button
                    onClick={() => copyToClipboard(packageJson)}
                    size="sm"
                    variant="outline"
                    className="mt-2"
                  >
                    <Copy className="w-4 h-4 mr-2" />
                    Copiar
                  </Button>
                </div>

                <div className="bg-blue-50 p-4 rounded border border-blue-200">
                  <p className="text-blue-800">
                    💡 <strong>Próximo paso:</strong> Necesitarás convertir tus 40+ backend functions
                    de Deno a Express routes. Te puedo ayudar con esto.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* STEP 4: Nginx */}
          <TabsContent value="step4">
            <Card>
              <CardHeader>
                <CardTitle>Paso 4: Nginx Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-bold mb-2">Crea <code>nginx.conf</code> en <code>/opt/joltcab/</code>:</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm max-h-96">
{nginxConf}
                  </pre>
                  <div className="flex gap-2 mt-2">
                    <Button
                      onClick={() => copyToClipboard(nginxConf)}
                      size="sm"
                      variant="outline"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copiar
                    </Button>
                    <Button
                      onClick={() => downloadFile('nginx.conf', nginxConf)}
                      size="sm"
                      variant="outline"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Descargar
                    </Button>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold mb-2">Obtén certificado SSL:</h3>
                  <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto">
certbot certonly --standalone -d api.joltcab.com
                  </pre>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* STEP 5: Deploy */}
          <TabsContent value="step5">
            <Card>
              <CardHeader>
                <CardTitle>Paso 5: Deploy!</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg mb-3">Comandos finales:</h3>
                  
                  <div className="space-y-4">
                    <div>
                      <p className="font-semibold mb-2">1. Inicia los servicios:</p>
                      <pre className="bg-gray-900 text-green-400 p-4 rounded">
cd /opt/joltcab
docker-compose up -d
                      </pre>
                    </div>

                    <div>
                      <p className="font-semibold mb-2">2. Verifica logs:</p>
                      <pre className="bg-gray-900 text-green-400 p-4 rounded">
docker-compose logs -f backend
                      </pre>
                    </div>

                    <div>
                      <p className="font-semibold mb-2">3. Prueba la API:</p>
                      <pre className="bg-gray-900 text-green-400 p-4 rounded">
curl https://api.joltcab.com/health
                      </pre>
                    </div>

                    <div>
                      <p className="font-semibold mb-2">4. Deploy frontend en Cloudflare Pages:</p>
                      <pre className="bg-gray-900 text-green-400 p-4 rounded">
# Desde tu máquina local
npm run build
wrangler pages publish dist
                      </pre>
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 p-6 rounded-lg border-2 border-green-500 mt-6">
                  <h3 className="font-bold text-green-900 text-xl mb-3">✅ ¡Listo!</h3>
                  <p className="text-green-800 mb-4">
                    Tu app ahora corre en tu propio VPS. Costos mensuales: ~$55/mes
                  </p>
                  <div className="space-y-2 text-green-800">
                    <p>📊 <strong>Monitoreo:</strong> docker stats</p>
                    <p>🔄 <strong>Reiniciar:</strong> docker-compose restart</p>
                    <p>📝 <strong>Logs:</strong> docker-compose logs -f</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="mt-6 border-orange-500">
          <CardHeader>
            <CardTitle className="text-orange-600">⚠️ Importante: Backend Migration</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4">
              Tienes que convertir tus <strong>40+ backend functions</strong> de Deno a Express routes.
              Esto toma 2-3 semanas de trabajo.
            </p>
            <p className="text-gray-600">
              ¿Quieres que te ayude a convertirlas una por una? Puedo empezar con las funciones más críticas
              (auth, rides, payments) primero.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}