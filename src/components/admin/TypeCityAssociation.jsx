import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Settings, Search, Loader2, DollarSign } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";

export default function TypeCityAssociation() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [filterCountry, setFilterCountry] = useState("all");
  const [filterCity, setFilterCity] = useState("all");
  const queryClient = useQueryClient();

  const { data: priceConfigs = [], isLoading } = useQuery({
    queryKey: ['priceConfigurations'],
    queryFn: () => base44.entities.PriceConfiguration.list('-created_date'),
  });

  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => base44.entities.ServiceType.list(),
  });

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: () => base44.entities.City.list(),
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

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PriceConfiguration.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['priceConfigurations'] });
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
      min_fare: parseFloat(formData.get('min_fare')) || 0,
      distance_for_base_price: parseFloat(formData.get('distance_for_base_price')) || 0,
      base_price: parseFloat(formData.get('base_price')) || 0,
      price_per_unit_distance: parseFloat(formData.get('price_per_unit_distance')) || 0,
      price_per_unit_time: parseFloat(formData.get('price_per_unit_time')) || 0,
      waiting_time_start_after_minute: parseInt(formData.get('waiting_time_start_after_minute')) || 5,
      price_for_waiting_time: parseFloat(formData.get('price_for_waiting_time')) || 0,
      cancellation_fee: parseFloat(formData.get('cancellation_fee')) || 0,
      tax: parseFloat(formData.get('tax')) || 0,
      business_status: formData.get('business_status') === 'on',
      is_zone: formData.get('is_zone') === 'on',
      is_surge_hours: formData.get('is_surge_hours') === 'on',
      car_rental_business: formData.get('car_rental_business') === 'on',
    };

    if (editingConfig) {
      updateMutation.mutate({ id: editingConfig.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredConfigs = priceConfigs.filter(config => {
    const matchesCountry = filterCountry === "all" || config.country_id === filterCountry;
    const matchesCity = filterCity === "all" || config.city_id === filterCity;
    return matchesCountry && matchesCity;
  });

  const getServiceTypeName = (id) => serviceTypes.find(s => s.id === id)?.name || "Unknown";
  const getCountryName = (id) => countries.find(c => c.id === id)?.name || "Unknown";
  const getCityName = (id) => cities.find(c => c.id === id)?.name || "Unknown";

  const filteredCities = cities.filter(city => 
    filterCountry === "all" || city.country_id === filterCountry
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Type & City Configuration</h2>
          <p className="text-gray-600 mt-1">Configure pricing for service types in different cities</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingConfig(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Configuration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingConfig ? 'Edit Configuration' : 'Add New Configuration'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="w-full">
                  <TabsTrigger value="basic" className="flex-1">Basic Settings</TabsTrigger>
                  <TabsTrigger value="pricing" className="flex-1">Pricing</TabsTrigger>
                  <TabsTrigger value="advanced" className="flex-1">Advanced</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <div>
                      <Label>Service Type *</Label>
                      <Select name="service_type_id" defaultValue={editingConfig?.service_type_id} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select service type" />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceTypes.map(s => (
                            <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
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
                          {countries.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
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
                          {cities.map(c => (
                            <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Max Passengers</Label>
                      <Input
                        type="number"
                        name="max_space"
                        defaultValue={editingConfig?.max_space || 4}
                        min="1"
                      />
                    </div>

                    <div>
                      <Label>Provider Profit (%)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="provider_profit"
                        defaultValue={editingConfig?.provider_profit || 85}
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="pricing" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Minimum Fare</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="min_fare"
                        defaultValue={editingConfig?.min_fare || 0}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Base Price</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="base_price"
                        defaultValue={editingConfig?.base_price || 0}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Distance for Base Price (km)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="distance_for_base_price"
                        defaultValue={editingConfig?.distance_for_base_price || 0}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Price per km</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="price_per_unit_distance"
                        defaultValue={editingConfig?.price_per_unit_distance || 0}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Price per minute</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="price_per_unit_time"
                        defaultValue={editingConfig?.price_per_unit_time || 0}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Waiting time starts after (min)</Label>
                      <Input
                        type="number"
                        name="waiting_time_start_after_minute"
                        defaultValue={editingConfig?.waiting_time_start_after_minute || 5}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Price for waiting time (per min)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="price_for_waiting_time"
                        defaultValue={editingConfig?.price_for_waiting_time || 0}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Cancellation Fee</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="cancellation_fee"
                        defaultValue={editingConfig?.cancellation_fee || 0}
                        min="0"
                      />
                    </div>

                    <div>
                      <Label>Tax (%)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        name="tax"
                        defaultValue={editingConfig?.tax || 0}
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="advanced" className="space-y-4">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Business Active</p>
                        <p className="text-sm text-gray-600">Enable this configuration</p>
                      </div>
                      <Switch
                        name="business_status"
                        defaultChecked={editingConfig?.business_status !== false}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Zone Pricing</p>
                        <p className="text-sm text-gray-600">Use zone-based pricing</p>
                      </div>
                      <Switch
                        name="is_zone"
                        defaultChecked={editingConfig?.is_zone === true}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Surge Hours</p>
                        <p className="text-sm text-gray-600">Enable surge pricing during peak hours</p>
                      </div>
                      <Switch
                        name="is_surge_hours"
                        defaultChecked={editingConfig?.is_surge_hours === true}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Car Rental Business</p>
                        <p className="text-sm text-gray-600">Enable hourly/daily rentals</p>
                      </div>
                      <Switch
                        name="car_rental_business"
                        defaultChecked={editingConfig?.car_rental_business === true}
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-3 pt-4 border-t">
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
            <Select value={filterCountry} onValueChange={setFilterCountry}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Countries</SelectItem>
                {countries.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterCity} onValueChange={setFilterCity}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by city" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {filteredCities.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Configurations Grid */}
      <div className="grid lg:grid-cols-2 gap-4">
        {filteredConfigs.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <Settings className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-gray-900 mb-2">No configurations found</p>
              <p className="text-gray-600">Add pricing configurations for service types in cities</p>
            </CardContent>
          </Card>
        ) : (
          filteredConfigs.map(config => (
            <Card key={config.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{getServiceTypeName(config.service_type_id)}</CardTitle>
                    <p className="text-sm text-gray-600">{getCityName(config.city_id)}, {getCountryName(config.country_id)}</p>
                  </div>
                  <Badge className={config.business_status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                    {config.business_status ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Base Price</p>
                    <p className="font-semibold text-gray-900">${config.base_price}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Min Fare</p>
                    <p className="font-semibold text-gray-900">${config.min_fare}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Price/km</p>
                    <p className="font-semibold text-gray-900">${config.price_per_unit_distance}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Price/min</p>
                    <p className="font-semibold text-gray-900">${config.price_per_unit_time}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Badge variant="outline">{config.max_space} passengers</Badge>
                  {config.is_zone && <Badge variant="outline">Zone Pricing</Badge>}
                  {config.is_surge_hours && <Badge variant="outline">Surge Hours</Badge>}
                  {config.car_rental_business && <Badge variant="outline">Car Rental</Badge>}
                </div>

                <div className="flex gap-2 pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setEditingConfig(config);
                      setIsDialogOpen(true);
                    }}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => {
                      if (confirm('Delete this configuration?')) {
                        deleteMutation.mutate(config.id);
                      }
                    }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}