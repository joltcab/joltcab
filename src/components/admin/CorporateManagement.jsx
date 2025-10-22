import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Briefcase, Search, CheckCircle, XCircle, Clock, Trash2, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function CorporateManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const queryClient = useQueryClient();

  const { data: corporates = [] } = useQuery({
    queryKey: ['corporateProfiles'],
    queryFn: () => base44.entities.CorporateProfile.list('-created_date'),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.entities.CorporateProfile.update(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['corporateProfiles'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CorporateProfile.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['corporateProfiles'] });
    },
  });

  const filteredCorporates = corporates.filter(corporate => {
    const matchesSearch = corporate.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         corporate.contact_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         corporate.user_email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || corporate.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getUserInfo = (email) => {
    return users.find(u => u.email === email);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Corporate Accounts</h2>
          <p className="text-gray-600 mt-1">Manage corporate clients and their teams</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className="bg-yellow-100 text-yellow-800">
            {corporates.filter(c => c.status === 'pending').length} Pending
          </Badge>
          <Badge className="bg-green-100 text-green-800">
            {corporates.filter(c => c.status === 'active').length} Active
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search companies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="suspended">Suspended</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Corporates List */}
      <Card>
        <CardContent className="p-6">
          {filteredCorporates.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <p className="text-lg font-semibold mb-2">No corporate accounts found</p>
              <p className="text-sm">Corporate clients will appear here after registration</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCorporates.map((corporate) => {
                const user = getUserInfo(corporate.user_email);
                return (
                  <div
                    key={corporate.id}
                    className="border border-gray-200 rounded-xl p-5 hover:border-[#15B46A] hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-800 rounded-full flex items-center justify-center text-white text-2xl font-bold">
                          <Briefcase className="w-8 h-8" />
                        </div>
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-bold text-gray-900">{corporate.company_name}</h3>
                            <Badge className={getStatusColor(corporate.status)}>
                              {corporate.status}
                            </Badge>
                          </div>
                          
                          <div className="grid md:grid-cols-2 gap-3 text-sm text-gray-600">
                            <div>
                              <p className="font-semibold text-gray-700">Contact Person</p>
                              <p>👤 {corporate.contact_name}</p>
                              <p>📧 {corporate.user_email}</p>
                              {corporate.company_phone && <p>📞 {corporate.company_phone}</p>}
                            </div>
                            
                            <div>
                              <p className="font-semibold text-gray-700">Company Details</p>
                              {corporate.tax_id && <p>🏢 Tax ID: {corporate.tax_id}</p>}
                              {corporate.employee_count && (
                                <p className="flex items-center gap-1">
                                  <Users className="w-4 h-4" />
                                  {corporate.employee_count} employees
                                </p>
                              )}
                            </div>
                          </div>

                          {corporate.billing_address && (
                            <div className="mt-3 text-sm text-gray-600">
                              <p className="font-semibold text-gray-700">Billing Address:</p>
                              <p>📍 {corporate.billing_address}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 ml-4">
                        {corporate.status === 'pending' && (
                          <>
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => updateStatusMutation.mutate({ id: corporate.id, status: 'active' })}
                            >
                              <CheckCircle className="w-4 h-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 border-red-200 hover:bg-red-50"
                              onClick={() => updateStatusMutation.mutate({ id: corporate.id, status: 'suspended' })}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              Reject
                            </Button>
                          </>
                        )}
                        
                        {corporate.status === 'active' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-orange-600 border-orange-200 hover:bg-orange-50"
                            onClick={() => updateStatusMutation.mutate({ id: corporate.id, status: 'suspended' })}
                          >
                            <Clock className="w-4 h-4 mr-1" />
                            Suspend
                          </Button>
                        )}
                        
                        {corporate.status === 'suspended' && (
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white"
                            onClick={() => updateStatusMutation.mutate({ id: corporate.id, status: 'active' })}
                          >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Activate
                          </Button>
                        )}

                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          onClick={() => {
                            if (confirm(`Delete corporate account ${corporate.company_name}?`)) {
                              deleteMutation.mutate(corporate.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Registration Date */}
                    <div className="mt-4 pt-4 border-t text-xs text-gray-500">
                      Registered: {new Date(corporate.created_date).toLocaleDateString()}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}