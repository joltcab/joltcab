import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, DollarSign, Settings, MapPin } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TypeCityAssociation() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [selectedCity, setSelectedCity] = useState("all");
  const [selectedServiceType, setSelectedServiceType] = useState("all");
  const queryClient = useQueryClient();

  const { data: priceConfigs = [] } = useQuery({
    queryKey: ['priceConfigurations'],
    queryFn: () => base44.entities.PriceConfiguration.list(),
  });

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: () => base44.entities.City.list(),
  });

  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => base44.entities.ServiceType.list(),
  });

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PriceConfiguration.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['priceConfigurations'] });
      setIsDialogOpen(false);
      setEditingConfig(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PriceConfiguration.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['priceConfigurations'] });
      setIsDialogOpen(false);
      setEditingConfig(null);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      service_type_id: formData.get('service_type_id'),
      country_id: formData.get('country_id'),
      city_id: formData.get('city_id'),
      max_space: parseInt(formData.get('max_space')) || 4,
      provider_profit: parseFloat(formData.get('provider_profit')) || 85,
      min_fare: parseFloat(formData.get('min_fare')) || 1.75,
      distance_for_base_price: parseFloat(formData.get('distance_for_base_price')) || 0,
      base_price: parseFloat(formData.get('base_price')) || 6,
      price_per_unit_distance: parseFloat(formData.get('price_per_unit_distance')) || 1.75,
      price_per_unit_time: parseFloat(formData.get('price_per_unit_time')) || 0.25,
      waiting_time_start_after_minute: parseFloat(formData.get('waiting_time_start_after_minute')) || 5,
      price_for_waiting_time: parseFloat(formData.get('price_for_waiting_time')) || 0.005,
      cancellation_fee: parseFloat(formData.get('cancellation_fee')) || 4.5,
      tax: parseFloat(formData.get('tax')) || 0,
      business_status: true,
    };

    if (editingConfig) {
      updateMutation.mutate({ id: editingConfig.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredConfigs = priceConfigs.filter(config => {
    const matchesCity = selectedCity === "all" || config.city_id === selectedCity;
    const matchesServiceType = selectedServiceType === "all" || config.service_type_id === selectedServiceType;
    return matchesCity && matchesServiceType;
  });

  const getCityName = (id) => cities.find(c => c.id === id)?.name || "Unknown";
  const getServiceTypeName = (id) => serviceTypes.find(s => s.id === id)?.name || "Unknown";
  const getCountryName = (id) => countries.find(c => c.id === id)?.name || "Unknown";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Price Configuration</h2>
          <p className="text-gray-600 mt-1">Configure pricing for service types in each city</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingConfig(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Price Config
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingConfig ? 'Edit Price Configuration' : 'New Price Configuration'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label>Service Type *</Label>
                  <Select name="service_type_id" defaultValue={editingConfig?.service_type_id} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent>
                      {serviceTypes.map(type => (
                        <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Country *</Label>
                  <Select name="country_id" defaultValue={editingConfig?.country_id} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map(country => (
                        <SelectItem key={country.id} value={country.id}>{country.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>City *</Label>
                  <Select name="city_id" defaultValue={editingConfig?.city_id} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map(city => (
                        <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-4">Basic Pricing</h4>
                <div className="grid md:grid-cols-4 gap-4">
                  <div>
                    <Label>Base Price</Label>
                    <Input name="base_price" type="number" step="0.01" defaultValue={editingConfig?.base_price || 6} />
                  </div>
                  <div>
                    <Label>Min Fare</Label>
                    <Input name="min_fare" type="number" step="0.01" defaultValue={editingConfig?.min_fare || 1.75} />
                  </div>
                  <div>
                    <Label>Price per km</Label>
                    <Input name="price_per_unit_distance" type="number" step="0.01" defaultValue={editingConfig?.price_per_unit_distance || 1.75} />
                  </div>
                  <div>
                    <Label>Price per min</Label>
                    <Input name="price_per_unit_time" type="number" step="0.01" defaultValue={editingConfig?.price_per_unit_time || 0.25} />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-4">Additional Settings</h4>
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label>Provider Profit (%)</Label>
                    <Input name="provider_profit" type="number" step="0.1" defaultValue={editingConfig?.provider_profit || 85} />
                  </div>
                  <div>
                    <Label>Cancellation Fee</Label>
                    <Input name="cancellation_fee" type="number" step="0.01" defaultValue={editingConfig?.cancellation_fee || 4.5} />
                  </div>
                  <div>
                    <Label>Tax (%)</Label>
                    <Input name="tax" type="number" step="0.1" defaultValue={editingConfig?.tax || 0} />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold mb-4">Waiting Time</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Starts after (minutes)</Label>
                    <Input name="waiting_time_start_after_minute" type="number" defaultValue={editingConfig?.waiting_time_start_after_minute || 5} />
                  </div>
                  <div>
                    <Label>Price per minute</Label>
                    <Input name="price_for_waiting_time" type="number" step="0.001" defaultValue={editingConfig?.price_for_waiting_time || 0.005} />
                  </div>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Max Passengers</Label>
                    <Input name="max_space" type="number" defaultValue={editingConfig?.max_space || 4} />
                  </div>
                  <div>
                    <Label>Base Distance (km)</Label>
                    <Input name="distance_for_base_price" type="number" step="0.1" defaultValue={editingConfig?.distance_for_base_price || 0} />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingConfig ? 'Update Configuration' : 'Create Configuration'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <Select value={selectedCity} onValueChange={setSelectedCity}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {cities.map(city => (
                  <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedServiceType} onValueChange={setSelectedServiceType}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Service Types</SelectItem>
                {serviceTypes.map(type => (
                  <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Configs Grid */}
      <div className="grid gap-4">
        {filteredConfigs.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Settings className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-gray-900 mb-2">No price configurations found</p>
              <p className="text-gray-600">Create your first price configuration to get started</p>
            </CardContent>
          </Card>
        ) : (
          filteredConfigs.map(config => (
            <Card key={config.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{getServiceTypeName(config.service_type_id)}</h3>
                      <Badge variant="outline" className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {getCityName(config.city_id)}, {getCountryName(config.country_id)}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingConfig(config);
                      setIsDialogOpen(true);
                    }}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                </div>

                <div className="grid md:grid-cols-4 gap-4 text-sm">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-600 text-xs mb-1">Base Price</p>
                    <p className="text-lg font-bold text-gray-900">${config.base_price}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-600 text-xs mb-1">Min Fare</p>
                    <p className="text-lg font-bold text-gray-900">${config.min_fare}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-600 text-xs mb-1">Per km</p>
                    <p className="text-lg font-bold text-gray-900">${config.price_per_unit_distance}</p>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <p className="text-gray-600 text-xs mb-1">Per min</p>
                    <p className="text-lg font-bold text-gray-900">${config.price_per_unit_time}</p>
                  </div>
                </div>

                <div className="mt-4 flex gap-4 text-xs text-gray-600">
                  <span>🎯 Provider: {config.provider_profit}%</span>
                  <span>❌ Cancel Fee: ${config.cancellation_fee}</span>
                  <span>📊 Tax: {config.tax}%</span>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}