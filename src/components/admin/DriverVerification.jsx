import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, CheckCircle, XCircle, Clock } from "lucide-react";

export default function DriverVerification() {
  const queryClient = useQueryClient();

  const { data: drivers = [] } = useQuery({
    queryKey: ['driverProfiles'],
    queryFn: () => base44.entities.DriverProfile.list(),
  });

  const updateDriverMutation = useMutation({
    mutationFn: ({ driverId, data }) => 
      base44.entities.DriverProfile.update(driverId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['driverProfiles'] });
    },
  });

  const pendingDrivers = drivers.filter(d => d.background_check_status === 'pending');
  const approvedDrivers = drivers.filter(d => d.background_check_status === 'approved');

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingDrivers.length}</p>
                <p className="text-sm text-gray-600">Pending Review</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{approvedDrivers.length}</p>
                <p className="text-sm text-gray-600">Approved</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                <Shield className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{drivers.length}</p>
                <p className="text-sm text-gray-600">Total Drivers</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Driver Verifications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {pendingDrivers.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Shield className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No pending verifications</p>
              </div>
            ) : (
              pendingDrivers.map((driver) => (
                <div
                  key={driver.id}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-xl"
                >
                  <div>
                    <p className="font-semibold text-gray-900">{driver.user_email}</p>
                    <p className="text-sm text-gray-600">
                      {driver.vehicle_make} {driver.vehicle_model} - {driver.vehicle_plate}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                      onClick={() => updateDriverMutation.mutate({
                        driverId: driver.id,
                        data: { background_check_status: 'approved' }
                      })}
                    >
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600 border-red-200"
                      onClick={() => updateDriverMutation.mutate({
                        driverId: driver.id,
                        data: { background_check_status: 'rejected' }
                      })}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Reject
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}