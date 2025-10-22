import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2, Car, Users, Star } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ServiceTypes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const queryClient = useQueryClient();

  const { data: serviceTypes = [] } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => base44.entities.ServiceType.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ServiceType.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
      setIsDialogOpen(false);
      setEditingType(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ServiceType.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
      setIsDialogOpen(false);
      setEditingType(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ServiceType.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      name: formData.get('name'),
      service_type: formData.get('service_type'),
      description: formData.get('description'),
      icon_url: formData.get('icon_url'),
      max_space: parseInt(formData.get('max_space')),
      business_status: formData.get('business_status') === 'on',
      default_selected: formData.get('default_selected') === 'on',
    };

    if (editingType) {
      updateMutation.mutate({ id: editingType.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getServiceIcon = (type) => {
    const icons = {
      'Normal': '🚗',
      'Business': '🚙',
    };
    return icons[type] || '🚕';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Service Types</h2>
          <p className="text-gray-600 mt-1">Manage vehicle service categories (e.g., JoltCab X, JoltCab XL)</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingType(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Service Type
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{editingType ? 'Edit Service Type' : 'Add New Service Type'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label>Service Name *</Label>
                  <Input
                    name="name"
                    defaultValue={editingType?.name}
                    placeholder="e.g., JoltCab X, JoltCab XL, JoltCab Premium"
                    required
                  />
                </div>

                <div>
                  <Label>Service Type *</Label>
                  <Select name="service_type" defaultValue={editingType?.service_type || "Normal"} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="Business">Business</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Max Passengers *</Label>
                  <Input
                    name="max_space"
                    type="number"
                    min="1"
                    max="8"
                    defaultValue={editingType?.max_space || 4}
                    required
                  />
                </div>

                <div className="md:col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    name="description"
                    defaultValue={editingType?.description}
                    placeholder="Brief description of this service type"
                    rows={3}
                  />
                </div>

                <div className="md:col-span-2">
                  <Label>Icon URL (Optional)</Label>
                  <Input
                    name="icon_url"
                    defaultValue={editingType?.icon_url}
                    placeholder="https://example.com/icon.png"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-900">Business Status</p>
                    <p className="text-sm text-gray-600">Is this service type available?</p>
                  </div>
                  <Switch
                    name="business_status"
                    defaultChecked={editingType?.business_status ?? true}
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <p className="font-semibold text-gray-900">Default Selection</p>
                    <p className="text-sm text-gray-600">Pre-select this type for users?</p>
                  </div>
                  <Switch
                    name="default_selected"
                    defaultChecked={editingType?.default_selected ?? false}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingType ? 'Update Service' : 'Create Service'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-6">
          {serviceTypes.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Car className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold mb-2">No service types yet</p>
              <p className="text-sm">Create your first service type (e.g., JoltCab X)</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {serviceTypes.map((type) => (
                <div
                  key={type.id}
                  className="border border-gray-200 rounded-xl p-5 hover:border-[#15B46A] hover:shadow-lg transition-all"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-xl flex items-center justify-center text-2xl">
                        {getServiceIcon(type.service_type)}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900">{type.name}</h3>
                        <Badge className="mt-1 text-xs">
                          {type.service_type}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {type.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {type.description}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4 pb-4 border-b">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      <span>{type.max_space} seats</span>
                    </div>
                    {type.default_selected && (
                      <Badge className="bg-blue-100 text-blue-800 text-xs">
                        <Star className="w-3 h-3 mr-1" />
                        Default
                      </Badge>
                    )}
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <Badge className={type.business_status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                      {type.business_status ? "Active" : "Inactive"}
                    </Badge>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setEditingType(type);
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
                        if (confirm(`Delete ${type.name}?`)) {
                          deleteMutation.mutate(type.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}