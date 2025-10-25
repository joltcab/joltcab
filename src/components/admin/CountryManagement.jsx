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
    <div className="space-y-6 p-6">
      {/* Panel con botón centrado - EXACTO al HTML */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-center">
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="bg-[#5cb85c] hover:bg-[#4cae4c] text-white font-normal"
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
                  <Button type="submit" className="bg-[#5cb85c] hover:bg-[#4cae4c]">
                    {editingCountry ? 'Update' : 'Create'} Country
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Grid de países - EXACTO al HTML: col-md-3 = 4 columnas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {countries.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="p-12 text-center">
                <Globe className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-gray-600 mb-4">No countries configured yet</p>
              </CardContent>
            </Card>
          </div>
        ) : (
          countries.map((country) => (
            <div key={country.id} className="col-span-1">
              {/* PANEL DEFAULT - EXACTO al HTML */}
              <div className="bg-white rounded-lg shadow border border-gray-200">
                
                {/* PANEL BODY PROFILE - Imagen y nombre */}
                <div className="p-6 text-center">
                  {/* PROFILE IMAGE */}
                  <div className="mb-4">
                    {country.flag_url ? (
                      <img 
                        src={country.flag_url} 
                        alt={country.name}
                        style={{ 
                          border: 'none', 
                          borderRadius: '0px',
                          height: '65px',
                          margin: '0 auto'
                        }}
                      />
                    ) : (
                      <div className="flex items-center justify-center" style={{ height: '65px' }}>
                        <Globe className="w-12 h-12 text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  {/* PROFILE DATA NAME */}
                  <div>
                    <div className="font-bold text-lg text-gray-900">
                      {country.name}
                    </div>
                  </div>
                </div>

                {/* PANEL BODY - Contact Info */}
                <div className="px-4 pb-4">
                  {/* CONTACT INFO */}
                  <div>
                    {/* LIST GROUP BORDER BOTTOM */}
                    <ul className="border-b border-gray-200 mb-4">
                      {/* Currency */}
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Currency</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.currency}
                        </Badge>
                      </li>

                      {/* Sign - badge-warning (amarillo) */}
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Sign</span>
                        <Badge className="bg-[#f0ad4e] text-white hover:bg-[#ec971f]">
                          {country.currency_sign}
                        </Badge>
                      </li>

                      {/* Country Code - badge-info (azul) */}
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Country Code</span>
                        <Badge className="bg-[#5bc0de] text-white hover:bg-[#31b0d5]">
                          {country.country_code}
                        </Badge>
                      </li>

                      {/* Country Business - badge-success (verde) si ON, badge-warning (amarillo) si OFF */}
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Country Business</span>
                        {country.business_status ? (
                          <Badge className="bg-[#5cb85c] text-white hover:bg-[#4cae4c]">
                            ON
                          </Badge>
                        ) : (
                          <Badge className="bg-[#f0ad4e] text-white hover:bg-[#ec971f]">
                            OFF
                          </Badge>
                        )}
                      </li>

                      {/* Referral Bonus to User */}
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Referral Bonus to User</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.bonus_to_user}
                        </Badge>
                      </li>

                      {/* Bonus to User Referral */}
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">Bonus to User Referral</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.bonus_to_referral}
                        </Badge>
                      </li>

                      {/* User Referral Max Use */}
                      <li className="flex justify-between items-center py-2 px-3 border-t border-gray-200">
                        <span className="text-gray-700">User Referral Max Use</span>
                        <Badge variant="secondary" className="bg-gray-200 text-gray-800">
                          {country.referral_max_usage}
                        </Badge>
                      </li>
                    </ul>

                    {/* Form con botón Edit - btn-primary (azul), width: 80px, centrado */}
                    <form className="text-center">
                      <Button
                        type="button"
                        className="bg-[#337ab7] hover:bg-[#286090] text-white"
                        style={{ width: '80px' }}
                        onClick={() => {
                          setEditingCountry(country);
                          setIsDialogOpen(true);
                        }}
                      >
                        Edit
                      </Button>
                    </form>
                  </div>
                </div>

              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}