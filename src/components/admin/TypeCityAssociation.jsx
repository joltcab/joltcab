import React, { useState } from "react";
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
import { Building2, Car, CheckCircle, XCircle, Save } from "lucide-react";
import { toast } from "react-hot-toast";

export default function TypeCityAssociation() {
  const [selectedCity, setSelectedCity] = useState("");
  const [associations, setAssociations] = useState({});
  
  const queryClient = useQueryClient();

  // Fetch data
  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: () => base44.entities.City.list()
  });

  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['service-types'],
    queryFn: () => base44.entities.ServiceType.list()
  });

  const { data: priceConfigs = [] } = useQuery({
    queryKey: ['price-configurations'],
    queryFn: () => base44.entities.PriceConfiguration.list()
  });

  // Load associations when city changes
  React.useEffect(() => {
    if (selectedCity) {
      const cityConfigs = priceConfigs.filter(c => c.city_id === selectedCity);
      const assoc = {};
      serviceTypes.forEach(type => {
        assoc[type.id] = cityConfigs.some(c => c.service_type_id === type.id);
      });
      setAssociations(assoc);
    }
  }, [selectedCity, priceConfigs, serviceTypes]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const city = cities.find(c => c.id === selectedCity);
      const promises = [];

      for (const [typeId, enabled] of Object.entries(associations)) {
        const existingConfig = priceConfigs.find(
          c => c.city_id === selectedCity && c.service_type_id === typeId
        );

        if (enabled && !existingConfig) {
          // Create new price config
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
          promises.push(
            base44.entities.PriceConfiguration.delete(existingConfig.id)
          );
        }
      }

      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['price-configurations']);
      toast.success('Associations updated!');
    },
    onError: (error) => {
      toast.error(`Error: ${error.message}`);
    }
  });

  const handleToggle = (typeId) => {
    setAssociations({
      ...associations,
      [typeId]: !associations[typeId]
    });
  };

  const handleSave = () => {
    if (!selectedCity) {
      toast.error('Please select a city');
      return;
    }
    saveMutation.mutate();
  };

  const selectedCityName = cities.find(c => c.id === selectedCity)?.name || '';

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
          <label className="text-sm font-medium mb-2 block">Select City</label>
          <Select value={selectedCity} onValueChange={setSelectedCity}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a city..." />
            </SelectTrigger>
            <SelectContent>
              {cities.map(city => (
                <SelectItem key={city.id} value={city.id}>
                  {city.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Service Types List */}
        {selectedCity && (
          <>
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                Select which service types are available in <strong>{selectedCityName}</strong>
              </p>
              
              {serviceTypes.map(type => (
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
              ))}
            </div>

            <div className="flex justify-end pt-4 border-t">
              <Button
                onClick={handleSave}
                disabled={saveMutation.isPending}
                className="bg-[#15B46A]"
              >
                <Save className="w-4 h-4 mr-2" />
                {saveMutation.isPending ? 'Saving...' : 'Save Associations'}
              </Button>
            </div>
          </>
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