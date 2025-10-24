import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Users, Car, Globe, Building2, MapPin, CheckCircle, XCircle,
  DollarSign, CreditCard, Wallet, TrendingUp, Calendar, Activity
} from "lucide-react";
import { motion } from "framer-motion";
import {
  BarChart, Bar, PieChart, Pie, AreaChart, Area, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);

      // Fetch all data
      const [users, drivers, countries, cities, rides, transactions] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.DriverProfile.list(),
        base44.entities.Country.list(),
        base44.entities.City.list(),
        base44.entities.Ride.list(),
        base44.entities.Transaction.list()
      ]);

      // Calculate stats (same logic as original)
      const totalUsers = users.filter(u => u.role === 'user').length;
      const totalProviders = drivers.length;
      const totalCountries = countries.length;
      const totalCities = cities.length;

      const totalTrips = rides.length;
      const completedTrips = rides.filter(r => r.status === 'completed').length;
      const cancelledByUser = rides.filter(r => r.status === 'cancelled' && r.cancelled_by === 'passenger').length;
      const cancelledByProvider = rides.filter(r => r.status === 'cancelled' && r.cancelled_by === 'driver').length;
      const cancelledScheduled = rides.filter(r => r.status === 'cancelled' && r.cancelled_by === 'system').length;
      const runningTrips = rides.filter(r => r.status === 'in_progress').length;

      // Payment stats
      const completedRides = rides.filter(r => r.status === 'completed');
      const totalPayment = completedRides.reduce((sum, r) => sum + (r.agreed_price || 0), 0);
      
      const cardPayment = completedRides
        .filter(r => r.payment_method === 'card')
        .reduce((sum, r) => sum + (r.agreed_price || 0), 0);
      
      const cashPayment = completedRides
        .filter(r => r.payment_method === 'cash')
        .reduce((sum, r) => sum + (r.agreed_price || 0), 0);
      
      const walletPayment = completedRides
        .filter(r => r.payment_method === 'wallet')
        .reduce((sum, r) => sum + (r.agreed_price || 0), 0);

      // Referral and promo payments
      const referralTransactions = transactions.filter(t => t.type === 'referral_bonus');
      const promoTransactions = transactions.filter(t => t.type === 'promo_discount');
      
      const totalReferralPayment = referralTransactions.reduce((sum, t) => sum + t.amount, 0);
      const totalPromoPayment = promoTransactions.reduce((sum, t) => sum + t.amount, 0);

      // Calculate earnings
      const providerEarning = totalPayment * 0.85; // 85% to provider
      const adminEarning = totalPayment * 0.15; // 15% admin commission

      // Payment percentages
      const totalPaymentForPercentage = totalPayment || 1;
      const cardPaymentPer = (cardPayment / totalPaymentForPercentage) * 100;
      const cashPaymentPer = (cashPayment / totalPaymentForPercentage) * 100;
      const walletPaymentPer = (walletPayment / totalPaymentForPercentage) * 100;
      const referralPaymentPer = (totalReferralPayment / totalPaymentForPercentage) * 100;
      const promoPaymentPer = (totalPromoPayment / totalPaymentForPercentage) * 100;

      // Monthly registration data
      const monthlyData = getMonthlyRegistrationData(users, drivers, cities, countries);
      
      // Request chart data
      const requestData = [
        { name: 'Cancelled', value: cancelledScheduled },
        { name: 'Cancelled By Provider', value: cancelledByProvider },
        { name: 'Cancelled By User', value: cancelledByUser },
        { name: 'Completed', value: completedTrips }
      ];

      // App version data
      const versionData = getAppVersionData(users, drivers);

      setStats({
        // Totals
        totalUsers,
        totalProviders,
        totalCountries,
        totalCities,
        totalTrips,
        completedTrips,
        cancelledByUser,
        cancelledByProvider,
        cancelledScheduled,
        runningTrips,
        
        // Payments
        totalPayment,
        cardPayment,
        cashPayment,
        walletPayment,
        totalReferralPayment,
        totalPromoPayment,
        remainingPayment: totalPayment - (cardPayment + cashPayment + walletPayment),
        
        // Percentages
        cardPaymentPer,
        cashPaymentPer,
        walletPaymentPer,
        referralPaymentPer,
        promoPaymentPer,
        
        // Earnings
        providerEarning,
        adminEarning,
        
        // Chart data
        monthlyData,
        requestData,
        versionData
      });

    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMonthlyRegistrationData = (users, drivers, cities, countries) => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentYear = new Date().getFullYear();
    
    return months.map((month, index) => {
      const monthUsers = users.filter(u => {
        const date = new Date(u.created_date);
        return date.getMonth() === index && date.getFullYear() === currentYear && u.role === 'user';
      }).length;

      const monthProviders = drivers.filter(d => {
        const date = new Date(d.created_date);
        return date.getMonth() === index && date.getFullYear() === currentYear;
      }).length;

      const monthCities = cities.filter(c => {
        const date = new Date(c.created_date);
        return date.getMonth() === index && date.getFullYear() === currentYear;
      }).length;

      const monthCountries = countries.filter(c => {
        const date = new Date(c.created_date);
        return date.getMonth() === index && date.getFullYear() === currentYear;
      }).length;

      // Partners
      const monthPartners = users.filter(u => {
        const date = new Date(u.created_date);
        return date.getMonth() === index && date.getFullYear() === currentYear && u.role === 'partner';
      }).length;

      return {
        month_name: month,
        user: monthUsers,
        provider: monthProviders,
        partner: monthPartners,
        city: monthCities,
        country: monthCountries
      };
    });
  };

  const getAppVersionData = (users, drivers) => {
    const versions = {};
    
    [...users, ...drivers].forEach(user => {
      const version = user.app_version || 'Unknown';
      const deviceType = user.device_type || 'Unknown';
      const isProvider = drivers.some(d => d.user_email === user.email);
      
      if (!versions[version]) {
        versions[version] = {
          version,
          total_android_user: 0,
          total_ios_user: 0,
          total_android_provider: 0,
          total_ios_provider: 0
        };
      }

      if (isProvider) {
        if (deviceType.toLowerCase().includes('android')) {
          versions[version].total_android_provider++;
        } else if (deviceType.toLowerCase().includes('ios')) {
          versions[version].total_ios_provider++;
        }
      } else {
        if (deviceType.toLowerCase().includes('android')) {
          versions[version].total_android_user++;
        } else if (deviceType.toLowerCase().includes('ios')) {
          versions[version].total_ios_user++;
        }
      }
    });

    return Object.values(versions).filter(v => 
      v.total_android_user > 0 || v.total_ios_user > 0 || 
      v.total_android_provider > 0 || v.total_ios_provider > 0
    );
  };

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const COLORS = ['#3366CC', '#DC3912', '#FF9900', '#109618', '#990099', '#0099C6'];

  const paymentData = [
    { name: 'Card', value: stats.cardPaymentPer },
    { name: 'Cash', value: stats.cashPaymentPer },
    { name: 'Referral', value: stats.referralPaymentPer },
    { name: 'Promotional', value: stats.promoPaymentPer },
    { name: 'Wallet', value: stats.walletPaymentPer }
  ].filter(d => d.value > 0);

  const earningData = [{
    name: 'Earning',
    Referral: stats.totalReferralPayment,
    Promo: stats.totalPromoPayment,
    'Provider Earn': stats.providerEarning,
    'Admin Earn': stats.adminEarning
  }];

  return (
    <div className="space-y-6">
      {/* Stats Carousel Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Users & Providers Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">Platform Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalUsers}</p>
                  <p className="text-xs text-gray-500">Total Users</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Car className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalProviders}</p>
                  <p className="text-xs text-gray-500">Total Providers</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalCountries}</p>
                  <p className="text-xs text-gray-500">Total Countries</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalCities}</p>
                  <p className="text-xs text-gray-500">Total Cities</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Trips Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">Trips Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.totalTrips}</p>
                  <p className="text-xs text-gray-500">Total Trips</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.completedTrips}</p>
                  <p className="text-xs text-gray-500">Completed Trips</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <XCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.cancelledByUser}</p>
                  <p className="text-xs text-gray-500">Cancelled by User</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.runningTrips}</p>
                  <p className="text-xs text-gray-500">Running Trips</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-600">Payment Overview</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${stats.totalPayment.toFixed(0)}</p>
                  <p className="text-xs text-gray-500">Total Payment</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${stats.cardPayment.toFixed(0)}</p>
                  <p className="text-xs text-gray-500">Card</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Wallet className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${stats.walletPayment.toFixed(0)}</p>
                  <p className="text-xs text-gray-500">Wallet</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">${stats.totalReferralPayment.toFixed(0)}</p>
                  <p className="text-xs text-gray-500">Referral</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Payment Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value.toFixed(1)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Earning Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Earning Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={earningData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="Referral" fill="#3366CC" />
                <Bar dataKey="Promo" fill="#DC3912" />
                <Bar dataKey="Provider Earn" fill="#FF9900" />
                <Bar dataKey="Admin Earn" fill="#109618" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Registration Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Monthly Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={stats.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month_name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="user" fill="#3366CC" name="Users" />
                <Bar dataKey="provider" fill="#DC3912" name="Providers" />
                <Bar dataKey="partner" fill="#FF9900" name="Partners" />
                <Bar dataKey="city" fill="#109618" name="Cities" />
                <Bar dataKey="country" fill="#990099" name="Countries" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Request Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Request Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={stats.requestData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#33414E" fill="#33414E" fillOpacity={0.6} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* App Version Chart */}
      <Card>
        <CardHeader>
          <CardTitle>App Version Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={stats.versionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="version" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="total_android_user" fill="#3366CC" name="Android User" />
              <Bar dataKey="total_ios_user" fill="#DC3912" name="iOS User" />
              <Bar dataKey="total_android_provider" fill="#FF9900" name="Android Provider" />
              <Bar dataKey="total_ios_provider" fill="#109618" name="iOS Provider" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}