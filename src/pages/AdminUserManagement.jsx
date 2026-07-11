import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Users, Search, Eye, Edit, Ban, CheckCircle2, XCircle,
  Loader2, ShieldAlert, Car, Building2, Hotel, Radio,
  Mail, Phone, Calendar, MapPin, Shield
} from "lucide-react";
import { motion } from "framer-motion";
import { createPageUrl } from "@/utils";

export default function AdminUserManagement() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [adminType, setAdminType] = useState(null); // 0 = superadmin, 1 = regular admin
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(userData);
      
      // Check admin type
      const adminUsers = await base44.entities.AdminUser.filter({ email: userData.email });
      if (adminUsers && adminUsers[0]) {
        setAdminType(adminUsers[0].type);
      }
    } catch (error) {
      window.location.href = '/';
    } finally {
      setLoading(false);
    }
  };

  // Get all users
  const { data: users = [], isLoading: usersLoading } = useQuery({
    queryKey: ['allUsers'],
    queryFn: () => base44.asServiceRole.entities.User.list('-created_date', 500),
    enabled: !!user,
  });

  // Get driver profiles
  const { data: driverProfiles = [] } = useQuery({
    queryKey: ['driverProfiles'],
    queryFn: () => base44.asServiceRole.entities.DriverProfile.list(undefined, 500),
    enabled: !!user,
  });

  // Get verification data
  const { data: verificationData = [] } = useQuery({
    queryKey: ['verificationData'],
    queryFn: () => base44.asServiceRole.entities.VerificationData.list(undefined, 500),
    enabled: !!user,
  });

  // Update user status
  const updateStatusMutation = useMutation({
    mutationFn: ({ userId, status }) => 
      base44.asServiceRole.entities.User.update(userId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allUsers'] });
    },
  });

  // Impersonate user (for superadmin only)
  const impersonateUser = (userEmail) => {
    if (adminType !== 0) {
      alert('Only SuperAdmin can impersonate users');
      return;
    }
    
    // Store current admin session
    localStorage.setItem('impersonating_from', user.email);
    localStorage.setItem('impersonating_user', userEmail);
    
    // Redirect to user's dashboard
    const userData = users.find(u => u.email === userEmail);
    if (userData) {
      const dashboards = {
        user: "UserDashboard",
        driver: "DriverDashboard",
        corporate: "CorporateDashboard",
        hotel: "HotelDashboard",
        dispatcher: "DispatcherDashboard"
      };
      window.location.href = createPageUrl(dashboards[userData.role] || "UserDashboard");
    }
  };

  // Filter users
  const filteredUsers = users.filter(u => {
    const matchesSearch = 
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phone?.includes(searchTerm);
    
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || u.status === statusFilter;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleIcon = (role) => {
    switch (role) {
      case 'driver': return <Car className="w-4 h-4" />;
      case 'corporate': return <Building2 className="w-4 h-4" />;
      case 'hotel': return <Hotel className="w-4 h-4" />;
      case 'dispatcher': return <Radio className="w-4 h-4" />;
      case 'admin': return <ShieldAlert className="w-4 h-4" />;
      default: return <Users className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      active: 'bg-green-100 dark:bg-green-500/15 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      suspended: 'bg-red-100 dark:bg-red-500/15 text-red-800'
    };
    return <Badge className={styles[status] || 'bg-muted'}>{status}</Badge>;
  };

  const handleViewUser = (userData) => {
    setSelectedUser(userData);
    setViewDialogOpen(true);
  };

  if (loading || usersLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-brand to-brand-dark rounded-3xl p-8 text-white shadow-xl"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">User Management</h1>
              <p className="text-white/90">
                {adminType === 0 ? '🔓 SuperAdmin - Full Access' : '🔒 Regular Admin - Limited Access'}
              </p>
            </div>
            <Users className="w-16 h-16 opacity-20" />
          </div>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold">{users.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Active</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {users.filter(u => u.status === 'active').length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {users.filter(u => u.status === 'pending').length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Suspended</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {users.filter(u => u.status === 'suspended').length}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground">Drivers</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {users.filter(u => u.role === 'driver').length}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, email, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="user">Passengers</SelectItem>
                  <SelectItem value="driver">Drivers</SelectItem>
                  <SelectItem value="corporate">Corporate</SelectItem>
                  <SelectItem value="hotel">Hotels</SelectItem>
                  <SelectItem value="dispatcher">Dispatchers</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle>Users ({filteredUsers.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {filteredUsers.map((userData, index) => {
                const driverProfile = driverProfiles.find(p => p.user_email === userData.email);
                const verification = verificationData.find(v => v.user_email === userData.email);
                
                return (
                  <motion.div
                    key={userData.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-4 flex-1">
                      {/* Avatar */}
                      <div className="w-12 h-12 bg-gradient-to-br from-brand to-brand-dark rounded-full flex items-center justify-center text-white font-bold">
                        {userData.full_name?.charAt(0) || userData.email.charAt(0).toUpperCase()}
                      </div>

                      {/* Info */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-semibold text-foreground">
                            {userData.full_name || 'No name'}
                          </p>
                          <Badge variant="outline" className="flex items-center gap-1">
                            {getRoleIcon(userData.role)}
                            {userData.role}
                          </Badge>
                          {getStatusBadge(userData.status)}
                          {userData.two_factor_enabled && (
                            <Badge variant="outline" className="bg-blue-50 text-blue-700">
                              <Shield className="w-3 h-3 mr-1" />
                              2FA
                            </Badge>
                          )}
                        </div>
                        <div className="flex gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {userData.email}
                          </span>
                          {userData.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {userData.phone}
                            </span>
                          )}
                          {userData.city && (
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3" />
                              {userData.city}
                            </span>
                          )}
                        </div>
                        {driverProfile && (
                          <p className="text-xs text-muted-foreground mt-1">
                            🚗 {driverProfile.vehicle_make} {driverProfile.vehicle_model} • {driverProfile.total_trips} trips
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewUser(userData)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>

                      {adminType === 0 && (
                        <>
                          <Button
                            size="sm"
                            variant="outline"
                            className="text-brand"
                            onClick={() => impersonateUser(userData.email)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>

                          {userData.status === 'active' ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-red-600 dark:text-red-400"
                              onClick={() => updateStatusMutation.mutate({ 
                                userId: userData.id, 
                                status: 'suspended' 
                              })}
                            >
                              <Ban className="w-4 h-4" />
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-green-600 dark:text-green-400"
                              onClick={() => updateStatusMutation.mutate({ 
                                userId: userData.id, 
                                status: 'active' 
                              })}
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* View User Dialog */}
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>User Details</DialogTitle>
            </DialogHeader>
            {selectedUser && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Full Name</p>
                    <p className="font-semibold">{selectedUser.full_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-semibold">{selectedUser.email}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-semibold">{selectedUser.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Role</p>
                    <div className="flex items-center gap-2">
                      {getRoleIcon(selectedUser.role)}
                      <p className="font-semibold capitalize">{selectedUser.role}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    {getStatusBadge(selectedUser.status)}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">2FA Enabled</p>
                    <p className="font-semibold">
                      {selectedUser.two_factor_enabled ? '✅ Yes' : '❌ No'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">2FA Method</p>
                    <p className="font-semibold capitalize">
                      {selectedUser.two_factor_method || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Last Login</p>
                    <p className="font-semibold">
                      {selectedUser.last_login 
                        ? new Date(selectedUser.last_login).toLocaleString()
                        : 'Never'
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Created</p>
                    <p className="font-semibold">
                      {new Date(selectedUser.created_date).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">City</p>
                    <p className="font-semibold">{selectedUser.city || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Country</p>
                    <p className="font-semibold">{selectedUser.country || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Language</p>
                    <p className="font-semibold uppercase">{selectedUser.language || 'EN'}</p>
                  </div>
                </div>

                {adminType === 0 && (
                  <div className="pt-4 border-t">
                    <Button
                      className="w-full bg-brand hover:bg-brand-dark"
                      onClick={() => impersonateUser(selectedUser.email)}
                    >
                      <Shield className="w-4 h-4 mr-2" />
                      Access User Account (SuperAdmin Only)
                    </Button>
                    <p className="text-xs text-muted-foreground text-center mt-2">
                      You will be logged in as this user to troubleshoot issues
                    </p>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}