import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, MapPin, Search, Globe } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CityManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCity, setEditingCity] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCountry, setFilterCountry] = useState("all");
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
      latitude: parseFloat(formData.get('latitude')) || 0,
      longitude: parseFloat(formData.get('longitude')) || 0,
      timezone: formData.get('timezone'),
      business_status: formData.get('business_status') === 'on',
    };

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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">City Management</h2>
          <p className="text-gray-600 mt-1">Manage cities where your service operates</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingCity(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add City
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingCity ? 'Edit City' : 'Add New City'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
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
                      {countries.map(country => (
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
                    placeholder="e.g., ATL"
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
                    step="any"
                    defaultValue={editingCity?.latitude}
                    placeholder="e.g., 33.7490"
                  />
                </div>

                <div>
                  <Label>Longitude</Label>
                  <Input
                    name="longitude"
                    type="number"
                    step="any"
                    defaultValue={editingCity?.longitude}
                    placeholder="e.g., -84.3880"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-base font-semibold">Business Status</Label>
                  <p className="text-sm text-gray-600">Enable service in this city</p>
                </div>
                <Switch name="business_status" defaultChecked={editingCity?.business_status !== false} />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingCity ? 'Update City' : 'Create City'}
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
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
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
                {countries.map(country => (
                  <SelectItem key={country.id} value={country.id}>
                    {country.name}
                  </SelectItem>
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
              <p className="text-lg font-semibold text-gray-900 mb-2">No cities found</p>
              <p className="text-gray-600">Add your first city to get started</p>
            </CardContent>
          </Card>
        ) : (
          filteredCities.map(city => (
            <Card key={city.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{city.name}</h3>
                      <p className="text-sm text-gray-600 flex items-center gap-1">
                        <Globe className="w-3 h-3" />
                        {getCountryName(city.country_id)}
                      </p>
                    </div>
                  </div>
                  <Badge className={city.business_status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                    {city.business_status ? "Active" : "Inactive"}
                  </Badge>
                </div>

                {city.city_code && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Code:</span> {city.city_code}
                    </p>
                  </div>
                )}

                {(city.latitude || city.longitude) && (
                  <div className="mb-3">
                    <p className="text-xs text-gray-500">
                      📍 {city.latitude?.toFixed(4)}, {city.longitude?.toFixed(4)}
                    </p>
                  </div>
                )}

                <div className="flex gap-2 pt-3 border-t border-gray-100">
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
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this city?')) {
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