import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, DollarSign, Settings as SettingsIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TypeCityAssociation() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [filterServiceType, setFilterServiceType] = useState("all");
  const [filterCity, setFilterCity] = useState("all");
  const queryClient = useQueryClient();

  const { data: priceConfigs = [] } = useQuery({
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
      base_price: parseFloat(formData.get('base_price')) || 0,
      distance_for_base_price: parseFloat(formData.get('distance_for_base_price')) || 0,
      price_per_unit_distance: parseFloat(formData.get('price_per_unit_distance')) || 0,
      price_per_unit_time: parseFloat(formData.get('price_per_unit_time')) || 0,
      waiting_time_start_after_minute: parseFloat(formData.get('waiting_time_start_after_minute')) || 5,
      price_for_waiting_time: parseFloat(formData.get('price_for_waiting_time')) || 0,
      cancellation_fee: parseFloat(formData.get('cancellation_fee')) || 0,
      tax: parseFloat(formData.get('tax')) || 0,
      user_miscellaneous_fee: parseFloat(formData.get('user_miscellaneous_fee')) || 0,
      user_tax: parseFloat(formData.get('user_tax')) || 0,
      provider_miscellaneous_fee: parseFloat(formData.get('provider_miscellaneous_fee')) || 0,
      provider_tax: parseFloat(formData.get('provider_tax')) || 0,
      car_rental_business: formData.get('car_rental_business') === 'on',
      is_zone: formData.get('is_zone') === 'on',
      is_surge_hours: formData.get('is_surge_hours') === 'on',
      business_status: formData.get('business_status') === 'on',
    };

    if (editingConfig) {
      updateMutation.mutate({ id: editingConfig.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredConfigs = priceConfigs.filter(config => {
    const matchesService = filterServiceType === "all" || config.service_type_id === filterServiceType;
    const matchesCity = filterCity === "all" || config.city_id === filterCity;
    return matchesService && matchesCity;
  });

  const getServiceTypeName = (id) => serviceTypes.find(s => s.id === id)?.name || "Unknown";
  const getCityName = (id) => cities.find(c => c.id === id)?.name || "Unknown";
  const getCountryName = (id) => countries.find(c => c.id === id)?.name || "Unknown";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Price Configuration</h2>
          <p className="text-gray-600 mt-1">Configure pricing for each service type in each city</p>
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
              <DialogTitle>{editingConfig ? 'Edit Price Configuration' : 'Create New Price Configuration'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 pt-4">
              <Tabs defaultValue="basic">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Basic</TabsTrigger>
                  <TabsTrigger value="pricing">Pricing</TabsTrigger>
                  <TabsTrigger value="fees">Fees & Tax</TabsTrigger>
                  <TabsTrigger value="features">Features</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Service Type *</Label>
                      <Select name="service_type_id" defaultValue={editingConfig?.service_type_id} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select service type" />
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

                    <div>
                      <Label>Max Passengers</Label>
                      <Input name="max_space" type="number" defaultValue={editingConfig?.max_space || 4} />
                    </div>

                    <div>
                      <Label>Driver Profit (%)</Label>
                      <Input name="provider_profit" type="number" step="0.01" defaultValue={editingConfig?.provider_profit || 85} />
                      <p className="text-xs text-gray-500 mt-1">How much the driver keeps (rest goes to platform)</p>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="pricing" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Minimum Fare</Label>
                      <Input name="min_fare" type="number" step="0.01" defaultValue={editingConfig?.min_fare || 0} />
                    </div>

                    <div>
                      <Label>Base Price</Label>
                      <Input name="base_price" type="number" step="0.01" defaultValue={editingConfig?.base_price || 0} />
                    </div>

                    <div>
                      <Label>Distance Included in Base (km)</Label>
                      <Input name="distance_for_base_price" type="number" step="0.01" defaultValue={editingConfig?.distance_for_base_price || 0} />
                    </div>

                    <div>
                      <Label>Price per km</Label>
                      <Input name="price_per_unit_distance" type="number" step="0.01" defaultValue={editingConfig?.price_per_unit_distance || 0} />
                    </div>

                    <div>
                      <Label>Price per Minute</Label>
                      <Input name="price_per_unit_time" type="number" step="0.01" defaultValue={editingConfig?.price_per_unit_time || 0} />
                    </div>

                    <div>
                      <Label>Waiting Time Starts After (min)</Label>
                      <Input name="waiting_time_start_after_minute" type="number" defaultValue={editingConfig?.waiting_time_start_after_minute || 5} />
                    </div>

                    <div>
                      <Label>Price per Minute Waiting</Label>
                      <Input name="price_for_waiting_time" type="number" step="0.01" defaultValue={editingConfig?.price_for_waiting_time || 0} />
                    </div>

                    <div>
                      <Label>Cancellation Fee</Label>
                      <Input name="cancellation_fee" type="number" step="0.01" defaultValue={editingConfig?.cancellation_fee || 0} />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="fees" className="space-y-4">
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-3">Platform Fees</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Tax (%)</Label>
                          <Input name="tax" type="number" step="0.01" defaultValue={editingConfig?.tax || 0} />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-green-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-3">User Charges</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>User Miscellaneous Fee</Label>
                          <Input name="user_miscellaneous_fee" type="number" step="0.01" defaultValue={editingConfig?.user_miscellaneous_fee || 0} />
                        </div>
                        <div>
                          <Label>User Tax (%)</Label>
                          <Input name="user_tax" type="number" step="0.01" defaultValue={editingConfig?.user_tax || 0} />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-orange-50 rounded-lg">
                      <h4 className="font-semibold text-gray-900 mb-3">Driver Charges</h4>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Driver Miscellaneous Fee</Label>
                          <Input name="provider_miscellaneous_fee" type="number" step="0.01" defaultValue={editingConfig?.provider_miscellaneous_fee || 0} />
                        </div>
                        <div>
                          <Label>Driver Tax (%)</Label>
                          <Input name="provider_tax" type="number" step="0.01" defaultValue={editingConfig?.provider_tax || 0} />
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="features" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Car Rental</p>
                        <p className="text-sm text-gray-600">Enable hourly/daily rentals</p>
                      </div>
                      <Switch name="car_rental_business" defaultChecked={editingConfig?.car_rental_business ?? false} />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Zone Pricing</p>
                        <p className="text-sm text-gray-600">Use fixed zone-to-zone pricing</p>
                      </div>
                      <Switch name="is_zone" defaultChecked={editingConfig?.is_zone ?? false} />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Surge Pricing</p>
                        <p className="text-sm text-gray-600">Enable surge hours multiplier</p>
                      </div>
                      <Switch name="is_surge_hours" defaultChecked={editingConfig?.is_surge_hours ?? false} />
                    </div>

                    <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Business Status</p>
                        <p className="text-sm text-gray-600">Is this configuration active?</p>
                      </div>
                      <Switch name="business_status" defaultChecked={editingConfig?.business_status ?? true} />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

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
            <Select value={filterServiceType} onValueChange={setFilterServiceType}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Filter by service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Service Types</SelectItem>
                {serviceTypes.map(type => (
                  <SelectItem key={type.id} value={type.id}>{type.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterCity} onValueChange={setFilterCity}>
              <SelectTrigger className="w-64">
                <SelectValue placeholder="Filter by city" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Cities</SelectItem>
                {cities.map(city => (
                  <SelectItem key={city.id} value={city.id}>{city.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Configurations List */}
      <Card>
        <CardContent className="p-6">
          {filteredConfigs.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <SettingsIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold mb-2">No price configurations</p>
              <p className="text-sm">Create your first price configuration to start accepting rides</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredConfigs.map((config) => (
                <div
                  key={config.id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-[#15B46A] hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-lg">
                        {getServiceTypeName(config.service_type_id)} in {getCityName(config.city_id)}
                      </h3>
                      <p className="text-sm text-gray-600">{getCountryName(config.country_id)}</p>
                    </div>
                    <Badge className={config.business_status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                      {config.business_status ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm mb-4">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <p className="text-gray-600 text-xs">Base Price</p>
                      <p className="font-bold text-blue-900">${config.base_price?.toFixed(2)}</p>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <p className="text-gray-600 text-xs">Per km</p>
                      <p className="font-bold text-green-900">${config.price_per_unit_distance?.toFixed(2)}</p>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <p className="text-gray-600 text-xs">Per Minute</p>
                      <p className="font-bold text-purple-900">${config.price_per_unit_time?.toFixed(2)}</p>
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <p className="text-gray-600 text-xs">Min Fare</p>
                      <p className="font-bold text-orange-900">${config.min_fare?.toFixed(2)}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {config.is_zone && <Badge className="bg-blue-100 text-blue-800">Zone Pricing</Badge>}
                    {config.is_surge_hours && <Badge className="bg-red-100 text-red-800">Surge Hours</Badge>}
                    {config.car_rental_business && <Badge className="bg-purple-100 text-purple-800">Car Rental</Badge>}
                    <Badge className="bg-gray-100 text-gray-800">{config.max_space} seats</Badge>
                    <Badge className="bg-green-100 text-green-800">Driver gets {config.provider_profit}%</Badge>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setEditingConfig(config);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => {
                        if (confirm('Delete this price configuration?')) {
                          deleteMutation.mutate(config.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}