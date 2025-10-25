import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Trash2, Loader2, Save } from "lucide-react";
import { motion } from "framer-motion";

export default function PriceConfigurationForm() {
  const [selectedCountry, setSelectedCountry] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedServiceType, setSelectedServiceType] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    provider_profit: 85,
    min_fare: 1.75,
    base_price_distance: 0,
    base_price: 6,
    price_per_unit_distance: 1.75,
    price_per_unit_time: 0.25,
    waiting_time_start_after_minute: 5,
    price_for_waiting_time: 0.005,
    max_space: 4,
    is_car_rental_business: false,
    business_status: true,
    cancellation_fee: 4.5,
    tax: 0,
    user_miscellaneous_fee: 0,
    user_tax: 0,
    provider_miscellaneous_fee: 0,
    provider_tax: 0,
    is_zone: false,
    is_surge_hours: false,
    surge_times: []
  });

  const [surgeHours, setSurgeHours] = useState([
    { day: 0, dayName: 'Sun', is_surge: false, times: [] },
    { day: 1, dayName: 'Mon', is_surge: false, times: [] },
    { day: 2, dayName: 'Tue', is_surge: false, times: [] },
    { day: 3, dayName: 'Wed', is_surge: false, times: [] },
    { day: 4, dayName: 'Thu', is_surge: false, times: [] },
    { day: 5, dayName: 'Fri', is_surge: false, times: [] },
    { day: 6, dayName: 'Sat', is_surge: false, times: [] },
  ]);

  const [currentDay, setCurrentDay] = useState(0);
  const [newSurge, setNewSurge] = useState({
    start_time: '',
    end_time: '',
    multiplier: 1.5
  });

  const queryClient = useQueryClient();

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  const { data: cities = [] } = useQuery({
    queryKey: ['cities', selectedCountry],
    queryFn: () => base44.entities.City.filter({ country_id: selectedCountry }),
    enabled: !!selectedCountry,
  });

  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => base44.entities.ServiceType.list(),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.PriceConfiguration.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['price-configurations'] });
      alert('Price configuration created successfully!');
      resetForm();
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedCountry || !selectedCity || !selectedServiceType) {
      alert('Please select Country, City, and Service Type');
      return;
    }

    const dataToSubmit = {
      ...formData,
      service_type_id: selectedServiceType,
      country_id: selectedCountry,
      city_id: selectedCity,
      surge_times: surgeHours
        .filter(day => day.is_surge && day.times.length > 0)
        .map(day => ({
          day: day.dayName,
          times: day.times
        }))
    };

    console.log('Submitting:', dataToSubmit);
    createMutation.mutate(dataToSubmit);
  };

  const handleAddSurgeTime = () => {
    if (!newSurge.start_time || !newSurge.end_time || !newSurge.multiplier) {
      alert('Please fill all surge time fields');
      return;
    }

    const updatedSurgeHours = [...surgeHours];
    updatedSurgeHours[currentDay].times.push({ ...newSurge });
    setSurgeHours(updatedSurgeHours);
    
    setNewSurge({ start_time: '', end_time: '', multiplier: 1.5 });
  };

  const handleRemoveSurgeTime = (dayIndex, timeIndex) => {
    const updatedSurgeHours = [...surgeHours];
    updatedSurgeHours[dayIndex].times.splice(timeIndex, 1);
    setSurgeHours(updatedSurgeHours);
  };

  const toggleDaySurge = (dayIndex) => {
    const updatedSurgeHours = [...surgeHours];
    updatedSurgeHours[dayIndex].is_surge = !updatedSurgeHours[dayIndex].is_surge;
    setSurgeHours(updatedSurgeHours);
  };

  const resetForm = () => {
    setSelectedCountry("");
    setSelectedCity("");
    setSelectedServiceType("");
    setFormData({
      provider_profit: 85,
      min_fare: 1.75,
      base_price_distance: 0,
      base_price: 6,
      price_per_unit_distance: 1.75,
      price_per_unit_time: 0.25,
      waiting_time_start_after_minute: 5,
      price_for_waiting_time: 0.005,
      max_space: 4,
      is_car_rental_business: false,
      business_status: true,
      cancellation_fee: 4.5,
      tax: 0,
      user_miscellaneous_fee: 0,
      user_tax: 0,
      provider_miscellaneous_fee: 0,
      provider_tax: 0,
      is_zone: false,
      is_surge_hours: false,
      surge_times: []
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Price Configuration</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic Setup</TabsTrigger>
              <TabsTrigger value="pricing">Pricing Details</TabsTrigger>
              <TabsTrigger value="surge">Surge Hours</TabsTrigger>
            </TabsList>

            {/* BASIC SETUP TAB */}
            <TabsContent value="basic" className="space-y-6">
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <Label>Country *</Label>
                  <Select value={selectedCountry} onValueChange={setSelectedCountry}>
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
                  <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedCountry}>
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
                  <Label>Service Type *</Label>
                  <Select value={selectedServiceType} onValueChange={setSelectedServiceType}>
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
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Max Space (Passengers)</Label>
                  <Input
                    type="number"
                    value={formData.max_space}
                    onChange={(e) => setFormData({...formData, max_space: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <Label>Provider Profit (%)</Label>
                  <Input
                    type="number"
                    value={formData.provider_profit}
                    onChange={(e) => setFormData({...formData, provider_profit: parseFloat(e.target.value)})}
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <Label>Car Rental Business</Label>
                  <Switch
                    checked={formData.is_car_rental_business}
                    onCheckedChange={(v) => setFormData({...formData, is_car_rental_business: v})}
                  />
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <Label>Business Status</Label>
                  <Switch
                    checked={formData.business_status}
                    onCheckedChange={(v) => setFormData({...formData, business_status: v})}
                  />
                </div>
              </div>
            </TabsContent>

            {/* PRICING DETAILS TAB */}
            <TabsContent value="pricing" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Column 1 */}
                <div className="space-y-4">
                  <div>
                    <Label>Min Fare</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.min_fare}
                      onChange={(e) => setFormData({...formData, min_fare: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Distance for Base Price (km)</Label>
                    <Input
                      type="number"
                      value={formData.base_price_distance}
                      onChange={(e) => setFormData({...formData, base_price_distance: parseInt(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Base Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.base_price}
                      onChange={(e) => setFormData({...formData, base_price: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Price Per Unit Distance</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price_per_unit_distance}
                      onChange={(e) => setFormData({...formData, price_per_unit_distance: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Price Per Unit Time (min)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.price_per_unit_time}
                      onChange={(e) => setFormData({...formData, price_per_unit_time: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Waiting Time Start After (min)</Label>
                    <Input
                      type="number"
                      value={formData.waiting_time_start_after_minute}
                      onChange={(e) => setFormData({...formData, waiting_time_start_after_minute: parseInt(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Price For Waiting Time</Label>
                    <Input
                      type="number"
                      step="0.001"
                      value={formData.price_for_waiting_time}
                      onChange={(e) => setFormData({...formData, price_for_waiting_time: parseFloat(e.target.value)})}
                    />
                  </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-4">
                  <div>
                    <Label>Cancellation Fee</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.cancellation_fee}
                      onChange={(e) => setFormData({...formData, cancellation_fee: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Tax (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.tax}
                      onChange={(e) => setFormData({...formData, tax: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>User Miscellaneous Fee</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.user_miscellaneous_fee}
                      onChange={(e) => setFormData({...formData, user_miscellaneous_fee: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>User Tax (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.user_tax}
                      onChange={(e) => setFormData({...formData, user_tax: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Provider Miscellaneous Fee</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.provider_miscellaneous_fee}
                      onChange={(e) => setFormData({...formData, provider_miscellaneous_fee: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div>
                    <Label>Provider Tax (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={formData.provider_tax}
                      onChange={(e) => setFormData({...formData, provider_tax: parseFloat(e.target.value)})}
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <Label>Is Zone Pricing</Label>
                    <Switch
                      checked={formData.is_zone}
                      onCheckedChange={(v) => setFormData({...formData, is_zone: v})}
                    />
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* SURGE HOURS TAB */}
            <TabsContent value="surge" className="space-y-6">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg mb-4">
                <Label>Enable Surge Hours</Label>
                <Switch
                  checked={formData.is_surge_hours}
                  onCheckedChange={(v) => setFormData({...formData, is_surge_hours: v})}
                />
              </div>

              {formData.is_surge_hours && (
                <div>
                  <Tabs value={currentDay.toString()} onValueChange={(v) => setCurrentDay(parseInt(v))}>
                    <TabsList className="grid grid-cols-7">
                      {surgeHours.map((day, idx) => (
                        <TabsTrigger key={idx} value={idx.toString()}>
                          {day.dayName}
                        </TabsTrigger>
                      ))}
                    </TabsList>

                    {surgeHours.map((day, dayIdx) => (
                      <TabsContent key={dayIdx} value={dayIdx.toString()} className="space-y-4">
                        <div className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                          <Switch
                            checked={day.is_surge}
                            onCheckedChange={() => toggleDaySurge(dayIdx)}
                          />
                          <Label>Enable surge for {day.dayName}</Label>
                        </div>

                        {day.is_surge && (
                          <div>
                            <div className="grid grid-cols-4 gap-4 mb-4">
                              <div>
                                <Label>Start Time</Label>
                                <Input
                                  type="time"
                                  value={newSurge.start_time}
                                  onChange={(e) => setNewSurge({...newSurge, start_time: e.target.value})}
                                />
                              </div>
                              <div>
                                <Label>End Time</Label>
                                <Input
                                  type="time"
                                  value={newSurge.end_time}
                                  onChange={(e) => setNewSurge({...newSurge, end_time: e.target.value})}
                                />
                              </div>
                              <div>
                                <Label>Multiplier</Label>
                                <Input
                                  type="number"
                                  step="0.1"
                                  value={newSurge.multiplier}
                                  onChange={(e) => setNewSurge({...newSurge, multiplier: parseFloat(e.target.value)})}
                                />
                              </div>
                              <div className="flex items-end">
                                <Button type="button" onClick={handleAddSurgeTime} className="w-full">
                                  <Plus className="w-4 h-4 mr-2" />
                                  Add
                                </Button>
                              </div>
                            </div>

                            {day.times.length > 0 && (
                              <div className="border rounded-lg p-4">
                                <table className="w-full">
                                  <thead>
                                    <tr className="border-b">
                                      <th className="text-left p-2">Start Time</th>
                                      <th className="text-left p-2">End Time</th>
                                      <th className="text-left p-2">Multiplier</th>
                                      <th></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {day.times.map((time, timeIdx) => (
                                      <tr key={timeIdx} className="border-b">
                                        <td className="p-2">{time.start_time}</td>
                                        <td className="p-2">{time.end_time}</td>
                                        <td className="p-2">{time.multiplier}x</td>
                                        <td className="p-2">
                                          <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleRemoveSurgeTime(dayIdx, timeIdx)}
                                          >
                                            <Trash2 className="w-4 h-4 text-red-500" />
                                          </Button>
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}
                          </div>
                        )}
                      </TabsContent>
                    ))}
                  </Tabs>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Submit Button */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={resetForm}>
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#15B46A]"
              disabled={createMutation.isPending}
            >
              {createMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Create Price Configuration
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}