import React from "react";
import { Button } from "@/components/ui/button";
import { Hotel, Users, Star, Zap } from "lucide-react";
import { motion } from "framer-motion";

const benefits = [
  {
    icon: Hotel,
    title: "Servicio para huéspedes",
    description: "Ofrece transporte de calidad a tus clientes desde tu hotel.",
  },
  {
    icon: Users,
    title: "Integración fácil",
    description: "Conecta tu recepción con nuestra plataforma sin complicaciones.",
  },
  {
    icon: Star,
    title: "Mejora la experiencia",
    description: "Suma valor a la estadía de tus huéspedes con transporte confiable.",
  },
  {
    icon: Zap,
    title: "Comisiones atractivas",
    description: "Genera ingresos adicionales por cada viaje que coordines.",
  },
];

export default function HotelSection() {
  return (
    <section id="hoteles" className="py-20 lg:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left - Visual */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative order-2 lg:order-1"
          >
            <div className="relative">
              <div className="w-full h-[500px] bg-gradient-to-br from-orange-50 to-[#15B46A]/10 rounded-3xl flex items-center justify-center shadow-2xl">
                <span className="text-9xl">🏨</span>
              </div>
              
              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-10 -left-10 bg-white p-5 rounded-2xl shadow-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-orange-600">5★</p>
                    <p className="text-sm text-gray-600">Satisfacción</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Right - Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="order-1 lg:order-2"
          >
            <div className="inline-block mb-4">
              <span className="bg-orange-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold">
                Para Hoteles
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Transporte premium para tus huéspedes
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Ofrece un servicio de transporte excepcional a tus clientes y genera ingresos adicionales con nuestra solución hotelera.
            </p>

            <div className="space-y-6 mb-10">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex items-start gap-4"
                >
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <benefit.icon className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">
                      {benefit.title}
                    </h3>
                    <p className="text-gray-600">{benefit.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <Button
              size="lg"
              className="rounded-full bg-orange-600 hover:bg-orange-700 text-white px-10 shadow-lg"
              onClick={() => alert("Formulario de registro para hoteles próximamente")}
            >
              Registrar mi hotel
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}