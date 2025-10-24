import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Car, Plus, Edit, FileText, Trash2, AlertCircle, Star, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function VehicleManagement() {
  const [user, setUser] = useState(null);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [vehicleForm, setVehicleForm] = useState({
    name: "",
    plate_no: "",
    model: "",
    make: "",
    color: "",
    passing_year: "",
    service_type_id: "",
    accessibility: [],
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  // Fetch vehicles
  const { data: vehicles = [], isLoading } = useQuery({
    queryKey: ["vehicles", user?.email],
    queryFn: () => base44.entities.Vehicle.filter({ driver_email: user.email }),
    enabled: !!user,
  });

  // Fetch service types
  const { data: serviceTypes = [] } = useQuery({
    queryKey: ["serviceTypes"],
    queryFn: () => base44.entities.ServiceType.filter({ business_status: true }),
  });

  const createVehicleMutation = useMutation({
    mutationFn: (data) =>
      base44.entities.Vehicle.create({ ...data, driver_email: user.email }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      setShowAddVehicle(false);
      resetForm();
    },
  });

  const updateVehicleMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Vehicle.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
      setEditingVehicle(null);
      resetForm();
    },
  });

  const deleteVehicleMutation = useMutation({
    mutationFn: (id) => base44.entities.Vehicle.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    },
  });

  const setDefaultVehicleMutation = useMutation({
    mutationFn: async (id) => {
      // Set all to not default
      await Promise.all(
        vehicles.map((v) => base44.entities.Vehicle.update(v.id, { is_default: false }))
      );
      // Set selected as default
      await base44.entities.Vehicle.update(id, { is_default: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicles"] });
    },
  });

  const resetForm = () => {
    setVehicleForm({
      name: "",
      plate_no: "",
      model: "",
      make: "",
      color: "",
      passing_year: "",
      service_type_id: "",
      accessibility: [],
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const serviceType = serviceTypes.find((st) => st.id === vehicleForm.service_type_id);
    const data = {
      ...vehicleForm,
      service_type_name: serviceType?.name || "",
    };

    if (editingVehicle) {
      updateVehicleMutation.mutate({ id: editingVehicle.id, data });
    } else {
      createVehicleMutation.mutate(data);
    }
  };

  const handleEdit = (vehicle) => {
    setVehicleForm(vehicle);
    setEditingVehicle(vehicle);
    setShowAddVehicle(true);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Vehicles</h1>
            <p className="text-white/90">Manage your registered vehicles</p>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setEditingVehicle(null);
              setShowAddVehicle(true);
            }}
            className="bg-white text-[#15B46A] hover:bg-gray-100"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Vehicle
          </Button>
        </div>
      </motion.div>

      {/* Vehicles Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
        </div>
      ) : vehicles.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Car className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No vehicles added</h3>
            <p className="text-gray-600 mb-6">Add your first vehicle to start accepting rides</p>
            <Button
              onClick={() => setShowAddVehicle(true)}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Vehicle
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          <AnimatePresence>
            {vehicles.map((vehicle) => (
              <motion.div
                key={vehicle.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <Card className={vehicle.is_default ? "border-2 border-[#15B46A]" : ""}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <Car className="w-5 h-5" />
                        {vehicle.name}
                        {vehicle.is_default && (
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        )}
                      </CardTitle>
                      {vehicle.has_expired_documents && (
                        <AlertCircle className="w-5 h-5 text-red-500" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Plate Number</p>
                        <p className="font-semibold">{vehicle.plate_no}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Model</p>
                        <p className="font-semibold">{vehicle.model}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Color</p>
                        <p className="font-semibold">{vehicle.color}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Year</p>
                        <p className="font-semibold">{vehicle.passing_year}</p>
                      </div>
                      <div className="col-span-2">
                        <p className="text-gray-600">Service Type</p>
                        <p className="font-semibold">{vehicle.service_type_name || "N/A"}</p>
                      </div>
                      {vehicle.accessibility?.length > 0 && (
                        <div className="col-span-2">
                          <p className="text-gray-600">Accessibility</p>
                          <p className="font-semibold">{vehicle.accessibility.join(", ")}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(vehicle)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          (window.location.href = createPageUrl("VehicleDocuments") +
                            `?vehicle_id=${vehicle.id}`)
                        }
                        className="flex-1"
                      >
                        <FileText className="w-4 h-4 mr-2" />
                        Documents
                      </Button>
                      {!vehicle.is_default && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDefaultVehicleMutation.mutate(vehicle.id)}
                        >
                          <Star className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm("Delete this vehicle?")) {
                            deleteVehicleMutation.mutate(vehicle.id);
                          }
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add/Edit Vehicle Dialog */}
      <Dialog
        open={showAddVehicle}
        onOpenChange={(open) => {
          setShowAddVehicle(open);
          if (!open) {
            setEditingVehicle(null);
            resetForm();
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingVehicle ? "Edit Vehicle" : "Add New Vehicle"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label>Vehicle Name *</Label>
                <Input
                  value={vehicleForm.name}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, name: e.target.value })}
                  placeholder="My Car"
                  required
                />
              </div>
              <div>
                <Label>Plate Number *</Label>
                <Input
                  value={vehicleForm.plate_no}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, plate_no: e.target.value })
                  }
                  placeholder="ABC-1234"
                  required
                />
              </div>
              <div>
                <Label>Make</Label>
                <Input
                  value={vehicleForm.make}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, make: e.target.value })}
                  placeholder="Toyota"
                />
              </div>
              <div>
                <Label>Model</Label>
                <Input
                  value={vehicleForm.model}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                  placeholder="Camry"
                />
              </div>
              <div>
                <Label>Color</Label>
                <Input
                  value={vehicleForm.color}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                  placeholder="Silver"
                />
              </div>
              <div>
                <Label>Year</Label>
                <Input
                  value={vehicleForm.passing_year}
                  onChange={(e) =>
                    setVehicleForm({ ...vehicleForm, passing_year: e.target.value })
                  }
                  placeholder="2020"
                />
              </div>
              <div className="md:col-span-2">
                <Label>Service Type</Label>
                <Select
                  value={vehicleForm.service_type_id}
                  onValueChange={(value) =>
                    setVehicleForm({ ...vehicleForm, service_type_id: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select service type" />
                  </SelectTrigger>
                  <SelectContent>
                    {serviceTypes.map((st) => (
                      <SelectItem key={st.id} value={st.id}>
                        {st.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAddVehicle(false);
                  setEditingVehicle(null);
                  resetForm();
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  createVehicleMutation.isPending || updateVehicleMutation.isPending
                }
                className="flex-1 bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {createVehicleMutation.isPending || updateVehicleMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : editingVehicle ? (
                  "Update Vehicle"
                ) : (
                  "Add Vehicle"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}