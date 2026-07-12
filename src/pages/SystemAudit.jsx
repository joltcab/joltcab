import React, { useState } from "react";
import DashboardHeader from "@/components/shared/DashboardHeader";
import {
  ShieldCheck,
  Users,
  Car,
  CreditCard,
  Network,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lightbulb,
  Building2,
  Smartphone,
  FileText,
  ChevronDown,
} from "lucide-react";

export default function SystemAudit() {
  const [openSection, setOpenSection] = useState("overview");

  const sections = [
    { id: "overview", label: "Visión General", icon: Building2 },
    { id: "multitenant", label: "Multi-Tenant SaaS", icon: Network },
    { id: "security", label: "Seguridad y Verificación", icon: ShieldCheck },
    { id: "driver", label: "Ciclo de Vida del Conductor", icon: Car },
    { id: "payments", label: "Sistema de Pagos", icon: CreditCard },
    { id: "referrals", label: "Sistema de Referidos", icon: Users },
    { id: "pending", label: "Tareas Pendientes", icon: Clock },
    { id: "suggestions", label: "Sugerencias", icon: Lightbulb },
  ];

  return (
    <>
      <DashboardHeader title="Auditoría del Sistema" />
      <div className="flex min-h-screen bg-background">
        {/* Sidebar */}
        <aside className="w-64 border-r border-border p-4 sticky top-0 h-screen overflow-y-auto hidden md:block">
          <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
            Índice
          </h2>
          <nav className="space-y-1">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => setOpenSection(s.id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    openSection === s.id
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {s.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 p-6 md:p-10 max-w-5xl">
          {/* Mobile section selector */}
          <div className="md:hidden mb-6">
            {sections.map((s) => {
              const Icon = s.icon;
              const isOpen = openSection === s.id;
              return (
                <div key={s.id} className="mb-2">
                  <button
                    onClick={() => setOpenSection(isOpen ? "" : s.id)}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-muted"
                  >
                    <Icon className="w-4 h-4" />
                    {s.label}
                    <ChevronDown className={`w-4 h-4 ml-auto transition-transform ${isOpen ? "rotate-180" : ""}`} />
                  </button>
                </div>
              );
            })}
          </div>

          {openSection === "overview" && <OverviewSection />}
          {openSection === "multitenant" && <MultiTenantSection />}
          {openSection === "security" && <SecuritySection />}
          {openSection === "driver" && <DriverLifecycleSection />}
          {openSection === "payments" && <PaymentsSection />}
          {openSection === "referrals" && <ReferralsSection />}
          {openSection === "pending" && <PendingSection />}
          {openSection === "suggestions" && <SuggestionsSection />}
        </div>
      </div>
    </>
  );
}

// ─── Reusable UI ───
function Section({ icon: Icon, title, children }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 pb-4 border-b border-border">
        <div className="p-2 rounded-lg bg-primary/10">
          <Icon className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-2xl font-extrabold text-foreground">{title}</h1>
      </div>
      <div className="prose prose-sm dark:prose-invert max-w-none space-y-4">{children}</div>
    </div>
  );
}

function StatusCard({ status, title, children }) {
  const colors = {
    done: "border-green-500/30 bg-green-500/5",
    pending: "border-amber-500/30 bg-amber-500/5",
    warning: "border-red-500/30 bg-red-500/5",
  };
  const icons = {
    done: CheckCircle2,
    pending: Clock,
    warning: AlertTriangle,
  };
  const Icon = icons[status];
  const iconColors = {
    done: "text-green-600 dark:text-green-400",
    pending: "text-amber-600 dark:text-amber-400",
    warning: "text-red-600 dark:text-red-400",
  };
  return (
    <div className={`rounded-lg border p-4 ${colors[status]}`}>
      <div className="flex items-start gap-3">
        <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColors[status]}`} />
        <div className="flex-1">
          <p className="font-semibold text-sm text-foreground mb-1">{title}</p>
          <div className="text-sm text-muted-foreground space-y-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

function Code({ children }) {
  return (
    <code className="px-1.5 py-0.5 rounded bg-muted text-xs font-mono text-foreground">{children}</code>
  );
}

// ─── Sections ───
function OverviewSection() {
  return (
    <Section icon={Building2} title="Visión General del Sistema">
      <p>
        <strong>JoltCab</strong> es una plataforma SaaS multi-tenant para gestión de flotas
        de transporte. Permite que operadores tercerizados (tenants) administren sus propios
        conductores, vehículos, despacho y facturación bajo una infraestructura centralizada
        controlada por el landlord (plataforma).
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        <StatusCard status="done" title="Arquitectura Multi-Tenant">
          <p>Aislamiento de datos por <Code>tenant_id</Code> en todas las entidades.</p>
          <p>RLS (Row Level Security) configurado en cada entity.</p>
        </StatusCard>
        <StatusCard status="done" title="Verificación con IA">
          <p>Documentos gubernamentales validados con LLM vision.</p>
          <p>Comparación facial selfie vs ID gubernamental.</p>
        </StatusCard>
        <StatusCard status="done" title="Pagos Recurrentes">
          <p>Integración con Base44 Payments (Wix) para suscripciones.</p>
          <p>Webhooks JWT-verificados para activación/cancelación.</p>
        </StatusCard>
        <StatusCard status="done" title="Sistema de Referidos">
          <p>Representantes con comisiones residuales directas e indirectas.</p>
          <p>Verificación obligatoria antes de activar comisiones.</p>
        </StatusCard>
      </div>

      <h3 className="text-lg font-bold mt-6">Stack Tecnológico</h3>
      <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
        <li><strong>Frontend:</strong> React + Tailwind CSS + Vite (PWA)</li>
        <li><strong>Backend:</strong> Deno Deploy (serverless functions)</li>
        <li><strong>Base de datos:</strong> Base44 BaaS con entities JSON schema</li>
        <li><strong>Auth:</strong> Base44 Auth (email/password, roles, RLS)</li>
        <li><strong>Storage:</strong> Cloudflare R2 para archivos privados</li>
        <li><strong>Maps:</strong> Google Maps API + Nominatim (fallback)</li>
        <li><strong>IA:</strong> InvokeLLM (visión, extracción, comparación facial)</li>
        <li><strong>Pagos:</strong> Base44 Payments (Wix) con webhooks JWT</li>
      </ul>

      <h3 className="text-lg font-bold mt-6">Roles del Sistema</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3 rounded-lg border border-border">
          <p className="font-semibold text-sm">admin</p>
          <p className="text-xs text-muted-foreground">Landlord — control total, gestión de tenants y configuración global.</p>
        </div>
        <div className="p-3 rounded-lg border border-border">
          <p className="font-semibold text-sm">tenant_admin</p>
          <p className="text-xs text-muted-foreground">Operador — gestiona su flota, conductores y facturación.</p>
        </div>
        <div className="p-3 rounded-lg border border-border">
          <p className="font-semibold text-sm">driver</p>
          <p className="text-xs text-muted-foreground">Conductor — verificación facial, aceptación de viajes.</p>
        </div>
        <div className="p-3 rounded-lg border border-border">
          <p className="font-semibold text-sm">user</p>
          <p className="text-xs text-muted-foreground">Pasajero — solicita y rastrea viajes.</p>
        </div>
      </div>
    </Section>
  );
}

function MultiTenantSection() {
  return (
    <Section icon={Network} title="Arquitectura Multi-Tenant SaaS">
      <p>
        Cada empresa operadora (tenant) opera de forma aislada. Los datos se separan por
        <Code>tenant_id</Code> y se aplican reglas RLS en cada entity para evitar fugas
        de información entre compañías.
      </p>

      <h3 className="text-lg font-bold mt-6">Componentes Implementados</h3>
      <div className="space-y-3">
        <StatusCard status="done" title="Entity Tenant">
          <p>Registro de empresas con estado de ciclo de vida: <Code>trial</Code> → <Code>active</Code> → <Code>suspended</Code> → <Code>cancelled</Code>.</p>
          <p>Soporte para white-label: logo, color de marca, subdominio y dominio personalizado.</p>
        </StatusCard>
        <StatusCard status="done" title="Entity SubscriptionPlan">
          <p>Tres modelos de precios: <Code>per_driver</Code>, <Code>flat_fleet</Code>, <Code>commission</Code>.</p>
          <p>Base fee fijo + variable según modelo. Plan destacado configurable.</p>
        </StatusCard>
        <StatusCard status="done" title="Entity TenantSubscription">
          <p>Seguimiento de períodos de facturación, conductores activos, rides y revenue.</p>
          <p>Vinculación con Wix via <Code>wix_checkout_id</Code> y <Code>wix_subscription_id</Code>.</p>
        </StatusCard>
        <StatusCard status="done" title="Registro Self-Service (registerTenant)">
          <p>Wizard de 2 pasos: datos de empresa + selección de plan.</p>
          <p>Prueba gratuita de 30 días automática. Upgrade del usuario a <Code>tenant_admin</Code>.</p>
          <p>Procesamiento de código de representante si se proporciona.</p>
        </StatusCard>
        <StatusCard status="done" title="Aislamiento en Asignación de Viajes">
          <p><Code>findNearbyDrivers</Code> filtra por <Code>tenant_id</Code> del ride.</p>
          <p><Code>acceptRide</Code> valida que el driver pertenezca al mismo tenant.</p>
          <p><Code>assignDriver</Code> pasa el <Code>tenant_id</Code> al buscar conductores.</p>
        </StatusCard>
      </div>

      <h3 className="text-lg font-bold mt-6">Flujo de Alta de Empresa</h3>
      <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
        <li>Usuario se registra en la plataforma (auth).</li>
        <li>Completa el wizard de TenantSignup con datos de empresa y plan.</li>
        <li><Code>registerTenant</Code> crea el Tenant, actualiza el rol a <Code>tenant_admin</Code>, crea la suscripción trial.</li>
        <li>Email de bienvenida con detalles del trial (30 días).</li>
        <li>Al terminar el trial, <Code>create-checkout</Code> redirige a Wix para pago recurrente.</li>
        <li>Webhook <Code>order_approved</Code> activa la suscripción y el tenant.</li>
      </ol>
    </Section>
  );
}

function SecuritySection() {
  return (
    <Section icon={ShieldCheck} title="Seguridad y Verificación">
      <p>
        El sistema implementa verificación multicapa para prevenir fraude de identidad,
        préstamo de identidad y duplicación de cuentas entre compañías.
      </p>

      <h3 className="text-lg font-bold mt-6">1. Verificación de Documentos con IA</h3>
      <div className="space-y-3">
        <StatusCard status="done" title="verifyDocumentAI">
          <p>Extracción y validación de: licencia de conducir, registro vehicular, seguro, ID gubernamental.</p>
          <p>Detección de documentos expirados, falsos o alterados.</p>
          <p>Validación cruzada: el nombre extraído del documento debe coincidir con el nombre registrado del usuario.</p>
        </StatusCard>
        <StatusCard status="done" title="verifySelfieID">
          <p>Comparación facial entre selfie del usuario y foto en ID gubernamental aprobado.</p>
          <p>Detección de liveness (foto de foto, pantalla, impreso).</p>
          <p>Detección de préstamo de identidad.</p>
        </StatusCard>
        <StatusCard status="done" title="verifyProofOfAddress">
          <p>Extracción de dirección de comprobantes de domicilio (luz, agua, gas, banco, internet).</p>
          <p>Comparación con dirección registrada. Al menos 1 de 2 debe coincidir.</p>
          <p>Validación de antigüedad del documento (≤3 meses).</p>
        </StatusCard>
      </div>

      <h3 className="text-lg font-bold mt-6">2. Verificación Facial al Activarse (Refactorizado)</h3>
      <div className="space-y-3">
        <StatusCard status="done" title="verifyDriverBeforeRide (ahora al activarse)">
          <p>El conductor toma una selfie al ponerse en línea, no en cada viaje.</p>
          <p>Token válido 8 horas — puede aceptar viajes sin re-verificarse mientras esté activo.</p>
          <p>Valida: registro activo, identidad verificada, antecedentes aprobados.</p>
          <p>Si detecta préstamo de identidad → bloquea y notifica al admin.</p>
        </StatusCard>
        <StatusCard status="done" title="Detección de Cambio de Dispositivo">
          <p>Fingerprint del dispositivo (userAgent, pantalla, zona horaria).</p>
          <p>Si cambia mientras está en línea → se desactiva y se marca <Code>device_verification_required</Code>.</p>
          <p>El conductor debe re-verificarse facialmente para volver a activarse.</p>
        </StatusCard>
        <StatusCard status="done" title="acceptRide (validación de token)">
          <p>Valida que el token facial esté vigente (no expirado en 8h).</p>
          <p>Valida que el vehículo coincida con el perfil registrado.</p>
          <p>Valida aislamiento entre tenants.</p>
          <p>Bloquea si <Code>device_verification_required</Code> está activo.</p>
        </StatusCard>
      </div>

      <h3 className="text-lg font-bold mt-6">3. Anti-Duplicación Global</h3>
      <div className="space-y-3">
        <StatusCard status="done" title="registerUser — Anti-duplicación de teléfono">
          <p>Compara últimos 10 dígitos contra todos los usuarios existentes.</p>
          <p>También verifica contra perfiles de conductor existentes.</p>
        </StatusCard>
        <StatusCard status="done" title="validateDriverRegistration — Anti-duplicación entre compañías">
          <p>Regla 1: email ya registrado en otra compañía → debe darse de baja primero.</p>
          <p>Regla 1b: teléfono ya registrado en otra compañía → debe darse de baja primero.</p>
          <p>Regla 2: nombre + teléfono coinciden con conductor existente → rechazado.</p>
          <p>Regla 3: correo o teléfono diferentes → requiere verificación con ID gubernamental.</p>
          <p>Regla 4: doble nacionalidad → dirección verificada + 2 comprobantes de domicilio.</p>
        </StatusCard>
        <StatusCard status="done" title="Restricción Geográfica">
          <p>El conductor solo puede recoger pasajeros en su estado registrado.</p>
          <p><Code>findNearbyDrivers</Code> filtra por <Code>registered_state</Code> via reverse geocoding.</p>
          <p>Puede llevar (dropoff) a cualquier destino.</p>
        </StatusCard>
      </div>

      <h3 className="text-lg font-bold mt-6">4. Agente de Verificación IA</h3>
      <StatusCard status="done" title="verification_agent">
        <p>Agente IA para verificación de identidad y antecedentes penales.</p>
        <p>Capacidades: análisis de documentos gubernamentales, detección de fraude, verificación preliminar de antecedentes.</p>
        <p>Permisos: lectura/escritura en VerificationData, DriverProfile, Document, User, RepVerification, PlatformRep.</p>
        <p>NUNCA aprueba representantes automáticamente — requiere revisión manual del admin.</p>
      </StatusCard>
    </Section>
  );
}

function DriverLifecycleSection() {
  return (
    <Section icon={Car} title="Ciclo de Vida del Conductor">
      <p>
        El conductor pasa por múltiples etapas de verificación antes de poder aceptar viajes.
        Cada etapa desbloquea la siguiente.
      </p>

      <h3 className="text-lg font-bold mt-6">Estados de Registro</h3>
      <div className="flex flex-wrap gap-2">
        {["pending_validation", "pending_identity", "pending_proof_of_address", "pending_approval", "active", "rejected", "deregistered"].map((s) => (
          <span key={s} className="px-2 py-1 rounded text-xs font-mono bg-muted text-foreground">{s}</span>
        ))}
      </div>

      <h3 className="text-lg font-bold mt-6">Flujo Completo</h3>
      <ol className="list-decimal pl-5 space-y-2 text-sm text-muted-foreground">
        <li><strong>Registro:</strong> El usuario completa el formulario de conductor. <Code>registerDriver</Code> valida anti-duplicación via <Code>validateDriverRegistration</Code>.</li>
        <li><strong>Verificación de identidad:</strong> Sube ID gubernamental. <Code>verifyDocumentAI</Code> extrae datos y valida autenticidad + coincidencia de nombre.</li>
        <li><strong>Verificación de dirección:</strong> <Code>verifyDriverAddress</Code> geocodifica la dirección y determina estado/condado autorizado.</li>
        <li><strong>Comprobantes de domicilio:</strong> Si tiene doble nacionalidad, sube 2 comprobantes. <Code>verifyProofOfAddress</Code> valida coincidencia.</li>
        <li><strong>Verificación facial al activarse:</strong> Al ponerse en línea, <Code>verifyDriverBeforeRide</Code> compara selfie vs ID. Token de 8h emitido.</li>
        <li><strong>Aceptación de viajes:</strong> <Code>acceptRide</Code> valida token, vehículo y tenant. El token NO se consume — válido mientras esté activo.</li>
        <li><strong>Monitoreo de dispositivo:</strong> Si cambia de dispositivo, se desactiva y debe re-verificarse.</li>
      </ol>

      <h3 className="text-lg font-bold mt-6">Componentes Frontend</h3>
      <div className="space-y-3">
        <StatusCard status="done" title="OnlineToggle">
          <p>Toggle de activación con verificación facial integrada.</p>
          <p>Si no hay token válido o hay cambio de dispositivo → abre <Code>FacialVerificationGate</Code>.</p>
        </StatusCard>
        <StatusCard status="done" title="FacialVerificationGate">
          <p>Wizard de selfie: intro → captura → preview → verificación IA → resultado.</p>
          <p>Estados de éxito y error con feedback claro.</p>
        </StatusCard>
        <StatusCard status="done" title="RideRequestAlert">
          <p>Muestra viajes solicitados en tiempo real (suscripción WebSocket).</p>
          <p>Acepta viajes enviando el token facial (sin re-verificación por viaje).</p>
        </StatusCard>
        <StatusCard status="done" title="AddressVerification">
          <p>Formulario de dirección con geocoding automático.</p>
          <p>Muestra estado, condado y ciudad verificados.</p>
        </StatusCard>
        <StatusCard status="done" title="ProofOfAddressUpload">
          <p>Upload de 2 comprobantes de domicilio con selección de tipo.</p>
          <p>Verificación automática contra dirección registrada.</p>
        </StatusCard>
      </div>
    </Section>
  );
}

function PaymentsSection() {
  return (
    <Section icon={CreditCard} title="Sistema de Pagos (Base44 Payments / Wix)">
      <p>
        Suscripciones recurrentes mensuales con trial de 30 días. Integración via API
        de Wix Payments con webhooks JWT-verificados.
      </p>

      <h3 className="text-lg font-bold mt-6">Flujo de Pago</h3>
      <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
        <li><Code>registerTenant</Code> crea suscripción en estado <Code>trial</Code> (30 días gratis).</li>
        <li>Al terminar el trial, el <Code>tenant_admin</Code> activa billing desde la página <Code>Billing</Code>.</li>
        <li><Code>create-checkout</Code> crea sesión de checkout en Wix con suscripción mensual.</li>
        <li>Usuario es redirigido a Wix para completar pago (datos recolectados ahí).</li>
        <li>Wix redirige de vuelta a <Code>/Billing</Code> (thank you page).</li>
        <li>Webhook <Code>order_approved</Code> activa la suscripción y el tenant.</li>
        <li>Webhooks <Code>subscription_canceled/expired</Code> suspenden/cancelan el tenant.</li>
      </ol>

      <h3 className="text-lg font-bold mt-6">Componentes</h3>
      <div className="space-y-3">
        <StatusCard status="done" title="create-checkout">
          <p>Solo <Code>tenant_admin</Code> puede activar billing.</p>
          <p>Calcula precio mensual: base_fee + variable según modelo.</p>
          <p>Valida mínimo $0.50 (regla de Wix).</p>
          <p>Persiste <Code>wix_checkout_id</Code> para correlación con webhook.</p>
        </StatusCard>
        <StatusCard status="done" title="wix-payments-webhook">
          <p>Verificación JWT con RS256 (fail-closed si falta la clave pública).</p>
          <p>Ruteo por tipo de evento: <Code>order_approved</Code>, <Code>subscription_canceled</Code>, <Code>subscription_expired</Code>.</p>
          <p>Activa/suspende/cancela tenant según el evento.</p>
        </StatusCard>
        <StatusCard status="done" title="Webhook Registrado">
          <p>Tipos: <Code>ORDER_APPROVED</Code>, <Code>SUBSCRIPTION_CANCELED</Code>, <Code>SUBSCRIPTION_ENDED</Code>.</p>
        </StatusCard>
      </div>

      <h3 className="text-lg font-bold mt-6">Secrets Requeridos</h3>
      <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
        <li><Code>WIX_PAYMENTS_API_KEY</Code> — API key para llamadas a Wix</li>
        <li><Code>WIX_PAYMENTS_SITE_ID</Code> — Site ID de Wix</li>
        <li><Code>WIX_PAYMENTS_WEBHOOK_PUBLIC_KEY</Code> — Clave pública PEM para verificar JWT</li>
      </ul>
    </Section>
  );
}

function ReferralsSection() {
  return (
    <Section icon={Users} title="Sistema de Referidos y Comisiones">
      <p>
        Sistema de afiliados donde representantes refieren empresas, conductores, dispatchers
        y usuarios, ganando comisiones residuales por cada viaje.
      </p>

      <h3 className="text-lg font-bold mt-6">Componentes</h3>
      <div className="space-y-3">
        <StatusCard status="done" title="PlatformRep">
          <p>Perfil de representante con código de referido único.</p>
          <p>Estados: <Code>pending_verification</Code> → <Code>active</Code> → <Code>suspended</Code>.</p>
          <p>Balance disponible y total ganado.</p>
        </StatusCard>
        <StatusCard status="done" title="RepVerification">
          <p>Wizard multi-paso: ID gubernamental, comprobante de domicilio, datos fiscales, banco, referencias.</p>
          <p>Estados: <Code>pending</Code> → <Code>under_review</Code> → <Code>approved</Code> / <Code>rejected</Code>.</p>
          <p>Revisión manual obligatoria por admin.</p>
        </StatusCard>
        <StatusCard status="done" title="PlatformReferral">
          <p>Tipos: <Code>company</Code>, <Code>driver</Code>, <Code>dispatcher</Code>, <Code>user</Code>.</p>
          <p>Comisión directa (empresa referida) e indirecta (persona referida a empresa).</p>
          <p>Seguimiento de comisión acumulada y rides atribuidos.</p>
        </StatusCard>
        <StatusCard status="done" title="processRepCommission">
          <p>Automatización en entity Ride (evento update → status completed).</p>
          <p>Procesa comisiones directas e indirectas.</p>
          <p>Verifica que el rep esté aprobado antes de acreditar comisión.</p>
        </StatusCard>
        <StatusCard status="done" title="DispatcherMarketplace">
          <p>Marketplace de dispatchers independientes.</p>
          <p>Listings con cobertura, idiomas, tarifas y certificaciones.</p>
        </StatusCard>
      </div>

      <h3 className="text-lg font-bold mt-6">Flujo de Comisión</h3>
      <ol className="list-decimal pl-5 space-y-1 text-sm text-muted-foreground">
        <li>Representante refiere una empresa con su código.</li>
        <li><Code>registerTenant</Code> crea el <Code>PlatformReferral</Code> (directo, activo).</li>
        <li>Cada vez que un ride se completa, <Code>processRepCommission</Code> calcula comisión.</li>
        <li>Comisión = precio del ride × tasa del rep (default 1% directo, 0.5% indirecto).</li>
        <li>Se acredita al balance disponible del rep.</li>
      </ol>
    </Section>
  );
}

function PendingSection() {
  const pending = [
    {
      priority: "Alta",
      title: "Pruebas E2E del flujo de verificación facial",
      desc: "Probar verifyDriverBeforeRide con imágenes reales. Validar que el token de 8h funcione correctamente y que la detección de cambio de dispositivo dispare la re-verificación.",
    },
    {
      priority: "Alta",
      title: "Página de Thank You / confirmación de pago",
      desc: "La página /Billing sirve como thank you page pero no muestra confirmación visual de pago exitoso. Crear una página dedicada o un estado de éxito en Billing.",
    },
    {
      priority: "Alta",
      title: "UI de revisión manual de comprobantes de domicilio",
      desc: "El admin no tiene una interfaz para revisar manualmente los comprobantes de domicilio subidos por conductores con doble nacionalidad. Solo existe RepVerificationReview para representantes.",
    },
    {
      priority: "Media",
      title: "Notificación al conductor cuando se marca device_verification_required",
      desc: "Actualmente el cambio de dispositivo se detecta silenciosamente. Debería enviarse una notificación push/email al conductor explicando que debe re-verificarse.",
    },
    {
      priority: "Media",
      title: "Expiración automática del token facial (cron)",
      desc: "Si un conductor se queda en línea más de 8h, el token expira pero no hay un cron que lo desactive automáticamente. Debería desactivarse is_online cuando expire.",
    },
    {
      priority: "Media",
      title: "Generación de facturas para tenants (per_driver / commission)",
      desc: "generateTenantInvoices existe pero solo para commission model. Falta implementar facturación para per_driver (contar conductores activos del período) y flat_fleet.",
    },
    {
      priority: "Media",
      title: "WhatsApp Notifications (Twilio)",
      desc: "Las notificaciones por WhatsApp están deshabilitadas por variables de entorno faltantes (TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_WHATSAPP_NUMBER).",
    },
    {
      priority: "Media",
      title: "ElevenLabs TTS — depuración de errores 500",
      desc: "La integración de ElevenLabs para generación de audio presenta errores 500 intermitentes. Verificar credenciales y logging.",
    },
    {
      priority: "Baja",
      title: "White-label theming dinámico",
      desc: "Tenant tiene brand_primary_color y logo_url pero el frontend no aplica dinámicamente los colores del tenant al dashboard. Solo usa el color global (#FFD700).",
    },
    {
      priority: "Baja",
      title: "Stats reales en DriverDashboard",
      desc: "Las estadísticas del DriverDashboard (earnings, trips, hours, rating) son valores hardcodeados ($124, 8, 6.5, 4.8). Conectar a datos reales de DriverEarning y Ride.",
    },
    {
      priority: "Baja",
      title: "Paginación en registerUser anti-duplicación",
      desc: "registerUser carga hasta 500 usuarios con .list() para verificar teléfono. Con escala, esto será ineficiente. Considerar índice o búsqueda optimizada.",
    },
    {
      priority: "Baja",
      title: "Términos y Condiciones por rol",
      desc: "La página Terms existe pero algunos roles nuevos (tenant_admin, rep) podrían necesitar secciones específicas actualizadas.",
    },
  ];

  return (
    <Section icon={Clock} title="Tareas Pendientes">
      <p>Elementos identificados durante la auditoría que requieren atención.</p>
      <div className="space-y-3 mt-4">
        {pending.map((item, idx) => (
          <div key={idx} className="rounded-lg border border-border p-4">
            <div className="flex items-start justify-between gap-3 mb-2">
              <p className="font-semibold text-sm text-foreground">{item.title}</p>
              <span className={`px-2 py-0.5 rounded text-xs font-bold flex-shrink-0 ${
                item.priority === "Alta"
                  ? "bg-red-500/10 text-red-600 dark:text-red-400"
                  : item.priority === "Media"
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
              }`}>
                {item.priority}
              </span>
            </div>
            <p className="text-sm text-muted-foreground">{item.desc}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function SuggestionsSection() {
  const suggestions = [
    {
      category: "Seguridad",
      icon: ShieldCheck,
      items: [
        "Implementar rate limiting en verifyDriverBeforeRide para prevenir ataques de fuerza bruta sobre la verificación facial.",
        "Agregar geo-fencing: validar que la selfie se tome dentro del estado autorizado del conductor (comparar GPS de la selfie vs registered_state).",
        "Considerar verificación periódica aleatoria (cada 2-3 horas) además de la detección de cambio de dispositivo, para mayor seguridad.",
        "Registrar un audit log de cada verificación facial (timestamp, resultado, confidence score) para análisis forense.",
      ],
    },
    {
      category: "UX del Conductor",
      icon: Car,
      items: [
        "Agregar un indicador visual de tiempo restante del token facial (barra de progreso o countdown de las 8 horas).",
        "Mostrar notificación proactiva 30 minutos antes de que expire el token facial, para que el conductor se prepare.",
        "Permitir que el conductor se verifique antes de salir a manejar (pre-verificación) para no perder tiempo al activarse.",
        "Agregar tutorial/onboarding interactivo la primera vez que el conductor usa la verificación facial.",
      ],
    },
    {
      category: "Operaciones",
      icon: Building2,
      items: [
        "Dashboard de monitoreo en tiempo real para el admin: verificaciones faciales en curso, tokens activos, alertas de préstamo de identidad.",
        "Reporte semanal de actividad sospechosa: cambios de dispositivo, verificaciones fallidas, tokens expirados.",
        "Panel de administración para revocar manualmente tokens faciales (ej: si se reporta un robo de dispositivo).",
      ],
    },
    {
      category: "Escalabilidad",
      icon: Network,
      items: [
        "Migrar la verificación anti-duplicación de registerUser a una búsqueda indexada en lugar de cargar 500 usuarios.",
        "Implementar cache para resultados de geocoding (Google/Nominatim) — la misma dirección se geocodifica múltiples veces.",
        "Considerar un servicio dedicado de comparación facial (ej: AWS Rekognition) en lugar de LLM genérico para mayor precisión y velocidad.",
        "Implementar colas (queue) para el procesamiento de comisiones cuando el volumen de rides sea alto.",
      ],
    },
    {
      category: "Producto",
      icon: Lightbulb,
      items: [
        "Sistema de rating bidireccional después de cada viaje (ya existe en Ride entity pero falta UI para que el conductor califique al pasajero).",
        "Función de programación de viajes (ScheduledRide existe pero no integrado en el flujo de acceptance del conductor).",
        "Modo de conducción: detectar si el conductor está en movimiento al intentar verificar y bloquear con un mensaje de seguridad.",
        "Integración con Waze/Google Maps para navegación turn-by-turn desde la app (componentes existen pero no integrados al flujo de ride aceptado).",
      ],
    },
  ];

  return (
    <Section icon={Lightbulb} title="Sugerencias y Mejoras">
      <p>Recomendaciones para mejorar seguridad, experiencia y escalabilidad del sistema.</p>
      {suggestions.map((group) => {
        const Icon = group.icon;
        return (
          <div key={group.category} className="mt-6">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-3">
              <Icon className="w-5 h-5 text-primary" />
              {group.category}
            </h3>
            <ul className="space-y-2">
              {group.items.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </Section>
  );
}