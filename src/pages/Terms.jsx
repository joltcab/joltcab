import React, { useState } from "react";
import { createPageUrl } from "@/utils";
import TermsSection from "@/components/terms/TermsSection";
import {
  FileText, Users, Building2, Truck, Headphones, Store,
  ShieldAlert, ArrowLeft, CheckCircle2, AlertTriangle, ShieldCheck, Package
} from "lucide-react";

const sections = [
  { id: "general", label: "Generales", icon: FileText },
  { id: "representatives", label: "Representantes", icon: Users },
  { id: "company", label: "Dueños de Empresa", icon: Building2 },
  { id: "drivers", label: "Conductores", icon: Truck },
  { id: "loans", label: "Préstamos entre Conductores", icon: Users },
  { id: "dispatchers", label: "Dispatchers", icon: Headphones },
  { id: "marketplace", label: "Marketplace", icon: Store },
  { id: "verification", label: "Verificación", icon: ShieldCheck },
  { id: "liability", label: "Responsabilidad", icon: ShieldAlert },
  { id: "services", label: "Servicios por Plan", icon: Package }
];

export default function Terms() {
  const [active, setActive] = useState("general");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <button onClick={() => window.location.href = createPageUrl("Home")} className="p-2 hover:bg-muted rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5 text-muted-foreground" />
          </button>
          <div>
            <h1 className="font-bold text-foreground">Términos y Condiciones</h1>
            <p className="text-xs text-muted-foreground">JoltCab Platform · Última actualización: Julio 2026</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
        {/* Sidebar Navigation */}
        <aside className="lg:w-56 flex-shrink-0">
          <nav className="lg:sticky lg:top-24 space-y-1">
            {sections.map(s => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setActive(s.id);
                    document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active === s.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted"
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" /> {s.label}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 max-w-3xl space-y-10">
          {/* Intro */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold text-foreground">Términos y Condiciones de la Plataforma</h1>
            </div>
            <p className="text-sm text-muted-foreground">
              Al registrarte y utilizar JoltCab —ya sea como representante, dueño de empresa, conductor, dispatcher o usuario—
              aceptas cumplir con todos los términos descritos a continuación. Cada rol asume responsabilidades legales,
              operativas y financieras específicas. Lee cuidadosamente la sección que aplica a tu caso.
            </p>
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-yellow-700 dark:text-yellow-300">
                <strong>Importante:</strong> El incumplimiento de estos términos puede resultar en suspensión inmediata,
                cancelación de cuenta, retención de comisiones y/o acciones legales según corresponda.
              </p>
            </div>
          </div>

          {/* General Terms */}
          <TermsSection id="general" icon={FileText} title="1. Términos Generales" badge="Aplican a todos los usuarios">
            <p><strong>1.1 Aceptación:</strong> Al crear una cuenta en JoltCab, aceptas estos términos en su totalidad. Si no estás de acuerdo, no debes usar la plataforma.</p>
            <p><strong>1.2 Plataforma SaaS Multi-tenant:</strong> JoltCab es una plataforma de software como servicio (SaaS) que permite a empresas de transporte independientes gestionar sus operaciones. JoltCab <strong>no es</strong> una empresa de transporte; actúa únicamente como proveedor de tecnología.</p>
            <p><strong>1.3 Relación entre partes:</strong> Cada empresa (tenant) en la plataforma es una entidad legal independiente. JoltCab no emplea, controla ni supervisa directamente a los conductores, vehículos ni operaciones de las empresas registradas.</p>
            <p><strong>1.4 Edad mínima:</strong> Debes tener al menos 18 años (o la mayoría de edad en tu jurisdicción) para registrarte en cualquier rol.</p>
            <p><strong>1.5 Información veraz:</strong> Toda la información proporcionada durante el registro debe ser veraz, completa y actualizada. El uso de información falsa resulta en cancelación inmediata.</p>
            <p><strong>1.6 Cumplimiento legal:</strong> Eres responsable de cumplir con todas las leyes locales, estatales y federales aplicables a tu actividad, incluyendo pero no limitado a: licencias de transporte, permisos municipales, regulaciones de seguridad vial, leyes laborales, y normativas fiscales.</p>
            <p><strong>1.7 Pagos y facturación:</strong> Las suscripciones de empresas se cobran mensualmente. Las comisiones de representantes se calculan automáticamente sobre viajes completados y se pagan según los términos de cada programa.</p>
            <p><strong>1.8 Suspensión y cancelación:</strong> JoltCab se reserva el derecho de suspender o cancelar cualquier cuenta que viole estos términos, sin previo aviso ni compensación.</p>
            <p><strong>1.9 Privacidad:</strong> Tu información personal se trata conforme a nuestra Política de Privacidad. Al usar la plataforma, consientes el procesamiento de tus datos para los fines descritos.</p>
            <p><strong>1.10 Modificaciones:</strong> JoltCab puede actualizar estos términos en cualquier momento. Los cambios entran en vigor al ser publicados. Es tu responsabilidad revisar periódicamente esta página.</p>
          </TermsSection>

          {/* Representatives */}
          <TermsSection id="representatives" icon={Users} title="2. Representantes del Sistema" badge="Programa de referidos y comisiones">
            <p><strong>2.1 Definición:</strong> Un Representante es una persona registrada que refiere empresas, conductores, usuarios y dispatchers a la plataforma JoltCab, recibiendo comisiones residuales por su actividad.</p>
            <p><strong>2.2 Aprobación:</strong> Todo representante debe ser aprobado por JoltCab. El estatus inicial es "pendiente" hasta que un administrador valide la identidad y antecedentes del solicitante.</p>
            <p><strong>2.3 Comisiones directas:</strong> El representante recibe una comisión residual de hasta <strong>1% del valor de cada viaje</strong> realizado por las empresas que refirió directamente, mientras la empresa mantenga una suscripción activa.</p>
            <p><strong>2.4 Comisiones indirectas:</strong> Si el representante refiere conductores o usuarios a una empresa previamente referida por él, recibe una comisión adicional sobre los viajes de esos referidos indirectos, a una tasa definida al momento del referido.</p>
            <p><strong>2.5 Responsabilidad sobre referidos indirectos:</strong> El representante <strong>asume responsabilidad solidaria</strong> sobre las personas que refiere indirectamente (conductores, usuarios, dispatchers). Esto significa que:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Debe verificar que los referidos cumplan con los requisitos legales y operativos antes de referirlos.</li>
              <li>Es responsable de informar al referido sobre las obligaciones, seguros y permisos requeridos.</li>
              <li>Si un referido indirecto causa daños, pérdidas o incumplimientos legales, el representante puede ver suspendidas sus comisiones hasta resolver el caso.</li>
              <li>El representante no es responsable de actos deliberadamente fraudulentos del referido, siempre y cuando haya realizado la debida verificación.</li>
            </ul>
            <p><strong>2.6 Código de representante:</strong> Cada representante recibe un código único. Este código es personal e intransferible. Su uso fraudulento o compartido con terceros no autorizados resulta en suspensión.</p>
            <p><strong>2.7 Prohibiciones:</strong> El representante <strong>no</strong> puede:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Referirse a sí mismo o crear cuentas falsas para generar comisiones.</li>
              <li>Ofrecer descuentos o reembolsos no autorizados a cambio de registros.</li>
              <li>Hacer promesas de ingresos garantizados a las empresas referidas.</li>
              <li>Usar tácticas de marketing engañosas o spam.</li>
              <li>Referir empresas que operen ilegalmente o sin permisos de transporte.</li>
            </ul>
            <p><strong>2.8 Pagos de comisiones:</strong> Las comisiones se acumulan en el balance disponible del representante. Los retiros se procesan a la cuenta bancaria registrada, sujetos a un mínimo de retiro y a verificación de identidad.</p>
            <p><strong>2.9 Duración:</strong> Las comisiones se pagan mientras el representante y la empresa referida mantengan cuentas activas. Si la empresa cancela su suscripción, las comisiones dejan de generarse.</p>
            <p><strong>2.10 Transparencia:</strong> El representante debe declarar su relación comercial con JoltCab al referir empresas. No puede presentarse como empleado de JoltCab ni tomar decisiones en nombre de la plataforma.</p>
            <p><strong>2.11 Confidencialidad:</strong> El representante tiene acceso a información de empresas referidas (estado de cuenta, viajes). Esta información es confidencial y no puede compartirse con terceros ni usarse para competir con JoltCab.</p>
          </TermsSection>

          {/* Verification Section */}
          <TermsSection id="verification" icon={ShieldCheck} title="Verificación Obligatoria del Representante" badge="Requisito para representante directo e indirecto">
            <p><strong>Requisito fundamental:</strong> Todo representante —ya sea directo o indirecto— debe completar un proceso de verificación completa <strong>antes</strong> de poder generar comisiones, referir empresas, o crear referidos indirectos. No hay excepciones.</p>
            <p><strong>Documentos requeridos:</strong> El proceso de verificación exige la siguiente documentación:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Identificación oficial vigente:</strong> Pasaporte, licencia de conducir, o credencial de elector/ID nacional (frente y reverso).</li>
              <li><strong>Comprobante de domicilio:</strong> Recibo de servicios (luz, agua, gas, teléfono) o estado de cuenta bancario, no mayor a 3 meses.</li>
              <li><strong>Información fiscal:</strong> RFC, EIN, VAT o equivalente según el país de operación.</li>
              <li><strong>Datos bancarios:</strong> Cuenta a nombre del representante para depósito de comisiones, con cheque cancelado o carta del banco.</li>
              <li><strong>Dos referencias profesionales:</strong> Nombre, teléfono y email de dos personas que puedan verificar la trayectoria profesional del representante.</li>
              <li><strong>Consentimiento de verificación de antecedentes:</strong> Autorización para realizar verificación de antecedentes penales y crediticios.</li>
            </ul>
            <p><strong>Estados de verificación:</strong> El proceso tiene los siguientes estados:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>No enviada:</strong> El representante se registró pero no ha enviado su documentación. No puede generar comisiones ni referir.</li>
              <li><strong>Pendiente:</strong> La documentación fue enviada y está en cola para revisión.</li>
              <li><strong>En revisión:</strong> Un administrador está revisando los documentos. Puede tomar de 2 a 5 días hábiles.</li>
              <li><strong>Aprobada:</strong> El representante está verificado y puede operar plenamente (referir empresas, crear referidos indirectos, generar comisiones).</li>
              <li><strong>Rechazada:</strong> La verificación fue rechazada. El representante puede corregir y reenviar la documentación.</li>
            </ul>
            <p><strong>Representante directo vs. indirecto:</strong> La verificación es obligatoria para ambos roles. Un representante no verificado:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>No puede tener su código procesado durante el registro de empresas.</li>
              <li>No puede generar comisiones directas (por empresas referidas).</li>
              <li>No puede generar comisiones indirectas (por conductores, usuarios o dispatchers referidos).</li>
              <li>No puede crear referidos indirectos en el sistema.</li>
            </ul>
            <p><strong>Revocación de verificación:</strong> JoltCab puede revocar la verificación de un representante en cualquier momento si detecta:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Información o documentos falsos en la verificación.</li>
              <li>Actividad fraudulenta o uso indebido del código de representante.</li>
              <li>Violación de los términos del programa de representantes.</li>
              <li>Referidos (empresas, conductores, dispatchers) que operen ilegalmente o sin permisos.</li>
              <li>Quejas fundadas de empresas referidas sobre el representante.</li>
            </ul>
            <p><strong>Reverificación periódica:</strong> JoltCab puede solicitar actualización de documentos (identificación, comprobante de domicilio, datos bancarios) periódicamente o cuando se detecten cambios en la información del representante.</p>
            <p><strong>Privacidad de documentos:</strong> Los documentos de verificación se almacenan de forma segura y solo son accesibles por el representante y los administradores de JoltCab. No se comparten con terceros ni con las empresas referidas.</p>
          </TermsSection>

          {/* Company Owners */}
          <TermsSection id="company" icon={Building2} title="3. Dueños de Empresa (Tenant Admin)" badge="Operadores de flotas">
            <p><strong>3.1 Definición:</strong> El Dueño de Empresa es la persona o entidad legal que registra una empresa de transporte en JoltCab, asumiendo la responsabilidad total sobre las operaciones, empleados y activos de dicha empresa.</p>
            <p><strong>3.2 Responsabilidad plena:</strong> Al registrar una empresa, el dueño asume <strong>toda la responsabilidad legal, financiera y operativa</strong> sobre:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Sus conductores: contratación, verificación de antecedentes, licencias vigentes, seguros, y cumplimiento laboral.</li>
              <li>Sus vehículos: registro, mantenimiento, inspecciones, seguros vehiculares, y permisos de circulación.</li>
              <li>Sus permisos: licencias municipales de transporte, permisos estatales, concesiones, y autorizaciones operativas.</li>
              <li>Sus despachadores: capacitación, gestión, y conducta profesional.</li>
              <li>Sus pasajeros: seguridad, atención, y manejo de incidentes.</li>
              <li>Sus cuentas corporativas y de hoteles: facturación, cobranza, y cumplimiento contractual.</li>
            </ul>
            <p><strong>3.3 Ingreso directo vs. indirecto:</strong> La empresa puede llegar a la plataforma de dos formas:</p>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 not-prose">
              <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-500" /> Ingreso Directo (sin representante)
              </p>
              <p className="text-xs text-muted-foreground">
                La empresa se registra por su cuenta. El dueño asume el <strong>100% de las responsabilidades</strong> descritas en 3.2.
                No hay intermediario; el dueño responde directamente ante JoltCab y las autoridades.
              </p>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 not-prose">
              <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-500" /> Ingreso Indirecto (con representante)
              </p>
              <p className="text-xs text-muted-foreground">
                La empresa se registra usando el código de un representante. El representante asume <strong>responsabilidad solidaria</strong>
                sobre la verificación inicial de la empresa y sus referidos indirectos. Sin embargo, el <strong>dueño de la empresa
                mantiene la responsabilidad primaria y total</strong> sobre sus operaciones, conductores, seguros y permisos.
                El representante no exime al dueño de ninguna obligación legal u operativa.
              </p>
            </div>
            <p><strong>3.4 Seguros obligatorios:</strong> El dueño debe mantener vigentes, como mínimo:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Seguro de responsabilidad civil para vehículos de transporte de pasajeros.</li>
              <li>Seguro de cobertura para pasajeros (seguro de viajero según jurisdicción).</li>
              <li>Seguro de cobertura para terceros (daños a propiedad y personas).</li>
              <li>Seguro ocupacional para conductores (según leyes laborales aplicables).</li>
            </ul>
            <p>JoltCab no provee ningún seguro. La falta de seguro vigente es motivo de suspensión inmediata.</p>
            <p><strong>3.5 Permisos y licencias:</strong> El dueño es responsable de obtener y mantener vigentes todos los permisos requeridos por su ciudad, estado o país, incluyendo:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Licencia municipal de transporte público o privado.</li>
              <li>Permiso de operación de taxi o vehículo de alquiler con conductor.</li>
              <li>Registro ante la autoridad de transporte correspondiente.</li>
              <li>Concesiones o permisos de aeropuerto, si aplica.</li>
              <li>Permisos especiales para servicios de accesibilidad, si se ofrecen.</li>
            </ul>
            <p><strong>3.6 Verificación de conductores:</strong> El dueño debe verificar, antes de activar cualquier conductor:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Licencia de conducir vigente para la categoría del vehículo.</li>
              <li>Antecedentes penales y de tráfico limpios.</li>
              <li>Examen médico vigente.</li>
              <li>Referencias laborales verificables.</li>
              <li>Identidad confirmada mediante documento oficial.</li>
            </ul>
            <p><strong>3.7 Suspensión por incumplimiento:</strong> Si JoltCab detecta que una empresa opera sin seguros, sin permisos, o con conductores no verificados, suspenderá la cuenta de la empresa inmediatamente, retendrá datos para investigación, y notificará a las autoridades si corresponde.</p>
            <p><strong>3.8 Facturación y pago:</strong> El dueño acepta pagar la suscripción mensual según el plan seleccionado. Los cargos son automáticos después del periodo de prueba. La falta de pago resulta en suspensión de servicios.</p>
            <p><strong>3.9 Datos y propiedad:</strong> Los datos de operaciones (viajes, conductores, clientes) pertenecen a la empresa. JoltCab no accede a estos datos sin autorización, salvo para cumplimiento legal o investigación de incidentes.</p>
            <p><strong>3.10 Indemnidad:</strong> El dueño libera e indemniza a JoltCab de cualquier reclamación, demanda, daño o pérdida derivada de las operaciones de su empresa, incluyendo accidentes, lesiones, disputas laborales, y violaciones regulatorias.</p>
          </TermsSection>

          {/* Drivers */}
          <TermsSection id="drivers" icon={Truck} title="4. Conductores" badge="Operadores de vehículos">
            <p><strong>4.1 Definición:</strong> Un Conductor es una persona que opera un vehículo bajo una empresa registrada en JoltCab. El conductor es responsabilidad directa de la empresa que lo contrata, no de JoltCab.</p>
            <p><strong>4.2 Requisitos personales:</strong> El conductor debe:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Tener licencia de conducir vigente para la categoría del vehículo que opera.</li>
              <li>Ser mayor de 21 años (o la edad mínima requerida por la jurisdicción).</li>
              <li>Pasar verificación de antecedentes penales y de tráfico.</li>
              <li>Mantener un examen médico vigente.</li>
              <li>No estar bajo influencia de alcohol o sustancias durante el trabajo.</li>
            </ul>
            <p><strong>4.3 Requisitos del vehículo:</strong> El vehículo asignado al conductor debe:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Estar registrado y con placas vigentes.</li>
              <li>Pasar inspección mecánica periódica.</li>
              <li>Tener seguro vigente de responsabilidad civil.</li>
              <li>Cumplir con normas de emisiones y seguridad de la ciudad.</li>
              <li>Tener cinturones de seguridad funcionales para todos los asientos.</li>
            </ul>
            <p><strong>4.4 Conducta profesional:</strong> El conductor debe:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Tratar a los pasajeros con respeto y sin discriminación.</li>
              <li>Seguir las rutas acordadas salvo emergencia o indicación del pasajero.</li>
              <li>No fumar, consumir alcohol o sustancias dentro del vehículo.</li>
              <li>Mantener el vehículo limpio y en buen estado.</li>
              <li>Respetar las leyes de tránsito en todo momento.</li>
            </ul>
            <p><strong>4.5 Responsabilidad ante referidos indirectos:</strong> Si el conductor fue referido por un representante, el conductor sigue siendo <strong>responsabilidad directa de la empresa</strong> que lo contrata. El representante tiene responsabilidad solidaria únicamente sobre la verificación inicial; la supervisión operativa diaria corresponde a la empresa.</p>
            <p><strong>4.6 Reporte de incidentes:</strong> El conductor debe reportar inmediatamente a su empresa cualquier accidente, lesión, comportamiento sospechoso del pasajero, o problema mecánico. La empresa es responsable de reportar a JoltCab los incidentes graves.</p>
            <p><strong>4.7 Privacidad del pasajero:</strong> El conductor no puede compartir, vender o usar datos de pasajeros fuera de la plataforma. Esto incluye nombres, teléfonos, direcciones y rutas.</p>
            <p><strong>4.8 Botón de emergencia:</strong> El conductor debe conocer y usar el botón de emergencia (SOS) en caso de situación de riesgo. Su uso indebido (falsas alarmas) puede resultar en sanciones de la empresa.</p>
            <p><strong>4.9 Pagos:</strong> Los pagos al conductor los realiza la empresa que lo contrata, no JoltCab. JoltCab no interviene en la relación laboral entre empresa y conductor.</p>
            <p><strong>4.10 Suspensión:</strong> Un conductor puede ser suspendido por: maltrato a pasajeros, conducción bajo influencia, uso fraudulento de la plataforma, violación de privacidad, o cancelación repetida de viajes sin causa justificada.</p>
          </TermsSection>

          {/* Driver loans */}
          <TermsSection id="loans" icon={Users} title="Préstamos entre Conductores" badge="Acuerdos privados entre conductores">
            <p><strong>Los préstamos entre conductores son acuerdos privados entre ellos.</strong> JoltCab provee el mecanismo de transferencia, la retención automática sobre las ganancias generadas DENTRO de la plataforma y el registro de las operaciones, pero no es parte del acuerdo ni garantiza la devolución: si el conductor deudor no genera ganancias en la plataforma o abandona la plataforma, no existirá saldo del cual retener y el cobro restante quedará únicamente entre los conductores.</p>
            <p>El conductor que presta autoriza expresamente la transferencia desde su cartera; el sistema verifica el saldo antes de mover fondos. Cada reembolso retenido queda registrado y es visible para ambas partes.</p>
          </TermsSection>

          {/* Dispatchers */}
          <TermsSection id="dispatchers" icon={Headphones} title="5. Dispatchers" badge="Gestión y asignación de viajes">
            <p><strong>5.1 Definición:</strong> Un Dispatcher es la persona encargada de recibir solicitudes de viaje y asignar conductores. Puede ser empleado de una empresa o trabajador independiente del marketplace.</p>
            <p><strong>5.2 Tipos de dispatcher:</strong></p>
            <ul className="list-disc pl-5 space-y-1">
              <li><strong>Dispatcher de empresa:</strong> Empleado directo de una empresa registrada. Su responsabilidad recae en la empresa.</li>
              <li><strong>Dispatcher independiente:</strong> Se ofrece en el marketplace de dispatchers. Asume responsabilidad personal por su trabajo y puede ser contratado por cualquier empresa.</li>
              <li><strong>Dispatcher referido:</strong> Si fue referido por un representante a una empresa, el representante asume responsabilidad solidaria sobre su verificación inicial.</li>
            </ul>
            <p><strong>5.3 Responsabilidades operativas:</strong> El dispatcher debe:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Asignar viajes a conductores verificados y disponibles.</li>
              <li>Comunicarse profesionalmente con pasajeros y conductores.</li>
              <li>No favorecer a conductores por motivos personales o económicos externos.</li>
              <li>Reportar incidentes o comportamientos anómalos.</li>
              <li>Mantener confidencialidad de datos de pasajeros y conductores.</li>
            </ul>
            <p><strong>5.4 Dispatcher independiente:</strong> Si opera como independiente en el marketplace:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Es responsable de sus propios impuestos y obligaciones fiscales.</li>
              <li>No es empleado de JoltCab ni de la empresa contratante, salvo acuerdo expreso.</li>
              <li>Debe declarar conflictos de interés si despacha para múltiples empresas competidoras.</li>
              <li>Su reputación (rating y total de despachos) es pública y afecta su contratación.</li>
            </ul>
            <p><strong>5.5 Prohibiciones:</strong> El dispatcher <strong>no</strong> puede:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Asignar viajes a conductores no verificados o sin licencia.</li>
              <li>Modificar precios acordados sin autorización de la empresa.</li>
              <li>Compartir información de rutas o clientes con terceros.</li>
              <li>Aceptar sobornos o pagos externos por asignar viajes.</li>
            </ul>
          </TermsSection>

          {/* Marketplace */}
          <TermsSection id="marketplace" icon={Store} title="6. Marketplace de Dispatchers" badge="Conexión entre dispatchers y empresas">
            <p><strong>6.1 Naturaleza del marketplace:</strong> El marketplace de dispatchers es un espacio de conexión entre dispatchers independientes y empresas que necesitan servicios de despacho. JoltCab <strong>no emplea</strong> a los dispatchers ni garantiza su desempeño.</p>
            <p><strong>6.2 Publicación de perfil:</strong> Al publicar un perfil en el marketplace, el dispatcher declara que la información proporcionada (experiencia, cobertura, idiomas, tarifas) es veraz. La información falsa resulta en eliminación del perfil.</p>
            <p><strong>6.3 Contratación:</strong> La contratación de un dispatcher del marketplace es un acuerdo directo entre la empresa y el dispatcher. JoltCab no es parte del contrato laboral ni comercial entre ambos.</p>
            <p><strong>6.4 Tarifas:</strong> Las tarifas mostradas en el marketplace son referenciales. El acuerdo final de pago lo negocian directamente la empresa y el dispatcher.</p>
            <p><strong>6.5 Calificaciones:</strong> Las empresas pueden calificar a los dispatchers tras trabajar con ellos. Las calificaciones son públicas y afectan la visibilidad del dispatcher en el marketplace. Las calificaciones falsas o vengativas están prohibidas.</p>
            <p><strong>6.6 Disputas:</strong> Las disputas entre empresas y dispatchers se resuelven entre las partes. JoltCab puede mediar a solicitud, pero no tiene obligación legal de resolver conflictos laborales o comerciales.</p>
            <p><strong>6.7 Responsabilidad del representante:</strong> Si un representante refiere a un dispatcher al marketplace y/o a una empresa específica, el representante asume responsabilidad solidaria sobre la verificación inicial del dispatcher. Si el dispatcher resulta fraudulento o incumplidor, las comisiones del representante pueden ser retenidas.</p>
            <p><strong>6.8 Eliminación de perfiles:</strong> JoltCab puede eliminar perfiles de dispatchers que: reciban múltiples quejas, operen con información falsa, o violen los términos de la plataforma.</p>
          </TermsSection>

          {/* Liability Chain */}
          <TermsSection id="liability" icon={ShieldAlert} title="7. Cadena de Responsabilidad" badge="Resumen de obligaciones por rol">
            <div className="bg-muted/50 rounded-lg p-5 space-y-3 not-prose">
              <p className="text-sm font-bold text-foreground">Resumen de responsabilidades:</p>
              <div className="space-y-3 text-xs">
                <div className="border-l-2 border-primary pl-3">
                  <p className="font-semibold text-foreground">Representante</p>
                  <p className="text-muted-foreground">Responsabilidad solidaria sobre verificación inicial de referidos (empresas, conductores, dispatchers). No exime al dueño de empresa de ninguna obligación. Comisiones pueden retenerse si un referido indirecto causa daños.</p>
                </div>
                <div className="border-l-2 border-blue-500 pl-3">
                  <p className="font-semibold text-foreground">Dueño de Empresa (Ingreso Directo)</p>
                  <p className="text-muted-foreground">Responsabilidad 100% sobre: conductores, vehículos, seguros, permisos municipales/estatales, despachadores, pasajeros, y cumplimiento legal total.</p>
                </div>
                <div className="border-l-2 border-purple-500 pl-3">
                  <p className="font-semibold text-foreground">Dueño de Empresa (Ingreso Indirecto)</p>
                  <p className="text-muted-foreground">Misma responsabilidad plena que ingreso directo. El representante comparte responsabilidad solidaria solo sobre la verificación inicial. El dueño responde por todo lo operativo y legal.</p>
                </div>
                <div className="border-l-2 border-green-500 pl-3">
                  <p className="font-semibold text-foreground">Conductor</p>
                  <p className="text-muted-foreground">Responsabilidad directa ante la empresa que lo contrata. Debe mantener licencia, seguro vehicular, y conducta profesional. La empresa es responsable de su verificación.</p>
                </div>
                <div className="border-l-2 border-yellow-500 pl-3">
                  <p className="font-semibold text-foreground">Dispatcher (de empresa)</p>
                  <p className="text-muted-foreground">Responsabilidad ante la empresa contratante. Sigue políticas internas de la empresa.</p>
                </div>
                <div className="border-l-2 border-orange-500 pl-3">
                  <p className="font-semibold text-foreground">Dispatcher Independiente (Marketplace)</p>
                  <p className="text-muted-foreground">Responsabilidad personal. Acuerdo directo con la empresa contratante. Responsable de sus impuestos y obligaciones fiscales.</p>
                </div>
              </div>
            </div>
            <p><strong>7.1 JoltCab no es empleador:</strong> En ningún caso JoltCab emplea, controla, o supervisa directamente a conductores, dispatchers, ni empleados de las empresas registradas. JoltCab es proveedor de tecnología SaaS.</p>
            <p><strong>7.2 Indemnidad general:</strong> Todos los usuarios liberan e indemnizan a JoltCab, sus socios y empleados, de cualquier reclamación derivada del uso de la plataforma o de las operaciones realizadas a través de ella.</p>
            <p><strong>7.3 Ley aplicable:</strong> Estos términos se rigen por las leyes de la jurisdicción donde opera la empresa registrada. Las disputas se resuelven en los tribunales competentes de dicha jurisdicción.</p>
            <p><strong>7.4 Contacto:</strong> Para preguntas sobre estos términos, contacta al soporte de JoltCab a través de la plataforma.</p>
          </TermsSection>

          {/* Platform Services Section */}
          <TermsSection id="services" icon={Package} title="Servicios de la Plataforma por Plan" badge="Qué proporciona JoltCab y qué es responsabilidad del dueño">
            <p><strong>Naturaleza del servicio:</strong> JoltCab (JoltCab) es una plataforma de software como servicio (SaaS) que proporciona tecnología para que las empresas de transporte gestionen sus operaciones. La plataforma <strong>no es</strong> una empresa de transporte, no emplea conductores, no posee vehículos, y no opera servicios de transporte directamente.</p>
            <p><strong>Lo que JoltCab proporciona según el plan:</strong> Cada plan de suscripción incluye un conjunto de herramientas tecnológicas:</p>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 not-prose">
              <p className="text-sm font-semibold text-foreground">Plan Starter</p>
              <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-0.5">
                <li>Gestión básica de flota y conductores</li>
                <li>Dispatch en tiempo real</li>
                <li>App de pasajeros y conductores</li>
                <li>Panel de administración</li>
                <li>Soporte por email</li>
              </ul>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 not-prose">
              <p className="text-sm font-semibold text-foreground">Plan Growth</p>
              <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-0.5">
                <li>Todo lo del plan Starter</li>
                <li>Cuentas corporativas y de hoteles</li>
                <li>Facturación y reportes avanzados</li>
                <li>Zonas y precios personalizados</li>
                <li>Códigos promocionales</li>
                <li>Soporte prioritario</li>
              </ul>
            </div>
            <div className="bg-muted/50 rounded-lg p-4 space-y-2 not-prose">
              <p className="text-sm font-semibold text-foreground">Plan Scale</p>
              <ul className="text-xs text-muted-foreground list-disc pl-4 space-y-0.5">
                <li>Todo lo del plan Growth</li>
                <li>API e integraciones personalizadas</li>
                <li>Dominio personalizado (white-label)</li>
                <li>Múltiples ciudades y zonas</li>
                <li>Analytics avanzado y BI</li>
                <li>Soporte dedicado 24/7</li>
              </ul>
            </div>
            <p><strong>Lo que JoltCab NO proporciona:</strong> Es responsabilidad exclusiva del dueño de la empresa y NO de JoltCab:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Contratación, pago y gestión laboral de conductores y empleados.</li>
              <li>Adquisición, mantenimiento y seguro de vehículos.</li>
              <li>Obtención de permisos, licencias y concesiones de transporte.</li>
              <li>Seguros de responsabilidad civil, de pasajeros y ocupacionales.</li>
              <li>Cumplimiento de normativas laborales, fiscales y de transporte.</li>
              <li>Verificación de antecedentes de conductores (la plataforma ofrece la herramienta, pero la decisión es del dueño).</li>
              <li>Atención de accidentes, incidentes y disputas con pasajeros.</li>
              <li>Costos operativos (combustible, mantenimiento, sueldos, impuestos).</li>
            </ul>
            <p><strong>Responsabilidad del dueño sobre sus acciones:</strong> Cada dueño de empresa es <strong>responsable total y exclusivo</strong> de:</p>
            <ul className="list-disc pl-5 space-y-1">
              <li>Las decisiones operativas de su empresa (rutas, precios, asignaciones).</li>
              <li>Los actos de sus conductores, despachadores y empleados.</li>
              <li>El cumplimiento de leyes y regulaciones en su jurisdicción.</li>
              <li>El pago de impuestos, cuotas y obligaciones fiscales.</li>
              <li>La seguridad de pasajeros, conductores y vehículos.</li>
              <li>Las disputas legales con pasajeros, empleados o terceros.</li>
            </ul>
            <p><strong>Indemnidad:</strong> El dueño libera e indemniza a JoltCab de cualquier reclamación, demanda, multa, daño o pérdida derivada de las operaciones de su empresa. JoltCab no asume responsabilidad por accidentes, lesiones, pérdidas financieras, ni incumplimientos regulatorios de las empresas registradas.</p>
            <p><strong>Disponibilidad del servicio:</strong> JoltCab se esfuerza por mantener la plataforma disponible 24/7, pero no garantiza interrupciones por mantenimiento, fallas técnicas, o causas de fuerza mayor. No se otorga compensación por tiempo de inactividad.</p>
            <p><strong>Actualizaciones:</strong> La plataforma se actualiza continuamente. Las nuevas funciones pueden estar disponibles según el plan contratado. JoltCab puede discontinuar funciones obsoletas con previo aviso.</p>
            <p><strong>Soporte técnico:</strong> El soporte técnico se proporciona según el plan: email (Starter), prioritario (Growth), y dedicado 24/7 (Scale). El soporte no incluye asesoría legal, contable ni operativa.</p>
          </TermsSection>

          {/* Footer */}
          <div className="border-t border-border pt-6 pb-10 text-center">
            <p className="text-xs text-muted-foreground">
              © 2026 JoltCab. Todos los derechos reservados. Estos términos constituyen un acuerdo vinculante entre JoltCab y todos los usuarios de la plataforma.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}