import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import DashboardHeader from "@/components/shared/DashboardHeader";
import {
  Wrench, Truck, Battery, Fuel, KeyRound, TriangleAlert,
  MapPin, Car, CheckCircle, Clock, Phone, MessageSquare,
  Loader2, ArrowLeft, Shield, Camera
} from "lucide-react";
import { motion } from "framer-motion";

const SERVICE_TYPES = [
  { id: "tow_truck", label: "Grúa de Arrastre", icon: Truck, desc: "Remolque del vehículo" },
  { id: "tire_change", label: "Cambio de Llanta", icon: Wrench, desc: "Llanta ponchada o dañada" },
  { id: "battery_jump", label: "Carga de Batería", icon: Battery, desc: "Batería descargada" },
  { id: "fuel_delivery", label: "Combustible", icon: Fuel, desc: "Sin gasolina" },
  { id: "lockout", label: "Cerrajería", icon: KeyRound, desc: "Llaves dentro del auto" },
  { id: "light_mechanics", label: "Mecánica Ligera", icon: Wrench, desc: "Reparación menor" },
];

const STATUS_CONFIG = {
  requested: { label: "Solicitud Recibida", color: "bg-blue-500", step: 0 },
  assigned: { label: "Técnico Asignado", color: "bg-purple-500", step: 1 },
  en_route: { label: "Técnico en Camino", color: "bg-yellow-500", step: 2 },
  arrived: { label: "Llegada Confirmada", color: "bg-yellow-500", step: 3 },
  in_progress: { label: "Servicio en Progreso", color: "bg-orange-500", step: 4 },
  completed: { label: "Servicio Completado", color: "bg-green-500", step: 5 },
  cancelled: { label: "Cancelado", color: "bg-red-500", step: -1 },
};

