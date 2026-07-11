import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Plus, Edit, Trash2, Tag, Loader2, Calendar, DollarSign, Percent } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function PromoCodes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const queryClient = useQueryClient();

  const { data: promoCodes = [], isLoading } = useQuery({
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
      valid_from: formData.get('valid_from'),
      valid_until: formData.get('valid_until'),
      min_trip_amount: parseFloat(formData.get('min_trip_amount')) || 0,
      max_discount: formData.get('max_discount') ? parseFloat(formData.get('max_discount')) : null,
      active: formData.get('active') === 'on',
    };

    if (editingPromo) {
      updateMutation.mutate({ id: editingPromo.id, data });
    } else {
      createMutation.mutate({ ...data, used_count: 0 });
    }
  };

  const activePromos = promoCodes.filter(p => p.active);
  const expiredPromos = promoCodes.filter(p => new Date(p.valid_until) < new Date());
  const usedUpPromos = promoCodes.filter(p => p.used_count >= p.max_uses);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-foreground">Promo Codes</h2>
          <p className="text-muted-foreground mt-1">Create and manage promotional discount codes</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-brand hover:bg-brand-dark" onClick={() => setEditingPromo(null)}>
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
                    placeholder="SUMMER2024"
                    required
                    className="uppercase"
                  />
                </div>

                <div>
                  <Label>Discount Type *</Label>
                  <Select name="discount_type" defaultValue={editingPromo?.discount_type || "percentage"} required>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage</SelectItem>
                      <SelectItem value="fixed">Fixed Amount</SelectItem>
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
                    placeholder="20"
                    required
                  />
                </div>

                <div>
                  <Label>Max Uses</Label>
                  <Input
                    name="max_uses"
                    type="number"
                    defaultValue={editingPromo?.max_uses || 100}
                    placeholder="100"
                  />
                </div>

                <div>
                  <Label>Valid From *</Label>
                  <Input
                    name="valid_from"
                    type="date"
                    defaultValue={editingPromo?.valid_from}
                    required
                  />
                </div>

                <div>
                  <Label>Valid Until *</Label>
                  <Input
                    name="valid_until"
                    type="date"
                    defaultValue={editingPromo?.valid_until}
                    required
                  />
                </div>

                <div>
                  <Label>Min Trip Amount</Label>
                  <Input
                    name="min_trip_amount"
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.min_trip_amount || 0}
                    placeholder="0"
                  />
                </div>

                <div>
                  <Label>Max Discount (for %)</Label>
                  <Input
                    name="max_discount"
                    type="number"
                    step="0.01"
                    defaultValue={editingPromo?.max_discount}
                    placeholder="Optional"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  name="active"
                  defaultChecked={editingPromo?.active !== false}
                />
                <Label>Active</Label>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-brand hover:bg-brand-dark">
                  {editingPromo ? 'Update' : 'Create'} Promo Code
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Promos</p>
                <p className="text-2xl font-bold text-foreground">{promoCodes.length}</p>
              </div>
              <Tag className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{activePromos.length}</p>
              </div>
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Expired</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{expiredPromos.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-red-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Used Up</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{usedUpPromos.length}</p>
              </div>
              <DollarSign className="w-8 h-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Promo Codes Grid */}
      <div className="grid md:grid-cols-2 gap-4">
        {promoCodes.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <Tag className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-foreground mb-2">No promo codes yet</p>
              <p className="text-muted-foreground">Create your first promotional code</p>
            </CardContent>
          </Card>
        ) : (
          promoCodes.map(promo => {
            const isExpired = new Date(promo.valid_until) < new Date();
            const isUsedUp = promo.used_count >= promo.max_uses;
            const usagePercent = (promo.used_count / promo.max_uses) * 100;

            return (
              <Card key={promo.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-foreground">{promo.code}</h3>
                        {promo.active && !isExpired && !isUsedUp ? (
                          <Badge className="bg-green-100 dark:bg-green-500/15 text-green-800">Active</Badge>
                        ) : isExpired ? (
                          <Badge className="bg-red-100 dark:bg-red-500/15 text-red-800">Expired</Badge>
                        ) : isUsedUp ? (
                          <Badge className="bg-orange-100 dark:bg-orange-500/15 text-orange-800">Used Up</Badge>
                        ) : (
                          <Badge className="bg-muted text-gray-800">Inactive</Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-lg font-semibold text-brand">
                        {promo.discount_type === 'percentage' ? (
                          <>
                            <Percent className="w-5 h-5" />
                            {promo.discount_value}% OFF
                          </>
                        ) : (
                          <>
                            <DollarSign className="w-5 h-5" />
                            ${promo.discount_value} OFF
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm text-muted-foreground mb-4">
                    <div className="flex justify-between">
                      <span>Valid from:</span>
                      <span className="font-semibold">{new Date(promo.valid_from).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Valid until:</span>
                      <span className="font-semibold">{new Date(promo.valid_until).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Min trip:</span>
                      <span className="font-semibold">${promo.min_trip_amount}</span>
                    </div>
                    {promo.max_discount && (
                      <div className="flex justify-between">
                        <span>Max discount:</span>
                        <span className="font-semibold">${promo.max_discount}</span>
                      </div>
                    )}
                  </div>

                  {/* Usage Progress */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span>Usage</span>
                      <span>{promo.used_count} / {promo.max_uses}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-brand h-2 rounded-full transition-all"
                        style={{ width: `${Math.min(usagePercent, 100)}%` }}
                      ></div>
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
                      className="text-red-600 dark:text-red-400 border-red-200 hover:bg-red-50"
                      onClick={() => {
                        if (confirm(`Delete promo code "${promo.code}"?`)) {
                          deleteMutation.mutate(promo.id);
                        }
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}