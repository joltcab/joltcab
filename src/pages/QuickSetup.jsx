import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CheckCircle, Loader2, Globe, MapPin, Car, 
  DollarSign, Tag, Settings, AlertCircle, Play 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function QuickSetup() {
  const [user, setUser] = useState(null);
  const [setupProgress, setSetupProgress] = useState({});
  const [currentStep, setCurrentStep] = useState(null);

  useEffect(() => {
    loadUser();
    checkExistingData();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(userData);
    } catch (error) {
      window.location.href = '/';
    }
  };

  const checkExistingData = async () => {
    try {
      const [countries, cities, serviceTypes, priceConfigs, promoCodes] = await Promise.all([
        base44.entities.Country.filter({}),
        base44.entities.City.filter({}),
        base44.entities.ServiceType.filter({}),
        base44.entities.PriceConfiguration.filter({}),
        base44.entities.PromoCode.filter({}),
      ]);

      setSetupProgress({
        countries: countries.length > 0,
        cities: cities.length > 0,
        serviceTypes: serviceTypes.length > 0,
        priceConfigs: priceConfigs.length > 0,
        promoCodes: promoCodes.length > 0,
      });
    } catch (error) {
      console.error("Error checking data:", error);
    }
  };

  const setupMutation = useMutation({
    mutationFn: async (step) => {
      setCurrentStep(step);
      
      switch(step) {
        case 'countries':
          return await setupCountries();
        case 'cities':
          return await setupCities();
        case 'serviceTypes':
          return await setupServiceTypes();
        case 'priceConfigs':
          return await setupPriceConfigs();
        case 'promoCodes':
          return await setupPromoCodes();
        default:
          throw new Error('Unknown step');
      }
    },
    onSuccess: (data, step) => {
      setSetupProgress(prev => ({ ...prev, [step]: true }));
      setCurrentStep(null);
      checkExistingData();
    },
    onError: (error) => {
      console.error("Setup error:", error);
      setCurrentStep(null);
      alert(`Error: ${error.message}`);
    },
  });

  const setupCountries = async () => {
    const countries = [
      {
        name: "United States",
        currency: "USD",
        currency_sign: "$",
        country_code: "+1",
        business_status: true,
        bonus_to_user: 10,
        bonus_to_referral: 10,
        referral_max_usage: 5,
      },
      {
        name: "Canada",
        currency: "CAD",
        currency_sign: "C$",
        country_code: "+1",
        business_status: true,
        bonus_to_user: 10,
        bonus_to_referral: 10,
        referral_max_usage: 5,
      },
      {
        name: "Mexico",
        currency: "MXN",
        currency_sign: "$",
        country_code: "+52",
        business_status: true,
        bonus_to_user: 150,
        bonus_to_referral: 150,
        referral_max_usage: 10,
      },
    ];

    await base44.entities.Country.bulkCreate(countries);
    return countries;
  };

  const setupCities = async () => {
    // Get USA country
    const countries = await base44.entities.Country.filter({ name: "United States" });
    if (!countries[0]) throw new Error("Create countries first");

    const cities = [
      {
        name: "Atlanta",
        country_id: countries[0].id,
        city_code: "ATL",
        latitude: 33.7490,
        longitude: -84.3880,
        business_status: true,
        timezone: "America/New_York",
      },
      {
        name: "Miami",
        country_id: countries[0].id,
        city_code: "MIA",
        latitude: 25.7617,
        longitude: -80.1918,
        business_status: true,
        timezone: "America/New_York",
      },
      {
        name: "New York",
        country_id: countries[0].id,
        city_code: "NYC",
        latitude: 40.7128,
        longitude: -74.0060,
        business_status: true,
        timezone: "America/New_York",
      },
      {
        name: "Los Angeles",
        country_id: countries[0].id,
        city_code: "LAX",
        latitude: 34.0522,
        longitude: -118.2437,
        business_status: true,
        timezone: "America/Los_Angeles",
      },
    ];

    await base44.entities.City.bulkCreate(cities);
    return cities;
  };

  const setupServiceTypes = async () => {
    const serviceTypes = [
      {
        name: "JoltCab X",
        service_type: "Normal",
        business_status: true,
        default_selected: true,
        description: "Affordable rides for everyday trips",
        max_space: 4,
      },
      {
        name: "JoltCab XL",
        service_type: "Normal",
        business_status: true,
        default_selected: false,
        description: "Extra room for groups up to 6",
        max_space: 6,
      },
      {
        name: "JoltCab Black",
        service_type: "Business",
        business_status: true,
        default_selected: false,
        description: "Premium rides in luxury vehicles",
        max_space: 4,
      },
      {
        name: "JoltCab Plus",
        service_type: "Normal",
        business_status: true,
        default_selected: false,
        description: "Extra comfort and space",
        max_space: 5,
      },
    ];

    await base44.entities.ServiceType.bulkCreate(serviceTypes);
    return serviceTypes;
  };

  const setupPriceConfigs = async () => {
    const [countries, cities, serviceTypes] = await Promise.all([
      base44.entities.Country.filter({ name: "United States" }),
      base44.entities.City.filter({ name: "Atlanta" }),
      base44.entities.ServiceType.filter({}),
    ]);

    if (!countries[0] || !cities[0] || serviceTypes.length === 0) {
      throw new Error("Create countries, cities, and service types first");
    }

    const priceConfigs = serviceTypes.map(service => ({
      service_type_id: service.id,
      country_id: countries[0].id,
      city_id: cities[0].id,
      max_space: service.max_space,
      provider_profit: 85,
      min_fare: service.service_type === "Business" ? 15 : 6,
      distance_for_base_price: 0,
      base_price: service.service_type === "Business" ? 12 : 6,
      price_per_unit_distance: service.service_type === "Business" ? 2.5 : 1.75,
      price_per_unit_time: service.service_type === "Business" ? 0.40 : 0.25,
      waiting_time_start_after_minute: 5,
      price_for_waiting_time: 0.5,
      car_rental_business: false,
      cancellation_fee: service.service_type === "Business" ? 10 : 4.5,
      tax: 0,
      user_miscellaneous_fee: 0,
      user_tax: 0,
      provider_miscellaneous_fee: 0,
      provider_tax: 0,
      is_zone: false,
      is_surge_hours: false,
      business_status: true,
    }));

    await base44.entities.PriceConfiguration.bulkCreate(priceConfigs);
    return priceConfigs;
  };

  const setupPromoCodes = async () => {
    const promoCodes = [
      {
        code: "WELCOME10",
        discount_type: "percentage",
        discount_value: 10,
        max_uses: 1000,
        used_count: 0,
        valid_from: new Date().toISOString().split('T')[0],
        valid_until: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        min_trip_amount: 10,
        max_discount: 5,
        active: true,
      },
      {
        code: "FIRSTRIDE",
        discount_type: "fixed",
        discount_value: 5,
        max_uses: 500,
        used_count: 0,
        valid_from: new Date().toISOString().split('T')[0],
        valid_until: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        min_trip_amount: 15,
        active: true,
      },
      {
        code: "SAVE20",
        discount_type: "percentage",
        discount_value: 20,
        max_uses: 100,
        used_count: 0,
        valid_from: new Date().toISOString().split('T')[0],
        valid_until: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        min_trip_amount: 25,
        max_discount: 10,
        active: true,
      },
    ];

    await base44.entities.PromoCode.bulkCreate(promoCodes);
    return promoCodes;
  };

  const runFullSetup = async () => {
    const steps = ['countries', 'cities', 'serviceTypes', 'priceConfigs', 'promoCodes'];
    
    for (const step of steps) {
      if (!setupProgress[step]) {
        await setupMutation.mutateAsync(step);
        // Small delay between steps
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  };

  const setupSteps = [
    {
      id: 'countries',
      title: 'Countries',
      description: 'Setup base countries (USA, Canada, Mexico)',
      icon: Globe,
      color: 'text-blue-600 dark:text-blue-400',
    },
    {
      id: 'cities',
      title: 'Cities',
      description: 'Setup major cities (Atlanta, Miami, NYC, LA)',
      icon: MapPin,
      color: 'text-green-600 dark:text-green-400',
    },
    {
      id: 'serviceTypes',
      title: 'Service Types',
      description: 'Setup vehicle types (X, XL, Black, Plus)',
      icon: Car,
      color: 'text-purple-600 dark:text-purple-400',
    },
    {
      id: 'priceConfigs',
      title: 'Price Configurations',
      description: 'Setup pricing for all service types',
      icon: DollarSign,
      color: 'text-yellow-600',
    },
    {
      id: 'promoCodes',
      title: 'Promo Codes',
      description: 'Setup promotional codes (WELCOME10, etc.)',
      icon: Tag,
      color: 'text-red-600 dark:text-red-400',
    },
  ];

  const allComplete = Object.values(setupProgress).every(v => v);
  const completedCount = Object.values(setupProgress).filter(v => v).length;

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-brand to-brand-dark rounded-3xl p-8 text-white shadow-xl"
        >
          <h1 className="text-3xl font-bold mb-2">Quick Setup</h1>
          <p className="text-white/90">Initialize your JoltCab system with demo data</p>
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-white/20 rounded-full h-2">
                <div 
                  className="bg-card h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(completedCount / setupSteps.length) * 100}%` }}
                />
              </div>
              <span className="text-sm font-semibold">{completedCount}/{setupSteps.length}</span>
            </div>
          </div>
        </motion.div>

        {/* Status Alert */}
        {allComplete ? (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
            <AlertDescription className="text-green-900">
              <strong>Setup Complete!</strong> Your system is ready to use. You can now configure integrations in the Admin Panel.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="bg-blue-50 border-blue-200">
            <AlertCircle className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <AlertDescription className="text-blue-900">
              <strong>Welcome!</strong> Complete these steps to initialize your JoltCab system with demo data.
            </AlertDescription>
          </Alert>
        )}

        {/* Quick Setup Button */}
        {!allComplete && (
          <Button
            onClick={runFullSetup}
            disabled={setupMutation.isPending}
            size="lg"
            className="w-full h-16 bg-gradient-to-r from-brand to-brand-dark hover:from-[#0F9456] hover:to-[#15B46A] text-lg shadow-xl"
          >
            {setupMutation.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Setting Up... ({currentStep})
              </>
            ) : (
              <>
                <Play className="w-5 h-5 mr-2" />
                Run Complete Setup (One Click)
              </>
            )}
          </Button>
        )}

        {/* Setup Steps */}
        <div className="space-y-4">
          {setupSteps.map((step, index) => {
            const Icon = step.icon;
            const isComplete = setupProgress[step.id];
            const isRunning = currentStep === step.id;

            return (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className={`${isComplete ? 'border-green-200 bg-green-50/50' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          isComplete ? 'bg-green-100 dark:bg-green-500/15' : 'bg-muted'
                        }`}>
                          {isRunning ? (
                            <Loader2 className="w-6 h-6 animate-spin text-brand" />
                          ) : isComplete ? (
                            <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                          ) : (
                            <Icon className={`w-6 h-6 ${step.color}`} />
                          )}
                        </div>

                        <div>
                          <h3 className="font-bold text-foreground flex items-center gap-2">
                            {step.title}
                            {isComplete && (
                              <Badge className="bg-green-100 dark:bg-green-500/15 text-green-800">Complete</Badge>
                            )}
                          </h3>
                          <p className="text-sm text-muted-foreground">{step.description}</p>
                        </div>
                      </div>

                      {!isComplete && (
                        <Button
                          onClick={() => setupMutation.mutate(step.id)}
                          disabled={setupMutation.isPending}
                          variant="outline"
                          className="border-brand text-brand hover:bg-brand hover:text-white"
                        >
                          {isRunning ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            "Setup"
                          )}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Next Steps */}
        {allComplete && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-brand" />
                Next Steps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-brand text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  1
                </div>
                <div>
                  <p className="font-semibold text-foreground">Configure Google Maps API</p>
                  <p className="text-sm text-muted-foreground">Go to Admin Panel → Integration Settings → Maps</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-brand text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  2
                </div>
                <div>
                  <p className="font-semibold text-foreground">Setup Payment Gateway (Stripe)</p>
                  <p className="text-sm text-muted-foreground">Go to Admin Panel → Integration Settings → Payments</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-brand text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  3
                </div>
                <div>
                  <p className="font-semibold text-foreground">Invite Test Users</p>
                  <p className="text-sm text-muted-foreground">Dashboard → Data → User → Invite Users</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 bg-brand text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  4
                </div>
                <div>
                  <p className="font-semibold text-foreground">Run System Test</p>
                  <p className="text-sm text-muted-foreground">
                    <a href="/pages/SystemTest" className="text-brand hover:underline">
                      Go to System Test →
                    </a>
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <Button
                  onClick={() => window.location.href = '/pages/AdminPanel'}
                  className="w-full bg-brand hover:bg-brand-dark"
                >
                  Go to Admin Panel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}