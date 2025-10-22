import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, MapPin, Search, Clock } from "lucide-react";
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
                  <Label>Timezone *</Label>
                  <Input
                    name="timezone"
                    defaultValue={editingCity?.timezone}
                    placeholder="e.g., America/New_York"
                    required
                  />
                </div>

                <div>
                  <Label>Latitude *</Label>
                  <Input
                    name="latitude"
                    type="number"
                    step="any"
                    defaultValue={editingCity?.latitude}
                    placeholder="e.g., 33.7490"
                    required
                  />
                </div>

                <div>
                  <Label>Longitude *</Label>
                  <Input
                    name="longitude"
                    type="number"
                    step="any"
                    defaultValue={editingCity?.longitude}
                    placeholder="e.g., -84.3880"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">Business Status</p>
                  <p className="text-sm text-gray-600">Is this city accepting rides?</p>
                </div>
                <Switch
                  name="business_status"
                  defaultChecked={editingCity?.business_status ?? true}
                />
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
              <SelectTrigger className="w-64">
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

      {/* Cities List */}
      <Card>
        <CardContent className="p-6">
          {filteredCities.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold mb-2">No cities found</p>
              <p className="text-sm">Add your first city to start operating</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCities.map((city) => (
                <div
                  key={city.id}
                  className="border border-gray-200 rounded-xl p-4 hover:border-[#15B46A] hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-[#15B46A]" />
                      <div>
                        <h3 className="font-bold text-gray-900">{city.name}</h3>
                        <p className="text-sm text-gray-600">{getCountryName(city.country_id)}</p>
                      </div>
                    </div>
                    <Badge className={city.business_status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                      {city.business_status ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    {city.city_code && (
                      <p className="flex items-center gap-2">
                        <span className="font-semibold">Code:</span> {city.city_code}
                      </p>
                    )}
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      {city.timezone || "No timezone"}
                    </p>
                    <p className="text-xs text-gray-500">
                      📍 {city.latitude?.toFixed(4)}, {city.longitude?.toFixed(4)}
                    </p>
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
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-200 hover:bg-red-50"
                      onClick={() => {
                        if (confirm(`Delete ${city.name}?`)) {
                          deleteMutation.mutate(city.id);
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