import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Tag, Search, Copy, Check } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PromoCodes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedId, setCopiedId] = useState(null);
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
      max_discount: parseFloat(formData.get('max_discount')) || 0,
      active: formData.get('active') === 'on',
    };

    if (editingPromo) {
      updateMutation.mutate({ id: editingPromo.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const copyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredPromoCodes = promoCodes.filter(promo =>
    promo.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getUsagePercent = (promo) => {
    return ((promo.used_count / promo.max_uses) * 100).toFixed(0);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Promo Codes</h2>
          <p className="text-gray-600 mt-1">Manage discount codes and promotional offers</p>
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
                <div>
                  <Label>Promo Code *</Label>
                  <Input
                    name="code"
                    defaultValue={editingPromo?.code}
                    placeholder="e.g., WELCOME50"
                    style={{ textTransform: 'uppercase' }}
                    required
                  />
                </div>

                <div>
                  <Label>Discount Type *</Label>
                  <Select name="discount_type" defaultValue={editingPromo?.discount_type || "percentage"} required>
                    <SelectTrigger>
                      <SelectValue />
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
                    placeholder="e.g., 50 or 10"
                    required
                  />
                </div>

                <div>
                  <Label>Max Uses</Label>
                  <Input
                    name="max_uses"
                    type="number"
                    defaultValue={editingPromo?.max_uses || 100}
                  />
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

                <div>
                  <Label>Min Trip Amount</Label>
                  <Input
                    name="min_trip_amount"
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.min_trip_amount || 0}
                    placeholder="0 = no minimum"
                  />
                </div>

                <div>
                  <Label>Max Discount</Label>
                  <Input
                    name="max_discount"
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.max_discount || 0}
                    placeholder="0 = no limit"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Label className="text-base font-semibold">Active Status</Label>
                  <p className="text-sm text-gray-600">Enable this promo code</p>
                </div>
                <Switch name="active" defaultChecked={editingPromo?.active !== false} />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingPromo ? 'Update Promo Code' : 'Create Promo Code'}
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
              placeholder="Search promo codes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Promo Codes Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {filteredPromoCodes.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <Tag className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-gray-900 mb-2">No promo codes found</p>
              <p className="text-gray-600">Create your first promo code to get started</p>
            </CardContent>
          </Card>
        ) : (
          filteredPromoCodes.map(promo => (
            <Card key={promo.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-red-500 rounded-lg flex items-center justify-center">
                      <Tag className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-xl text-gray-900">{promo.code}</h3>
                        <button
                          onClick={() => copyCode(promo.code, promo.id)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          {copiedId === promo.id ? (
                            <Check className="w-4 h-4 text-green-500" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <p className="text-2xl font-bold text-[#15B46A] mt-1">
                        {promo.discount_type === 'percentage' ? `${promo.discount_value}% OFF` : `$${promo.discount_value} OFF`}
                      </p>
                    </div>
                  </div>
                  <Badge className={promo.active ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                    {promo.active ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  {promo.min_trip_amount > 0 && (
                    <p>Min. Trip: ${promo.min_trip_amount}</p>
                  )}
                  {promo.max_discount > 0 && promo.discount_type === 'percentage' && (
                    <p>Max Discount: ${promo.max_discount}</p>
                  )}
                  {promo.valid_from && promo.valid_until && (
                    <p>Valid: {new Date(promo.valid_from).toLocaleDateString()} - {new Date(promo.valid_until).toLocaleDateString()}</p>
                  )}
                </div>

                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Usage</span>
                    <span className="font-semibold">{promo.used_count} / {promo.max_uses}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-[#15B46A] h-2 rounded-full transition-all"
                      style={{ width: `${getUsagePercent(promo)}%` }}
                    />
                  </div>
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
                    <Edit className="w-3 h-3 mr-1" />
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this promo code?')) {
                        deleteMutation.mutate(promo.id);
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