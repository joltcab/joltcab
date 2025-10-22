import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Radio, Search, CheckCircle, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function DispatchersManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDispatcher, setEditingDispatcher] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: dispatchers = [] } = useQuery({
    queryKey: ['dispatchers'],
    queryFn: () => base44.entities.DispatcherProfile.list('-created_date'),
  });

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: () => base44.entities.City.list(),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.DispatcherProfile.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatchers'] });
      setIsDialogOpen(false);
      setEditingDispatcher(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.DispatcherProfile.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatchers'] });
      setIsDialogOpen(false);
      setEditingDispatcher(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.DispatcherProfile.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['dispatchers'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const selectedCities = Array.from(formData.getAll('coverage_cities'));
    
    const data = {
      user_email: formData.get('user_email'),
      dispatcher_name: formData.get('dispatcher_name'),
      coverage_cities: selectedCities,
      commission_rate: parseFloat(formData.get('commission_rate')),
      status: formData.get('status'),
    };

    if (editingDispatcher) {
      updateMutation.mutate({ id: editingDispatcher.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredDispatchers = dispatchers.filter(dispatcher =>
    dispatcher.dispatcher_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    dispatcher.user_email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Dispatchers Management</h2>
          <p className="text-gray-600 mt-1">Manage dispatchers who coordinate rides</p>
        </div>
        <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingDispatcher(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Dispatcher
        </Button>
      </div>

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">{editingDispatcher ? 'Edit Dispatcher' : 'Add New Dispatcher'}</h3>
                <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}>×</Button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Email *</Label>
                    <Input
                      name="user_email"
                      type="email"
                      defaultValue={editingDispatcher?.user_email}
                      placeholder="dispatcher@example.com"
                      required
                    />
                  </div>

                  <div>
                    <Label>Dispatcher Name *</Label>
                    <Input
                      name="dispatcher_name"
                      defaultValue={editingDispatcher?.dispatcher_name}
                      placeholder="Company or Name"
                      required
                    />
                  </div>

                  <div>
                    <Label>Commission Rate (%)</Label>
                    <Input
                      name="commission_rate"
                      type="number"
                      step="0.1"
                      defaultValue={editingDispatcher?.commission_rate || 5}
                      min="0"
                      max="100"
                    />
                  </div>

                  <div>
                    <Label>Status</Label>
                    <Select name="status" defaultValue={editingDispatcher?.status || "pending"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="md:col-span-2">
                    <Label>Coverage Cities</Label>
                    <Select name="coverage_cities" multiple>
                      <SelectTrigger>
                        <SelectValue placeholder="Select cities" />
                      </SelectTrigger>
                      <SelectContent>
                        {cities.map((city) => (
                          <SelectItem key={city.id} value={city.id}>
                            {city.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500 mt-1">Hold Ctrl/Cmd to select multiple</p>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                    {editingDispatcher ? 'Update' : 'Create'}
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
          placeholder="Search dispatchers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDispatchers.map((dispatcher) => (
          <Card key={dispatcher.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center">
                  <Radio className="w-6 h-6 text-indigo-600" />
                </div>
                {dispatcher.status === 'active' ? (
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                ) : dispatcher.status === 'pending' ? (
                  <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-800">Suspended</Badge>
                )}
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-1">{dispatcher.dispatcher_name}</h3>
              <p className="text-sm text-gray-600 mb-4">{dispatcher.user_email}</p>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Commission:</span>
                  <span className="font-semibold">{dispatcher.commission_rate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Dispatched:</span>
                  <span className="font-semibold">{dispatcher.total_dispatched || 0}</span>
                </div>
                {dispatcher.coverage_cities && dispatcher.coverage_cities.length > 0 && (
                  <div>
                    <span className="text-gray-600 block mb-1">Coverage:</span>
                    <div className="flex flex-wrap gap-1">
                      {dispatcher.coverage_cities.slice(0, 3).map((cityId, idx) => {
                        const city = cities.find(c => c.id === cityId);
                        return city ? (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {city.name}
                          </Badge>
                        ) : null;
                      })}
                      {dispatcher.coverage_cities.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{dispatcher.coverage_cities.length - 3} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditingDispatcher(dispatcher);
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
                    if (confirm('Are you sure you want to delete this dispatcher?')) {
                      deleteMutation.mutate(dispatcher.id);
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

      {filteredDispatchers.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Radio className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No dispatchers found</p>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Dispatcher
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}