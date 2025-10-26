
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Shield, Users, Plus, Edit, Trash2, Search, UserCog,
  CheckCircle, XCircle, Calendar, Loader2
} from "lucide-react";
import { motion } from "framer-motion";

// URL Permissions Array (from original system)
const URL_PERMISSIONS = [
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'today_requests', label: 'Today Requests' },
  { value: 'requests', label: 'All Requests' },
  { value: 'schedules', label: 'Scheduled Rides' },
  { value: 'mapview', label: 'Map View' },
  { value: 'users', label: 'Users Management' },
  { value: 'provider', label: 'Drivers Management' },
  { value: 'corporate', label: 'Corporate Accounts' },
  { value: 'hotel', label: 'Hotel Accounts' },
  { value: 'dispatcher', label: 'Dispatcher Accounts' },
  { value: 'partner', label: 'Partners' },
  { value: 'service_types', label: 'Service Types' },
  { value: 'country', label: 'Countries' },
  { value: 'city', label: 'Cities' },
  { value: 'city_type', label: 'City Type Config' },
  { value: 'promotions', label: 'Promo Codes' },
  { value: 'documents', label: 'Document Types' },
  { value: 'reviews', label: 'Reviews' },
  { value: 'trip_earning', label: 'Trip Earnings' },
  { value: 'daily_earning', label: 'Daily Earnings' },
  { value: 'weekly_earning', label: 'Weekly Earnings' },
  { value: 'wallet_history', label: 'Wallet History' },
  { value: 'transaction_history', label: 'Transaction History' },
  { value: 'pending_payments', label: 'Pending Payments' },
  { value: 'email', label: 'Email Settings' },
  { value: 'sms', label: 'SMS Settings' },
  { value: 'send_mass_notification', label: 'Mass Notifications' },
  { value: 'settings', label: 'System Settings' },
  { value: 'admin_list', label: 'Admin Management' }
];

