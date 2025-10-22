import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Globe, Search, DollarSign } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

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
      bonus_to_user: parseFloat(formData.get('bonus_to_user')) || 150,
      bonus_to_referral: parseFloat(formData.get('bonus_to_referral')) || 150,
      referral_max_usage: parseInt(formData.get('referral_max_usage')) || 10,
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
          <p className="text-gray-600 mt-1">Configure countries where your service operates</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingCountry(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Country
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCountry ? 'Edit Country' : 'Add New Country'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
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
                  <Label>Currency *</Label>
                  <Input
                    name="currency"
                    defaultValue={editingCountry?.currency || "USD"}
                    placeholder="e.g., USD"
                    required
                  />
                </div>

                <div>
                  <Label>Currency Symbol *</Label>
                  <Input
                    name="currency_sign"
                    defaultValue={editingCountry?.currency_sign || "$"}
                    placeholder="e.g., $"
                    required
                  />
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mt-4">
                <h4 className="font-semibold text-gray-900 mb-4">Referral Program</h4>
                <div className="grid md:grid-cols-3 gap-4">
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
                    <Label>Max Referrals</Label>
                    <Input
                      name="referral_max_usage"
                      type="number"
                      defaultValue={editingCountry?.referral_max_usage || 10}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-base font-semibold">Business Status</Label>
                  <p className="text-sm text-gray-600">Enable service in this country</p>
                </div>
                <Switch name="business_status" defaultChecked={editingCountry?.business_status !== false} />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingCountry ? 'Update Country' : 'Create Country'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Countries Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCountries.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <Globe className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-gray-900 mb-2">No countries found</p>
              <p className="text-gray-600">Add your first country to get started</p>
            </CardContent>
          </Card>
        ) : (
          filteredCountries.map(country => (
            <Card key={country.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center text-2xl">
                      🌍
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{country.name}</h3>
                      <p className="text-sm text-gray-600">{country.country_code}</p>
                    </div>
                  </div>
                  <Badge className={country.business_status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                    {country.business_status ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="space-y-2 mb-3 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    <span>{country.currency_sign} {country.currency}</span>
                  </div>
                  <div className="text-xs bg-blue-50 p-2 rounded">
                    <p><strong>Referral Bonus:</strong> {country.currency_sign}{country.bonus_to_user}</p>
                    <p><strong>Max Uses:</strong> {country.referral_max_usage}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setEditingCountry(country);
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
                      if (confirm('Are you sure? This will affect all cities in this country.')) {
                        deleteMutation.mutate(country.id);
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