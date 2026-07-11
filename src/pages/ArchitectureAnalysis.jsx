import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CheckCircle, XCircle, AlertCircle, TrendingUp, 
  Database, Code, Zap, Brain, MessageSquare 
} from "lucide-react";
import { motion } from "framer-motion";

export default function ArchitectureAnalysis() {
  const stats = {
    models: { old: 49, new: 41, percentage: 85 },
    controllers: { old: 83, new: 25, percentage: 30 },
    services: { old: 5, new: 0, percentage: 0 },
    routes: { old: 79, new: 3, percentage: 15 },
    middleware: { old: 3, new: 1, percentage: 40 },
    realtime: { old: 1, new: 0.5, percentage: 50 },
    ai: { old: 3, new: 0.3, percentage: 10 },
    integrations: { old: 6, new: 2, percentage: 35 },
  };

  const implemented = [
    { name: "User", desc: "Usuarios/pasajeros", status: "complete" },
    { name: "DriverProfile", desc: "Conductores", status: "complete" },
    { name: "CorporateProfile", desc: "Clientes corporativos", status: "complete" },
    { name: "HotelProfile", desc: "Personal de hoteles", status: "complete" },
    { name: "DispatcherProfile", desc: "Despachadores", status: "complete" },
    { name: "Ride", desc: "Viajes principales", status: "complete" },
    { name: "Review", desc: "Calificaciones", status: "complete" },
    { name: "Country", desc: "Países", status: "complete" },
    { name: "City", desc: "Ciudades", status: "complete" },
    { name: "Zone", desc: "Zonas", status: "complete" },
    { name: "ZonePrice", desc: "Precios por zona", status: "complete" },
    { name: "PaymentMethod", desc: "Métodos de pago", status: "complete" },
    { name: "Wallet", desc: "Wallet interno", status: "complete" },
    { name: "Transaction", desc: "Transacciones", status: "complete" },
    { name: "Document", desc: "Documentos", status: "complete" },
    { name: "VerificationData", desc: "Verificación multi-paso", status: "complete" },
    { name: "ServiceType", desc: "Tipos de vehículos", status: "complete" },
    { name: "PriceConfiguration", desc: "Configuración de precios", status: "complete" },
    { name: "PromoCode", desc: "Códigos promocionales", status: "complete" },
    { name: "SupportTicket", desc: "Tickets de soporte", status: "complete" },
    { name: "Notification", desc: "Notificaciones", status: "complete" },
    { name: "BlogPost", desc: "Blog posts", status: "new" },
    { name: "Event", desc: "Eventos", status: "new" },
    { name: "CustomPage", desc: "Páginas personalizadas", status: "new" },
  ];

  const missing = [
    { name: "trip_location", desc: "Tracking histórico detallado", priority: "high" },
    { name: "trip_service", desc: "Servicios adicionales del viaje", priority: "high" },
    { name: "task", desc: "Viajes programados avanzados", priority: "high" },
    { name: "redzone_area", desc: "Zonas restringidas", priority: "medium" },
    { name: "airport", desc: "Gestión de aeropuertos", priority: "medium" },
    { name: "airporttocity", desc: "Rutas aeropuerto-ciudad", priority: "medium" },
    { name: "citytocity", desc: "Rutas ciudad-ciudad", priority: "medium" },
    { name: "transfer_history", desc: "Transferencias bancarias", priority: "high" },
    { name: "bank_detail", desc: "Detalles bancarios", priority: "high" },
    { name: "provider_daily_earning", desc: "Ganancias diarias", priority: "high" },
    { name: "provider_weekly_earning", desc: "Ganancias semanales", priority: "high" },
    { name: "provider_daily_analytic", desc: "Métricas diarias", priority: "medium" },
    { name: "activity_log", desc: "Logs de actividad", priority: "medium" },
  ];

  const functionsNeeded = [
    { 
      category: "IA Y AUTOMATIZACIÓN", 
      priority: "critical",
      functions: [
        "aiDynamicPricing.js - Pricing dinámico con IA",
        "aiDriverMatching.js - Matching inteligente de conductores",
        "aiSupportChatbot.js - Chatbot de soporte con IA"
      ]
    },
    { 
      category: "WHATSAPP", 
      priority: "critical",
      functions: [
        "whatsappWebhook.js - Recibir mensajes",
        "whatsappBooking.js - Procesar reservas",
        "whatsappNotifications.js - Enviar notificaciones"
      ]
    },
    { 
      category: "PAGOS AVANZADOS", 
      priority: "critical",
      functions: [
        "stripePaymentIntent.js - Crear payment intents",
        "stripeRefund.js - Procesar reembolsos",
        "payoutDriver.js - Pagar a conductores",
        "walletTransfer.js - Transferencias entre wallets"
      ]
    },
    { 
      category: "VIAJES", 
      priority: "critical",
      functions: [
        "calculateFare.js - Calcular tarifa completa",
        "estimateTrip.js - Estimar tiempo y costo",
        "findNearbyDrivers.js - Encontrar conductores cercanos",
        "assignDriver.js - Asignar conductor automáticamente"
      ]
    },
    { 
      category: "TRACKING", 
      priority: "critical",
      functions: [
        "updateDriverLocation.js - Actualizar ubicación desde app",
        "getTripLocation.js - Obtener ubicación en tiempo real",
        "calculateETA.js - Calcular ETA dinámico"
      ]
    },
    { 
      category: "EMAILS", 
      priority: "high",
      functions: [
        "sendWelcomeEmail.js - Email de bienvenida",
        "sendTripReceipt.js - Recibo de viaje",
        "sendDriverAssigned.js - Notificar conductor asignado"
      ]
    },
    { 
      category: "SMS", 
      priority: "high",
      functions: [
        "sendVerificationSMS.js - SMS de verificación",
        "sendTripNotificationSMS.js - SMS de notificación",
        "sendEmergencySMS.js - SMS de emergencia"
      ]
    },
    { 
      category: "CRON JOBS", 
      priority: "important",
      functions: [
        "processScheduledTrips.js - Ejecutar viajes programados",
        "generateDailyReports.js - Reportes diarios",
        "calculateDriverEarnings.js - Calcular ganancias",
        "cleanupOldData.js - Limpiar datos antiguos"
      ]
    },
  ];

  const getPriorityColor = (priority) => {
    const colors = {
      critical: "bg-red-100 dark:bg-red-500/15 text-red-800 border-red-200",
      high: "bg-orange-100 dark:bg-orange-500/15 text-orange-800 border-orange-200",
      important: "bg-yellow-100 text-yellow-800 border-yellow-200",
      medium: "bg-blue-100 dark:bg-blue-500/15 text-blue-800 border-blue-200",
      low: "bg-muted text-gray-800 border-border",
    };
    return colors[priority] || colors.medium;
  };

  const getPriorityIcon = (priority) => {
    if (priority === "critical" || priority === "high") return <AlertCircle className="w-4 h-4" />;
    return <TrendingUp className="w-4 h-4" />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-3xl p-8 text-white shadow-xl"
        >
          <h1 className="text-4xl font-bold mb-3">🏗️ Análisis de Arquitectura</h1>
          <p className="text-white/90 text-lg">
            Comparación: Backend Viejo vs Base44 Actual
          </p>
        </motion.div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {Object.entries(stats).map(([key, data], index) => (
            <motion.div
              key={key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-muted-foreground capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}
                    </span>
                    {data.percentage >= 70 ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : data.percentage >= 40 ? (
                      <AlertCircle className="w-5 h-5 text-yellow-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                  <div className="text-3xl font-bold mb-1">{data.percentage}%</div>
                  <div className="text-xs text-muted-foreground">
                    {data.new} de {data.old} componentes
                  </div>
                  <div className="mt-2 w-full bg-muted rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        data.percentage >= 70 ? 'bg-green-500' :
                        data.percentage >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${data.percentage}%` }}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <Tabs defaultValue="implemented" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="implemented" className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Implementado ({implemented.length})
            </TabsTrigger>
            <TabsTrigger value="missing" className="flex items-center gap-2">
              <XCircle className="w-4 h-4" />
              Falta ({missing.length})
            </TabsTrigger>
            <TabsTrigger value="functions" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              Functions ({functionsNeeded.length} categorías)
            </TabsTrigger>
          </TabsList>

          {/* Implemented Tab */}
          <TabsContent value="implemented">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                  Entities Implementadas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {implemented.map((item) => (
                    <div
                      key={item.name}
                      className="p-4 bg-green-50 border border-green-200 rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <span className="font-semibold text-green-900">{item.name}</span>
                        {item.status === "new" && (
                          <Badge className="bg-blue-500">Nuevo</Badge>
                        )}
                      </div>
                      <p className="text-sm text-green-700">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Missing Tab */}
          <TabsContent value="missing">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <XCircle className="w-6 h-6 text-red-500" />
                  Entities Faltantes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {missing.map((item) => (
                    <div
                      key={item.name}
                      className={`p-4 border rounded-lg ${
                        item.priority === 'high' 
                          ? 'bg-red-50 border-red-200' 
                          : 'bg-yellow-50 border-yellow-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold">{item.name}</span>
                            <Badge className={getPriorityColor(item.priority)}>
                              {item.priority}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{item.desc}</p>
                        </div>
                        {getPriorityIcon(item.priority)}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Functions Tab */}
          <TabsContent value="functions">
            <div className="space-y-6">
              {functionsNeeded.map((category) => (
                <Card key={category.category}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Code className="w-5 h-5" />
                        {category.category}
                      </CardTitle>
                      <Badge className={getPriorityColor(category.priority)}>
                        {category.priority}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {category.functions.map((func, index) => (
                        <li key={index} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm">{func}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        {/* Summary Alert */}
        <Alert className="bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
          <Brain className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          <AlertDescription className="ml-2">
            <div className="space-y-2">
              <p className="font-semibold text-purple-900">📊 Resumen Ejecutivo:</p>
              <ul className="space-y-1 text-sm text-purple-800">
                <li>✅ <strong>Frontend:</strong> 95% completo - EXCELENTE</li>
                <li>✅ <strong>Entities:</strong> 85% completo - MUY BIEN</li>
                <li>❌ <strong>Backend Functions:</strong> 15% completo - CRÍTICO (solo 3 de ~60)</li>
                <li>❌ <strong>Services:</strong> 0% completo - CRÍTICO</li>
                <li>⚠️ <strong>Real-Time:</strong> 50% completo - IMPORTANTE</li>
              </ul>
              <p className="font-semibold text-purple-900 mt-4">🎯 Acción Recomendada:</p>
              <p className="text-sm text-purple-800">
                Implementar PRIORIDAD 1 inmediatamente: Socket.IO real-time, AI Services básicos, 
                Payment Functions completas, y Email/SMS Services.
              </p>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}