import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Hotel, Search, Star } from "lucide-react";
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
      star_rating: parseInt(formData.get('star_rating')) || 3,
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
          <p className="text-gray-600 mt-1">Manage hotel partnerships and commissions</p>
        </div>
        <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingHotel(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Hotel Partner
        </Button>
      </div>

      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">{editingHotel ? 'Edit Hotel' : 'Add New Hotel Partner'}</h3>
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
                      placeholder="+1 (555) 123-4567"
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
                      min="0"
                      max="100"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label>Address</Label>
                    <Textarea
                      name="address"
                      defaultValue={editingHotel?.address}
                      placeholder="123 Hotel Ave, City, State, ZIP"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Status</Label>
                    <Select name="status" defaultValue={editingHotel?.status || "pending"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending Approval</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                    {editingHotel ? 'Update' : 'Create'}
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
          placeholder="Search hotels..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredHotels.map((hotel) => (
          <Card key={hotel.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Hotel className="w-6 h-6 text-orange-600" />
                </div>
                {hotel.status === 'active' ? (
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                ) : hotel.status === 'pending' ? (
                  <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-800">Suspended</Badge>
                )}
              </div>

              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-lg font-bold text-gray-900">{hotel.hotel_name}</h3>
                <div className="flex items-center">
                  {Array.from({ length: hotel.star_rating || 3 }).map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-1">{hotel.contact_name}</p>
              <p className="text-xs text-gray-500 mb-4">{hotel.user_email}</p>

              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Commission:</span>
                  <span className="font-semibold">{hotel.commission_rate}%</span>
                </div>
                {hotel.hotel_phone && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-semibold text-xs">{hotel.hotel_phone}</span>
                  </div>
                )}
                {hotel.address && (
                  <div>
                    <span className="text-gray-600 block mb-1">Address:</span>
                    <p className="text-xs text-gray-700">{hotel.address}</p>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditingHotel(hotel);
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
                    if (confirm('Are you sure you want to delete this hotel?')) {
                      deleteMutation.mutate(hotel.id);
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

      {filteredHotels.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Hotel className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No hotel partners found</p>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Hotel Partner
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}