import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Building2, Car, CheckCircle, XCircle, Save, Loader2, Plus, Trash2, Settings } from "lucide-react";

export default function TypeCityAssociation() {
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedServiceType, setSelectedServiceType] = useState("");
  const [showPriceConfig, setShowPriceConfig] = useState(false);
  const [editingConfig, setEditingConfig] = useState(null);
  
  // Price configuration form data
  const [priceFormData, setPriceFormData] = useState({
    provider_profit: 85,
    min_fare: 1.75,
    distance_for_base_price: 0,
    base_price: 6,
    price_per_unit_distance: 1.75,
    price_per_unit_time: 0.25,
    waiting_time_start_after_minute: 5,
    price_for_waiting_time: 0.005,
    max_space: 4,
    car_rental_business: false,
    business_status: true,
    cancellation_fee: 4.5,
    tax: 0,
    user_miscellaneous_fee: 0,
    user_tax: 0,
    provider_miscellaneous_fee: 0,
    provider_tax: 0,
    is_zone: false,
    is_surge_hours: false,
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

  // Fetch data
  const { data: cities = [], isLoading: citiesLoading, refetch: refetchCities } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      console.log('🏙️ Fetching cities...');
      const result = await base44.entities.City.list();
      console.log('✅ Cities fetched:', result.length, result);
      return result;
    },
    refetchInterval: 5000,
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

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  // Load existing config when service type is selected
  useEffect(() => {
    if (selectedCity && selectedServiceType) {
      const existingConfig = priceConfigs.find(
        c => c.city_id === selectedCity && c.service_type_id === selectedServiceType
      );
      
      if (existingConfig) {
        console.log('📋 Loading existing config:', existingConfig);
        setEditingConfig(existingConfig);
        setPriceFormData({
          provider_profit: existingConfig.provider_profit || 85,
          min_fare: existingConfig.min_fare || 1.75,
          distance_for_base_price: existingConfig.distance_for_base_price || 0,
          base_price: existingConfig.base_price || 6,
          price_per_unit_distance: existingConfig.price_per_unit_distance || 1.75,
          price_per_unit_time: existingConfig.price_per_unit_time || 0.25,
          waiting_time_start_after_minute: existingConfig.waiting_time_start_after_minute || 5,
          price_for_waiting_time: existingConfig.price_for_waiting_time || 0.005,
          max_space: existingConfig.max_space || 4,
          car_rental_business: existingConfig.car_rental_business || false,
          business_status: existingConfig.business_status !== false,
          cancellation_fee: existingConfig.cancellation_fee || 4.5,
          tax: existingConfig.tax || 0,
          user_miscellaneous_fee: existingConfig.user_miscellaneous_fee || 0,
          user_tax: existingConfig.user_tax || 0,
          provider_miscellaneous_fee: existingConfig.provider_miscellaneous_fee || 0,
          provider_tax: existingConfig.provider_tax || 0,
          is_zone: existingConfig.is_zone || false,
          is_surge_hours: existingConfig.is_surge_hours || false,
        });
        
        if (existingConfig.surge_times && Array.isArray(existingConfig.surge_times)) {
          const updatedSurgeHours = [...surgeHours];
          existingConfig.surge_times.forEach(st => {
            const dayIndex = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(st.day);
            if (dayIndex !== -1) {
              updatedSurgeHours[dayIndex].is_surge = true;
              updatedSurgeHours[dayIndex].times = st.times || [];
            }
          });
          setSurgeHours(updatedSurgeHours);
        }
      } else {
        setEditingConfig(null);
        // Reset to defaults
        setPriceFormData({
          provider_profit: 85,
          min_fare: 1.75,
          distance_for_base_price: 0,
          base_price: 6,
          price_per_unit_distance: 1.75,
          price_per_unit_time: 0.25,
          waiting_time_start_after_minute: 5,
          price_for_waiting_time: 0.005,
          max_space: 4,
          car_rental_business: false,
          business_status: true,
          cancellation_fee: 4.5,
          tax: 0,
          user_miscellaneous_fee: 0,
          user_tax: 0,
          provider_miscellaneous_fee: 0,
          provider_tax: 0,
          is_zone: false,
          is_surge_hours: false,
        });
        setSurgeHours([
          { day: 0, dayName: 'Sun', is_surge: false, times: [] },
          { day: 1, dayName: 'Mon', is_surge: false, times: [] },
          { day: 2, dayName: 'Tue', is_surge: false, times: [] },
          { day: 3, dayName: 'Wed', is_surge: false, times: [] },
          { day: 4, dayName: 'Thu', is_surge: false, times: [] },
          { day: 5, dayName: 'Fri', is_surge: false, times: [] },
          { day: 6, dayName: 'Sat', is_surge: false, times: [] },
        ]);
      }
    }
  }, [selectedCity, selectedServiceType, priceConfigs]);

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      if (!selectedCity || !selectedServiceType) {
        throw new Error('Please select city and service type');
      }

      const city = cities.find(c => c.id === selectedCity);
      if (!city) throw new Error('City not found');

      const dataToSubmit = {
        ...priceFormData,
        service_type_id: selectedServiceType,
        country_id: city.country_id,
        city_id: selectedCity,
        surge_times: surgeHours
          .filter(day => day.is_surge && day.times.length > 0)
          .map(day => ({
            day: day.dayName,
            times: day.times
          }))
      };

      console.log('💾 Submitting:', dataToSubmit);

      if (editingConfig) {
        return await base44.entities.PriceConfiguration.update(editingConfig.id, dataToSubmit);
      } else {
        return await base44.entities.PriceConfiguration.create(dataToSubmit);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['price-configurations']);
      alert(editingConfig ? 'Configuration updated successfully!' : 'Configuration created successfully!');
      setShowPriceConfig(false);
    },
    onError: (error) => {
      console.error('❌ Error saving configuration:', error);
      alert(`Error: ${error.message}`);
    }
  });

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

  // If price config form is shown
  if (showPriceConfig && selectedCity && selectedServiceType) {
    const selectedCityData = cities.find(c => c.id === selectedCity);
    const selectedServiceTypeData = serviceTypes.find(s => s.id === selectedServiceType);
    const selectedCountryData = countries.find(c => c.id === selectedCityData?.country_id);

    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-[#15B46A]" />
              {editingConfig ? 'Edit' : 'Add'} City Type Price Configuration
            </CardTitle>
            <Button variant="outline" onClick={() => setShowPriceConfig(false)}>
              ← Back to List
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="basic">Basic Configuration</TabsTrigger>
              <TabsTrigger value="zone">Zone & Surge Pricing</TabsTrigger>
              <TabsTrigger value="surge-hours">Surge Hours</TabsTrigger>
            </TabsList>

            {/* TAB 1: BASIC CONFIGURATION */}
            <TabsContent value="basic" className="space-y-6">
              {/* Country, City, Type Display (Read-only) */}
              <Card className="p-4 bg-gray-50">
                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-gray-600 mb-1 block text-sm">Country</Label>
                    <p className="font-semibold">{selectedCountryData?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600 mb-1 block text-sm">City</Label>
                    <p className="font-semibold">{selectedCityData?.name || 'N/A'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600 mb-1 block text-sm">Service Type</Label>
                    <p className="font-semibold">{selectedServiceTypeData?.name || 'N/A'}</p>
                  </div>
                </div>
              </Card>

              {/* Pricing Fields - 2 Columns */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* LEFT COLUMN */}
                <Card className="p-4 space-y-4">
                  <div>
                    <Label>Max Space</Label>
                    <Input
                      type="number"
                      value={priceFormData.max_space}
                      onChange={(e) => setPriceFormData({...priceFormData, max_space: parseInt(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Provider Profit (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.provider_profit}
                      onChange={(e) => setPriceFormData({...priceFormData, provider_profit: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Min Fare</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.min_fare}
                      onChange={(e) => setPriceFormData({...priceFormData, min_fare: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Distance for Base Price (km)</Label>
                    <Select
                      value={priceFormData.distance_for_base_price.toString()}
                      onValueChange={(v) => setPriceFormData({...priceFormData, distance_for_base_price: parseInt(v)})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[...Array(26)].map((_, i) => (
                          <SelectItem key={i} value={i.toString()}>{i} km</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Base Price</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.base_price}
                      onChange={(e) => setPriceFormData({...priceFormData, base_price: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Price Per Unit Distance</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.price_per_unit_distance}
                      onChange={(e) => setPriceFormData({...priceFormData, price_per_unit_distance: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Price Per Unit Time (min)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.price_per_unit_time}
                      onChange={(e) => setPriceFormData({...priceFormData, price_per_unit_time: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Waiting Time Start After (minutes)</Label>
                    <Input
                      type="number"
                      value={priceFormData.waiting_time_start_after_minute}
                      onChange={(e) => setPriceFormData({...priceFormData, waiting_time_start_after_minute: parseInt(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Price For Waiting Time</Label>
                    <Input
                      type="number"
                      step="0.001"
                      value={priceFormData.price_for_waiting_time}
                      onChange={(e) => setPriceFormData({...priceFormData, price_for_waiting_time: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label className="block mb-2">Car Rental Business</Label>
                    <Select
                      value={priceFormData.car_rental_business ? "1" : "0"}
                      onValueChange={(v) => setPriceFormData({...priceFormData, car_rental_business: v === "1"})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">ON</SelectItem>
                        <SelectItem value="0">OFF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </Card>

                {/* RIGHT COLUMN */}
                <Card className="p-4 space-y-4">
                  <div>
                    <Label className="block mb-2">Business Status</Label>
                    <Select
                      value={priceFormData.business_status ? "1" : "0"}
                      onValueChange={(v) => setPriceFormData({...priceFormData, business_status: v === "1"})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">ON</SelectItem>
                        <SelectItem value="0">OFF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Cancellation Fee</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.cancellation_fee}
                      onChange={(e) => setPriceFormData({...priceFormData, cancellation_fee: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Tax (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.tax}
                      onChange={(e) => setPriceFormData({...priceFormData, tax: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>User Miscellaneous Fee</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.user_miscellaneous_fee}
                      onChange={(e) => setPriceFormData({...priceFormData, user_miscellaneous_fee: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>User Tax (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.user_tax}
                      onChange={(e) => setPriceFormData({...priceFormData, user_tax: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Provider Miscellaneous Fee</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.provider_miscellaneous_fee}
                      onChange={(e) => setPriceFormData({...priceFormData, provider_miscellaneous_fee: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label>Provider Tax (%)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={priceFormData.provider_tax}
                      onChange={(e) => setPriceFormData({...priceFormData, provider_tax: parseFloat(e.target.value) || 0})}
                    />
                  </div>

                  <div>
                    <Label className="block mb-2">Is Zone Pricing</Label>
                    <Select
                      value={priceFormData.is_zone ? "1" : "0"}
                      onValueChange={(v) => setPriceFormData({...priceFormData, is_zone: v === "1"})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">ON</SelectItem>
                        <SelectItem value="0">OFF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="block mb-2">Is Surge Hours</Label>
                    <Select
                      value={priceFormData.is_surge_hours ? "1" : "0"}
                      onValueChange={(v) => setPriceFormData({...priceFormData, is_surge_hours: v === "1"})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">ON</SelectItem>
                        <SelectItem value="0">OFF</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </Card>
              </div>
            </TabsContent>

            {/* TAB 2: ZONE & SURGE PRICING */}
            <TabsContent value="zone" className="space-y-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4">Zone to Zone Pricing</h3>
                <p className="text-sm text-gray-600">Zone-based pricing configuration will be available here</p>
              </Card>
            </TabsContent>

            {/* TAB 3: SURGE HOURS */}
            <TabsContent value="surge-hours" className="space-y-6">
              {priceFormData.is_surge_hours ? (
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Surge Time Configuration</h3>
                  
                  <Tabs value={currentDay.toString()} onValueChange={(v) => setCurrentDay(parseInt(v))}>
                    <TabsList className="grid grid-cols-7 mb-6">
                      {surgeHours.map((day, idx) => (
                        <TabsTrigger key={idx} value={idx.toString()}>
                          {day.dayName}
                        </TabsTrigger>
                      ))}
                    </TabsList>

                    {surgeHours.map((day, dayIdx) => (
                      <TabsContent key={dayIdx} value={dayIdx.toString()} className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <Checkbox
                              checked={day.is_surge}
                              onCheckedChange={() => toggleDaySurge(dayIdx)}
                            />
                            <Label>Enable surge for {day.dayName}</Label>
                          </div>
                          
                          {day.is_surge && (
                            <Button
                              type="button"
                              size="sm"
                              onClick={handleAddSurgeTime}
                              className="bg-[#15B46A]"
                            >
                              <Plus className="w-4 h-4 mr-2" />
                              Add Time
                            </Button>
                          )}
                        </div>

                        {day.is_surge && (
                          <div className="space-y-4">
                            <div className="grid grid-cols-4 gap-4">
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
                                <Button
                                  type="button"
                                  onClick={handleAddSurgeTime}
                                  className="w-full bg-[#15B46A]"
                                >
                                  Add
                                </Button>
                              </div>
                            </div>

                            {day.times.length > 0 && (
                              <div className="border rounded-lg">
                                <table className="w-full">
                                  <thead className="bg-gray-50">
                                    <tr>
                                      <th className="text-left p-3 font-semibold">Start Time</th>
                                      <th className="text-left p-3 font-semibold">End Time</th>
                                      <th className="text-left p-3 font-semibold">Multiplier</th>
                                      <th className="w-16"></th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {day.times.map((time, timeIdx) => (
                                      <tr key={timeIdx} className="border-t">
                                        <td className="p-3">{time.start_time}</td>
                                        <td className="p-3">{time.end_time}</td>
                                        <td className="p-3">{time.multiplier}x</td>
                                        <td className="p-3">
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
                </Card>
              ) : (
                <Card className="p-12 text-center">
                  <p className="text-gray-500">Enable "Is Surge Hours" in Basic Configuration to set surge pricing times</p>
                </Card>
              )}
            </TabsContent>
          </Tabs>

          {/* Submit Button */}
          <div className="flex justify-center gap-3 pt-6 mt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowPriceConfig(false)}
              className="px-8"
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => saveMutation.mutate()}
              className="bg-[#15B46A] hover:bg-[#0F9456] px-8"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {editingConfig ? 'Update' : 'Submit'}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Main list view
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#15B46A]" />
          Service Type - City Association & Price Configuration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* City & Service Type Selector */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium mb-2 block">
              Select City {cities.length > 0 && `(${cities.length} available)`}
            </label>
            <Select value={selectedCity} onValueChange={(value) => {
              setSelectedCity(value);
              setSelectedServiceType(""); // Reset service type when city changes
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
                  cities.map(city => (
                    <SelectItem key={city.id} value={city.id}>
                      {city.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">
              Select Service Type {serviceTypes.length > 0 && `(${serviceTypes.length} available)`}
            </label>
            <Select 
              value={selectedServiceType} 
              onValueChange={setSelectedServiceType}
              disabled={!selectedCity}
            >
              <SelectTrigger>
                <SelectValue placeholder={!selectedCity ? "Select city first" : "Choose a service type..."} />
              </SelectTrigger>
              <SelectContent>
                {serviceTypes.length === 0 ? (
                  <div className="p-4 text-center text-gray-500">
                    <Car className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="font-medium">No service types available</p>
                    <p className="text-xs mt-1">Please add service types first</p>
                  </div>
                ) : (
                  serviceTypes.map(type => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Button */}
        {selectedCity && selectedServiceType && (
          <div className="flex justify-center pt-4">
            <Button
              onClick={() => setShowPriceConfig(true)}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              size="lg"
            >
              <Settings className="w-5 h-5 mr-2" />
              {priceConfigs.find(c => c.city_id === selectedCity && c.service_type_id === selectedServiceType)
                ? 'Edit Price Configuration'
                : 'Add Price Configuration'}
            </Button>
          </div>
        )}

        {/* Existing Configurations List */}
        {priceConfigs.length > 0 && (
          <div className="mt-8">
            <h3 className="text-lg font-semibold mb-4">Existing Configurations</h3>
            <div className="space-y-3">
              {priceConfigs.map(config => {
                const city = cities.find(c => c.id === config.city_id);
                const serviceType = serviceTypes.find(s => s.id === config.service_type_id);
                
                return (
                  <div key={config.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div>
                      <p className="font-semibold">{city?.name} - {serviceType?.name}</p>
                      <p className="text-sm text-gray-600">
                        Base: ${config.base_price} | Min: ${config.min_fare} | Provider Profit: {config.provider_profit}%
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={config.business_status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                        {config.business_status ? 'Active' : 'Inactive'}
                      </Badge>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelectedCity(config.city_id);
                          setSelectedServiceType(config.service_type_id);
                          setShowPriceConfig(true);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {!selectedCity && !selectedServiceType && priceConfigs.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Settings className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p>Select a city and service type to configure pricing</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}