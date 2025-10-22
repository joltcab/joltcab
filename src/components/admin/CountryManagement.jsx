import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Globe } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function CountryManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCountry, setEditingCountry] = useState(null);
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Country Management</h2>
          <p className="text-gray-600 mt-1">Manage countries where JoltCab operates</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingCountry(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Country
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingCountry ? 'Edit Country' : 'Add New Country'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Country Name *</Label>
                  <Input 
                    name="name" 
                    placeholder="e.g., United States" 
                    defaultValue={editingCountry?.name}
                    required 
                  />
                </div>
                <div>
                  <Label>Country Code *</Label>
                  <Input 
                    name="country_code" 
                    placeholder="e.g., +1" 
                    defaultValue={editingCountry?.country_code}
                    required 
                  />
                </div>
                <div>
                  <Label>Currency *</Label>
                  <Input 
                    name="currency" 
                    placeholder="e.g., USD" 
                    defaultValue={editingCountry?.currency || "USD"}
                    required 
                  />
                </div>
                <div>
                  <Label>Currency Sign *</Label>
                  <Input 
                    name="currency_sign" 
                    placeholder="e.g., $" 
                    defaultValue={editingCountry?.currency_sign || "$"}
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
                  <Label>Referral Max Usage (User)</Label>
                  <Input 
                    name="referral_max_usage" 
                    type="number"
                    defaultValue={editingCountry?.referral_max_usage || 10}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between py-3 border-t border-b">
                <div>
                  <p className="font-semibold text-gray-900">Business In Country</p>
                  <p className="text-sm text-gray-600">Enable/disable operations in this country</p>
                </div>
                <Switch name="business_status" defaultChecked={editingCountry?.business_status !== false} />
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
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

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {countries.map((country) => (
          <Card key={country.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Globe className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => {
                      setEditingCountry(country);
                      setIsDialogOpen(true);
                    }}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-2">{country.name}</h3>
              
              <div className="space-y-2 text-sm text-gray-600 mb-3">
                <p><span className="font-semibold">Currency:</span> {country.currency} ({country.currency_sign})</p>
                <p><span className="font-semibold">Code:</span> {country.country_code}</p>
                <p><span className="font-semibold">User Bonus:</span> {country.currency_sign}{country.bonus_to_user}</p>
              </div>

              <div className="flex gap-2">
                {country.business_status ? (
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                ) : (
                  <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        {countries.length === 0 && (
          <div className="col-span-full text-center py-12">
            <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No countries yet</p>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Country
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}