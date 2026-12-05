import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2, AlertCircle } from "lucide-react";

export default function TestAdmin() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  const insertTestData = async () => {
    setLoading(true);
    setResults([]);
    setError(null);

    try {
      // 1. Get countries first
      addResult("Obteniendo países...", "loading");
      const countries = await base44.entities.Country.list();
      const usa = countries.find(c => c.name === "United States");
      const spain = countries.find(c => c.name === "España");
      const mexico = countries.find(c => c.name === "México");
      
      if (!usa || !spain || !mexico) {
        throw new Error("Países no encontrados. Asegúrate de que los países estén creados.");
      }
      addResult(`✓ Países encontrados: USA, España, México`, "success");

      // 2. Insert Cities
      addResult("Insertando ciudades...", "loading");
      const cities = await Promise.all([
        base44.entities.City.create({
          name: "Atlanta",
          country_id: usa.id,
          city_code: "ATL",
          latitude: 33.7490,
          longitude: -84.3880,
          timezone: "America/New_York",
          business_status: true
        }),
        base44.entities.City.create({
          name: "New York",
          country_id: usa.id,
          city_code: "NYC",
          latitude: 40.7128,
          longitude: -74.0060,
          timezone: "America/New_York",
          business_status: true
        }),
        base44.entities.City.create({
          name: "Los Angeles",
          country_id: usa.id,
          city_code: "LAX",
          latitude: 34.0522,
          longitude: -118.2437,
          timezone: "America/Los_Angeles",
          business_status: true
        }),
        base44.entities.City.create({
          name: "Madrid",
          country_id: spain.id,
          city_code: "MAD",
          latitude: 40.4168,
          longitude: -3.7038,
          timezone: "Europe/Madrid",
          business_status: true
        }),
        base44.entities.City.create({
          name: "Ciudad de México",
          country_id: mexico.id,
          city_code: "MEX",
          latitude: 19.4326,
          longitude: -99.1332,
          timezone: "America/Mexico_City",
          business_status: true
        })
      ]);
      addResult(`✓ ${cities.length} ciudades creadas`, "success");

      // 3. Insert Service Types
      addResult("Creando tipos de servicio...", "loading");
      const serviceTypes = await Promise.all([
        base44.entities.ServiceType.create({
          name: "JoltCab X",
          service_type: "Normal",
          description: "Affordable everyday rides",
          max_space: 4,
          business_status: true,
          default_selected: true
        }),
        base44.entities.ServiceType.create({
          name: "JoltCab XL",
          service_type: "Normal",
          description: "Extra space for groups",
          max_space: 6,
          business_status: true,
          default_selected: false
        }),
        base44.entities.ServiceType.create({
          name: "JoltCab Premium",
          service_type: "Business",
          description: "Luxury rides with professional drivers",
          max_space: 4,
          business_status: true,
          default_selected: false
        })
      ]);
      addResult(`✓ ${serviceTypes.length} tipos de servicio creados`, "success");

      // 4. Insert Price Configurations
      addResult("Configurando precios...", "loading");
      const atlanta = cities[0];
      const joltcabX = serviceTypes[0];
      
      const priceConfig = await base44.entities.PriceConfiguration.create({
        service_type_id: joltcabX.id,
        country_id: usa.id,
        city_id: atlanta.id,
        max_space: 4,
        provider_profit: 85,
        min_fare: 5.00,
        distance_for_base_price: 2,
        base_price: 8.00,
        price_per_unit_distance: 1.50,
        price_per_unit_time: 0.25,
        waiting_time_start_after_minute: 5,
        price_for_waiting_time: 0.50,
        cancellation_fee: 5.00,
        tax: 8,
        business_status: true,
        is_zone: false,
        is_surge_hours: false,
        car_rental_business: false
      });
      addResult(`✓ Configuración de precio creada para Atlanta`, "success");

      // 5. Insert Promo Codes
      addResult("Creando códigos promocionales...", "loading");
      const promos = await Promise.all([
        base44.entities.PromoCode.create({
          code: "WELCOME50",
          discount_type: "percentage",
          discount_value: 50,
          max_uses: 100,
          used_count: 0,
          valid_from: "2024-01-01",
          valid_until: "2024-12-31",
          min_trip_amount: 10,
          max_discount: 15,
          active: true
        }),
        base44.entities.PromoCode.create({
          code: "SAVE10",
          discount_type: "fixed",
          discount_value: 10,
          max_uses: 50,
          used_count: 0,
          valid_from: "2024-01-01",
          valid_until: "2024-12-31",
          min_trip_amount: 20,
          active: true
        })
      ]);
      addResult(`✓ ${promos.length} códigos promocionales creados`, "success");

      // 6. Insert System Configuration
      addResult("Configurando sistema...", "loading");
      await Promise.all([
        base44.entities.SystemConfiguration.create({
          config_key: "appName",
          config_value: "JoltCab",
          config_category: "general"
        }),
        base44.entities.SystemConfiguration.create({
          config_key: "adminEmail",
          config_value: "admin@joltcab.net",
          config_category: "general"
        }),
        base44.entities.SystemConfiguration.create({
          config_key: "defaultSearchRadius",
          config_value: "10",
          config_category: "general"
        }),
        base44.entities.SystemConfiguration.create({
          config_key: "default_country_id",
          config_value: usa.id,
          config_category: "regional"
        }),
        base44.entities.SystemConfiguration.create({
          config_key: "default_city_id",
          config_value: atlanta.id,
          config_category: "regional"
        })
      ]);
      addResult(`✓ Configuración del sistema completada`, "success");

      addResult("🎉 ¡TODOS LOS DATOS DE PRUEBA INSERTADOS EXITOSAMENTE!", "success");
      
    } catch (err) {
      console.error("Error:", err);
      setError(err.message);
      addResult(`❌ Error: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  const addResult = (message, type) => {
    setResults(prev => [...prev, { message, type, timestamp: Date.now() }]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="text-3xl font-bold text-center">
              🧪 Prueba del Sistema JoltCab
            </CardTitle>
            <p className="text-center text-muted-foreground mt-2">
              Inserta datos de prueba para verificar que todo funciona correctamente
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="text-center">
              <Button
                onClick={insertTestData}
                disabled={loading}
                size="lg"
                className="bg-brand hover:bg-brand-dark text-white px-8 py-6 text-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Insertando datos...
                  </>
                ) : (
                  <>
                    Insertar Datos de Prueba
                  </>
                )}
              </Button>
            </div>

            {results.length > 0 && (
              <div className="bg-gray-900 rounded-xl p-6 space-y-2 max-h-96 overflow-y-auto">
                {results.map((result, idx) => (
                  <div
                    key={idx}
                    className={`flex items-start gap-3 text-sm font-mono ${
                      result.type === 'success' 
                        ? 'text-green-400' 
                        : result.type === 'error'
                        ? 'text-red-400'
                        : 'text-blue-400'
                    }`}
                  >
                    {result.type === 'success' && <CheckCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                    {result.type === 'loading' && <Loader2 className="w-4 h-4 mt-0.5 flex-shrink-0 animate-spin" />}
                    {result.type === 'error' && <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />}
                    <span>{result.message}</span>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <p className="text-red-800 font-semibold">Error:</p>
                <p className="text-red-600 dark:text-red-400 text-sm mt-1">{error}</p>
              </div>
            )}

            <div className="border-t pt-6">
              <h3 className="font-semibold text-foreground mb-3">Próximos pasos:</h3>
              <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                <li>Los datos de prueba serán insertados en el sistema</li>
                <li>Ve al Admin Panel para verificar que todo esté correcto</li>
                <li>Revisa las secciones: Países, Ciudades, Tipos de Servicio, etc.</li>
                <li>Prueba crear un viaje como usuario</li>
              </ol>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}