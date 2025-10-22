import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, MapPin, Search } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CityManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: () => base44.entities.City.list('-created_date'),
  });

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.City.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      setIsDialogOpen(false);
      setEditingCity(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.City.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
      setIsDialogOpen(false);
      setEditingCity(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.City.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cities'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      name: formData.get('name'),
      country_id: formData.get('country_id'),
      city_code: formData.get('city_code'),
      latitude: parseFloat(formData.get('latitude')),
      longitude: parseFloat(formData.get('longitude')),
      timezone: formData.get('timezone'),
      business_status: formData.get('business_status') === 'on',
    };

    if (editingCity) {
      updateMutation.mutate({ id: editingCity.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCities = cities.filter(city =>
    city.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">City Management</h2>
          <p className="text-gray-600 mt-1">Manage cities where your service is available</p>
        </div>
        <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingCity(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add City
        </Button>
      </div>

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">{editingCity ? 'Edit City' : 'Add New City'}</h3>
                <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}>×</Button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>City Name *</Label>
                    <Input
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
                        {countries.map((country) => (
                          <SelectItem key={country.id} value={country.id}>
                            {country.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>City Code</Label>
                    <Input
                      name="city_code"
                      defaultValue={editingCity?.city_code}
                      placeholder="e.g., GA"
                    />
                  </div>

                  <div>
                    <Label>Timezone</Label>
                    <Input
                      name="timezone"
                      defaultValue={editingCity?.timezone}
                      placeholder="e.g., America/New_York"
                    />
                  </div>

                  <div>
                    <Label>Latitude</Label>
                    <Input
                      name="latitude"
                      type="number"
                      step="0.000001"
                      defaultValue={editingCity?.latitude}
                      placeholder="e.g., 33.7490"
                    />
                  </div>

                  <div>
                    <Label>Longitude</Label>
                    <Input
                      name="longitude"
                      type="number"
                      step="0.000001"
                      defaultValue={editingCity?.longitude}
                      placeholder="e.g., -84.3880"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-900">Business Status</p>
                    <p className="text-sm text-gray-600">Enable service in this city</p>
                  </div>
                  <Switch name="business_status" defaultChecked={editingCity?.business_status !== false} />
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                    {editingCity ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search cities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCities.map((city) => {
          const country = countries.find(c => c.id === city.country_id);
          return (
            <Card key={city.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-purple-600" />
                  </div>
                  {city.business_status ? (
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  ) : (
                    <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                  )}
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-1">{city.name}</h3>
                <p className="text-sm text-gray-600 mb-4">{country?.name || 'Unknown Country'}</p>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  {city.city_code && (
                    <div className="flex justify-between">
                      <span>Code:</span>
                      <span className="font-semibold">{city.city_code}</span>
                    </div>
                  )}
                  {city.latitude && city.longitude && (
                    <div className="flex justify-between">
                      <span>Coordinates:</span>
                      <span className="font-semibold text-xs">{city.latitude.toFixed(4)}, {city.longitude.toFixed(4)}</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setEditingCity(city);
                      setIsDialogOpen(true);
                    }}
                  >
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 hover:text-red-700"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this city?')) {
                        deleteMutation.mutate(city.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {filteredCities.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No cities found</p>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First City
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}