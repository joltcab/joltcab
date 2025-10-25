import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Globe, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function CountryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
  const queryClient = useQueryClient();

  const { data: countries = [], isLoading } = useQuery({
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      name: formData.get('name'),
      currency: formData.get('currency'),
      currency_sign: formData.get('currency_sign'),
      country_code: formData.get('country_code'),
      business_status: formData.get('business_status') === 'on',
      bonus_to_user: parseFloat(formData.get('bonus_to_user')) || 150,
      bonus_to_referral: parseFloat(formData.get('bonus_to_referral')) || 150,
      referral_max_usage: parseInt(formData.get('referral_max_usage')) || 10,
      flag_url: formData.get('flag_url') || '',
    };

    if (editingCountry) {
      updateMutation.mutate({ id: editingCountry.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header con botón Add New Country centrado */}
      <div className="flex justify-center">
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456] px-8" 
              onClick={() => setEditingCountry(null)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add New Country
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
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
                  <Label>Flag URL</Label>
                  <Input
                    name="flag_url"
                    defaultValue={editingCountry?.flag_url}
                    placeholder="https://..."
                  />
                </div>

                <div>
                  <Label>Currency *</Label>
                  <Input
                    name="currency"
                    defaultValue={editingCountry?.currency}
                    placeholder="e.g., USD"
                    required
                  />
                </div>

                <div>
                  <Label>Currency Sign *</Label>
                  <Input
                    name="currency_sign"
                    defaultValue={editingCountry?.currency_sign}
                    placeholder="e.g., $"
                    required
                  />
                </div>

                <div>
                  <Label>Country Phone Code *</Label>
                  <Input
                    name="country_code"
                    defaultValue={editingCountry?.country_code}
                    placeholder="e.g., +1"
                    required
                  />
                </div>

                <div>
                  <Label>Referral Bonus to User</Label>
                  <Input
                    name="bonus_to_user"
                    type="number"
                    step="0.01"
                    defaultValue={editingCountry?.bonus_to_user || 150}
                    placeholder="150"
                  />
                </div>

                <div>
                  <Label>Bonus to User Referral</Label>
                  <Input
                    name="bonus_to_referral"
                    type="number"
                    step="0.01"
                    defaultValue={editingCountry?.bonus_to_referral || 150}
                    placeholder="150"
                  />
                </div>

                <div>
                  <Label>User Referral Max Use</Label>
                  <Input
                    name="referral_max_usage"
                    type="number"
                    defaultValue={editingCountry?.referral_max_usage || 10}
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4">
                <Switch
                  name="business_status"
                  defaultChecked={editingCountry?.business_status !== false}
                />
                <Label>Country Business (ON/OFF)</Label>
              </div>

              <div className="flex justify-center gap-3 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsDialogOpen(false);
                    setEditingCountry(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingCountry ? 'Update' : 'Create'} Country
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Countries Grid - 4 columnas como en el HTML original */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {countries.length === 0 ? (
          <Card className="md:col-span-2 lg:col-span-4">
            <CardContent className="p-12 text-center">
              <Globe className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 mb-4">No countries configured yet</p>
            </CardContent>
          </Card>
        ) : (
          countries.map((country) => (
            <Card key={country.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-0">
                {/* Profile Image - Flag */}
                <div className="bg-gray-50 p-4 text-center border-b">
                  {country.flag_url ? (
                    <img 
                      src={country.flag_url} 
                      alt={country.name}
                      className="h-16 mx-auto object-contain"
                      style={{ border: 'none', borderRadius: '0px' }}
                    />
                  ) : (
                    <div className="h-16 flex items-center justify-center">
                      <Globe className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                  <div className="mt-3">
                    <h3 className="font-bold text-lg text-gray-900">{country.name}</h3>
                  </div>
                </div>

                {/* Contact Info - Lista de detalles */}
                <div className="p-4">
                  <ul className="space-y-2 text-sm">
                    <li className="flex justify-between items-center py-2 border-b">
                      <span className="text-gray-600">Currency</span>
                      <Badge variant="secondary">{country.currency}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 border-b">
                      <span className="text-gray-600">Sign</span>
                      <Badge className="bg-yellow-100 text-yellow-800">{country.currency_sign}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 border-b">
                      <span className="text-gray-600">Country Code</span>
                      <Badge className="bg-blue-100 text-blue-800">{country.country_code}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 border-b">
                      <span className="text-gray-600">Country Business</span>
                      {country.business_status ? (
                        <Badge className="bg-green-500 text-white">ON</Badge>
                      ) : (
                        <Badge className="bg-yellow-500 text-white">OFF</Badge>
                      )}
                    </li>
                    <li className="flex justify-between items-center py-2 border-b">
                      <span className="text-gray-600">Referral Bonus to User</span>
                      <Badge variant="outline">{country.bonus_to_user}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2 border-b">
                      <span className="text-gray-600">Bonus to User Referral</span>
                      <Badge variant="outline">{country.bonus_to_referral}</Badge>
                    </li>
                    <li className="flex justify-between items-center py-2">
                      <span className="text-gray-600">User Referral Max Use</span>
                      <Badge variant="outline">{country.referral_max_usage}</Badge>
                    </li>
                  </ul>

                  {/* Botón Edit centrado */}
                  <div className="mt-4 flex justify-center">
                    <Button
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                      style={{ width: '80px' }}
                      onClick={() => {
                        setEditingCountry(country);
                        setIsDialogOpen(true);
                      }}
                    >
                      <Edit className="w-3 h-3 mr-1" />
                      Edit
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}