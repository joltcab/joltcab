import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, MapPin, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const data = {
      name: formData.get('name'),
      country_id: formData.get('country_id'),
      city_code: formData.get('city_code'),
      latitude: parseFloat(formData.get('latitude') || 0),
      longitude: parseFloat(formData.get('longitude') || 0),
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
          <p className="text-gray-600 mt-1">Manage cities where JoltCab operates</p>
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>City Name *</Label>
                  <Input 
                    name="name" 
                    placeholder="e.g., Atlanta, Georgia" 
                    defaultValue={editingCity?.name}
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
                    placeholder="e.g., GA" 
                    defaultValue={editingCity?.city_code}
                  />
                </div>
                <div>
                  <Label>Timezone</Label>
                  <Input 
                    name="timezone" 
                    placeholder="e.g., America/New_York" 
                    defaultValue={editingCity?.timezone}
                  />
                </div>
                <div>
                  <Label>Latitude</Label>
                  <Input 
                    name="latitude" 
                    type="number" 
                    step="any"
                    placeholder="33.7490"
                    defaultValue={editingCity?.latitude}
                  />
                </div>
                <div>
                  <Label>Longitude</Label>
                  <Input 
                    name="longitude" 
                    type="number" 
                    step="any"
                    placeholder="-84.3880"
                    defaultValue={editingCity?.longitude}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-b">
                <div>
                  <p className="font-semibold text-gray-900">Business In City</p>
                  <p className="text-sm text-gray-600">Enable/disable operations in this city</p>
                </div>
                <Switch name="business_status" defaultChecked={editingCity?.business_status !== false} />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingCity ? 'Update' : 'Create'} City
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
          placeholder="Search cities..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Cities Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Country</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">City</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">City Code</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Business</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredCities.map((city) => {
                  const country = countries.find(c => c.id === city.country_id);
                  return (
                    <tr key={city.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 text-sm text-gray-900">{country?.name || '-'}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="font-medium text-gray-900">{city.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{city.city_code || '-'}</td>
                      <td className="px-6 py-4">
                        {city.business_status ? (
                          <Badge className="bg-green-100 text-green-800">ON</Badge>
                        ) : (
                          <Badge className="bg-gray-100 text-gray-800">OFF</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => {
                            setEditingCity(city);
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

            {filteredCities.length === 0 && (
              <div className="text-center py-12">
                <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No cities found</p>
                <Button 
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                  onClick={() => setIsDialogOpen(true)}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First City
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}