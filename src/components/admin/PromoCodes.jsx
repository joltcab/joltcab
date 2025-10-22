import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Tag, Copy, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PromoCodes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [copiedCode, setCopiedCode] = useState(null);
  const queryClient = useQueryClient();

  const { data: promoCodes = [] } = useQuery({
    queryKey: ['promoCodes'],
    queryFn: () => base44.entities.PromoCode.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.PromoCode.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promoCodes'] });
      setIsDialogOpen(false);
      setEditingPromo(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.PromoCode.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promoCodes'] });
      setIsDialogOpen(false);
      setEditingPromo(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.PromoCode.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['promoCodes'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      code: formData.get('code').toUpperCase(),
      discount_type: formData.get('discount_type'),
      discount_value: parseFloat(formData.get('discount_value')),
      max_uses: parseInt(formData.get('max_uses')) || 100,
      used_count: editingPromo?.used_count || 0,
      valid_from: formData.get('valid_from'),
      valid_until: formData.get('valid_until'),
      min_trip_amount: parseFloat(formData.get('min_trip_amount')) || 0,
      max_discount: formData.get('max_discount') ? parseFloat(formData.get('max_discount')) : null,
      active: formData.get('active') === 'on',
    };

    if (editingPromo) {
      updateMutation.mutate({ id: editingPromo.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Promo Codes</h2>
          <p className="text-gray-600 mt-1">Create and manage discount codes for your users</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingPromo(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Create Promo Code
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingPromo ? 'Edit Promo Code' : 'Create New Promo Code'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label>Promo Code *</Label>
                  <div className="flex gap-2">
                    <Input
                      name="code"
                      defaultValue={editingPromo?.code}
                      placeholder="e.g., WELCOME2024"
                      className="uppercase"
                      required
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={(e) => {
                        const input = e.target.closest('div').querySelector('input');
                        input.value = generateRandomCode();
                      }}
                    >
                      Generate
                    </Button>
                  </div>
                </div>

                <div>
                  <Label>Discount Type *</Label>
                  <Select name="discount_type" defaultValue={editingPromo?.discount_type || "percentage"} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount ($)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Discount Value *</Label>
                  <Input
                    name="discount_value"
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.discount_value}
                    placeholder="e.g., 20 for 20% or $20"
                    required
                  />
                </div>

                <div>
                  <Label>Max Uses</Label>
                  <Input
                    name="max_uses"
                    type="number"
                    defaultValue={editingPromo?.max_uses || 100}
                    placeholder="Maximum number of uses"
                  />
                </div>

                <div>
                  <Label>Min Trip Amount ($)</Label>
                  <Input
                    name="min_trip_amount"
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.min_trip_amount || 0}
                    placeholder="Minimum trip cost required"
                  />
                </div>

                <div>
                  <Label>Max Discount ($)</Label>
                  <Input
                    name="max_discount"
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.max_discount}
                    placeholder="Maximum discount (for %)"
                  />
                  <p className="text-xs text-gray-500 mt-1">Only for percentage discounts</p>
                </div>

                <div>
                  <Label>Valid From</Label>
                  <Input
                    name="valid_from"
                    type="date"
                    defaultValue={editingPromo?.valid_from}
                  />
                </div>

                <div>
                  <Label>Valid Until</Label>
                  <Input
                    name="valid_until"
                    type="date"
                    defaultValue={editingPromo?.valid_until}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-semibold text-gray-900">Active</p>
                  <p className="text-sm text-gray-600">Can users use this promo code?</p>
                </div>
                <Switch
                  name="active"
                  defaultChecked={editingPromo?.active ?? true}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingPromo ? 'Update Code' : 'Create Code'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-6">
          {promoCodes.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Tag className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold mb-2">No promo codes yet</p>
              <p className="text-sm">Create your first promo code to offer discounts</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {promoCodes.map((promo) => {
                const isExpired = promo.valid_until && new Date(promo.valid_until) < new Date();
                const usagePercent = (promo.used_count / promo.max_uses) * 100;
                
                return (
                  <div
                    key={promo.id}
                    className="border border-gray-200 rounded-xl p-5 hover:border-[#15B46A] hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Tag className="w-5 h-5 text-[#15B46A]" />
                        <h3 className="font-bold text-gray-900 text-lg">{promo.code}</h3>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(promo.code)}
                      >
                        {copiedCode === promo.code ? (
                          <Check className="w-4 h-4 text-green-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </Button>
                    </div>

                    <div className="bg-gradient-to-r from-[#15B46A]/10 to-[#15B46A]/5 rounded-lg p-3 mb-3">
                      <p className="text-2xl font-bold text-[#15B46A]">
                        {promo.discount_type === 'percentage' ? `${promo.discount_value}%` : `$${promo.discount_value}`}
                      </p>
                      <p className="text-xs text-gray-600">
                        {promo.discount_type === 'percentage' ? 'Off your ride' : 'Discount'}
                      </p>
                    </div>

                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      {promo.min_trip_amount > 0 && (
                        <p>• Min trip: ${promo.min_trip_amount}</p>
                      )}
                      {promo.max_discount && (
                        <p>• Max discount: ${promo.max_discount}</p>
                      )}
                      <p>• Used: {promo.used_count} / {promo.max_uses}</p>
                      {promo.valid_until && (
                        <p>• Expires: {new Date(promo.valid_until).toLocaleDateString()}</p>
                      )}
                    </div>

                    {/* Usage Bar */}
                    <div className="mb-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            usagePercent >= 90 ? 'bg-red-500' : usagePercent >= 70 ? 'bg-yellow-500' : 'bg-green-500'
                          }`}
                          style={{ width: `${Math.min(usagePercent, 100)}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge className={promo.active && !isExpired ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                        {promo.active && !isExpired ? "Active" : isExpired ? "Expired" : "Inactive"}
                      </Badge>
                      {usagePercent >= 100 && (
                        <Badge className="bg-gray-100 text-gray-800">Limit Reached</Badge>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1"
                        onClick={() => {
                          setEditingPromo(promo);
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
                          if (confirm(`Delete promo code ${promo.code}?`)) {
                            deleteMutation.mutate(promo.id);
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}