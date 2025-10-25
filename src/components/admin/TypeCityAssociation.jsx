
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Car, CheckCircle, XCircle, Save, Loader2 } from "lucide-react";

export default function TypeCityAssociation() {
  const [selectedCity, setSelectedCity] = useState("");
  const [associations, setAssociations] = useState({});
  const [loading, setLoading] = useState(false);
  
  const queryClient = useQueryClient();

  // Fetch data con refetch automático cada 5 segundos
  const { data: cities = [], isLoading: citiesLoading, refetch: refetchCities } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      console.log('🏙️ Fetching cities...');
      const result = await base44.entities.City.list();
      console.log('✅ Cities fetched:', result.length, result);
      return result;
    },
    refetchInterval: 5000, // Refetch cada 5 segundos
  });

  const { data: serviceTypes = [], isLoading: typesLoading } = useQuery({
    queryKey: ['service-types'],
    queryFn: async () => {
      console.log('🚗 Fetching service types...');
      const result = await base44.entities.ServiceType.list();
      console.log('✅ Service types fetched:', result.length);
      return result;
    }
  });

  const { data: priceConfigs = [], isLoading: configsLoading } = useQuery({
    queryKey: ['price-configurations'],
    queryFn: async () => {
      console.log('💰 Fetching price configs...');
      const result = await base44.entities.PriceConfiguration.list();
      console.log('✅ Price configs fetched:', result.length);
      return result;
    }
  });

  // Refetch cities cuando el componente se monta
  useEffect(() => {
    console.log('🔄 Component mounted, refetching cities...');
    refetchCities();
  }, [refetchCities]); // Add refetchCities to dependency array

  // Load associations when city changes
  useEffect(() => {
    if (selectedCity && serviceTypes.length > 0 && priceConfigs.length > 0) {
      console.log('🔄 Loading associations for city:', selectedCity);
      loadAssociations();
    }
  }, [selectedCity, priceConfigs, serviceTypes]);

  const loadAssociations = () => {
    setLoading(true);
    try {
      const cityConfigs = priceConfigs.filter(c => c.city_id === selectedCity);
      console.log('📋 Found configs for city:', cityConfigs.length);
      
      const assoc = {};
      serviceTypes.forEach(type => {
        const hasConfig = cityConfigs.some(c => c.service_type_id === type.id);
        assoc[type.id] = hasConfig;
        console.log(`  ${type.name}: ${hasConfig ? '✅' : '❌'}`);
      });
      
      setAssociations(assoc);
    } catch (error) {
      console.error('Error loading associations:', error);
    } finally {
      setLoading(false);
    }
  };

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const city = cities.find(c => c.id === selectedCity);
      if (!city) {
        throw new Error('City not found');
      }

      console.log('💾 Saving associations for city:', city.name);
      const promises = [];

      for (const [typeId, enabled] of Object.entries(associations)) {
        const existingConfig = priceConfigs.find(
          c => c.city_id === selectedCity && c.service_type_id === typeId
        );

        console.log(`  Type ${typeId}: ${enabled ? 'ENABLE' : 'DISABLE'} (exists: ${!!existingConfig})`);

        if (enabled && !existingConfig) {
          // Create new price config
          console.log('    ➕ Creating config');
          promises.push(
            base44.entities.PriceConfiguration.create({
              service_type_id: typeId,
              country_id: city.country_id,
              city_id: selectedCity,
              max_space: 4,
              provider_profit: 85,
              min_fare: 1.75,
              distance_for_base_price: 0,
              base_price: 6,
              price_per_unit_distance: 1.75,
              price_per_unit_time: 0.25,
              waiting_time_start_after_minute: 5,
              price_for_waiting_time: 0.005,
              car_rental_business: false,
              cancellation_fee: 4.5,
              business_status: true
            })
          );
        } else if (!enabled && existingConfig) {
          // Delete price config
          console.log('    ➖ Deleting config');
          promises.push(
            base44.entities.PriceConfiguration.delete(existingConfig.id)
          );
        }
      }

      console.log(`🚀 Executing ${promises.length} operations...`);
      await Promise.all(promises);
      console.log('✅ All operations completed');
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['price-configurations']);
      alert('Associations updated successfully!');
    },
    onError: (error) => {
      console.error('❌ Error saving associations:', error);
      alert(`Error: ${error.message}`);
    }
  });

  const handleToggle = (typeId) => {
    console.log('🔄 Toggling type:', typeId, 'from', associations[typeId], 'to', !associations[typeId]);
    setAssociations({
      ...associations,
      [typeId]: !associations[typeId]
    });
  };

  const handleSave = () => {
    if (!selectedCity) {
      alert('Please select a city first');
      return;
    }
    console.log('💾 Save button clicked');
    saveMutation.mutate();
  };

  const selectedCityName = cities.find(c => c.id === selectedCity)?.name || '';

  const isLoading = citiesLoading || typesLoading || configsLoading;

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
        </CardContent>
      </Card>
    );
  }

  console.log('🎨 Rendering component. Cities count:', cities.length);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#15B46A]" />
          Service Type - City Association
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* City Selector */}
        <div>
          <label className="text-sm font-medium mb-2 block">
            Select City {cities.length > 0 && `(${cities.length} available)`}
          </label>
          <Select value={selectedCity} onValueChange={(value) => {
            console.log('🏙️ City selected:', value);
            setSelectedCity(value);
          }}>
            <SelectTrigger>
              <SelectValue placeholder={cities.length === 0 ? "No cities available" : "Choose a city..."} />
            </SelectTrigger>
            <SelectContent>
              {cities.length === 0 ? (
                <div className="p-4 text-center text-gray-500">
                  <Building2 className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="font-medium">No cities available</p>
                  <p className="text-xs mt-1">Please add cities first in the Cities section</p>
                </div>
              ) : (
                cities.map(city => {
                  console.log('🏙️ Rendering city option:', city.name, city.id);
                  return (
                    <SelectItem key={city.id} value={city.id}>
                      {city.name}
                    </SelectItem>
                  );
                })
              )}
            </SelectContent>
          </Select>
          
          {/* Debug info */}
          <div className="mt-2 text-xs text-gray-500">
            <p>Cities loaded: {cities.length}</p>
            {cities.length > 0 && (
              <details className="mt-1">
                <summary className="cursor-pointer hover:text-gray-700">Show cities</summary>
                <ul className="mt-1 space-y-1">
                  {cities.map(c => (
                    <li key={c.id}>• {c.name} (ID: {c.id})</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        </div>

        {/* Service Types List */}
        {selectedCity && !loading && (
          <>
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Select which service types are available in <strong>{selectedCityName}</strong>
              </p>
              
              {serviceTypes.length === 0 ? (
                <div className="p-8 text-center text-gray-500 border-2 border-dashed rounded-lg">
                  <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <p>No service types available. Please add service types first.</p>
                </div>
              ) : (
                serviceTypes.map(type => (
                  <div
                    key={type.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Car className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium">{type.name}</p>
                        <p className="text-sm text-gray-500">{type.description || 'No description'}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {associations[type.id] ? (
                        <Badge className="bg-green-100 text-green-800">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Enabled
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-gray-500">
                          <XCircle className="w-3 h-3 mr-1" />
                          Disabled
                        </Badge>
                      )}
                      <Checkbox
                        checked={associations[type.id] || false}
                        onCheckedChange={() => handleToggle(type.id)}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>

            {serviceTypes.length > 0 && (
              <div className="flex justify-end pt-4 border-t">
                <Button
                  onClick={handleSave}
                  disabled={saveMutation.isPending}
                  className="bg-[#15B46A]"
                >
                  {saveMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Associations
                    </>
                  )}
                </Button>
              </div>
            )}
          </>
        )}

        {selectedCity && loading && (
          <div className="py-12 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
          </div>
        )}

        {!selectedCity && (
          <div className="text-center py-12 text-gray-500">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p>Select a city to manage service type associations</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
