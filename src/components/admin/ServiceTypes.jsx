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
import { Plus, Edit, Trash2, Car, Search, Star, Loader2, Upload, Image as ImageIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

export default function ServiceTypes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingType, setEditingType] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: serviceTypes = [], isLoading } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => base44.asServiceRole.entities.ServiceType.list('priority'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.asServiceRole.entities.ServiceType.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
      setIsDialogOpen(false);
      setEditingType(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.asServiceRole.entities.ServiceType.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
      setIsDialogOpen(false);
      setEditingType(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.asServiceRole.entities.ServiceType.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
    },
  });

  const setDefaultMutation = useMutation({
    mutationFn: async (id) => {
      // Unset all defaults first
      for (const type of serviceTypes) {
        if (type.id !== id && type.default_selected) {
          await base44.asServiceRole.entities.ServiceType.update(type.id, { default_selected: false });
        }
      }
      // Set new default
      await base44.asServiceRole.entities.ServiceType.update(id, { default_selected: true });
    },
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
      description: formData.get('description') || '',
      max_space: parseInt(formData.get('max_space')) || 4,
      priority: parseInt(formData.get('priority')) || 1,
      business_status: formData.get('business_status') === 'on',
      default_selected: formData.get('default_selected') === 'on',
    };

    if (editingType) {
      updateMutation.mutate({ id: editingType.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredTypes = serviceTypes.filter(type =>
    type.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    type.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
          <h2 className="text-3xl font-bold text-gray-900">Service Types</h2>
          <p className="text-gray-600 mt-1">Manage your vehicle service types</p>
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
                    placeholder="e.g., JoltCab X"
                    required
                  />
                </div>

                <div>
                  <Label>Service Type *</Label>
                  <Select name="service_type" defaultValue={editingType?.service_type || 'Normal'}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="Business">Business / Premium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label>Max Passengers</Label>
                  <Input
                    type="number"
                    name="max_space"
                    defaultValue={editingType?.max_space || 4}
                    min="1"
                    max="20"
                  />
                </div>

                <div>
                  <Label>Priority Order</Label>
                  <Input
                    type="number"
                    name="priority"
                    defaultValue={editingType?.priority || 1}
                    min="1"
                  />
                  <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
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

              <div className="flex items-center gap-6 pt-4 border-t">
                <div className="flex items-center gap-2">
                  <Switch
                    name="business_status"
                    defaultChecked={editingType?.business_status !== false}
                  />
                  <Label>Active</Label>
                </div>

                <div className="flex items-center gap-2">
                  <Switch
                    name="default_selected"
                    defaultChecked={editingType?.default_selected === true}
                  />
                  <Label>Default Selection</Label>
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
          filteredTypes.map((type, index) => (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:shadow-lg transition-shadow relative">
                {type.default_selected && (
                  <div className="absolute top-3 right-3">
                    <Badge className="bg-yellow-100 text-yellow-800 border-0">
                      <Star className="w-3 h-3 mr-1 fill-yellow-600" />
                      Default
                    </Badge>
                  </div>
                )}

                <CardContent className="p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-xl flex items-center justify-center flex-shrink-0">
                      <Car className="w-8 h-8 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-gray-900 text-lg mb-1">{type.name}</h3>
                      <Badge className={type.service_type === 'Business' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}>
                        {type.service_type}
                      </Badge>
                    </div>
                  </div>

                  {type.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {type.description}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
                    <div>
                      <span className="font-semibold">{type.max_space || 4}</span> passengers
                    </div>
                    <div>
                      Priority: <span className="font-semibold">{type.priority || 1}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t">
                    <Badge className={type.business_status ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {type.business_status ? 'Active' : 'Inactive'}
                    </Badge>

                    <div className="flex gap-2">
                      {!type.default_selected && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setDefaultMutation.mutate(type.id)}
                          title="Set as default"
                        >
                          <Star className="w-3 h-3" />
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditingType(type);
                          setIsDialogOpen(true);
                        }}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => {
                          if (confirm(`Delete service type "${type.name}"?`)) {
                            deleteMutation.mutate(type.id);
                          }
                        }}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}