export default function RoadsideAssistance() {
  const [user, setUser] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [formData, setFormData] = useState({
    pickup_location: "",
    vehicle_make: "",
    vehicle_model: "",
    vehicle_plate: "",
    description: "",
  });
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  const { data: activeOrders = [] } = useQuery({
    queryKey: ["activeServiceOrders", user?.email],
    queryFn: () =>
      base44.entities.ServiceOrder.filter({
        user_email: user?.email,
        status: { $nin: ["completed", "cancelled"] }
      }),
    enabled: !!user,
  });

  const createOrderMutation = useMutation({
    mutationFn: async (data) => {
      const securityCode = Array.from({ length: 4 }, () =>
        "X0123456789ABCDEFGHJKLMNPQRSTUVWXYZ"[Math.floor(Math.random() * 35)]
      ).join(" ");
      return base44.entities.ServiceOrder.create({
        ...data,
        user_email: user.email,
        security_code: securityCode,
        status: "requested",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["activeServiceOrders"]);
      setShowForm(false);
      setSelectedService(null);
      setFormData({
        pickup_location: "",
        vehicle_make: "",
        vehicle_model: "",
        vehicle_plate: "",
        description: "",
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.pickup_location || !formData.vehicle_make) return;
    createOrderMutation.mutate({
      service_type: selectedService,
      ...formData,
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <>
      <DashboardHeader title="Roadside Assistance" user={user} />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-foreground mb-2">Asistencia en Carretera</h1>
          <p className="text-muted-foreground">Solicita ayuda técnica para tu vehículo, 24/7</p>
        </div>

        {/* Active Orders */}
        {activeOrders.length > 0 && (
          <div className="space-y-4 mb-8">
            {activeOrders.map((order) => {
              const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.requested;
              const serviceType = SERVICE_TYPES.find((s) => s.id === order.service_type);
              return (
                <Card key={order.id} className="bg-card border-border overflow-hidden">
                  <div className={`h-1 ${statusConfig.color}`} />
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {serviceType && React.createElement(serviceType.icon, { className: "w-8 h-8 text-brand" })}
                        <div>
                          <h3 className="font-bold text-foreground">{serviceType?.label || order.service_type}</h3>
                          <p className="text-sm text-muted-foreground">Orden #{order.id.slice(-6).toUpperCase()}</p>
                        </div>
                      </div>
                      <Badge className={`${statusConfig.color} text-white`}>
                        {statusConfig.label}
                      </Badge>
                    </div>

                    {/* Status Timeline */}
                    {order.status !== "cancelled" && (
                      <div className="flex items-center justify-between mb-6 px-2">
                        {["requested", "assigned", "en_route", "arrived", "in_progress", "completed"].map((step, idx) => {
                          const isDone = statusConfig.step >= idx;
                          return (
                            <div key={step} className="flex items-center">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isDone ? "bg-brand text-black" : "bg-muted text-muted-foreground"}`}>
                                {isDone ? <CheckCircle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                              </div>
                              {idx < 5 && <div className={`w-8 h-0.5 mx-1 ${isDone && statusConfig.step > idx ? "bg-brand" : "bg-muted"}`} />}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Security Code */}
                    {order.security_code && order.status !== "completed" && order.status !== "cancelled" && (
                      <div className="bg-muted/50 rounded-lg p-4 mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Shield className="w-5 h-5 text-brand" />
                          <span className="text-sm text-muted-foreground">Código de Seguridad</span>
                        </div>
                        <span className="text-2xl font-extrabold text-brand tracking-widest">{order.security_code}</span>
                      </div>
                    )}

                    {/* Details */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4 text-brand" />
                        <span className="text-foreground truncate">{order.pickup_location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Car className="w-4 h-4 text-brand" />
                        <span className="text-foreground">{order.vehicle_make} {order.vehicle_model}</span>
                      </div>
                    </div>

                    {/* Technician Actions */}
                    {(order.status === "en_route" || order.status === "arrived") && (
                      <div className="flex gap-3 mt-4">
                        <Button variant="outline" className="flex-1 border-border">
                          <Phone className="w-4 h-4 mr-2" /> Llamar
                        </Button>
                        <Button variant="outline" className="flex-1 border-border">
                          <MessageSquare className="w-4 h-4 mr-2" /> Mensaje
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Service Type Selection */}
        {!showForm && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SERVICE_TYPES.map((service, idx) => {
              const Icon = service.icon;
              return (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card
                    className="cursor-pointer transition-all hover:border-brand hover:shadow-lg bg-card border-border"
                    onClick={() => {
                      setSelectedService(service.id);
                      setShowForm(true);
                    }}
                  >
                    <CardContent className="p-5 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-brand" />
                      </div>
                      <div>
                        <h3 className="font-bold text-foreground">{service.label}</h3>
                        <p className="text-sm text-muted-foreground">{service.desc}</p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Request Form */}
        {showForm && (
          <Card className="bg-card border-border">
            <CardHeader>
              <Button
                variant="ghost"
                size="sm"
                className="w-fit mb-2 text-muted-foreground"
                onClick={() => { setShowForm(false); setSelectedService(null); }}
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Volver
              </Button>
              <CardTitle className="text-foreground">Solicitar Asistencia</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="location">Ubicación del Vehículo *</Label>
                  <Input
                    id="location"
                    value={formData.pickup_location}
                    onChange={(e) => setFormData({ ...formData, pickup_location: e.target.value })}
                    placeholder="Ej. Av. Insurgentes Sur 123, CDMX"
                    required
                    className="bg-background border-border"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="make">Marca *</Label>
                    <Input
                      id="make"
                      value={formData.vehicle_make}
                      onChange={(e) => setFormData({ ...formData, vehicle_make: e.target.value })}
                      placeholder="Toyota"
                      required
                      className="bg-background border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="model">Modelo</Label>
                    <Input
                      id="model"
                      value={formData.vehicle_model}
                      onChange={(e) => setFormData({ ...formData, vehicle_model: e.target.value })}
                      placeholder="Hilux"
                      className="bg-background border-border"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="plate">Placas</Label>
                    <Input
                      id="plate"
                      value={formData.vehicle_plate}
                      onChange={(e) => setFormData({ ...formData, vehicle_plate: e.target.value })}
                      placeholder="ABC-1234"
                      className="bg-background border-border"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Describe el Problema</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Ej. La llanta trasera derecha está ponchada..."
                    rows={3}
                    className="bg-background border-border"
                  />
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-3">
                  <Camera className="w-4 h-4 text-brand" />
                  Podrás subir fotos después de enviar la solicitud
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-brand text-black hover:bg-brand-dark font-bold"
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Enviando...</>
                  ) : (
                    <><TriangleAlert className="w-5 h-5 mr-2" /> Solicitar Asistencia</>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </>
  );
}