import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Copy, CheckCircle } from "lucide-react";

export default function RepositoryReadme() {
  const [copied, setCopied] = React.useState(false);

  const readmeContent = `# 🚖 JoltCab - Ride-Hailing Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.x-blue.svg)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue.svg)](https://www.postgresql.org/)

> **Plataforma moderna de transporte con negociación de tarifas entre pasajeros y conductores.**

JoltCab es una alternativa justa y transparente a las plataformas de ride-hailing tradicionales. Permite que pasajeros y conductores negocien tarifas directamente, sin algoritmos de precios dinámicos ocultos.

---

## 🌟 Características Principales

### 👥 **Para Pasajeros**
- 📱 Reserva de viajes mediante app o WhatsApp
- 💰 Negociación de tarifas transparente
- 🗺️ Tracking en tiempo real del conductor
- ⭐ Sistema de calificaciones bidireccional
- 💳 Múltiples métodos de pago (tarjeta, efectivo, wallet)
- 🚨 Botón de emergencia (SOS)
- 🔗 Compartir viaje con contactos de emergencia

### 🚗 **Para Conductores**
- 💵 Mayores ganancias (hasta 45% más que otras plataformas)
- ⏰ Horarios flexibles
- 📊 Dashboard completo de ganancias
- 🚦 Navegación integrada (Waze/Google Maps)
- 📄 Gestión de documentos y vehículos
- 💰 Pagos instantáneos
- 📈 Estadísticas detalladas de desempeño

### 💼 **Para Empresas**
- 🏢 Gestión centralizada de viajes corporativos
- 📊 Reportes de gastos en transporte
- 👥 Múltiples usuarios bajo una cuenta
- 💳 Facturación consolidada mensual

### 🏨 **Para Hoteles**
- 🤝 Programa de comisiones por referidos
- 👨‍💼 Panel para personal de conserjería
- ⭐ Servicio premium para huéspedes

### 📻 **Para Dispatchers**
- 🗺️ Vista en tiempo real de todos los conductores
- 📞 Asignación manual de viajes
- 📊 Métricas de flota
- 💰 Gestión de comisiones

### 🤝 **Para Partners (Flotas)**
- 🚗 Gestión de múltiples conductores
- 📊 Dashboard de rendimiento de flota
- 💰 Sistema de comisiones
- 📄 Gestión de documentación de conductores

---

## 🏗️ Arquitectura del Sistema

### **Frontend**
- **Framework:** React 18 + Vite
- **UI:** Tailwind CSS + Shadcn/ui
- **Maps:** Google Maps API / Mapbox
- **Real-time:** Socket.io Client
- **State:** React Query + Context API
- **Forms:** React Hook Form
- **Routing:** React Router v6

### **Backend**
- **Runtime:** Node.js 20 + Express
- **Database:** PostgreSQL 15
- **Cache:** Redis 7
- **Real-time:** Socket.io
- **Auth:** JWT (jsonwebtoken)
- **Payments:** Stripe
- **SMS/WhatsApp:** Twilio
- **Storage:** Cloudflare R2
- **Email:** Nodemailer / SendGrid

### **Infrastructure**
- **Hosting:** Hetzner VPS (CCX33: 8 vCPU, 32GB RAM)
- **Containerization:** Docker + Docker Compose
- **Reverse Proxy:** Nginx
- **SSL:** Let's Encrypt (Certbot)
- **Monitoring:** Prometheus + Grafana (opcional)
- **CI/CD:** GitHub Actions (opcional)

---

## 📦 Estructura del Proyecto

\`\`\`
joltcab/
├── frontend/                 # React app
│   ├── src/
│   │   ├── pages/           # Páginas de la app
│   │   ├── components/      # Componentes reutilizables
│   │   ├── api/             # API clients
│   │   └── utils/           # Utilidades
│   ├── public/
│   └── package.json
│
├── backend/                  # Node/Express API
│   ├── server.js            # Entry point
│   ├── routes/              # API routes
│   │   ├── auth.js
│   │   ├── rides.js
│   │   ├── payments.js
│   │   ├── drivers.js
│   │   └── admin.js
│   ├── middleware/          # Middleware personalizado
│   ├── utils/               # Funciones helper
│   └── package.json
│
├── docker-compose.yml        # Configuración de servicios
├── nginx.conf                # Nginx reverse proxy
├── init-db.sql              # Schema de PostgreSQL
└── README.md                # Este archivo
\`\`\`

---

## 🚀 Quick Start (Development)

### **Requisitos Previos**
- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Git

### **1. Clonar Repositorio**
\`\`\`bash
git clone https://github.com/tu-usuario/joltcab.git
cd joltcab
\`\`\`

### **2. Frontend Setup**
\`\`\`bash
cd frontend
npm install
cp .env.example .env
# Edita .env con tus variables

npm run dev  # Corre en http://localhost:5173
\`\`\`

### **3. Backend Setup**
\`\`\`bash
cd backend
npm install
cp .env.example .env
# Edita .env con tus variables

npm run dev  # Corre en http://localhost:3000
\`\`\`

### **4. Database Setup**
\`\`\`bash
# Crear base de datos
createdb joltcab

# Ejecutar migraciones
psql joltcab < init-db.sql
\`\`\`

---

## 🐳 Deployment con Docker

### **1. Configurar Variables de Entorno**
\`\`\`bash
cp .env.example .env
nano .env  # Configurar todas las variables
\`\`\`

### **2. Iniciar Servicios**
\`\`\`bash
docker-compose up -d
\`\`\`

### **3. Verificar**
\`\`\`bash
docker-compose ps
docker-compose logs -f
\`\`\`

### **4. SSL Certificate**
\`\`\`bash
certbot --nginx -d api.tudominio.com
\`\`\`

---

## 🔐 Variables de Entorno

### **Backend (.env)**
\`\`\`env
# Server
NODE_ENV=production
PORT=3000
FRONTEND_URL=https://tudominio.com

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/joltcab

# Redis
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=tu-secreto-muy-seguro-de-64-caracteres-minimo

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Twilio (SMS/WhatsApp)
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1234567890

# Google Maps
GOOGLE_MAPS_API_KEY=AIza...

# Cloudflare R2 (Storage)
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET_NAME=joltcab
R2_ENDPOINT=https://...r2.cloudflarestorage.com
R2_PUBLIC_URL=https://...
\`\`\`

### **Frontend (.env)**
\`\`\`env
VITE_API_URL=https://api.tudominio.com
VITE_WS_URL=wss://api.tudominio.com
VITE_GOOGLE_MAPS_KEY=AIza...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_...
\`\`\`

---

## 📡 API Endpoints

### **Authentication**
\`\`\`
POST   /api/auth/register       # Registrar usuario
POST   /api/auth/login          # Login
GET    /api/auth/me             # Usuario actual
POST   /api/auth/forgot-password # Recuperar contraseña
POST   /api/auth/reset-password  # Resetear contraseña
\`\`\`

### **Rides**
\`\`\`
POST   /api/rides               # Crear solicitud de viaje
GET    /api/rides               # Listar viajes del usuario
GET    /api/rides/:id           # Detalle de viaje
POST   /api/rides/:id/accept    # Aceptar viaje (driver)
POST   /api/rides/:id/start     # Iniciar viaje (driver)
POST   /api/rides/:id/complete  # Completar viaje (driver)
POST   /api/rides/:id/cancel    # Cancelar viaje
POST   /api/rides/:id/rate      # Calificar viaje
\`\`\`

### **Payments**
\`\`\`
POST   /api/payments/create-intent   # Crear payment intent (Stripe)
GET    /api/payments/wallet          # Balance de wallet
GET    /api/payments/transactions    # Historial de transacciones
POST   /api/payments/webhook         # Stripe webhook (internal)
\`\`\`

### **Drivers**
\`\`\`
GET    /api/drivers/profile          # Perfil de conductor
PUT    /api/drivers/profile          # Actualizar perfil
POST   /api/drivers/location         # Actualizar ubicación
GET    /api/drivers/earnings         # Ganancias
POST   /api/drivers/payout           # Solicitar pago
\`\`\`

### **Admin**
\`\`\`
GET    /api/admin/dashboard          # Dashboard stats
GET    /api/admin/users              # Listar usuarios
GET    /api/admin/drivers            # Listar conductores
POST   /api/admin/drivers/:id/verify # Verificar conductor
GET    /api/admin/rides              # Todos los viajes
GET    /api/admin/transactions       # Todas las transacciones
\`\`\`

---

## 🔌 WebSocket Events

### **Client → Server**
- \`join_ride\` - Unirse a un viaje específico
- \`driver_location\` - Actualizar ubicación del conductor
- \`send_message\` - Enviar mensaje en chat

### **Server → Client**
- \`new_ride_request\` - Nueva solicitud de viaje (a drivers)
- \`ride_accepted\` - Viaje aceptado (a passenger)
- \`ride_started\` - Viaje iniciado
- \`ride_completed\` - Viaje completado
- \`location_update\` - Actualización de ubicación
- \`new_message\` - Nuevo mensaje

---

## 🧪 Testing

\`\`\`bash
# Frontend
cd frontend
npm test

# Backend
cd backend
npm test

# E2E (si está configurado)
npm run test:e2e
\`\`\`

---

## 📊 Monitoring

### **Health Check**
\`\`\`bash
curl https://api.tudominio.com/health
\`\`\`

### **Logs**
\`\`\`bash
# Docker
docker-compose logs -f backend

# PM2 (si usas PM2)
pm2 logs joltcab-backend
\`\`\`

### **Database Monitoring**
\`\`\`bash
# PostgreSQL stats
psql joltcab -c "SELECT * FROM pg_stat_activity;"

# Redis stats
redis-cli info
\`\`\`

---

## 🔧 Troubleshooting

### **Backend no inicia**
\`\`\`bash
# Verificar logs
docker-compose logs backend

# Verificar conexión a DB
psql $DATABASE_URL

# Verificar Redis
redis-cli ping
\`\`\`

### **Frontend no se conecta al backend**
- Verifica que VITE_API_URL esté correcta en .env
- Verifica CORS en el backend
- Revisa logs del navegador (F12)

### **Pagos de Stripe no funcionan**
- Verifica las API keys (test vs production)
- Verifica el webhook secret
- Revisa Stripe Dashboard → Webhooks

---

## 🛡️ Seguridad

- ✅ JWT tokens con expiración
- ✅ Bcrypt para passwords (10 rounds)
- ✅ Rate limiting en API
- ✅ Helmet.js (security headers)
- ✅ CORS configurado correctamente
- ✅ HTTPS obligatorio en producción
- ✅ Validación de inputs (express-validator)
- ✅ SQL injection prevention (parameterized queries)

---

## 📈 Performance

### **Backend Optimizations**
- Connection pooling (PostgreSQL)
- Redis caching para queries frecuentes
- Compression middleware
- Response caching
- Database indexes optimizados

### **Frontend Optimizations**
- Code splitting
- Lazy loading de páginas
- Image optimization
- CDN para assets estáticos (Cloudflare)
- Service Worker (PWA)

---

## 🗺️ Roadmap

### **Q1 2024**
- [x] MVP funcional
- [x] Pasajeros y conductores
- [x] Pagos con Stripe
- [x] Tracking en tiempo real
- [ ] App móvil nativa (React Native)

### **Q2 2024**
- [ ] Sistema de referidos
- [ ] Programa de fidelidad
- [ ] Integración con más pasarelas de pago
- [ ] Soporte multi-idioma completo

### **Q3 2024**
- [ ] IA para matching inteligente
- [ ] Predicción de demanda
- [ ] Rutas optimizadas con ML
- [ ] Chat con IA para soporte

### **Q4 2024**
- [ ] Expansión internacional
- [ ] Integración con aeropuertos
- [ ] Viajes compartidos (carpooling)
- [ ] Suscripciones premium

---

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! Por favor:

1. Fork el proyecto
2. Crea tu Feature Branch (\`git checkout -b feature/AmazingFeature\`)
3. Commit tus cambios (\`git commit -m 'Add some AmazingFeature'\`)
4. Push al Branch (\`git push origin feature/AmazingFeature\`)
5. Abre un Pull Request

### **Código de Conducta**
Este proyecto sigue el [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md).

---

## 📄 Licencia

Este proyecto está licenciado bajo la MIT License - ver [LICENSE](LICENSE) para detalles.

---

## 👥 Equipo

- **Founder & CEO** - [@tu-usuario](https://github.com/tu-usuario)
- **CTO** - TBD
- **Lead Backend Developer** - TBD
- **Lead Frontend Developer** - TBD

---

## 📞 Contacto

- **Website:** https://joltcab.com
- **Email:** info@joltcab.com
- **WhatsApp:** +1 (470) 748-4747
- **Twitter:** [@joltcab](https://twitter.com/joltcab)
- **LinkedIn:** [JoltCab](https://linkedin.com/company/joltcab)

---

## 🙏 Agradecimientos

- [Base44](https://base44.com) - Plataforma inicial de desarrollo
- [Stripe](https://stripe.com) - Procesamiento de pagos
- [Twilio](https://twilio.com) - SMS y WhatsApp
- [Google Maps](https://maps.google.com) - Mapas y geocoding
- [Cloudflare](https://cloudflare.com) - CDN y storage
- [Hetzner](https://hetzner.com) - Hosting VPS

---

## 📚 Documentación Adicional

- [Guía de Deployment](docs/DEPLOYMENT.md)
- [Guía de Migración desde base44](docs/MIGRATION.md)
- [API Reference](docs/API.md)
- [Guía de Contribución](docs/CONTRIBUTING.md)

---

<div align="center">

**Hecho con ❤️ para transformar el transporte urbano**

[⭐ Star este proyecto](https://github.com/tu-usuario/joltcab) | [🐛 Reportar Bug](https://github.com/tu-usuario/joltcab/issues) | [💡 Request Feature](https://github.com/tu-usuario/joltcab/issues)

</div>`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(readmeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadReadme = () => {
    const blob = new Blob([readmeContent], { type: 'text/markdown' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'README.md';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <Card className="mb-8 border-[#15B46A] bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
          <CardHeader>
            <CardTitle className="text-4xl flex items-center gap-3">
              📝 README.md - Documentación Completa
            </CardTitle>
            <p className="text-white/90 text-lg mt-2">
              README profesional y completo para tu repositorio de GitHub
            </p>
          </CardHeader>
        </Card>

        {/* Actions */}
        <div className="flex gap-4 mb-6">
          <Button
            size="lg"
            onClick={copyToClipboard}
            className="bg-white text-gray-900 hover:bg-gray-100 flex-1"
          >
            {copied ? (
              <>
                <CheckCircle className="w-5 h-5 mr-2" />
                ¡Copiado!
              </>
            ) : (
              <>
                <Copy className="w-5 h-5 mr-2" />
                Copiar README
              </>
            )}
          </Button>
          
          <Button
            size="lg"
            onClick={downloadReadme}
            className="bg-[#15B46A] hover:bg-[#0F9456] text-white flex-1"
          >
            <Download className="w-5 h-5 mr-2" />
            Descargar README.md
          </Button>
        </div>

        {/* Preview */}
        <Card>
          <CardHeader className="bg-gray-100">
            <CardTitle className="text-xl font-mono">README.md</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <pre className="bg-white p-8 overflow-x-auto text-sm max-h-[800px] overflow-y-auto whitespace-pre-wrap break-words">
{readmeContent}
            </pre>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="mt-8 border-[#15B46A]">
          <CardHeader className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
            <CardTitle>📋 Cómo Usar Este README</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <ol className="space-y-4 text-lg">
              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">1.</span>
                <div>
                  <strong>Descarga el archivo README.md</strong>
                  <p className="text-sm text-gray-600 mt-1">
                    Click en "Descargar README.md" arriba
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">2.</span>
                <div>
                  <strong>Colócalo en la raíz de tu proyecto</strong>
                  <pre className="bg-gray-100 p-3 rounded mt-2 text-sm">
{`mv README.md /path/to/joltcab/
# O si ya tienes el repo:
git add README.md
git commit -m "docs: Add comprehensive README"
git push`}
                  </pre>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">3.</span>
                <div>
                  <strong>Personaliza el README</strong>
                  <p className="text-sm text-gray-600 mt-1">
                    • Reemplaza "tu-usuario" con tu usuario de GitHub<br />
                    • Agrega tu información de contacto<br />
                    • Actualiza URLs y links<br />
                    • Ajusta el roadmap según tus planes
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="font-bold text-[#15B46A] text-2xl">4.</span>
                <div>
                  <strong>¡Listo!</strong>
                  <p className="text-sm text-gray-600 mt-1">
                    Tu repositorio ahora tiene documentación profesional 🎉
                  </p>
                </div>
              </li>
            </ol>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}