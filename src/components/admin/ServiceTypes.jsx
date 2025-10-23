import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Car, Loader2, Smartphone } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ServiceTypes() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const queryClient = useQueryClient();

  const { data: serviceTypes = [], isLoading } = useQuery({
    queryKey: ['serviceTypes'],
    queryFn: () => base44.entities.ServiceType.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ServiceType.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
      setIsDialogOpen(false);
      setEditingService(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ServiceType.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['serviceTypes'] });
      setIsDialogOpen(false);
      setEditingService(null);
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
      max_space: parseInt(formData.get('max_space')) || 4,
      business_status: formData.get('business_status') === 'on',
      default_selected: formData.get('default_selected') === 'on',
      icon_url: formData.get('icon_url') || '',
      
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

    if (editingService) {
      updateMutation.mutate({ id: editingService.id, data });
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
          <h2 className="text-3xl font-bold text-gray-900">Service Types</h2>
          <p className="text-gray-600 mt-1">Define different vehicle types and service categories</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => setEditingService(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Service Type
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingService ? 'Edit Service Type' : 'Add New Service Type'}</DialogTitle>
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
                      <Label>Service Name *</Label>
                      <Input
                        name="name"
                        defaultValue={editingService?.name}
                        placeholder="e.g., JoltCab X"
                        required
                      />
                    </div>

                    <div>
                      <Label>Service Category *</Label>
                      <Select name="service_type" defaultValue={editingService?.service_type || "Normal"} required>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Normal">Normal</SelectItem>
                          <SelectItem value="Business">Business</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="md:col-span-2">
                      <Label>Description</Label>
                      <Input
                        name="description"
                        defaultValue={editingService?.description}
                        placeholder="Short description of the service"
                      />
                    </div>

                    <div>
                      <Label>Maximum Passengers *</Label>
                      <Input
                        name="max_space"
                        type="number"
                        defaultValue={editingService?.max_space || 4}
                        min="1"
                        max="20"
                        required
                      />
                    </div>

                    <div>
                      <Label>Icon URL (Optional)</Label>
                      <Input
                        name="icon_url"
                        defaultValue={editingService?.icon_url}
                        placeholder="https://..."
                      />
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <Switch
                          name="business_status"
                          defaultChecked={editingService?.business_status !== false}
                        />
                        <Label>Active</Label>
                      </div>

                      <div className="flex items-center gap-2">
                        <Switch
                          name="default_selected"
                          defaultChecked={editingService?.default_selected === true}
                        />
                        <Label>Default</Label>
                      </div>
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
                            defaultValue={editingService?.ios_app_url}
                            placeholder="https://apps.apple.com/..."
                          />
                        </div>
                        <div>
                          <Label>iOS Client App URL</Label>
                          <Input
                            name="ios_client_app_url"
                            defaultValue={editingService?.ios_client_app_url}
                            placeholder="https://apps.apple.com/..."
                          />
                        </div>
                        <div>
                          <Label>iOS Driver App URL</Label>
                          <Input
                            name="ios_driver_app_url"
                            defaultValue={editingService?.ios_driver_app_url}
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
                            defaultValue={editingService?.android_app_url}
                            placeholder="https://play.google.com/store/apps/..."
                          />
                        </div>
                        <div>
                          <Label>Android Client App URL</Label>
                          <Input
                            name="android_client_app_url"
                            defaultValue={editingService?.android_client_app_url}
                            placeholder="https://play.google.com/store/apps/..."
                          />
                        </div>
                        <div>
                          <Label>Android Driver App URL</Label>
                          <Input
                            name="android_driver_app_url"
                            defaultValue={editingService?.android_driver_app_url}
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
                        defaultValue={editingService?.admin_panel_name || 'Admin Panel'}
                        placeholder="Admin Panel"
                      />
                    </div>
                    <div>
                      <Label>Partner Panel Name</Label>
                      <Input
                        name="partner_panel_name"
                        defaultValue={editingService?.partner_panel_name || 'Partner Panel'}
                        placeholder="Partner Panel"
                      />
                    </div>
                    <div>
                      <Label>Dispatcher Panel Name</Label>
                      <Input
                        name="dispatcher_panel_name"
                        defaultValue={editingService?.dispatcher_panel_name || 'Dispatcher Panel'}
                        placeholder="Dispatcher Panel"
                      />
                    </div>
                    <div>
                      <Label>Hotel Panel Name</Label>
                      <Input
                        name="hotel_panel_name"
                        defaultValue={editingService?.hotel_panel_name || 'Hotel Panel'}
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
                        defaultValue={editingService?.android_user_app_version || '1.0.0'}
                        placeholder="1.0.0"
                      />
                    </div>
                    <div>
                      <Label>Android Provider App Version</Label>
                      <Input
                        name="android_provider_app_version"
                        defaultValue={editingService?.android_provider_app_version || '1.0.0'}
                        placeholder="1.0.0"
                      />
                    </div>
                    <div>
                      <Label>iOS User App Version</Label>
                      <Input
                        name="ios_user_app_version"
                        defaultValue={editingService?.ios_user_app_version || '1.0.0'}
                        placeholder="1.0.0"
                      />
                    </div>
                    <div>
                      <Label>iOS Provider App Version</Label>
                      <Input
                        name="ios_provider_app_version"
                        defaultValue={editingService?.ios_provider_app_version || '1.0.0'}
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
                    setEditingService(null);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {editingService ? 'Update' : 'Create'} Service Type
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Service Types Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {serviceTypes.length === 0 ? (
          <Card className="md:col-span-2 lg:col-span-3">
            <CardContent className="p-12 text-center">
              <Car className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-600 mb-4">No service types yet</p>
              <Button
                onClick={() => setIsDialogOpen(true)}
                className="bg-[#15B46A] hover:bg-[#0F9456]"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Service Type
              </Button>
            </CardContent>
          </Card>
        ) : (
          serviceTypes.map((service) => (
            <Card key={service.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-[#15B46A] to-[#0F9456] rounded-xl flex items-center justify-center text-white text-2xl">
                      🚗
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900">{service.name}</h3>
                      <p className="text-sm text-gray-600">{service.service_type}</p>
                    </div>
                  </div>
                </div>

                {service.description && (
                  <p className="text-sm text-gray-600 mb-4">{service.description}</p>
                )}

                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge className="bg-blue-100 text-blue-800">
                    {service.max_space} passengers
                  </Badge>
                  {service.business_status ? (
                    <Badge className="bg-green-100 text-green-800">Active</Badge>
                  ) : (
                    <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                  )}
                  {service.default_selected && (
                    <Badge className="bg-purple-100 text-purple-800">Default</Badge>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="flex-1"
                    onClick={() => {
                      setEditingService(service);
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
                      if (confirm(`Delete "${service.name}"?`)) {
                        deleteMutation.mutate(service.id);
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