
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Globe, Loader2, Smartphone } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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
      business_status: formData.get('business_status') === 'on',
      bonus_to_user: parseFloat(formData.get('bonus_to_user')) || 150,
      bonus_to_referral: parseFloat(formData.get('bonus_to_referral')) || 150,
      referral_max_usage: parseInt(formData.get('referral_max_usage')) || 10,
      
      // App URLs
      ios_app_url: formData.get('ios_app_url') || '',
      ios_client_app_url: formData.get('ios_client_app_url') || '',
      ios_driver_app_url: formData.get('ios_driver_app_url') || '',
      android_app_url: formData.get('android_app_url') || '',
      android_client_app_url: formData.get('android_client_app_url') || '',
      android_driver_app_url: formData.get('android_driver_app_url') || '',
      
      // Panel Names
      admin_panel_name: formData.get('admin_panel_name') || 'Admin Panel',
      partner_panel_name: formData.get('partner_panel_name') || 'Partner Panel',
      dispatcher_panel_name: formData.get('dispatcher_panel_name') || 'Dispatcher Panel',
      hotel_panel_name: formData.get('hotel_panel_name') || 'Hotel Panel',
      
      // App Versions
      android_user_app_version: formData.get('android_user_app_version') || '1.0.0',
      android_provider_app_version: formData.get('android_provider_app_version') || '1.0.0',
      ios_user_app_version: formData.get('ios_user_app_version') || '1.0.0',
      ios_provider_app_version: formData.get('ios_provider_app_version') || '1.0.0',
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
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCountry ? 'Edit Country' : 'Add New Country'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <Tabs defaultValue="basic" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="basic">Basic</TabsTrigger>
                  <TabsTrigger value="apps">Apps</TabsTrigger>
                  <TabsTrigger value="panels">Panels</TabsTrigger>
                  <TabsTrigger value="versions">Versions</TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4 mt-4">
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
                      <Label>Currency Code *</Label>
                      <Input
                        name="currency"
                        defaultValue={editingCountry?.currency}
                        placeholder="e.g., USD"
                        required
                      />
                    </div>

                    <div>
                      <Label>Currency Symbol *</Label>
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
                      <Label>Bonus to User</Label>
                      <Input
                        name="bonus_to_user"
                        type="number"
                        step="0.01"
                        defaultValue={editingCountry?.bonus_to_user || 150}
                        placeholder="150"
                      />
                    </div>

                    <div>
                      <Label>Bonus to Referral</Label>
                      <Input
                        name="bonus_to_referral"
                        type="number"
                        step="0.01"
                        defaultValue={editingCountry?.bonus_to_referral || 150}
                        placeholder="150"
                      />
                    </div>

                    <div>
                      <Label>Referral Max Usage</Label>
                      <Input
                        name="referral_max_usage"
                        type="number"
                        defaultValue={editingCountry?.referral_max_usage || 10}
                        placeholder="10"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Switch
                        name="business_status"
                        defaultChecked={editingCountry?.business_status !== false}
                      />
                      <Label>Business Active</Label>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="apps" className="space-y-4 mt-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <Smartphone className="w-5 h-5" />
                        iOS App URLs
                      </h4>
                      <div className="grid gap-3">
                        <div>
                          <Label>iOS App Store URL</Label>
                          <Input
                            name="ios_app_url"
                            defaultValue={editingCountry?.ios_app_url}
                            placeholder="https://apps.apple.com/..."
                          />
                        </div>
                        <div>
                          <Label>iOS Client App URL</Label>
                          <Input
                            name="ios_client_app_url"
                            defaultValue={editingCountry?.ios_client_app_url}
                            placeholder="https://apps.apple.com/..."
                          />
                        </div>
                        <div>
                          <Label>iOS Driver App URL</Label>
                          <Input
                            name="ios_driver_app_url"
                            defaultValue={editingCountry?.ios_driver_app_url}
                            placeholder="https://apps.apple.com/..."
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <Smartphone className="w-5 h-5" />
                        Android App URLs
                      </h4>
                      <div className="grid gap-3">
                        <div>
                          <Label>Android Play Store URL</Label>
                          <Input
                            name="android_app_url"
                            defaultValue={editingCountry?.android_app_url}
                            placeholder="https://play.google.com/store/apps/..."
                          />
                        </div>
                        <div>
                          <Label>Android Client App URL</Label>
                          <Input
                            name="android_client_app_url"
                            defaultValue={editingCountry?.android_client_app_url}
                            placeholder="https://play.google.com/store/apps/..."
                          />
                        </div>
                        <div>
                          <Label>Android Driver App URL</Label>
                          <Input
                            name="android_driver_app_url"
                            defaultValue={editingCountry?.android_driver_app_url}
                            placeholder="https://play.google.com/store/apps/..."
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="panels" className="space-y-4 mt-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Admin Panel Name</Label>
                      <Input
                        name="admin_panel_name"
                        defaultValue={editingCountry?.admin_panel_name || 'Admin Panel'}
                        placeholder="Admin Panel"
                      />
                    </div>
                    <div>
                      <Label>Partner Panel Name</Label>
                      <Input
                        name="partner_panel_name"
                        defaultValue={editingCountry?.partner_panel_name || 'Partner Panel'}
                        placeholder="Partner Panel"
                      />
                    </div>
                    <div>
                      <Label>Dispatcher Panel Name</Label>
                      <Input
                        name="dispatcher_panel_name"
                        defaultValue={editingCountry?.dispatcher_panel_name || 'Dispatcher Panel'}
                        placeholder="Dispatcher Panel"
                      />
                    </div>
                    <div>
                      <Label>Hotel Panel Name</Label>
                      <Input
                        name="hotel_panel_name"
                        defaultValue={editingCountry?.hotel_panel_name || 'Hotel Panel'}
                        placeholder="Hotel Panel"
                      />
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="versions" className="space-y-4 mt-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Android User App Version</Label>
                      <Input
                        name="android_user_app_version"
                        defaultValue={editingCountry?.android_user_app_version || '1.0.0'}
                        placeholder="1.0.0"
                      />
                    </div>
                    <div>
                      <Label>Android Provider App Version</Label>
                      <Input
                        name="android_provider_app_version"
                        defaultValue={editingCountry?.android_provider_app_version || '1.0.0'}
                        placeholder="1.0.0"
                      />
                    </div>
                    <div>
                      <Label>iOS User App Version</Label>
                      <Input
                        name="ios_user_app_version"
                        defaultValue={editingCountry?.ios_user_app_version || '1.0.0'}
                        placeholder="1.0.0"
                      />
                    </div>
                    <div>
                      <Label>iOS Provider App Version</Label>
                      <Input
                        name="ios_provider_app_version"
                        defaultValue={editingCountry?.ios_provider_app_version || '1.0.0'}
                        placeholder="1.0.0"
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <div className="flex justify-end gap-3 pt-4 border-t">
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

      {/* Countries Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {countries.length === 0 ? (
          <Card className="md:col-span-2 lg:col-span-3">
            <CardContent className="p-12 text-center">
              <Globe className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 mb-4">No countries configured yet</p>
              <Button
                onClick={() => {
                  setIsDialogOpen(true);
                  setEditingCountry(null);
                }}
                className="bg-[#15B46A] hover:bg-[#0F9456]"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Country
              </Button>
            </CardContent>
          </Card>
        ) : (
          countries.map((country) => (
            <Card key={country.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-xl flex items-center justify-center text-white text-2xl">
                      🌍
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{country.name}</h3>
                      <p className="text-sm text-gray-600">{country.country_code}</p>
                    </div>
                  </div>
                  {country.business_status ? (
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  ) : (
                    <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                  )}
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex justify-between">
                    <span>Currency:</span>
                    <span className="font-semibold">{country.currency_sign} {country.currency}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>User Bonus:</span>
                    <span className="font-semibold">{country.currency_sign}{country.bonus_to_user}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Referral Bonus:</span>
                    <span className="font-semibold">{country.currency_sign}{country.bonus_to_referral}</span>
                  </div>
                </div>

                <div className="flex gap-2">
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
                      if (confirm(`Delete "${country.name}"?`)) {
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
