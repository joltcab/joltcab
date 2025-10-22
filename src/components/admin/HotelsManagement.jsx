import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Hotel, Search, Star, CheckCircle, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function HotelsManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingHotel, setEditingHotel] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: hotels = [] } = useQuery({
    queryKey: ['hotels'],
    queryFn: () => base44.entities.HotelProfile.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.HotelProfile.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      setIsDialogOpen(false);
      setEditingHotel(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.HotelProfile.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
      setIsDialogOpen(false);
      setEditingHotel(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.HotelProfile.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hotels'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      user_email: formData.get('user_email'),
      hotel_name: formData.get('hotel_name'),
      contact_name: formData.get('contact_name'),
      hotel_phone: formData.get('hotel_phone'),
      address: formData.get('address'),
      star_rating: parseInt(formData.get('star_rating')),
      commission_rate: parseFloat(formData.get('commission_rate')),
      status: formData.get('status'),
    };

    if (editingHotel) {
      updateMutation.mutate({ id: editingHotel.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredHotels = hotels.filter(hotel =>
    hotel.hotel_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hotel.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Hotels Management</h2>
          <p className="text-gray-600 mt-1">Manage hotel partnerships</p>
        </div>
        <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingHotel(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Hotel
        </Button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Hotels</p>
                <p className="text-3xl font-bold text-gray-900">{hotels.length}</p>
              </div>
              <Hotel className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Hotels</p>
                <p className="text-3xl font-bold text-green-600">
                  {hotels.filter(h => h.status === 'active').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {hotels.filter(h => h.status === 'pending').length}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Commission</p>
                <p className="text-3xl font-bold text-blue-600">
                  {(hotels.reduce((sum, h) => sum + (h.commission_rate || 0), 0) / hotels.length || 0).toFixed(1)}%
                </p>
              </div>
              <Star className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by hotel name or contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">{editingHotel ? 'Edit Hotel' : 'Add New Hotel'}</h3>
                <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}>×</Button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Contact Email *</Label>
                    <Input
                      name="user_email"
                      type="email"
                      defaultValue={editingHotel?.user_email}
                      placeholder="contact@hotel.com"
                      required
                    />
                  </div>

                  <div>
                    <Label>Hotel Name *</Label>
                    <Input
                      name="hotel_name"
                      defaultValue={editingHotel?.hotel_name}
                      placeholder="Grand Hotel"
                      required
                    />
                  </div>

                  <div>
                    <Label>Contact Person *</Label>
                    <Input
                      name="contact_name"
                      defaultValue={editingHotel?.contact_name}
                      placeholder="Jane Smith"
                      required
                    />
                  </div>

                  <div>
                    <Label>Hotel Phone</Label>
                    <Input
                      name="hotel_phone"
                      type="tel"
                      defaultValue={editingHotel?.hotel_phone}
                      placeholder="+1 (xxx) xxx-xxxx"
                    />
                  </div>

                  <div>
                    <Label>Star Rating</Label>
                    <Select name="star_rating" defaultValue={String(editingHotel?.star_rating || 3)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">⭐ 1 Star</SelectItem>
                        <SelectItem value="2">⭐⭐ 2 Stars</SelectItem>
                        <SelectItem value="3">⭐⭐⭐ 3 Stars</SelectItem>
                        <SelectItem value="4">⭐⭐⭐⭐ 4 Stars</SelectItem>
                        <SelectItem value="5">⭐⭐⭐⭐⭐ 5 Stars</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Commission Rate (%)</Label>
                    <Input
                      name="commission_rate"
                      type="number"
                      step="0.1"
                      defaultValue={editingHotel?.commission_rate || 10}
                      placeholder="10"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label>Hotel Address</Label>
                    <Textarea
                      name="address"
                      defaultValue={editingHotel?.address}
                      placeholder="123 Hotel Blvd, City, State ZIP"
                      rows={2}
                    />
                  </div>

                  <div>
                    <Label>Account Status</Label>
                    <Select name="status" defaultValue={editingHotel?.status || "pending"}>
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
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                    {editingHotel ? 'Update' : 'Create'} Hotel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Hotels Table */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {filteredHotels.map((hotel) => (
              <div
                key={hotel.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-purple-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {hotel.hotel_name?.charAt(0)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">{hotel.hotel_name}</p>
                      <div className="flex">
                        {[...Array(hotel.star_rating || 3)].map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">Contact: {hotel.contact_name}</p>
                    <p className="text-xs text-gray-500">Commission: {hotel.commission_rate}%</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={
                    hotel.status === 'active' ? 'bg-green-100 text-green-800' :
                    hotel.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {hotel.status}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => { setEditingHotel(hotel); setIsDialogOpen(true); }}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this hotel?')) {
                        deleteMutation.mutate(hotel.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}

            {filteredHotels.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Hotel className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No hotels found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}