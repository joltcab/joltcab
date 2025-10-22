import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Globe, Search } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dropdown-menu";

export default function CountryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.Country.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      setIsDialogOpen(false);
      setEditingCountry(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Country.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
      setIsDialogOpen(false);
      setEditingCountry(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Country.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['countries'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      name: formData.get('name'),
      currency: formData.get('currency'),
      currency_sign: formData.get('currency_sign'),
      country_code: formData.get('country_code'),
      bonus_to_user: parseFloat(formData.get('bonus_to_user')),
      bonus_to_referral: parseFloat(formData.get('bonus_to_referral')),
      referral_max_usage: parseInt(formData.get('referral_max_usage')),
      business_status: formData.get('business_status') === 'on',
    };

    if (editingCountry) {
      updateMutation.mutate({ id: editingCountry.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCountries = countries.filter(country =>
    country.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Country Management</h2>
          <p className="text-gray-600 mt-1">Manage countries where your service operates</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingCountry(null); setIsDialogOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Add Country
          </Button>
          {isDialogOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold">{editingCountry ? 'Edit Country' : 'Add New Country'}</h3>
                    <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}>×</Button>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label>Country Name *</Label>
                        <Input
                          name="name"
                          defaultValue={editingCountry?.name}
                          placeholder="e.g., United States"
                          required
                        />
                      </div>

                      <div>
                        <Label>Country Code *</Label>
                        <Input
                          name="country_code"
                          defaultValue={editingCountry?.country_code}
                          placeholder="e.g., +1"
                          required
                        />
                      </div>

                      <div>
                        <Label>Currency Code *</Label>
                        <Input
                          name="currency"
                          defaultValue={editingCountry?.currency || 'USD'}
                          placeholder="e.g., USD, EUR"
                          required
                        />
                      </div>

                      <div>
                        <Label>Currency Symbol *</Label>
                        <Input
                          name="currency_sign"
                          defaultValue={editingCountry?.currency_sign || '$'}
                          placeholder="e.g., $, €, £"
                          required
                        />
                      </div>

                      <div>
                        <Label>Bonus to User</Label>
                        <Input
                          name="bonus_to_user"
                          type="number"
                          step="0.01"
                          defaultValue={editingCountry?.bonus_to_user || 150}
                        />
                      </div>

                      <div>
                        <Label>Bonus to Referral</Label>
                        <Input
                          name="bonus_to_referral"
                          type="number"
                          step="0.01"
                          defaultValue={editingCountry?.bonus_to_referral || 150}
                        />
                      </div>

                      <div>
                        <Label>Referral Max Usage</Label>
                        <Input
                          name="referral_max_usage"
                          type="number"
                          defaultValue={editingCountry?.referral_max_usage || 10}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <p className="font-semibold text-gray-900">Business Status</p>
                        <p className="text-sm text-gray-600">Enable service in this country</p>
                      </div>
                      <Switch name="business_status" defaultChecked={editingCountry?.business_status !== false} />
                    </div>

                    <div className="flex gap-3 justify-end pt-4 border-t">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                        {editingCountry ? 'Update' : 'Create'}
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            </div>
          )}
        </Dialog>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search countries..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCountries.map((country) => (
          <Card key={country.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Globe className="w-6 h-6 text-blue-600" />
                </div>
                {country.business_status ? (
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                ) : (
                  <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                )}
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-2">{country.name}</h3>
              <div className="space-y-2 text-sm text-gray-600 mb-4">
                <div className="flex justify-between">
                  <span>Code:</span>
                  <span className="font-semibold">{country.country_code}</span>
                </div>
                <div className="flex justify-between">
                  <span>Currency:</span>
                  <span className="font-semibold">{country.currency_sign} {country.currency}</span>
                </div>
                <div className="flex justify-between">
                  <span>User Bonus:</span>
                  <span className="font-semibold">{country.currency_sign}{country.bonus_to_user}</span>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditingCountry(country);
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
                    if (confirm('Are you sure you want to delete this country?')) {
                      deleteMutation.mutate(country.id);
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCountries.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No countries found</p>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Country
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}