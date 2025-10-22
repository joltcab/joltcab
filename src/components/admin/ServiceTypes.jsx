import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Car, Search, Users } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function ServiceTypes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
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
      max_space: parseInt(formData.get('max_space')),
      business_status: formData.get('business_status') === 'on',
      default_selected: formData.get('default_selected') === 'on',
      icon_url: formData.get('icon_url'),
    };

    if (editingType) {
      updateMutation.mutate({ id: editingType.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredTypes = serviceTypes.filter(type =>
    type.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const serviceTypeIcons = {
    'Normal': '🚗',
    'Business': '💼',
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Service Types</h2>
          <p className="text-gray-600 mt-1">Manage vehicle types and service categories</p>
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
                <div>
                  <Label>Service Name *</Label>
                  <Input
                    name="name"
                    defaultValue={editingType?.name}
                    placeholder="e.g., JoltCab X, JoltCab XL"
                    required
                  />
                </div>

                <div>
                  <Label>Category *</Label>
                  <Select name="service_type" defaultValue={editingType?.service_type || "Normal"} required>
                    <SelectTrigger>
                      <SelectValue />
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
                    defaultValue={editingType?.max_space || 4}
                    min="1"
                    max="20"
                    required
                  />
                </div>

                <div>
                  <Label>Icon URL</Label>
                  <Input
                    name="icon_url"
                    defaultValue={editingType?.icon_url}
                    placeholder="https://..."
                  />
                </div>
              </div>

              <div>
                <Label>Description</Label>
                <Textarea
                  name="description"
                  defaultValue={editingType?.description}
                  placeholder="Describe this service type..."
                  rows={3}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <Label className="text-base font-semibold">Business Status</Label>
                    <p className="text-sm text-gray-600">Enable this service type</p>
                  </div>
                  <Switch name="business_status" defaultChecked={editingType?.business_status !== false} />
                </div>

                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div>
                    <Label className="text-base font-semibold">Default Selection</Label>
                    <p className="text-sm text-gray-600">Select by default in the app</p>
                  </div>
                  <Switch name="default_selected" defaultChecked={editingType?.default_selected === true} />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingType ? 'Update Service Type' : 'Create Service Type'}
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
              placeholder="Search service types..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Service Types Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredTypes.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="p-12 text-center">
              <Car className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold text-gray-900 mb-2">No service types found</p>
              <p className="text-gray-600">Add your first service type to get started</p>
            </CardContent>
          </Card>
        ) : (
          filteredTypes.map(type => (
            <Card key={type.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-xl flex items-center justify-center text-2xl">
                      {type.icon_url ? (
                        <img src={type.icon_url} alt={type.name} className="w-8 h-8" />
                      ) : (
                        serviceTypeIcons[type.service_type] || '🚗'
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{type.name}</h3>
                      <Badge variant="outline" className="mt-1">
                        {type.service_type}
                      </Badge>
                    </div>
                  </div>
                  {type.default_selected && (
                    <Badge className="bg-blue-100 text-blue-800">Default</Badge>
                  )}
                </div>

                {type.description && (
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    {type.description}
                  </p>
                )}

                <div className="flex items-center gap-4 mb-3 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    <span>{type.max_space} passengers</span>
                  </div>
                  <Badge className={type.business_status ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                    {type.business_status ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="flex gap-2 pt-3 border-t border-gray-100">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setEditingType(type);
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
                      if (confirm('Are you sure you want to delete this service type?')) {
                        deleteMutation.mutate(type.id);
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