export default function AdminManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSyncDialogOpen, setIsSyncDialogOpen] = useState(false);
  const [syncEmail, setSyncEmail] = useState("");
  const [makeSuperAdmin, setMakeSuperAdmin] = useState(true);
  const [editingAdmin, setEditingAdmin] = useState(null);
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  const [upgrading, setUpgrading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    type: 1,
    is_active: true
  });
  const queryClient = useQueryClient();

  const { data: admins = [], isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: () => base44.asServiceRole.entities.AdminUser.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const response = await base44.functions.invoke('createAdminUser', data);
      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to create admin');
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      handleCloseDialog();
      alert("Admin created successfully!");
    },
    onError: (error) => {
      alert(`Error creating admin: ${error.message}`);
    }
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }) => {
      const response = await base44.functions.invoke('updateAdminUser', { id, ...data });
      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to update admin');
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      handleCloseDialog();
      alert("Admin updated successfully!");
    },
    onError: (error) => {
      alert(`Error updating admin: ${error.message}`);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.asServiceRole.entities.AdminUser.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      alert("Admin deleted successfully!");
    },
    onError: (error) => {
      alert(`Error deleting admin: ${error.message}`);
    }
  });

  const upgradeMutation = useMutation({
    mutationFn: async (admin_email) => {
      const response = await base44.functions.invoke('upgradeToSuperAdmin', { admin_email });
      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to upgrade admin');
      }
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      alert("✓ Admin upgraded to Super Admin successfully!");
    },
    onError: (error) => {
      alert(`Error upgrading admin: ${error.message}`);
    }
  });

  const syncAdminMutation = useMutation({
    mutationFn: async ({ admin_email, make_super_admin }) => {
      const response = await base44.functions.invoke('syncAdminUser', { 
        admin_email, 
        make_super_admin 
      });
      if (!response.data?.success) {
        throw new Error(response.data?.error || 'Failed to sync admin user');
      }
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      setIsSyncDialogOpen(false);
      setSyncEmail("");
      alert(`✓ AdminUser created successfully!\n\nTemporary Password: ${data.temp_password}\n\n⚠️ SAVE THIS PASSWORD - You won't see it again!`);
    },
    onError: (error) => {
      alert(`Error syncing admin: ${error.message}`);
    }
  });

  const handleOpenDialog = (admin = null) => {
    if (admin) {
      setEditingAdmin(admin);
      setFormData({
        username: admin.username,
        email: admin.email,
        // Password field is intentionally left empty for security,
        // user must re-enter if they wish to change it.
        password: "",
        first_name: admin.first_name || "",
        last_name: admin.last_name || "",
        type: admin.type,
        is_active: admin.is_active
      });
      setSelectedPermissions(admin.url_array || []);
    } else {
      setEditingAdmin(null);
      setFormData({
        username: "",
        email: "",
        password: "",
        first_name: "",
        last_name: "",
        type: 1,
        is_active: true
      });
      setSelectedPermissions([]);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingAdmin(null);
    setFormData({
      username: "",
      email: "",
      password: "",
      first_name: "",
      last_name: "",
      type: 1,
      is_active: true
    });
    setSelectedPermissions([]);
  };

  const togglePermission = (permission) => {
    setSelectedPermissions(prev =>
      prev.includes(permission)
        ? prev.filter(p => p !== permission)
        : [...prev, permission]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.username || !formData.email) {
      alert("Username and email are required");
      return;
    }

    if (!editingAdmin && !formData.password) {
      alert("Password is required for new admin");
      return;
    }

    const submitData = {
      ...formData,
      url_array: selectedPermissions
    };

    // The backend function 'createAdminUser' or 'updateAdminUser' will handle password hashing
    // if formData.password is provided. If formData.password is an empty string for an
    // existing admin, the backend function is expected to ignore it and not update the password.

    if (editingAdmin) {
      updateMutation.mutate({ id: editingAdmin.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleDelete = (admin) => {
    if (confirm(`Delete admin "${admin.username}"? This action cannot be undone.`)) {
      deleteMutation.mutate(admin.id);
    }
  };

  const handleUpgradeToSuperAdmin = async (admin) => {
    if (confirm(`Upgrade "${admin.username}" to Super Admin? This will grant FULL ACCESS to all system resources.`)) {
      setUpgrading(true);
      try {
        await upgradeMutation.mutateAsync(admin.email);
      } finally {
        setUpgrading(false);
      }
    }
  };

  const handleSyncAdmin = () => {
    if (!syncEmail) {
      alert("Please enter an email address");
      return;
    }
    
    if (confirm(`Create AdminUser for "${syncEmail}"${makeSuperAdmin ? ' as Super Admin' : ''}?`)) {
      syncAdminMutation.mutate({ 
        admin_email: syncEmail, 
        make_super_admin: makeSuperAdmin 
      });
    }
  };

  const filteredAdmins = admins.filter(admin =>
    admin.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <UserCog className="w-5 h-5" />
            Admin Management ({admins.length} total admins)
          </CardTitle>
          
          <div className="flex gap-2">
            {/* Sync Admin Button */}
            <Dialog open={isSyncDialogOpen} onOpenChange={setIsSyncDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50">
                  <Users className="w-4 h-4 mr-2" />
                  Sync Admin
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Sync Admin User</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <Alert className="bg-blue-50 border-blue-200">
                    <AlertDescription className="text-blue-800 text-sm">
                      💡 Use this to create an AdminUser record from an existing User with admin role.
                    </AlertDescription>
                  </Alert>

                  <div>
                    <Label>Admin Email</Label>
                    <Input
                      type="email"
                      value={syncEmail}
                      onChange={(e) => setSyncEmail(e.target.value)}
                      placeholder="admin@example.com"
                    />
                  </div>

                  <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg">
                    <Switch
                      checked={makeSuperAdmin}
                      onCheckedChange={setMakeSuperAdmin}
                    />
                    <div>
                      <Label className="text-purple-900">Make Super Admin</Label>
                      <p className="text-xs text-purple-700">Grant full access to all system resources</p>
                    </div>
                  </div>

                  <Alert className="bg-yellow-50 border-yellow-200">
                    <AlertDescription className="text-yellow-800 text-sm">
                      ⚠️ A temporary password will be generated. Save it immediately!
                    </AlertDescription>
                  </Alert>

                  <div className="flex justify-end gap-3">
                    <Button 
                      variant="outline" 
                      onClick={() => {
                        setIsSyncDialogOpen(false);
                        setSyncEmail("");
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleSyncAdmin}
                      disabled={syncAdminMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {syncAdminMutation.isPending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Syncing...
                        </>
                      ) : (
                        <>
                          <Users className="w-4 h-4 mr-2" />
                          Sync Admin
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* Add Admin Button */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => handleOpenDialog()} className="bg-[#15B46A] hover:bg-[#0F9456]">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Admin
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingAdmin ? 'Edit Admin' : 'Add New Admin'}
                  </DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Basic Info */}
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label>Username *</Label>
                      <Input
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        placeholder="admin_username"
                        required
                      />
                    </div>

                    <div>
                      <Label>Email *</Label>
                      <Input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="admin@example.com"
                        required
                      />
                    </div>

                    <div>
                      <Label>First Name</Label>
                      <Input
                        value={formData.first_name}
                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                        placeholder="John"
                      />
                    </div>

                    <div>
                      <Label>Last Name</Label>
                      <Input
                        value={formData.last_name}
                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                        placeholder="Doe"
                      />
                    </div>

                    <div>
                      <Label>Password {!editingAdmin && '*'}</Label>
                      <Input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder={editingAdmin ? "Leave empty to keep current" : "Enter password"}
                        required={!editingAdmin}
                      />
                    </div>

                    <div>
                      <Label>Admin Type</Label>
                      <Select
                        value={String(formData.type)}
                        onValueChange={(v) => setFormData({ ...formData, type: parseInt(v) })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Super Admin (Full Access)</SelectItem>
                          <SelectItem value="1">Regular Admin (Permissions Based)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Active Status */}
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                    <Switch
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                    />
                    <div>
                      <Label>Account Active</Label>
                      <p className="text-sm text-gray-500">
                        {formData.is_active ? 'Admin can login' : 'Admin cannot login'}
                      </p>
                    </div>
                  </div>

                  {/* Permissions */}
                  {formData.type === 1 && (
                    <div className="space-y-3">
                      <Label className="text-base font-semibold">Permissions</Label>
                      <Alert>
                        <Shield className="w-4 h-4" />
                        <AlertDescription>
                          Select which sections this admin can access. Super admins have full access.
                        </AlertDescription>
                      </Alert>

                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-96 overflow-y-auto p-4 bg-gray-50 rounded-lg">
                        {URL_PERMISSIONS.map(perm => (
                          <div
                            key={perm.value}
                            onClick={() => togglePermission(perm.value)}
                            className={`
                              p-3 rounded-lg border-2 cursor-pointer transition-all
                              ${selectedPermissions.includes(perm.value)
                                ? 'border-[#15B46A] bg-green-50'
                                : 'border-gray-200 hover:border-gray-300'
                              }
                            `}
                          >
                            <div className="flex items-start gap-2">
                              <div className={`
                                w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5
                                ${selectedPermissions.includes(perm.value)
                                  ? 'border-[#15B46A] bg-[#15B46A]'
                                  : 'border-gray-300'
                                }
                              `}>
                                {selectedPermissions.includes(perm.value) && (
                                  <CheckCircle className="w-3 h-3 text-white" />
                                )}
                              </div>
                              <span className="text-sm font-medium">{perm.label}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <p className="text-sm text-gray-500">
                        {selectedPermissions.length} permission(s) selected
                      </p>
                    </div>
                  )}

                  {/* Submit */}
                  <div className="flex justify-end gap-3 pt-4 border-t">
                    <Button type="button" variant="outline" onClick={handleCloseDialog}>
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createMutation.isPending || updateMutation.isPending}
                      className="bg-[#15B46A] hover:bg-[#0F9456]"
                    >
                      {(createMutation.isPending || updateMutation.isPending) ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Saving...
                        </>
                      ) : (
                        editingAdmin ? 'Update Admin' : 'Create Admin'
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="mt-4 relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search admins by username or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>

      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
          </div>
        ) : filteredAdmins.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <UserCog className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p>No admins found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredAdmins.map((admin, index) => (
              <motion.div
                key={admin.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-[#15B46A] hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className={`
                    w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold
                    ${admin.type === 0 || admin.admin_role === 'super_admin'
                      ? 'bg-gradient-to-br from-purple-500 to-pink-500'
                      : 'bg-gradient-to-br from-[#15B46A] to-[#0F9456]'}
                  `}>
                    {admin.first_name?.charAt(0) || admin.username?.charAt(0) || 'A'}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900">
                        {admin.first_name && admin.last_name
                          ? `${admin.first_name} ${admin.last_name}`
                          : admin.username
                        }
                      </p>
                      {(admin.type === 0 || admin.admin_role === 'super_admin') && (
                        <Badge className="bg-purple-100 text-purple-800">
                          <Shield className="w-3 h-3 mr-1" />
                          Super Admin
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <span>@{admin.username}</span>
                      <span>•</span>
                      <span>{admin.email}</span>
                      {admin.last_login && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            Last: {new Date(admin.last_login).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                    {admin.type === 1 && admin.url_array?.length > 0 && (
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs">
                          {admin.url_array.length} permission(s)
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {admin.is_active ? (
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Active
                    </Badge>
                  ) : (
                    <Badge className="bg-gray-100 text-gray-800">
                      <XCircle className="w-3 h-3 mr-1" />
                      Inactive
                    </Badge>
                  )}

                  {/* Upgrade to Super Admin Button */}
                  {admin.type !== 0 && admin.admin_role !== 'super_admin' && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleUpgradeToSuperAdmin(admin)}
                      disabled={upgrading}
                      className="text-purple-600 border-purple-200 hover:bg-purple-50"
                    >
                      <Shield className="w-4 h-4 mr-1" />
                      {upgrading ? 'Upgrading...' : 'Upgrade'}
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleOpenDialog(admin)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>

                  <Button
                    size="sm"
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => handleDelete(admin)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
