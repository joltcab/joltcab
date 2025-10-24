
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  MapPin, Plus, Edit, Trash2, Search, Building2,
  Plane, Navigation, CheckCircle, XCircle
} from "lucide-react";
import { motion } from "framer-motion";
// import { toast } from "react-hot-toast"; // Removed as requested
import MapWrapper from "../components/maps/MapWrapper";

export default function AdminZoneManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingZone, setEditingZone] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    city_id: "",
    coordinates: [],
    color: "#15B46A",
    is_airport: false,
    business_status: true
  });

  const queryClient = useQueryClient();

  // Fetch data
  const { data: zones = [], isLoading } = useQuery({
    queryKey: ['zones'],
    queryFn: () => base44.entities.Zone.list()
  });

  const { data: cities = [] } = useQuery({
    queryKey: ['cities'],
    queryFn: () => base44.entities.City.list()
  });

  // Save mutation
  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (editingZone) {
        return await base44.entities.Zone.update(editingZone.id, data);
      }
      return await base44.entities.Zone.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['zones']);
      alert(editingZone ? 'Zone updated successfully!' : 'Zone created successfully!');
      handleCloseDialog();
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Zone.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries(['zones']);
      alert('Zone deleted successfully!');
    },
    onError: (error) => {
      alert(`Error: ${error.message}`);
    }
  });

  const handleOpenDialog = (zone = null) => {
    if (zone) {
      setEditingZone(zone);
      setFormData(zone);
    } else {
      setEditingZone(null);
      setFormData({
        name: "",
        city_id: "",
        coordinates: [],
        color: "#15B46A",
        is_airport: false,
        business_status: true
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingZone(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.coordinates.length < 3) {
      alert('Zone must have at least 3 points');
      return;
    }
    saveMutation.mutate(formData);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this zone?')) {
      deleteMutation.mutate(id);
    }
  };

  const handlePolygonComplete = (coordinates) => {
    setFormData({ ...formData, coordinates });
  };

  // Filter zones
  const filteredZones = zones.filter(zone =>
    zone.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Zone Management</h1>
          <p className="text-gray-600 mt-1">Define zones for pricing and service areas</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="bg-[#15B46A]">
          <Plus className="w-4 h-4 mr-2" />
          Add Zone
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search zones..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Zones Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#15B46A]" />
            Zones List ({filteredZones.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-12">
              <div className="inline-block w-8 h-8 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 text-gray-600">Loading zones...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Zone Name</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Color</TableHead>
                    <TableHead>Points</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredZones.map((zone) => {
                    const city = cities.find(c => c.id === zone.city_id);
                    
                    return (
                      <motion.tr
                        key={zone.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="hover:bg-gray-50"
                      >
                        <TableCell className="font-medium">
                          <div className="flex items-center gap-2">
                            {zone.is_airport ? (
                              <Plane className="w-4 h-4 text-purple-500" />
                            ) : (
                              <Navigation className="w-4 h-4 text-[#15B46A]" />
                            )}
                            {zone.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Building2 className="w-4 h-4 text-gray-400" />
                            {city?.name || 'N/A'}
                          </div>
                        </TableCell>
                        <TableCell>
                          {zone.is_airport ? (
                            <Badge className="bg-purple-100 text-purple-800">
                              <Plane className="w-3 h-3 mr-1" />
                              Airport
                            </Badge>
                          ) : (
                            <Badge variant="outline">Regular</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded border"
                              style={{ backgroundColor: zone.color }}
                            />
                            <span className="text-sm text-gray-600">{zone.color}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {zone.coordinates?.length || 0} points
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {zone.business_status ? (
                            <Badge className="bg-green-100 text-green-800">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Active
                            </Badge>
                          ) : (
                            <Badge variant="destructive">
                              <XCircle className="w-3 h-3 mr-1" />
                              Inactive
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleOpenDialog(zone)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(zone.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </TableBody>
              </Table>

              {filteredZones.length === 0 && (
                <div className="text-center py-12">
                  <MapPin className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-600">No zones found</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingZone ? 'Edit Zone' : 'Add New Zone'}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Zone Name *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder="Downtown"
                    required
                  />
                </div>

                <div>
                  <Label>City *</Label>
                  <Select
                    value={formData.city_id}
                    onValueChange={(value) => setFormData({...formData, city_id: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select city" />
                    </SelectTrigger>
                    <SelectContent>
                      {cities.map(city => (
                        <SelectItem key={city.id} value={city.id}>
                          {city.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Zone Color</Label>
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData({...formData, color: e.target.value})}
                      className="w-20"
                    />
                    <Input
                      value={formData.color}
                      onChange={(e) => setFormData({...formData, color: e.target.value})}
                      placeholder="#15B46A"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6">
                  <div>
                    <Label>Airport Zone</Label>
                    <p className="text-xs text-gray-500">Applies airport surcharge</p>
                  </div>
                  <Switch
                    checked={formData.is_airport}
                    onCheckedChange={(checked) => setFormData({...formData, is_airport: checked})}
                  />
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="space-y-2">
              <Label>Draw Zone Polygon</Label>
              <div className="h-96 border rounded-lg overflow-hidden">
                <MapWrapper
                  center={
                    formData.coordinates[0] || 
                    cities.find(c => c.id === formData.city_id) || 
                    { lat: 40.7128, lng: -74.006 }
                  }
                  zoom={13}
                  polygon={formData.coordinates}
                  onPolygonComplete={handlePolygonComplete}
                  enableDrawing={true}
                />
              </div>
              <p className="text-sm text-gray-500">
                Click on the map to draw zone boundaries. Minimum 3 points required.
              </p>
              {formData.coordinates.length > 0 && (
                <p className="text-sm text-[#15B46A]">
                  ✓ {formData.coordinates.length} points defined
                </p>
              )}
            </div>

            {/* Status */}
            <div className="flex items-center justify-between pt-4 border-t">
              <div>
                <Label>Business Status</Label>
                <p className="text-sm text-gray-500">Enable this zone</p>
              </div>
              <Switch
                checked={formData.business_status}
                onCheckedChange={(checked) => setFormData({...formData, business_status: checked})}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" className="bg-[#15B46A]" disabled={saveMutation.isPending}>
                {saveMutation.isPending ? 'Saving...' : editingZone ? 'Update Zone' : 'Create Zone'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
