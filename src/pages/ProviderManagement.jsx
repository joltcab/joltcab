
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
  DialogFooter,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  Search, Filter, Download, MoreVertical, User, Car,
  CreditCard, History, Gift, FileText, Wallet, Plus,
  Check, X, ChevronLeft, ChevronRight, Calendar,
  ArrowUpDown
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";
import { toast } from "@/components/ui/use-toast";

export default function ProviderManagement() {
  const [user, setUser] = useState(null);
  const [filters, setFilters] = useState({
    sortField: 'unique_id',
    sortOrder: '1',
    searchField: 'first_name',
    searchValue: '',
    startDate: '',
    endDate: '',
    page: 1,
    pageSize: 20
  });
  
  const [showWalletDialog, setShowWalletDialog] = useState(false);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [walletAmount, setWalletAmount] = useState('');
  
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  // Fetch providers with filters
  const { data: providersData, isLoading } = useQuery({
    queryKey: ['providers', filters],
    queryFn: async () => {
      // Get all driver profiles
      const drivers = await base44.entities.DriverProfile.list();
      
      // Get all users to merge data
      const users = await base44.entities.User.filter({ role: 'driver' });
      
      // Get all rides to calculate stats
      const rides = await base44.entities.Ride.list();
      
      // Get all wallets
      const wallets = await base44.entities.Wallet.list();

      // Merge data
      let providers = drivers.map(driver => {
        const userInfo = users.find(u => u.email === driver.user_email) || {};
        const providerRides = rides.filter(r => r.driver_email === driver.user_email);
        const wallet = wallets.find(w => w.user_email === driver.user_email);

        const totalRequest = providerRides.length;
        const acceptedRequest = providerRides.filter(r => r.status !== 'requested').length;
        const completedRequest = providerRides.filter(r => r.status === 'completed').length;
        const cancelledRequest = providerRides.filter(r => r.status === 'cancelled' && r.cancelled_by === 'driver').length;

        return {
          ...driver,
          ...userInfo,
          unique_id: userInfo.id?.substring(0, 8).toUpperCase() || 'N/A',
          first_name: userInfo.full_name?.split(' ')[0] || '',
          last_name: userInfo.full_name?.split(' ').slice(1).join(' ') || '',
          phone: userInfo.phone || '',
          email: userInfo.email || '',
          created_at: userInfo.created_date || driver.created_date,
          is_approved: driver.background_check_status === 'approved' ? 1 : 0,
          is_active: userInfo.status === 'active' ? 1 : 0,
          is_available: driver.is_online ? 1 : 0,
          picture: userInfo.profile_image || 'https://via.placeholder.com/100',
          device_type: userInfo.device_type || 'Unknown',
          app_version: userInfo.app_version || 'N/A',
          wallet: wallet?.balance || 0,
          total_request: totalRequest,
          accepted_request: acceptedRequest,
          completed_request: completedRequest,
          cancelled_request: cancelledRequest,
          country_phone_code: '+1',
          city: userInfo.city || 'N/A',
          service_type_name: driver.service_type_name || 'N/A'
        };
      });

      // Apply search filter
      if (filters.searchValue) {
        providers = providers.filter(p => {
          const value = String(p[filters.searchField] || '').toLowerCase();
          return value.includes(filters.searchValue.toLowerCase());
        });
      }

      // Apply date filter
      if (filters.startDate) {
        providers = providers.filter(p => {
          const createdDate = new Date(p.created_at);
          const startDate = new Date(filters.startDate);
          return createdDate >= startDate;
        });
      }

      if (filters.endDate) {
        providers = providers.filter(p => {
          const createdDate = new Date(p.created_at);
          const endDate = new Date(filters.endDate);
          return createdDate <= endDate;
        });
      }

      // Apply sorting
      providers.sort((a, b) => {
        const aValue = a[filters.sortField] || '';
        const bValue = b[filters.sortField] || '';
        
        if (filters.sortOrder === '1') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });

      // Calculate total and pages
      const total = providers.length;
      const totalPages = Math.ceil(total / filters.pageSize);
      
      // Apply pagination
      const start = (filters.page - 1) * filters.pageSize;
      const end = start + filters.pageSize;
      const paginatedProviders = providers.slice(start, end);

      return {
        providers: paginatedProviders,
        total,
        totalPages,
        currentPage: filters.page
      };
    },
    enabled: !!user,
  });

  // Approve/Decline provider
  const approveMutation = useMutation({
    mutationFn: async ({ id, isApproved }) => {
      const status = isApproved === 1 ? 'pending' : 'approved';
      await base44.entities.DriverProfile.update(id, {
        background_check_status: status
      });
      
      // Update user status as well
      const driver = providersData.providers.find(p => p.id === id);
      if (driver) {
        await base44.entities.User.update(driver.email, {
          status: status === 'approved' ? 'active' : 'pending'
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['providers'] });
      toast({ title: "Provider status updated successfully" });
    },
  });

  // Add wallet
  const addWalletMutation = useMutation({
    mutationFn: async ({ providerId, amount }) => {
      const provider = providersData.providers.find(p => p.id === providerId);
      if (!provider) throw new Error('Provider not found');

      // Get or create wallet
      const wallets = await base44.entities.Wallet.filter({ user_email: provider.user_email });
      
      if (wallets[0]) {
        // Update existing wallet
        const newBalance = wallets[0].balance + parseFloat(amount);
        await base44.entities.Wallet.update(wallets[0].id, { balance: newBalance });
      } else {
        // Create new wallet
        await base44.entities.Wallet.create({
          user_email: provider.user_email,
          balance: parseFloat(amount),
          currency: 'USD'
        });
      }

      // Create transaction record
      await base44.entities.Transaction.create({
        user_email: provider.user_email,
        type: 'deposit',
        amount: parseFloat(amount),
        currency: 'USD',
        payment_method: 'wallet',
        status: 'completed',
        description: 'Admin added wallet amount'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['providers'] });
      setShowWalletDialog(false);
      setWalletAmount('');
      toast({ title: "Wallet updated successfully" });
    },
  });

  const exportToExcel = () => {
    if (!providersData) return;

    // Create CSV content
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Total Requests', 'Completed', 'Cancelled', 'City', 'Wallet', 'Registered Date'];
    const rows = providersData.providers.map(p => [
      p.unique_id,
      `${p.first_name} ${p.last_name}`,
      p.email,
      `${p.country_phone_code}${p.phone}`,
      p.total_request,
      p.completed_request,
      p.cancelled_request,
      p.city,
      p.wallet,
      format(new Date(p.created_at), 'yyyy-MM-dd')
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    // Download
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `providers_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleAddWallet = (provider) => {
    setSelectedProvider(provider);
    setShowWalletDialog(true);
  };

  if (isLoading || !providersData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters Card */}
      <Card>
        <CardHeader>
          <CardTitle>Provider Management</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            {/* Sort */}
            <div className="space-y-2">
              <Label>Sort By</Label>
              <div className="flex gap-2">
                <Select
                  value={filters.sortField}
                  onValueChange={(value) => setFilters({ ...filters, sortField: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unique_id">ID</SelectItem>
                    <SelectItem value="first_name">Name</SelectItem>
                    <SelectItem value="created_at">Registered Date</SelectItem>
                    <SelectItem value="total_request">Total Requests</SelectItem>
                    <SelectItem value="accepted_request">Accepted</SelectItem>
                    <SelectItem value="completed_request">Completed</SelectItem>
                    <SelectItem value="cancelled_request">Cancelled</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={filters.sortOrder}
                  onValueChange={(value) => setFilters({ ...filters, sortOrder: value })}
                >
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Ascending</SelectItem>
                    <SelectItem value="-1">Descending</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Search */}
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="flex gap-2">
                <Select
                  value={filters.searchField}
                  onValueChange={(value) => setFilters({ ...filters, searchField: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unique_id">ID</SelectItem>
                    <SelectItem value="first_name">Name</SelectItem>
                    <SelectItem value="email">Email</SelectItem>
                    <SelectItem value="city">City</SelectItem>
                  </SelectContent>
                </Select>

                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search..."
                    value={filters.searchValue}
                    onChange={(e) => setFilters({ ...filters, searchValue: e.target.value })}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            {/* Date Filter */}
            <div className="space-y-2">
              <Label>Date Filter</Label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  placeholder="Start Date"
                />
                <Input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  placeholder="End Date"
                />
              </div>
            </div>
          </div>

          {/* Pagination & Export */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters({ ...filters, page: Math.max(1, filters.page - 1) })}
                disabled={filters.page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              
              <span className="text-sm text-gray-600">
                Page {providersData.currentPage} of {providersData.totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setFilters({ ...filters, page: Math.min(providersData.totalPages, filters.page + 1) })}
                disabled={filters.page === providersData.totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <Button onClick={exportToExcel} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export to Excel
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Providers Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Completed</TableHead>
                  <TableHead>Cancelled</TableHead>
                  <TableHead>Accepted</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Profile</TableHead>
                  <TableHead>Service Type</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>App Version</TableHead>
                  <TableHead>Registered</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {providersData.providers.map((provider) => (
                  <TableRow key={provider.id}>
                    <TableCell className="font-mono text-xs">{provider.unique_id}</TableCell>
                    <TableCell>{provider.first_name} {provider.last_name}</TableCell>
                    <TableCell>{provider.email}</TableCell>
                    <TableCell>{provider.country_phone_code}{provider.phone}</TableCell>
                    <TableCell>{provider.total_request}</TableCell>
                    <TableCell>{provider.completed_request}</TableCell>
                    <TableCell>{provider.cancelled_request}</TableCell>
                    <TableCell>{provider.accepted_request}</TableCell>
                    <TableCell>{provider.city}</TableCell>
                    <TableCell>
                      <Badge className={
                        provider.is_active === 1 
                          ? provider.is_available === 1 
                            ? 'bg-green-500' 
                            : 'bg-blue-500'
                          : 'bg-red-500'
                      }>
                        <User className="w-3 h-3" />
                      </Badge>
                    </TableCell>
                    <TableCell>{provider.service_type_name}</TableCell>
                    <TableCell>${provider.wallet}</TableCell>
                    <TableCell className="text-xs">{provider.device_type} - {provider.app_version}</TableCell>
                    <TableCell className="text-xs">
                      {format(new Date(provider.created_at), 'dd MMM yy')}<br />
                      {format(new Date(provider.created_at), 'hh:mm a')}
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem onClick={() => window.location.href = createPageUrl(`ProviderDetail?id=${provider.id}`)}>
                            <User className="w-4 h-4 mr-2" />
                            Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.location.href = createPageUrl(`VehicleManagement?driver_id=${provider.id}`)}>
                            <Car className="w-4 h-4 mr-2" />
                            Vehicles
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.location.href = createPageUrl(`BankDetails?id=${provider.id}`)}>
                            <CreditCard className="w-4 h-4 mr-2" />
                            Bank Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.location.href = createPageUrl(`RideHistory?driver_id=${provider.id}`)}>
                            <History className="w-4 h-4 mr-2" />
                            History
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.location.href = createPageUrl(`ReferralHistory?id=${provider.id}`)}>
                            <Gift className="w-4 h-4 mr-2" />
                            Referral History
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.location.href = createPageUrl(`DocumentVerificationSystem?id=${provider.id}`)}>
                            <FileText className="w-4 h-4 mr-2" />
                            View Documents
                          </DropdownMenuItem>
                          {provider.is_approved === 1 && (
                            <DropdownMenuItem onClick={() => handleAddWallet(provider)}>
                              <Wallet className="w-4 h-4 mr-2" />
                              Add Wallet
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={() => approveMutation.mutate({ id: provider.id, isApproved: provider.is_approved })}
                            className={provider.is_approved === 1 ? 'text-red-600' : 'text-green-600'}
                          >
                            {provider.is_approved === 1 ? (
                              <><X className="w-4 h-4 mr-2" /> Decline</>
                            ) : (
                              <><Check className="w-4 h-4 mr-2" /> Approve</>
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Wallet Dialog */}
      <Dialog open={showWalletDialog} onOpenChange={setShowWalletDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Wallet Amount</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Amount</Label>
              <Input
                type="number"
                step="0.01"
                value={walletAmount}
                onChange={(e) => setWalletAmount(e.target.value)}
                placeholder="Enter amount"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowWalletDialog(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => {
                if (selectedProvider && walletAmount) {
                  addWalletMutation.mutate({
                    providerId: selectedProvider.id,
                    amount: walletAmount
                  });
                }
              }}
              disabled={!walletAmount || addWalletMutation.isPending}
            >
              Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
