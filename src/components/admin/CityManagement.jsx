import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, MapPin, Search, Globe, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CityManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCountry, setFilterCountry] = useState("all");
  const [citySearchQuery, setCitySearchQuery] = useState("");
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchingCities, setSearchingCities] = useState(false);
  const queryClient = useQueryClient();

  const { data: cities = [], isLoading } = useQuery({
    queryKey: ['cities'],
    queryFn: async () => {
      console.log('🏙️ [CityManagement] Fetching cities...');
      const result = await base44.entities.City.list('-created_date');
      console.log('✅ [CityManagement] Cities fetched:', result.length);
      console.table(result);
      return result;
    },
  });

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      console.log('➕ [CityManagement] Creating city:', data);
      const result = await base44.entities.City.create(data);
      console.log('✅ [CityManagement] City created:', result);
      return result;
    },
    onSuccess: () => {
      console.log('🔄 [CityManagement] Invalidating queries after create');
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      setIsDialogOpen(false);
      setEditingCity(null);
      setCitySearchQuery("");
      setCitySuggestions([]);
      alert('City created successfully!');
    },
    onError: (error) => {
      console.error('❌ [CityManagement] Error creating city:', error);
      alert(`Error creating city: ${error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      console.log('✏️ [CityManagement] Updating city:', id, data);
      const result = await base44.entities.City.update(id, data);
      console.log('✅ [CityManagement] City updated:', result);
      return result;
    },
    onSuccess: () => {
      console.log('🔄 [CityManagement] Invalidating queries after update');
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      setIsDialogOpen(false);
      setEditingCity(null);
      setCitySearchQuery("");
      setCitySuggestions([]);
      alert('City updated successfully!');
    },
    onError: (error) => {
      console.error('❌ [CityManagement] Error updating city:', error);
      alert(`Error updating city: ${error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      console.log('🗑️ [CityManagement] Deleting city:', id);
      await base44.entities.City.delete(id);
    },
    onSuccess: () => {
      console.log('🔄 [CityManagement] Invalidating queries after delete');
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      alert('City deleted successfully!');
    },
  });

  // Buscar ciudades con autocompletado
  const searchCities = async (query) => {
    if (!query || query.length < 3) {
      setCitySuggestions([]);
      setShowSuggestions(false);
      return;
    }

    console.log('🔍 Searching cities for:', query);
    setSearchingCities(true);
    
    try {
      const response = await base44.functions.invoke('geocodeAddress', {
        address: query,
        language: 'en'
      });

      console.log('📡 Geocoding response:', response.data);

      if (response.data.success) {
        const allResults = [response.data.result, ...(response.data.alternatives || [])];
        console.log('📍 Total results:', allResults.length);
        
        const cityResults = allResults
          .filter(r => {
            const isCity = r.types.includes('locality') || 
                          r.types.includes('administrative_area_level_1') ||
                          r.types.includes('administrative_area_level_2');
            return isCity;
          })
          .slice(0, 5);

        console.log('✅ Filtered city results:', cityResults.length);

        const suggestions = cityResults.map(r => {
          const cityName = r.components.locality || 
                          r.components.administrative_area_level_1 || 
                          r.components.administrative_area_level_2 ||
                          r.formatted_address.split(',')[0];
          
          const cityCode = cityName ? cityName.substring(0, 3).toUpperCase() : '';
          
          return {
            name: cityName,
            full_name: r.formatted_address,
            city_code: cityCode,
            latitude: r.lat,
            longitude: r.lng,
            country: r.components.country,
            timezone: getTimezoneFromCoordinates(r.lat, r.lng),
          };
        });

        console.log('💡 Final suggestions:', suggestions);
        
        setCitySuggestions(suggestions);
        setShowSuggestions(suggestions.length > 0);
      } else {
        console.error('❌ Geocoding failed:', response.data.error);
        setCitySuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error('❌ Error searching cities:', error);
      setCitySuggestions([]);
      setShowSuggestions(false);
    } finally {
      setSearchingCities(false);
    }
  };

  const getTimezoneFromCoordinates = (lat, lng) => {
    const offset = Math.round(lng / 15);
    
    const timezoneMap = {
      '-5': 'America/New_York',
      '-6': 'America/Chicago',
      '-7': 'America/Denver',
      '-8': 'America/Los_Angeles',
      '0': 'Europe/London',
      '1': 'Europe/Paris',
      '2': 'Europe/Athens',
      '8': 'Asia/Shanghai',
      '9': 'Asia/Tokyo',
      '-3': 'America/Sao_Paulo',
    };

    return timezoneMap[offset.toString()] || 'UTC';
  };

  const handleCitySelect = (city) => {
    console.log('✅ City selected:', city);
    setCitySearchQuery(city.name);
    setShowSuggestions(false);
    
    // Auto-llenar campos
    setTimeout(() => {
      const nameInput = document.getElementById('city_name');
      const codeInput = document.getElementById('city_code');
      const latInput = document.getElementById('latitude');
      const lngInput = document.getElementById('longitude');
      const tzInput = document.getElementById('timezone');

      if (nameInput) nameInput.value = city.name || '';
      if (codeInput) codeInput.value = city.city_code || '';
      if (latInput) latInput.value = city.latitude || '';
      if (lngInput) lngInput.value = city.longitude || '';
      if (tzInput) tzInput.value = city.timezone || '';
      
      console.log('📝 Fields auto-filled');
    }, 100);
  };

  const handleCitySearchChange = (e) => {
    const value = e.target.value;
    setCitySearchQuery(value);
    
    clearTimeout(window.citySearchTimeout);
    
    if (value.length >= 3) {
      console.log('⏱️ Debouncing search for:', value);
      window.citySearchTimeout = setTimeout(() => {
        searchCities(value);
      }, 800);
    } else {
      setCitySuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      name: formData.get('name'),
      country_id: formData.get('country_id'),
      city_code: formData.get('city_code') || '',
      latitude: parseFloat(formData.get('latitude')) || 0,
      longitude: parseFloat(formData.get('longitude')) || 0,
      timezone: formData.get('timezone') || '',
      business_status: formData.get('business_status') === 'on',
    };

    console.log('📝 Form data:', data);

    if (!data.name || !data.country_id) {
      alert('Please fill in required fields: City Name and Country');
      return;
    }

    if (editingCity) {
      updateMutation.mutate({ id: editingCity.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCities = cities.filter(city => {
    const matchesSearch = city.name?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = filterCountry === "all" || city.country_id === filterCountry;
    return matchesSearch && matchesCountry;
  });

  const getCountryName = (countryId) => {
    const country = countries.find(c => c.id === countryId);
    return country?.name || "Unknown";
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  console.log('🎨 [CityManagement] Rendering. Cities:', cities.length);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">City Management</h2>
          <p className="text-muted-foreground mt-1">Manage cities where your service operates ({cities.length} cities)</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand hover:bg-brand-dark" onClick={() => {
              setEditingCity(null);
              setCitySearchQuery("");
              setCitySuggestions([]);
            }}>
              <Plus className="w-4 h-4 mr-2" />
              Add City
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCity ? 'Edit City' : 'Add New City'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              {/* AUTOCOMPLETADO DE CIUDADES */}
              {!editingCity && (
                <div className="relative">
                  <Label>Search City *</Label>
                  <div className="relative">
                    <Input
                      value={citySearchQuery}
                      onChange={handleCitySearchChange}
                      placeholder="Start typing a city name..."
                      className="pr-10"
                      onFocus={() => citySuggestions.length > 0 && setShowSuggestions(true)}
                    />
                    {searchingCities && (
                      <Loader2 className="absolute right-3 top-3 w-4 h-4 animate-spin text-muted-foreground" />
                    )}
                  </div>
                  
                  {/* Sugerencias */}
                  {showSuggestions && citySuggestions.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-card border border-border rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {citySuggestions.map((city, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => handleCitySelect(city)}
                          className="w-full text-left px-4 py-3 hover:bg-muted/50 border-b border-gray-100 last:border-0 transition-colors"
                        >
                          <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 text-brand mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="font-semibold text-foreground">{city.name}</p>
                              <p className="text-sm text-muted-foreground">{city.full_name}</p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>City Name *</Label>
                  <Input
                    id="city_name"
                    name="name"
                    defaultValue={editingCity?.name}
                    placeholder="e.g., Atlanta"
                    required
                  />
                </div>

                <div>
                  <Label>Country *</Label>
                  <Select name="country_id" defaultValue={editingCity?.country_id} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map(c => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>City Code</Label>
                  <Input
                    id="city_code"
                    name="city_code"
                    defaultValue={editingCity?.city_code}
                    placeholder="e.g., ATL"
                  />
                </div>

                <div>
                  <Label>Timezone</Label>
                  <Input
                    id="timezone"
                    name="timezone"
                    defaultValue={editingCity?.timezone}
                    placeholder="e.g., America/New_York"
                  />
                </div>

                <div>
                  <Label>Latitude</Label>
                  <Input
                    id="latitude"
                    type="number"
                    step="any"
                    name="latitude"
                    defaultValue={editingCity?.latitude}
                    placeholder="e.g., 33.7490"
                  />
                </div>

                <div>
                  <Label>Longitude</Label>
                  <Input
                    id="longitude"
                    type="number"
                    step="any"
                    name="longitude"
                    defaultValue={editingCity?.longitude}
                    placeholder="e.g., -84.3880"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  name="business_status"
                  defaultChecked={editingCity?.business_status !== false}
                />
                <Label>Business Active</Label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-brand hover:bg-brand-dark"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {(createMutation.isPending || updateMutation.isPending) ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {editingCity ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    editingCity ? 'Update City' : 'Create City'
                  )}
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
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search cities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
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
          </div>
        </CardContent>
      </Card>

      {/* Cities Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCities.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-foreground mb-2">No cities found</p>
              <p className="text-muted-foreground">Add cities to start managing your service areas</p>
            </CardContent>
          </Card>
        ) : (
          filteredCities.map(city => (
            <Card key={city.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-dark rounded-lg flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-foreground">{city.name}</h3>
                      <p className="text-sm text-muted-foreground">{getCountryName(city.country_id)}</p>
                    </div>
                  </div>
                  <Badge className={city.business_status ? 'bg-green-100 dark:bg-green-500/15 text-green-800' : 'bg-red-100 dark:bg-red-500/15 text-red-800'}>
                    {city.business_status ? 'Active' : 'Inactive'}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground mb-4">
                  {city.city_code && <p><strong>Code:</strong> {city.city_code}</p>}
                  {city.timezone && <p><strong>Timezone:</strong> {city.timezone}</p>}
                  {city.latitude && city.longitude && (
                    <p><strong>Coordinates:</strong> {city.latitude.toFixed(4)}, {city.longitude.toFixed(4)}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setEditingCity(city);
                      setIsDialogOpen(true);
                    }}
                  >
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 dark:text-red-400 border-red-200 hover:bg-red-50"
                    onClick={() => {
                      if (confirm(`Delete city "${city.name}"?`)) {
                        deleteMutation.mutate(city.id);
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