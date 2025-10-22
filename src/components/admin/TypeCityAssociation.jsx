import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Search, DollarSign, Settings } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function TypeCityAssociation() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      service_type_id: formData.get('service_type_id'),
      country_id: formData.get('country_id'),
      city_id: formData.get('city_id'),
      max_space: parseInt(formData.get('max_space')),
      provider_profit: parseFloat(formData.get('provider_profit')),
      min_fare: parseFloat(formData.get('min_fare')),
      distance_for_base_price: parseFloat(formData.get('distance_for_base_price')),
      base_price: parseFloat(formData.get('base_price')),
      price_per_unit_distance: parseFloat(formData.get('price_per_unit_distance')),
      price_per_unit_time: parseFloat(formData.get('price_per_unit_time')),
      waiting_time_start_after_minute: parseInt(formData.get('waiting_time_start_after_minute')),
      price_for_waiting_time: parseFloat(formData.get('price_for_waiting_time')),
      car_rental_business: formData.get('car_rental_business') === 'on',
      cancellation_fee: parseFloat(formData.get('cancellation_fee')),
      tax: parseFloat(formData.get('tax')),
      user_miscellaneous_fee: parseFloat(formData.get('user_miscellaneous_fee')),
      user_tax: parseFloat(formData.get('user_tax')),
      provider_miscellaneous_fee: parseFloat(formData.get('provider_miscellaneous_fee')),
      provider_tax: parseFloat(formData.get('provider_tax')),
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
    const serviceType = serviceTypes.find(t => t.id === config.service_type_id);
    const country = countries.find(c => c.id === config.country_id);
    const city = cities.find(c => c.id === config.city_id);
    
    return (
      serviceType?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      country?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      city?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Type & City Association</h2>
          <p className="text-gray-600 mt-1">Configure pricing for each Service Type + City combination</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingConfig(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Price Configuration
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingConfig ? 'Edit Price Configuration' : 'Add New Price Configuration'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit}>
              <Tabs defaultValue="general" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="general">General</TabsTrigger>
                  <TabsTrigger value="pricing">Pricing</TabsTrigger>
                  <TabsTrigger value="fees">Fees & Taxes</TabsTrigger>
                  <TabsTrigger value="advanced">Advanced</TabsTrigger>
                </TabsList>

                {/* GENERAL TAB */}
                <TabsContent value="general" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Country *</Label>
                      <Select name="country_id" defaultValue={editingConfig?.country_id} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                        <SelectContent>
                          {countries.map((country) => (
                            <SelectItem key={country.id} value={country.id}>
                              {country.name}
                            </SelectItem>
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
                          {cities.map((city) => (
                            <SelectItem key={city.id} value={city.id}>
                              {city.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Service Type *</Label>
                      <Select name="service_type_id" defaultValue={editingConfig?.service_type_id} required>
                        <SelectTrigger>
                          <SelectValue placeholder="Select service type" />
                        </SelectTrigger>
                        <SelectContent>
                          {serviceTypes.map((type) => (
                            <SelectItem key={type.id} value={type.id}>
                              {type.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Max Space (Passengers)</Label>
                      <Input 
                        name="max_space" 
                        type="number"
                        defaultValue={editingConfig?.max_space || 4}
                        min="1"
                      />
                    </div>

                    <div>
                      <Label>Provider Profit (%)</Label>
                      <Input 
                        name="provider_profit" 
                        type="number"
                        step="0.01"
                        defaultValue={editingConfig?.provider_profit || 85}
                      />
                    </div>

                    <div>
                      <Label>Min. Fare ($)</Label>
                      <Input 
                        name="min_fare" 
                        type="number"
                        step="0.01"
                        defaultValue={editingConfig?.min_fare || 1.75}
                      />
                    </div>
                  </div>
                </TabsContent>

                {/* PRICING TAB */}
                <TabsContent value="pricing" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Distance for Base Price (km)</Label>
                      <Input 
                        name="distance_for_base_price" 
                        type="number"
                        step="0.01"
                        defaultValue={editingConfig?.distance_for_base_price || 0}
                      />
                    </div>

                    <div>
                      <Label>Base Price ($)</Label>
                      <Input 
                        name="base_price" 
                        type="number"
                        step="0.01"
                        defaultValue={editingConfig?.base_price || 6}
                      />
                    </div>

                    <div>
                      <Label>Price Per Unit Distance ($ per km)</Label>
                      <Input 
                        name="price_per_unit_distance" 
                        type="number"
                        step="0.01"
                        defaultValue={editingConfig?.price_per_unit_distance || 1.75}
                      />
                    </div>

                    <div>
                      <Label>Price Per Unit Time ($ per min)</Label>
                      <Input 
                        name="price_per_unit_time" 
                        type="number"
                        step="0.01"
                        defaultValue={editingConfig?.price_per_unit_time || 0.25}
                      />
                    </div>

                    <div>
                      <Label>Waiting Time Start After (minutes)</Label>
                      <Input 
                        name="waiting_time_start_after_minute" 
                        type="number"
                        defaultValue={editingConfig?.waiting_time_start_after_minute || 5}
                      />
                    </div>

                    <div>
                      <Label>Price For Waiting Time ($ per min)</Label>
                      <Input 
                        name="price_for_waiting_time" 
                        type="number"
                        step="0.001"
                        defaultValue={editingConfig?.price_for_waiting_time || 0.005}
                      />
                    </div>

                    <div>
                      <Label>Cancellation Fee ($)</Label>
                      <Input 
                        name="cancellation_fee" 
                        type="number"
                        step="0.01"
                        defaultValue={editingConfig?.cancellation_fee || 4.5}
                      />
                    </div>
                  </div>
                </TabsContent>

                {/* FEES & TAXES TAB */}
                <TabsContent value="fees" className="space-y-4">
                  <div className="space-y-6">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Platform Taxes</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Tax (%)</Label>
                          <Input 
                            name="tax" 
                            type="number"
                            step="0.01"
                            defaultValue={editingConfig?.tax || 0}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">User Fees</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>User Miscellaneous Fee ($)</Label>
                          <Input 
                            name="user_miscellaneous_fee" 
                            type="number"
                            step="0.01"
                            defaultValue={editingConfig?.user_miscellaneous_fee || 0}
                          />
                        </div>
                        <div>
                          <Label>User Tax (%)</Label>
                          <Input 
                            name="user_tax" 
                            type="number"
                            step="0.01"
                            defaultValue={editingConfig?.user_tax || 0}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Provider Fees</h3>
                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <Label>Provider Miscellaneous Fee ($)</Label>
                          <Input 
                            name="provider_miscellaneous_fee" 
                            type="number"
                            step="0.01"
                            defaultValue={editingConfig?.provider_miscellaneous_fee || 0}
                          />
                        </div>
                        <div>
                          <Label>Provider Tax (%)</Label>
                          <Input 
                            name="provider_tax" 
                            type="number"
                            step="0.01"
                            defaultValue={editingConfig?.provider_tax || 0}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                {/* ADVANCED TAB */}
                <TabsContent value="advanced" className="space-y-4">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Car Rental Business</p>
                        <p className="text-sm text-gray-600">Enable car rental packages</p>
                      </div>
                      <Switch name="car_rental_business" defaultChecked={editingConfig?.car_rental_business} />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Zone Pricing</p>
                        <p className="text-sm text-gray-600">Enable zone-to-zone fixed pricing</p>
                      </div>
                      <Switch name="is_zone" defaultChecked={editingConfig?.is_zone} />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Surge Hours</p>
                        <p className="text-sm text-gray-600">Enable surge pricing during peak hours</p>
                      </div>
                      <Switch name="is_surge_hours" defaultChecked={editingConfig?.is_surge_hours} />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Business Status</p>
                        <p className="text-sm text-gray-600">Enable/disable this price configuration</p>
                      </div>
                      <Switch name="business_status" defaultChecked={editingConfig?.business_status !== false} />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex gap-3 justify-end pt-6 border-t mt-6">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingConfig ? 'Update' : 'Create'} Configuration
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search by service type, country, or city..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Configurations Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Country</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Country Business</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">City</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">City Business</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Type Business</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Business</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredConfigs.map((config) => {
                  const serviceType = serviceTypes.find(t => t.id === config.service_type_id);
                  const country = countries.find(c => c.id === config.country_id);
                  const city = cities.find(c => c.id === config.city_id);
                  
                  return (
                    <tr key={config.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{country?.name || '-'}</td>
                      <td className="px-6 py-4">
                        {country?.business_status ? (
                          <Badge className="bg-green-100 text-green-800">ON</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800">OFF</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">{city?.name || '-'}</td>
                      <td className="px-6 py-4">
                        {city?.business_status ? (
                          <Badge className="bg-green-100 text-green-800">ON</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800">OFF</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900">{serviceType?.name || '-'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {serviceType?.business_status ? (
                          <Badge className="bg-green-100 text-green-800">ON</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800">OFF</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {config.business_status ? (
                          <Badge className="bg-green-100 text-green-800">ON</Badge>
                        ) : (
                          <Badge className="bg-red-100 text-red-800">OFF</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => {
                            setEditingConfig(config);
                            setIsDialogOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {filteredConfigs.length === 0 && (
              <div className="text-center py-12">
                <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No price configurations found</p>
                <Button 
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create Your First Configuration
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}