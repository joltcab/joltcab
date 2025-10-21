import React from "react";
import { Button } from "@/components/ui/button";
import { TrendingUp, Calendar, Users, Wallet } from "lucide-react";
import { motion } from "framer-motion";

const benefits = [
  {
    icon: TrendingUp,
    title: "Gana más",
    description: "Sin comisiones abusivas. Tú decides qué carreras aceptar.",
  },
  {
    icon: Calendar,
    title: "Horarios flexibles",
    description: "Trabaja cuando quieras, sin presiones ni obligaciones.",
  },
  {
    icon: Users,
    title: "Negocia tu tarifa",
    description: "Recibe ofertas y acepta las que te convengan.",
  },
  {
    icon: Wallet,
    title: "Pagos rápidos",
    description: "Cobra al instante y lleva control de tus ganancias.",
  },
];

export default function DriverSection() {
  return (
    <section id="conductores" className="py-20 lg:py-32 bg-white">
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
              <div className="w-full h-[500px] bg-gradient-to-br from-purple-50 to-[#15B46A]/10 rounded-3xl flex items-center justify-center shadow-2xl">
                <span className="text-9xl">🚗</span>
              </div>
              
              <motion.div
                animate={{ y: [0, -15, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute bottom-10 -right-10 bg-white p-5 rounded-2xl shadow-xl"
              >
                <div className="text-center">
                  <p className="text-3xl font-bold text-[#15B46A]">+45%</p>
                  <p className="text-sm text-gray-600">Más ganancias</p>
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
              <span className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full text-sm font-semibold">
                Para Conductores
              </span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
              Conduce, gana y crece con JoltCab
            </h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Únete a nuestra red de conductores y disfruta de la libertad de trabajar a tu ritmo, con mejores ingresos y total transparencia.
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
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <benefit.icon className="w-6 h-6 text-purple-600" />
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
              className="rounded-full bg-gray-900 hover:bg-gray-800 text-white px-10 shadow-lg"
              onClick={() => alert("Formulario de registro próximamente")}
            >
              Registrarme como conductor
            </Button>

            <p className="mt-4 text-sm text-gray-500">
              * Requisitos: licencia vigente, vehículo en buen estado y documentos al día.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}