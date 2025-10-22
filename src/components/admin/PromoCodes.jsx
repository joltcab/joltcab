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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Create PromoCode entity first
const PromoCodeEntity = {
  name: "PromoCode",
  type: "object",
  properties: {
    code: { type: "string", description: "Promo code" },
    discount_type: { type: "string", enum: ["percentage", "fixed"], default: "percentage" },
    discount_value: { type: "number", description: "Discount value" },
    max_uses: { type: "number", default: 100, description: "Maximum number of uses" },
    used_count: { type: "number", default: 0, description: "Number of times used" },
    valid_from: { type: "string", format: "date", description: "Valid from date" },
    valid_until: { type: "string", format: "date", description: "Valid until date" },
    min_trip_amount: { type: "number", default: 0, description: "Minimum trip amount" },
    max_discount: { type: "number", description: "Maximum discount amount (for percentage)" },
    active: { type: "boolean", default: true, description: "Is promo code active" },
  },
  required: ["code", "discount_type", "discount_value"]
};

export default function PromoCodes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [copiedCode, setCopiedCode] = useState(null);
  const queryClient = useQueryClient();

  const { data: promoCodes = [] } = useQuery({
    queryKey: ['promoCodes'],
    queryFn: () => base44.entities.PromoCode?.list('-created_date') || Promise.resolve([]),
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
      max_uses: parseInt(formData.get('max_uses')),
      valid_from: formData.get('valid_from'),
      valid_until: formData.get('valid_until'),
      min_trip_amount: parseFloat(formData.get('min_trip_amount')),
      max_discount: parseFloat(formData.get('max_discount')) || null,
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

  const filteredPromoCodes = promoCodes.filter(promo =>
    promo.code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Promo Codes</h2>
          <p className="text-gray-600 mt-1">Manage discount codes for your users</p>
        </div>
        <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingPromo(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Create Promo Code
        </Button>
      </div>

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">{editingPromo ? 'Edit Promo Code' : 'Create New Promo Code'}</h3>
                <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}>×</Button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Label>Promo Code *</Label>
                    <Input
                      name="code"
                      defaultValue={editingPromo?.code}
                      placeholder="e.g., WELCOME50"
                      style={{textTransform: 'uppercase'}}
                      required
                    />
                  </div>

                  <div>
                    <Label>Discount Type *</Label>
                    <Select name="discount_type" defaultValue={editingPromo?.discount_type || "percentage"}>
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
                    <Label>Min Trip Amount ($)</Label>
                    <Input
                      name="min_trip_amount"
                      type="number"
                      step="0.01"
                      defaultValue={editingPromo?.min_trip_amount || 0}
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
                    <Label>Max Discount ($) - Optional</Label>
                    <Input
                      name="max_discount"
                      type="number"
                      step="0.01"
                      defaultValue={editingPromo?.max_discount}
                      placeholder="For percentage discounts"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-900">Active</p>
                    <p className="text-sm text-gray-600">Enable this promo code</p>
                  </div>
                  <Switch name="active" defaultChecked={editingPromo?.active !== false} />
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                    {editingPromo ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search promo codes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPromoCodes.map((promo) => (
          <Card key={promo.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Tag className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-lg">{promo.code}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                        onClick={() => copyToClipboard(promo.code)}
                      >
                        {copiedCode === promo.code ? (
                          <Check className="w-3 h-3 text-green-600" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>
                {promo.active ? (
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                ) : (
                  <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                )}
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Discount:</span>
                  <span className="font-semibold text-[#15B46A]">
                    {promo.discount_type === 'percentage' 
                      ? `${promo.discount_value}% OFF`
                      : `$${promo.discount_value} OFF`
                    }
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Used:</span>
                  <span className="font-semibold">{promo.used_count || 0} / {promo.max_uses}</span>
                </div>
                {promo.min_trip_amount > 0 && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Min Amount:</span>
                    <span className="font-semibold">${promo.min_trip_amount}</span>
                  </div>
                )}
                {promo.valid_until && (
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Expires:</span>
                    <span className="font-semibold">{new Date(promo.valid_until).toLocaleDateString()}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditingPromo(promo);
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
                    if (confirm('Are you sure you want to delete this promo code?')) {
                      deleteMutation.mutate(promo.id);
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

      {filteredPromoCodes.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No promo codes found</p>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Promo Code
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}