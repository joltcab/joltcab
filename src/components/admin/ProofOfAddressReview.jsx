import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2, XCircle, Loader2, MapPin, FileText, User,
  RefreshCcw, Home, ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function ProofOfAddressReview() {
  const queryClient = useQueryClient();

  const { data: pendingDrivers = [], isLoading } = useQuery({
    queryKey: ['pendingProofOfAddress'],
    queryFn: async () => {
      const drivers = await base44.entities.DriverProfile.filter({
        proof_of_address_doc_1_url: true,
      }, '-updated_date', 50);
      return (drivers || []).filter(
        (d) => d.proof_of_address_doc_1_url && !d.proof_of_address_verified
      );
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (driverEmail) => {
      const { data } = await base44.functions.invoke('verifyProofOfAddress', {
        driver_email: driverEmail,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingProofOfAddress'] });
    },
  });

  const approveMutation = useMutation({
    mutationFn: async (driver) => {
      await base44.entities.DriverProfile.update(driver.id, {
        proof_of_address_verified: true,
        proof_of_address_match_count: 2,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingProofOfAddress'] });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (driver) => {
      await base44.entities.DriverProfile.update(driver.id, {
        proof_of_address_verified: false,
        proof_of_address_match_count: 0,
        registration_status: 'pending_proof_of_address',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingProofOfAddress'] });
    },
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Home className="w-5 h-5 text-brand" />
            Proof of Address Review ({pendingDrivers.length})
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => queryClient.invalidateQueries({ queryKey: ['pendingProofOfAddress'] })}
          >
            <RefreshCcw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-brand mx-auto mb-4" />
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : pendingDrivers.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto mb-4" />
            <p className="text-muted-foreground">No pending proof of address reviews</p>
          </div>
        ) : (
          <div className="grid gap-4">
            <AnimatePresence>
              {pendingDrivers.map((driver, index) => (
                <motion.div
                  key={driver.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="border-border hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row gap-6">
                        {/* Driver Info */}
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-2">
                            <h3 className="text-lg font-semibold text-foreground">
                              {driver.full_name || driver.user_email}
                            </h3>
                            {driver.dual_nationality && driver.nationality !== driver.dual_nationality && (
                              <Badge className="bg-blue-500/15 text-blue-600">Dual Nationality</Badge>
                            )}
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <User className="w-4 h-4" />
                              <span>{driver.user_email}</span>
                            </div>
                            <div className="flex items-start gap-2 text-muted-foreground">
                              <MapPin className="w-4 h-4 mt-0.5" />
                              <div>
                                <p className="font-medium text-foreground">{driver.registered_address || 'No address'}</p>
                                <p className="text-xs">
                                  {driver.registered_city}, {driver.registered_state}, {driver.registered_country}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex flex-wrap gap-2 mt-4">
                            <Button
                              size="sm"
                              className="bg-brand hover:bg-brand-dark"
                              onClick={() => verifyMutation.mutate(driver.user_email)}
                              disabled={verifyMutation.isPending}
                            >
                              {verifyMutation.isPending && verifyMutation.variables === driver.user_email ? (
                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              ) : (
                                <ShieldCheck className="w-4 h-4 mr-2" />
                              )}
                              AI Verify
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 border-green-600 hover:bg-green-50"
                              onClick={() => approveMutation.mutate(driver)}
                              disabled={approveMutation.isPending}
                            >
                              <CheckCircle2 className="w-4 h-4 mr-2" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 border-red-600 hover:bg-red-50"
                              onClick={() => rejectMutation.mutate(driver)}
                              disabled={rejectMutation.isPending}
                            >
                              <XCircle className="w-4 h-4 mr-2" />
                              Reject
                            </Button>
                          </div>
                        </div>

                        {/* Documents */}
                        <div className="flex gap-4">
                          {[1, 2].map((n) => {
                            const url = n === 1 ? driver.proof_of_address_doc_1_url : driver.proof_of_address_doc_2_url;
                            const type = n === 1 ? driver.proof_of_address_doc_1_type : driver.proof_of_address_doc_2_type;
                            return (
                              <div key={n} className="text-center">
                                <div className="w-32 h-40 rounded-lg overflow-hidden bg-muted border border-border cursor-pointer hover:opacity-80" onClick={() => url && window.open(url, '_blank')}>
                                  {url ? (
                                    <img src={url} alt={`Doc ${n}`} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center">
                                      <FileText className="w-8 h-8 text-muted-foreground" />
                                    </div>
                                  )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-1 capitalize">
                                  {type ? type.replace('_', ' ') : `Doc ${n}`}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  );
}