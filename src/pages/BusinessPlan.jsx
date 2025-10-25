import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  TrendingUp, Target, DollarSign, Users, Calendar,
  Rocket, MapPin, Award, Zap, BarChart3, PieChart,
  CheckCircle, AlertCircle, ArrowRight, Building2
} from "lucide-react";
import { motion } from "framer-motion";

export default function BusinessPlan() {
  const [selectedScenario, setSelectedScenario] = useState("conservative");

  return (
    <div className="space-y-6 p-6">
      
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white"
      >
        <div className="flex items-center gap-4 mb-4">
          <Rocket className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold">JoltCab Business Plan</h1>
            <p className="text-white/90 text-lg">Complete Strategy & Financial Projections</p>
          </div>
        </div>
        
        <div className="grid md:grid-cols-4 gap-4 mt-6">
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <DollarSign className="w-8 h-8 mb-2" />
            <p className="text-2xl font-bold">$270K</p>
            <p className="text-sm text-white/80">Year 1 Revenue (Conservative)</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <Users className="w-8 h-8 mb-2" />
            <p className="text-2xl font-bold">10,000</p>
            <p className="text-sm text-white/80">Monthly Rides Target</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <TrendingUp className="w-8 h-8 mb-2" />
            <p className="text-2xl font-bold">15%</p>
            <p className="text-sm text-white/80">Commission Rate</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <Calendar className="w-8 h-8 mb-2" />
            <p className="text-2xl font-bold">6 Months</p>
            <p className="text-sm text-white/80">To Break-even</p>
          </div>
        </div>
      </motion.div>

      <Tabs defaultValue="executive" className="w-full">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="executive">Executive</TabsTrigger>
          <TabsTrigger value="market">Market</TabsTrigger>
          <TabsTrigger value="gtm">Go-to-Market</TabsTrigger>
          <TabsTrigger value="financials">Financials</TabsTrigger>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="roadmap">Roadmap</TabsTrigger>
          <TabsTrigger value="risks">Risks</TabsTrigger>
        </TabsList>

        {/* EXECUTIVE SUMMARY */}
        <TabsContent value="executive" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#15B46A]" />
                Executive Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Mission */}
              <div>
                <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-[#15B46A]" />
                  Mission Statement
                </h3>
                <p className="text-gray-700 leading-relaxed text-lg bg-gradient-to-r from-gray-50 to-white p-4 rounded-lg border-l-4 border-[#15B46A]">
                  "Democratizar el transporte mediante transparencia, negociación justa y 
                  tecnología que beneficia tanto a conductores como pasajeros, 
                  enfocados en mercados emergentes de LATAM."
                </p>
              </div>

              {/* Problem */}
              <div>
                <h3 className="text-xl font-bold mb-3">💔 El Problema</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <h4 className="font-semibold text-red-900 mb-2">Para Conductores:</h4>
                    <ul className="text-sm text-red-800 space-y-1">
                      <li>• Uber cobra 25-30% de comisión</li>
                      <li>• Sin control sobre tarifas</li>
                      <li>• Puede ser desactivado arbitrariamente</li>
                      <li>• Ganancias impredecibles</li>
                    </ul>
                  </div>
                  <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                    <h4 className="font-semibold text-red-900 mb-2">Para Pasajeros:</h4>
                    <ul className="text-sm text-red-800 space-y-1">
                      <li>• Surge pricing impredecible (3-5x)</li>
                      <li>• Sin transparencia en precios</li>
                      <li>• Rutas forzadas sin opción</li>
                      <li>• Tarifas ocultas</li>
                    </ul>
                  </div>
                </div>
              </div>

              {/* Solution */}
              <div>
                <h3 className="text-xl font-bold mb-3">✨ Nuestra Solución</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <CheckCircle className="w-8 h-8 text-green-600 mb-2" />
                    <h4 className="font-semibold text-green-900 mb-2">Negociación</h4>
                    <p className="text-sm text-green-800">
                      Pasajero propone precio, conductor acepta o contraoferta.
                      Ambos ganan.
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <CheckCircle className="w-8 h-8 text-green-600 mb-2" />
                    <h4 className="font-semibold text-green-900 mb-2">15% Comisión</h4>
                    <p className="text-sm text-green-800">
                      Casi 50% menos que Uber. Conductores ganan más,
                      platform sigue siendo rentable.
                    </p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <CheckCircle className="w-8 h-8 text-green-600 mb-2" />
                    <h4 className="font-semibold text-green-900 mb-2">B2B Focus</h4>
                    <p className="text-sm text-green-800">
                      Corporate accounts para revenue predecible y
                      contratos largos.
                    </p>
                  </div>
                </div>
              </div>

              {/* Competitive Advantage */}
              <div>
                <h3 className="text-xl font-bold mb-3">🏆 Ventaja Competitiva</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg">
                    <Award className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-blue-900">Lower Commission (15% vs 25-30%)</h4>
                      <p className="text-sm text-blue-800">Conductores ganan 15-20% más por viaje</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg">
                    <Award className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-blue-900">Price Negotiation</h4>
                      <p className="text-sm text-blue-800">Pasajeros evitan surge pricing, mayor satisfacción</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg">
                    <Award className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-blue-900">B2B Revenue Streams</h4>
                      <p className="text-sm text-blue-800">Corporate, Hotels, Partners = 40% del revenue total</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 bg-blue-50 p-3 rounded-lg">
                    <Award className="w-5 h-5 text-blue-600 mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-blue-900">LATAM-First Design</h4>
                      <p className="text-sm text-blue-800">Cash, local partners, cultural fit</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Key Metrics */}
              <div>
                <h3 className="text-xl font-bold mb-3">📊 Key Metrics (Year 1 Target)</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg">
                    <p className="text-sm text-purple-700 font-semibold">Monthly Rides</p>
                    <p className="text-3xl font-bold text-purple-900">10,000</p>
                    <p className="text-xs text-purple-600">+50% MoM growth</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg">
                    <p className="text-sm text-green-700 font-semibold">Revenue</p>
                    <p className="text-3xl font-bold text-green-900">$270K</p>
                    <p className="text-xs text-green-600">Annual (Conservative)</p>
                  </div>
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg">
                    <p className="text-sm text-blue-700 font-semibold">Active Users</p>
                    <p className="text-3xl font-bold text-blue-900">2,500</p>
                    <p className="text-xs text-blue-600">4 rides/user/month</p>
                  </div>
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-lg">
                    <p className="text-sm text-orange-700 font-semibold">Break-even</p>
                    <p className="text-3xl font-bold text-orange-900">Month 6</p>
                    <p className="text-xs text-orange-600">With $50K capital</p>
                  </div>
                </div>
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* MARKET ANALYSIS */}
        <TabsContent value="market" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="w-5 h-5 text-[#15B46A]" />
                Market Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* TAM SAM SOM */}
              <div>
                <h3 className="text-xl font-bold mb-4">🎯 Market Size (LATAM Focus)</h3>
                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg border-l-4 border-blue-500">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-blue-900 text-lg">TAM (Total Addressable Market)</h4>
                        <p className="text-sm text-blue-700">Todo el mercado de ride-hailing en LATAM</p>
                      </div>
                      <p className="text-3xl font-bold text-blue-900">$12B</p>
                    </div>
                    <p className="text-xs text-blue-600 mt-2">
                      400M población urbana × $30 gasto/año en transporte
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-lg border-l-4 border-green-500">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-green-900 text-lg">SAM (Serviceable Addressable Market)</h4>
                        <p className="text-sm text-green-700">Ciudades tier 1-2 donde podemos operar (3 años)</p>
                      </div>
                      <p className="text-3xl font-bold text-green-900">$1.2B</p>
                    </div>
                    <p className="text-xs text-green-600 mt-2">
                      10% del TAM - 50 ciudades principales
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-6 rounded-lg border-l-4 border-purple-500">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-bold text-purple-900 text-lg">SOM (Serviceable Obtainable Market)</h4>
                        <p className="text-sm text-purple-700">Lo que realistamente podemos capturar (Año 3)</p>
                      </div>
                      <p className="text-3xl font-bold text-purple-900">$24M</p>
                    </div>
                    <p className="text-xs text-purple-600 mt-2">
                      2% del SAM - Enfoque en 5 ciudades principales
                    </p>
                  </div>
                </div>
              </div>

              {/* Target Cities */}
              <div>
                <h3 className="text-xl font-bold mb-4">📍 Target Cities (Priority Order)</h3>
                <div className="space-y-3">
                  {[
                    { city: "Ciudad de México", pop: "9.2M", uber: "Alto", opportunity: "9/10", why: "Mercado más grande, alta adopción tech, mucho corporate" },
                    { city: "Guadalajara", pop: "5.3M", uber: "Medio", opportunity: "8/10", why: "Tech hub, menos competencia, growing corporate sector" },
                    { city: "Monterrey", pop: "5.3M", uber: "Alto", opportunity: "8/10", why: "Industrial, muchas empresas, alto poder adquisitivo" },
                    { city: "Bogotá", pop: "11M", uber: "Alto", opportunity: "7/10", why: "Mercado enorme, transporte caótico, oportunidad B2B" },
                    { city: "Santiago", pop: "6.9M", uber: "Alto", opportunity: "7/10", why: "Economía fuerte, alto uso de apps, regulatory favorable" },
                  ].map((city, idx) => (
                    <div key={idx} className="bg-white border rounded-lg p-4 hover:shadow-lg transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-bold text-lg">{idx + 1}. {city.city}</h4>
                          <p className="text-sm text-gray-600">{city.pop} habitantes</p>
                        </div>
                        <Badge className="bg-[#15B46A]">{city.opportunity}</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                        <div>
                          <span className="text-gray-600">Competencia Uber:</span>
                          <span className="ml-2 font-semibold">{city.uber}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-700 italic">{city.why}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Competition */}
              <div>
                <h3 className="text-xl font-bold mb-4">🥊 Competitive Landscape</h3>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border p-2 text-left">Plataforma</th>
                        <th className="border p-2 text-left">Comisión</th>
                        <th className="border p-2 text-left">Surge Pricing</th>
                        <th className="border p-2 text-left">B2B</th>
                        <th className="border p-2 text-left">Negociación</th>
                        <th className="border p-2 text-left">Debilidad</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border p-2 font-semibold">Uber</td>
                        <td className="border p-2 text-red-600">25-30%</td>
                        <td className="border p-2 text-red-600">Sí (agresivo)</td>
                        <td className="border p-2 text-green-600">Sí (Uber for Business)</td>
                        <td className="border p-2 text-red-600">No</td>
                        <td className="border p-2 text-sm">Conductores insatisfechos, comisión alta</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border p-2 font-semibold">DiDi</td>
                        <td className="border p-2 text-orange-600">20-25%</td>
                        <td className="border p-2 text-green-600">Moderado</td>
                        <td className="border p-2 text-orange-600">Limitado</td>
                        <td className="border p-2 text-red-600">No</td>
                        <td className="border p-2 text-sm">Marca menos fuerte, problemas de seguridad</td>
                      </tr>
                      <tr>
                        <td className="border p-2 font-semibold">Cabify</td>
                        <td className="border p-2 text-orange-600">20-25%</td>
                        <td className="border p-2 text-green-600">No</td>
                        <td className="border p-2 text-green-600">Sí (enfoque B2B)</td>
                        <td className="border p-2 text-red-600">No</td>
                        <td className="border p-2 text-sm">Mercado limitado, menor supply de conductores</td>
                      </tr>
                      <tr className="bg-green-50 font-semibold">
                        <td className="border p-2">JoltCab (Nosotros)</td>
                        <td className="border p-2 text-green-600">15%</td>
                        <td className="border p-2 text-green-600">No (negociación)</td>
                        <td className="border p-2 text-green-600">Sí (multi-tier)</td>
                        <td className="border p-2 text-green-600">✅ SÍ</td>
                        <td className="border p-2 text-sm text-green-700">Nueva marca, necesita awareness</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Customer Segments */}
              <div>
                <h3 className="text-xl font-bold mb-4">👥 Customer Segments</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {[
                    {
                      segment: "Millennials/Gen Z (22-40 años)",
                      size: "40%",
                      value: "$$$",
                      characteristics: ["Tech-savvy", "Price-conscious", "Usan apps diario", "Valoran transparencia"],
                      strategy: "Marketing digital, referrals, gamification"
                    },
                    {
                      segment: "Corporate Employees",
                      size: "20%",
                      value: "$$$$$",
                      characteristics: ["Alto ticket average", "Uso recurrente", "B2B contracts", "Menos price-sensitive"],
                      strategy: "Direct sales, partnerships con empresas"
                    },
                    {
                      segment: "Hotel Guests",
                      size: "15%",
                      value: "$$$$",
                      characteristics: ["Turistas", "Alto ticket", "Confiabilidad importante", "Pagos garantizados"],
                      strategy: "Partnerships con hoteles, concierge integration"
                    },
                    {
                      segment: "General Public (35+ años)",
                      size: "25%",
                      value: "$$",
                      characteristics: ["Menos tech-savvy", "Valoran seguridad", "Cash payment", "Word of mouth"],
                      strategy: "Traditional marketing, driver referrals"
                    }
                  ].map((seg, idx) => (
                    <div key={idx} className="border rounded-lg p-4 hover:shadow-lg transition-shadow bg-white">
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-bold text-lg">{seg.segment}</h4>
                        <Badge variant="outline">{seg.size}</Badge>
                      </div>
                      <div className="mb-3">
                        <span className="text-sm text-gray-600">Value: </span>
                        <span className="text-[#15B46A] font-bold">{seg.value}</span>
                      </div>
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-700 mb-1">Characteristics:</p>
                        <ul className="text-sm text-gray-600 space-y-0.5">
                          {seg.characteristics.map((char, i) => (
                            <li key={i}>• {char}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-2 border-t">
                        <p className="text-xs font-semibold text-gray-700 mb-1">Strategy:</p>
                        <p className="text-sm text-gray-600">{seg.strategy}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* GO-TO-MARKET STRATEGY */}
        <TabsContent value="gtm" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Rocket className="w-5 h-5 text-[#15B46A]" />
                Go-to-Market Strategy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Phase 1 */}
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg border-l-4 border-blue-500">
                <h3 className="text-2xl font-bold mb-4 text-blue-900">🚀 Phase 1: MVP & Validation (Month 1-2)</h3>
                <p className="text-blue-800 mb-4 font-semibold">Goal: Validate product-market fit with 500 rides</p>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold mb-2 text-blue-900">📍 Geography:</h4>
                    <p className="text-sm text-blue-800 mb-2">
                      <span className="font-semibold">Target:</span> 1 colonia específica (ej: Polanco, CDMX)
                    </p>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• 100,000 habitantes aprox</li>
                      <li>• Alto poder adquisitivo</li>
                      <li>• Alta densidad de oficinas</li>
                      <li>• Área de 5km²</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-blue-900">🎯 Strategy:</h4>
                    <div className="grid md:grid-cols-2 gap-3">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-1">Supply (Conductores):</p>
                        <ul className="text-xs text-gray-700 space-y-0.5">
                          <li>✓ Partner con 1 fleet local (15-20 conductores)</li>
                          <li>✓ 0% comisión primeros 2 meses</li>
                          <li>✓ $500 USD bonus por completar 50 viajes</li>
                          <li>✓ Training presencial</li>
                        </ul>
                      </div>
                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-1">Demand (Pasajeros):</p>
                        <ul className="text-xs text-gray-700 space-y-0.5">
                          <li>✓ 100 early adopters (amigos, familia)</li>
                          <li>✓ 3 viajes gratis por usuario</li>
                          <li>✓ Volantes en oficinas</li>
                          <li>✓ WhatsApp groups locales</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-blue-900">💰 Budget:</h4>
                    <div className="bg-white p-3 rounded-lg">
                      <ul className="text-sm text-blue-800 space-y-1">
                        <li>• Marketing: $2,000 (viajes gratis, volantes)</li>
                        <li>• Driver bonuses: $10,000</li>
                        <li>• Operations: $1,000</li>
                        <li className="font-bold pt-2 border-t">Total: $13,000</li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-blue-900">📊 Success Metrics:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-blue-900">500</p>
                        <p className="text-xs text-blue-700">Total Rides</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-blue-900">15</p>
                        <p className="text-xs text-blue-700">Active Drivers</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-blue-900">4.5+</p>
                        <p className="text-xs text-blue-700">Avg Rating</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-blue-900">30%</p>
                        <p className="text-xs text-blue-700">Repeat Rate</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phase 2 */}
              <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-lg border-l-4 border-green-500">
                <h3 className="text-2xl font-bold mb-4 text-green-900">🎯 Phase 2: Soft Launch (Month 3-4)</h3>
                <p className="text-green-800 mb-4 font-semibold">Goal: Scale to 5,000 rides/month + 5 corporate accounts</p>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold mb-2 text-green-900">📍 Geography:</h4>
                    <p className="text-sm text-green-800">
                      Expand to 5 colonias adjacentes (50km²)
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-green-900">🎯 Strategy:</h4>
                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-2">B2C (Consumer):</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>✓ Referral program: $5 for referrer + referee</li>
                          <li>✓ Instagram/TikTok ads targeting area</li>
                          <li>✓ Street teams en hora pico</li>
                          <li>✓ Partnership con 10 negocios locales</li>
                          <li>✓ Local influencers (micro: 10-50K followers)</li>
                        </ul>
                      </div>

                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-2">B2B (Corporate):</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>✓ Direct outreach a 50 empresas en zona</li>
                          <li>✓ Ofrecer 1 mes gratis (50 viajes)</li>
                          <li>✓ Dedicated account manager</li>
                          <li>✓ Custom reporting dashboard</li>
                          <li>✓ Target: 5 accounts @ $2K/mes cada una</li>
                        </ul>
                      </div>

                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-2">Supply (Drivers):</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>✓ Scale to 60 conductores</li>
                          <li>✓ Reducir comisión a 10% (sigue bajo vs Uber)</li>
                          <li>✓ Weekly driver meetups</li>
                          <li>✓ Leaderboard + bonuses top performers</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-green-900">💰 Budget:</h4>
                    <div className="bg-white p-3 rounded-lg">
                      <ul className="text-sm text-green-800 space-y-1">
                        <li>• Marketing Digital: $8,000</li>
                        <li>• Street Marketing: $3,000</li>
                        <li>• B2B Sales: $5,000 (salaries)</li>
                        <li>• Driver incentives: $7,000</li>
                        <li>• Operations: $2,000</li>
                        <li className="font-bold pt-2 border-t">Total: $25,000</li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-green-900">📊 Success Metrics:</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-green-900">5,000</p>
                        <p className="text-xs text-green-700">Rides/Month</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-green-900">5</p>
                        <p className="text-xs text-green-700">Corporate Accounts</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-green-900">$50K</p>
                        <p className="text-xs text-green-700">MRR</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-green-900">50%</p>
                        <p className="text-xs text-green-700">D7 Retention</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Phase 3 */}
              <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-6 rounded-lg border-l-4 border-purple-500">
                <h3 className="text-2xl font-bold mb-4 text-purple-900">📈 Phase 3: Scale (Month 5-12)</h3>
                <p className="text-purple-800 mb-4 font-semibold">Goal: 30,000 rides/month + Launch 2nd city</p>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold mb-2 text-purple-900">📍 Geography:</h4>
                    <p className="text-sm text-purple-800 mb-2">
                      • Full CDMX coverage
                    </p>
                    <p className="text-sm text-purple-800">
                      • Launch Guadalajara (Month 9)
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-purple-900">🎯 Strategy:</h4>
                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-2">Growth Channels:</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>✓ TV/Radio ads (local)</li>
                          <li>✓ Out-of-home (billboards en zonas key)</li>
                          <li>✓ Partnership con universidades</li>
                          <li>✓ Event sponsorships</li>
                          <li>✓ PR push (tech media, local news)</li>
                        </ul>
                      </div>

                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-2">B2B Expansion:</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>✓ Target 50 corporate accounts total</li>
                          <li>✓ Add Hotels partnership program</li>
                          <li>✓ Partner program (fleet owners)</li>
                          <li>✓ Dispatcher network</li>
                        </ul>
                      </div>

                      <div className="bg-white p-3 rounded-lg">
                        <p className="font-semibold text-sm mb-2">Product:</p>
                        <ul className="text-xs text-gray-700 space-y-1">
                          <li>✓ Launch native mobile apps (iOS + Android)</li>
                          <li>✓ Advanced features (scheduled rides, car rentals)</li>
                          <li>✓ Loyalty program</li>
                          <li>✓ Subscription model (monthly pass)</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-purple-900">💰 Monthly Budget:</h4>
                    <div className="bg-white p-3 rounded-lg">
                      <ul className="text-sm text-purple-800 space-y-1">
                        <li>• Marketing: $20,000</li>
                        <li>• Sales Team (5 people): $15,000</li>
                        <li>• Operations Team (3): $10,000</li>
                        <li>• Tech/Product: $8,000</li>
                        <li>• Driver incentives: $10,000</li>
                        <li className="font-bold pt-2 border-t">Total: $63,000/mo</li>
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-bold mb-2 text-purple-900">📊 Success Metrics (Month 12):</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-purple-900">30K</p>
                        <p className="text-xs text-purple-700">Rides/Month</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-purple-900">$270K</p>
                        <p className="text-xs text-purple-700">Annual Revenue</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-purple-900">2</p>
                        <p className="text-xs text-purple-700">Cities</p>
                      </div>
                      <div className="bg-white p-2 rounded text-center">
                        <p className="text-2xl font-bold text-purple-900">50</p>
                        <p className="text-xs text-purple-700">Corporate Accounts</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Marketing Tactics */}
              <div>
                <h3 className="text-xl font-bold mb-4">📣 Marketing Tactics Detalladas</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  
                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-bold mb-3 flex items-center gap-2">
                      <Users className="w-5 h-5 text-[#15B46A]" />
                      Digital Marketing
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="font-semibold">Instagram/Facebook Ads:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• Targeting: 22-45 años, zona específica</li>
                          <li>• Budget: $50/día</li>
                          <li>• CTA: "Primer viaje gratis"</li>
                          <li>• Expected CAC: $5-8</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">Google Ads:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• Keywords: "taxi cdmx", "uber alternativa"</li>
                          <li>• Budget: $30/día</li>
                          <li>• Landing page optimizada</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">TikTok:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• Organic content (drivers, passengers)</li>
                          <li>• Challenges (#JoltCabChallenge)</li>
                          <li>• Influencer collabs</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-bold mb-3 flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#15B46A]" />
                      Guerrilla Marketing
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="font-semibold">Street Teams:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• 5am-9am: Estaciones de metro</li>
                          <li>• 12pm-2pm: Zonas de oficinas</li>
                          <li>• Repartir códigos QR para descuento</li>
                          <li>• Cost: $500/día (10 promotores)</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">Local Partnerships:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• Cafeterías: Flyers en mesas</li>
                          <li>• Gyms: Patrocinio eventos</li>
                          <li>• Restaurants: Cross-promotion</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">Events:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• Pop-up stands en eventos</li>
                          <li>• Sponsorship local events</li>
                          <li>• Free rides durante eventos</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-bold mb-3 flex items-center gap-2">
                      <Building2 className="w-5 h-5 text-[#15B46A]" />
                      B2B Sales Strategy
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="font-semibold">Outreach:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• LinkedIn prospecting</li>
                          <li>• Cold email campaigns</li>
                          <li>• Referrals from existing clients</li>
                          <li>• Networking events</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">Pitch:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• ROI calculator (vs taxis/Uber)</li>
                          <li>• Case studies</li>
                          <li>• Free trial (50 rides)</li>
                          <li>• Custom dashboard demo</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">Closing:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• Dedicated account manager</li>
                          <li>• Monthly QBRs</li>
                          <li>• Custom billing/reporting</li>
                          <li>• Flexible contracts</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-bold mb-3 flex items-center gap-2">
                      <Award className="w-5 h-5 text-[#15B46A]" />
                      Referral Program
                    </h4>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="font-semibold">Passenger Referral:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• $5 para quien refiere</li>
                          <li>• $5 para nuevo usuario</li>
                          <li>• Unlimited referrals</li>
                          <li>• Tracking automático</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">Driver Referral:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• $50 por nuevo conductor</li>
                          <li>• Bonus cuando completa 50 viajes</li>
                          <li>• Leaderboard mensual</li>
                          <li>• Top 3: Bonus extra</li>
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold">Corporate Referral:</p>
                        <ul className="text-xs text-gray-700 ml-4">
                          <li>• 1 mes gratis por referencia</li>
                          <li>• Partnership program</li>
                          <li>• Co-marketing opportunities</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                </div>
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* FINANCIALS */}
        <TabsContent value="financials" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#15B46A]" />
                Financial Projections
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Scenario Selector */}
              <div className="flex gap-4 mb-6">
                <Button
                  variant={selectedScenario === "conservative" ? "default" : "outline"}
                  onClick={() => setSelectedScenario("conservative")}
                  className={selectedScenario === "conservative" ? "bg-[#15B46A]" : ""}
                >
                  Conservative
                </Button>
                <Button
                  variant={selectedScenario === "moderate" ? "default" : "outline"}
                  onClick={() => setSelectedScenario("moderate")}
                  className={selectedScenario === "moderate" ? "bg-[#15B46A]" : ""}
                >
                  Moderate
                </Button>
                <Button
                  variant={selectedScenario === "optimistic" ? "default" : "outline"}
                  onClick={() => setSelectedScenario("optimistic")}
                  className={selectedScenario === "optimistic" ? "bg-[#15B46A]" : ""}
                >
                  Optimistic
                </Button>
              </div>

              {/* Year 1 Projections */}
              <div>
                <h3 className="text-xl font-bold mb-4">📊 Year 1 Financial Projections</h3>
                
                {selectedScenario === "conservative" && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-bold text-lg mb-2 text-blue-900">Conservative Scenario</h4>
                      <p className="text-sm text-blue-700 mb-3">
                        Slower growth, focus on profitability, single city
                      </p>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-2">Metric</th>
                              <th className="text-right p-2">Q1</th>
                              <th className="text-right p-2">Q2</th>
                              <th className="text-right p-2">Q3</th>
                              <th className="text-right p-2">Q4</th>
                              <th className="text-right p-2 font-bold">Year 1</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="p-2">Rides/Month</td>
                              <td className="text-right p-2">500</td>
                              <td className="text-right p-2">2,500</td>
                              <td className="text-right p-2">7,000</td>
                              <td className="text-right p-2">10,000</td>
                              <td className="text-right p-2 font-bold">-</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Total Rides</td>
                              <td className="text-right p-2">1,500</td>
                              <td className="text-right p-2">7,500</td>
                              <td className="text-right p-2">21,000</td>
                              <td className="text-right p-2">30,000</td>
                              <td className="text-right p-2 font-bold">60,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Avg Fare</td>
                              <td className="text-right p-2">$15</td>
                              <td className="text-right p-2">$15</td>
                              <td className="text-right p-2">$15</td>
                              <td className="text-right p-2">$15</td>
                              <td className="text-right p-2 font-bold">$15</td>
                            </tr>
                            <tr className="border-b bg-green-50">
                              <td className="p-2 font-semibold">Revenue (15%)</td>
                              <td className="text-right p-2">$3,375</td>
                              <td className="text-right p-2">$16,875</td>
                              <td className="text-right p-2">$47,250</td>
                              <td className="text-right p-2">$67,500</td>
                              <td className="text-right p-2 font-bold">$135,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">B2B Revenue</td>
                              <td className="text-right p-2">$0</td>
                              <td className="text-right p-2">$10,000</td>
                              <td className="text-right p-2">$40,000</td>
                              <td className="text-right p-2">$85,000</td>
                              <td className="text-right p-2 font-bold">$135,000</td>
                            </tr>
                            <tr className="border-b bg-green-100">
                              <td className="p-2 font-bold">Total Revenue</td>
                              <td className="text-right p-2">$3,375</td>
                              <td className="text-right p-2">$26,875</td>
                              <td className="text-right p-2">$87,250</td>
                              <td className="text-right p-2">$152,500</td>
                              <td className="text-right p-2 font-bold text-green-900">$270,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Marketing</td>
                              <td className="text-right p-2">$13,000</td>
                              <td className="text-right p-2">$25,000</td>
                              <td className="text-right p-2">$40,000</td>
                              <td className="text-right p-2">$42,000</td>
                              <td className="text-right p-2 font-bold">$120,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Operations</td>
                              <td className="text-right p-2">$1,000</td>
                              <td className="text-right p-2">$2,000</td>
                              <td className="text-right p-2">$5,000</td>
                              <td className="text-right p-2">$7,000</td>
                              <td className="text-right p-2 font-bold">$15,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Tech/Infrastructure</td>
                              <td className="text-right p-2">$1,500</td>
                              <td className="text-right p-2">$1,500</td>
                              <td className="text-right p-2">$1,500</td>
                              <td className="text-right p-2">$1,500</td>
                              <td className="text-right p-2 font-bold">$6,000</td>
                            </tr>
                            <tr className="border-b bg-red-50">
                              <td className="p-2 font-bold">Total Costs</td>
                              <td className="text-right p-2">$15,500</td>
                              <td className="text-right p-2">$28,500</td>
                              <td className="text-right p-2">$46,500</td>
                              <td className="text-right p-2">$50,500</td>
                              <td className="text-right p-2 font-bold text-red-900">$141,000</td>
                            </tr>
                            <tr className="bg-yellow-50 font-bold">
                              <td className="p-2">Net Profit/Loss</td>
                              <td className="text-right p-2 text-red-600">-$12,125</td>
                              <td className="text-right p-2 text-red-600">-$1,625</td>
                              <td className="text-right p-2 text-green-600">+$40,750</td>
                              <td className="text-right p-2 text-green-600">+$102,000</td>
                              <td className="text-right p-2 font-bold text-green-600">+$129,000</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="mt-4 grid md:grid-cols-3 gap-3">
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">Break-even Month</p>
                          <p className="text-2xl font-bold text-green-600">Month 6</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">ROI (with $50K investment)</p>
                          <p className="text-2xl font-bold text-green-600">258%</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">Profit Margin</p>
                          <p className="text-2xl font-bold text-green-600">48%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedScenario === "moderate" && (
                  <div className="space-y-4">
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                      <h4 className="font-bold text-lg mb-2 text-green-900">Moderate Scenario</h4>
                      <p className="text-sm text-green-700 mb-3">
                        Healthy growth, expanding to 2 cities, strong B2B
                      </p>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-2">Metric</th>
                              <th className="text-right p-2">Q1</th>
                              <th className="text-right p-2">Q2</th>
                              <th className="text-right p-2">Q3</th>
                              <th className="text-right p-2">Q4</th>
                              <th className="text-right p-2 font-bold">Year 1</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="p-2">Rides/Month</td>
                              <td className="text-right p-2">1,000</td>
                              <td className="text-right p-2">5,000</td>
                              <td className="text-right p-2">15,000</td>
                              <td className="text-right p-2">30,000</td>
                              <td className="text-right p-2 font-bold">-</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Total Rides</td>
                              <td className="text-right p-2">3,000</td>
                              <td className="text-right p-2">15,000</td>
                              <td className="text-right p-2">45,000</td>
                              <td className="text-right p-2">90,000</td>
                              <td className="text-right p-2 font-bold">153,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Avg Fare</td>
                              <td className="text-right p-2">$15</td>
                              <td className="text-right p-2">$16</td>
                              <td className="text-right p-2">$17</td>
                              <td className="text-right p-2">$17</td>
                              <td className="text-right p-2 font-bold">$16.5</td>
                            </tr>
                            <tr className="border-b bg-green-50">
                              <td className="p-2 font-semibold">B2C Revenue</td>
                              <td className="text-right p-2">$6,750</td>
                              <td className="text-right p-2">$36,000</td>
                              <td className="text-right p-2">$115,000</td>
                              <td className="text-right p-2">$230,000</td>
                              <td className="text-right p-2 font-bold">$387,750</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">B2B Revenue</td>
                              <td className="text-right p-2">$5,000</td>
                              <td className="text-right p-2">$30,000</td>
                              <td className="text-right p-2">$90,000</td>
                              <td className="text-right p-2">$175,000</td>
                              <td className="text-right p-2 font-bold">$300,000</td>
                            </tr>
                            <tr className="border-b bg-green-100">
                              <td className="p-2 font-bold">Total Revenue</td>
                              <td className="text-right p-2">$11,750</td>
                              <td className="text-right p-2">$66,000</td>
                              <td className="text-right p-2">$205,000</td>
                              <td className="text-right p-2">$405,000</td>
                              <td className="text-right p-2 font-bold text-green-900">$687,750</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Marketing</td>
                              <td className="text-right p-2">$20,000</td>
                              <td className="text-right p-2">$40,000</td>
                              <td className="text-right p-2">$80,000</td>
                              <td className="text-right p-2">$100,000</td>
                              <td className="text-right p-2 font-bold">$240,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Team (Sales+Ops)</td>
                              <td className="text-right p-2">$10,000</td>
                              <td className="text-right p-2">$25,000</td>
                              <td className="text-right p-2">$60,000</td>
                              <td className="text-right p-2">$75,000</td>
                              <td className="text-right p-2 font-bold">$170,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Tech/Infrastructure</td>
                              <td className="text-right p-2">$2,000</td>
                              <td className="text-right p-2">$3,000</td>
                              <td className="text-right p-2">$4,000</td>
                              <td className="text-right p-2">$6,000</td>
                              <td className="text-right p-2 font-bold">$15,000</td>
                            </tr>
                            <tr className="border-b bg-red-50">
                              <td className="p-2 font-bold">Total Costs</td>
                              <td className="text-right p-2">$32,000</td>
                              <td className="text-right p-2">$68,000</td>
                              <td className="text-right p-2">$144,000</td>
                              <td className="text-right p-2">$181,000</td>
                              <td className="text-right p-2 font-bold text-red-900">$425,000</td>
                            </tr>
                            <tr className="bg-yellow-50 font-bold">
                              <td className="p-2">Net Profit/Loss</td>
                              <td className="text-right p-2 text-red-600">-$20,250</td>
                              <td className="text-right p-2 text-red-600">-$2,000</td>
                              <td className="text-right p-2 text-green-600">+$61,000</td>
                              <td className="text-right p-2 text-green-600">+$224,000</td>
                              <td className="text-right p-2 font-bold text-green-600">+$262,750</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="mt-4 grid md:grid-cols-3 gap-3">
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">Break-even Month</p>
                          <p className="text-2xl font-bold text-green-600">Month 5</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">ROI (with $100K investment)</p>
                          <p className="text-2xl font-bold text-green-600">263%</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">Profit Margin</p>
                          <p className="text-2xl font-bold text-green-600">38%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {selectedScenario === "optimistic" && (
                  <div className="space-y-4">
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <h4 className="font-bold text-lg mb-2 text-purple-900">Optimistic Scenario</h4>
                      <p className="text-sm text-purple-700 mb-3">
                        Aggressive growth, viral adoption, 3 cities, dominant B2B
                      </p>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="text-left p-2">Metric</th>
                              <th className="text-right p-2">Q1</th>
                              <th className="text-right p-2">Q2</th>
                              <th className="text-right p-2">Q3</th>
                              <th className="text-right p-2">Q4</th>
                              <th className="text-right p-2 font-bold">Year 1</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b">
                              <td className="p-2">Rides/Month</td>
                              <td className="text-right p-2">2,000</td>
                              <td className="text-right p-2">10,000</td>
                              <td className="text-right p-2">35,000</td>
                              <td className="text-right p-2">80,000</td>
                              <td className="text-right p-2 font-bold">-</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Total Rides</td>
                              <td className="text-right p-2">6,000</td>
                              <td className="text-right p-2">30,000</td>
                              <td className="text-right p-2">105,000</td>
                              <td className="text-right p-2">240,000</td>
                              <td className="text-right p-2 font-bold">381,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Avg Fare</td>
                              <td className="text-right p-2">$16</td>
                              <td className="text-right p-2">$17</td>
                              <td className="text-right p-2">$18</td>
                              <td className="text-right p-2">$18</td>
                              <td className="text-right p-2 font-bold">$17.5</td>
                            </tr>
                            <tr className="border-b bg-purple-50">
                              <td className="p-2 font-semibold">B2C Revenue</td>
                              <td className="text-right p-2">$14,400</td>
                              <td className="text-right p-2">$76,500</td>
                              <td className="text-right p-2">$283,500</td>
                              <td className="text-right p-2">$648,000</td>
                              <td className="text-right p-2 font-bold">$1,022,400</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">B2B Revenue</td>
                              <td className="text-right p-2">$15,000</td>
                              <td className="text-right p-2">$75,000</td>
                              <td className="text-right p-2">$250,000</td>
                              <td className="text-right p-2">$510,000</td>
                              <td className="text-right p-2 font-bold">$850,000</td>
                            </tr>
                            <tr className="border-b bg-purple-100">
                              <td className="p-2 font-bold">Total Revenue</td>
                              <td className="text-right p-2">$29,400</td>
                              <td className="text-right p-2">$151,500</td>
                              <td className="text-right p-2">$533,500</td>
                              <td className="text-right p-2">$1,158,000</td>
                              <td className="text-right p-2 font-bold text-purple-900">$1,872,400</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Marketing</td>
                              <td className="text-right p-2">$40,000</td>
                              <td className="text-right p-2">$80,000</td>
                              <td className="text-right p-2">$150,000</td>
                              <td className="text-right p-2">$200,000</td>
                              <td className="text-right p-2 font-bold">$470,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Team (Sales+Ops+Tech)</td>
                              <td className="text-right p-2">$25,000</td>
                              <td className="text-right p-2">$50,000</td>
                              <td className="text-right p-2">$120,000</td>
                              <td className="text-right p-2">$180,000</td>
                              <td className="text-right p-2 font-bold">$375,000</td>
                            </tr>
                            <tr className="border-b">
                              <td className="p-2">Tech/Infrastructure</td>
                              <td className="text-right p-2">$5,000</td>
                              <td className="text-right p-2">$8,000</td>
                              <td className="text-right p-2">$12,000</td>
                              <td className="text-right p-2">$15,000</td>
                              <td className="text-right p-2 font-bold">$40,000</td>
                            </tr>
                            <tr className="border-b bg-red-50">
                              <td className="p-2 font-bold">Total Costs</td>
                              <td className="text-right p-2">$70,000</td>
                              <td className="text-right p-2">$138,000</td>
                              <td className="text-right p-2">$282,000</td>
                              <td className="text-right p-2">$395,000</td>
                              <td className="text-right p-2 font-bold text-red-900">$885,000</td>
                            </tr>
                            <tr className="bg-yellow-50 font-bold">
                              <td className="p-2">Net Profit/Loss</td>
                              <td className="text-right p-2 text-red-600">-$40,600</td>
                              <td className="text-right p-2 text-green-600">+$13,500</td>
                              <td className="text-right p-2 text-green-600">+$251,500</td>
                              <td className="text-right p-2 text-green-600">+$763,000</td>
                              <td className="text-right p-2 font-bold text-green-600">+$987,400</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      <div className="mt-4 grid md:grid-cols-3 gap-3">
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">Break-even Month</p>
                          <p className="text-2xl font-bold text-green-600">Month 4</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">ROI (with $150K investment)</p>
                          <p className="text-2xl font-bold text-green-600">658%</p>
                        </div>
                        <div className="bg-white p-3 rounded">
                          <p className="text-xs text-gray-600">Profit Margin</p>
                          <p className="text-2xl font-bold text-green-600">53%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Unit Economics */}
              <div>
                <h3 className="text-xl font-bold mb-4">💰 Unit Economics</h3>
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-bold mb-3 text-green-900">Per Ride Economics:</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>Average Fare:</span>
                          <span className="font-semibold">$15.00</span>
                        </div>
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>Driver Earnings (85%):</span>
                          <span className="text-gray-600">-$12.75</span>
                        </div>
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>JoltCab Commission (15%):</span>
                          <span className="font-semibold text-green-600">$2.25</span>
                        </div>
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>Payment Processing (2.9% + $0.30):</span>
                          <span className="text-red-600">-$0.74</span>
                        </div>
                        <div className="flex justify-between bg-green-200 p-2 rounded font-bold">
                          <span>Net Revenue per Ride:</span>
                          <span className="text-green-900">$1.51</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-bold mb-3 text-green-900">Customer Acquisition:</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>CAC (Passenger):</span>
                          <span className="font-semibold">$8.00</span>
                        </div>
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>Avg Rides/Month:</span>
                          <span className="font-semibold">4</span>
                        </div>
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>Revenue/Passenger/Month:</span>
                          <span className="font-semibold text-green-600">$6.04</span>
                        </div>
                        <div className="flex justify-between bg-white p-2 rounded">
                          <span>Payback Period:</span>
                          <span className="font-semibold">1.3 months</span>
                        </div>
                        <div className="flex justify-between bg-green-200 p-2 rounded font-bold">
                          <span>LTV (12 months):</span>
                          <span className="text-green-900">$72.48</span>
                        </div>
                        <div className="flex justify-between bg-green-300 p-2 rounded font-bold">
                          <span>LTV:CAC Ratio:</span>
                          <span className="text-green-900">9.1x</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Funding Requirements */}
              <div>
                <h3 className="text-xl font-bold mb-4">💵 Funding Requirements & Use of Funds</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  
                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-bold text-lg mb-3 text-blue-900">Bootstrap ($50K)</h4>
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex justify-between">
                        <span>Marketing:</span>
                        <span>$25K (50%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Operations:</span>
                        <span>$10K (20%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tech:</span>
                        <span>$8K (16%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Legal/Admin:</span>
                        <span>$5K (10%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Buffer:</span>
                        <span>$2K (4%)</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 italic">
                      Conservative path, 1 city, slower growth
                    </p>
                    <Badge className="mt-2 bg-blue-500">6-8 months to profitability</Badge>
                  </div>

                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-bold text-lg mb-3 text-green-900">Seed Round ($150K)</h4>
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex justify-between">
                        <span>Marketing:</span>
                        <span>$60K (40%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Team:</span>
                        <span>$45K (30%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tech/Product:</span>
                        <span>$25K (17%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Operations:</span>
                        <span>$15K (10%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Legal/Buffer:</span>
                        <span>$5K (3%)</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 italic">
                      Moderate growth, 2 cities, native apps
                    </p>
                    <Badge className="mt-2 bg-green-500">4-5 months to profitability</Badge>
                  </div>

                  <div className="border rounded-lg p-4 bg-white">
                    <h4 className="font-bold text-lg mb-3 text-purple-900">Series A ($500K+)</h4>
                    <div className="space-y-2 text-sm mb-4">
                      <div className="flex justify-between">
                        <span>Marketing:</span>
                        <span>$200K (40%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Team:</span>
                        <span>$150K (30%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tech/Product:</span>
                        <span>$75K (15%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Expansion:</span>
                        <span>$50K (10%)</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Buffer:</span>
                        <span>$25K (5%)</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-600 italic">
                      Aggressive expansion, 5+ cities, market dominance
                    </p>
                    <Badge className="mt-2 bg-purple-500">3-4 months to profitability</Badge>
                  </div>

                </div>
              </div>

            </CardContent>
          </Card>
        </TabsContent>

        {/* More tabs here... */}
        <TabsContent value="operations">
          <Card>
            <CardHeader>
              <CardTitle>Operations Plan</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Operations content coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="roadmap">
          <Card>
            <CardHeader>
              <CardTitle>Product Roadmap</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Roadmap content coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="risks">
          <Card>
            <CardHeader>
              <CardTitle>Risks & Mitigation</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Risk analysis coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

    </div>
  );
}