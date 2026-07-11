import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users, Car, DollarSign, TrendingUp, Clock, CheckCircle,
  XCircle, AlertCircle, Calendar, Globe, MapPin, CreditCard,
  Wallet, Tag, Gift, Percent, PiggyBank, BarChart3
} from "lucide-react";
import { motion } from "framer-motion";
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const [users, rides, drivers, countries, cities] = await Promise.all([
        base44.asServiceRole.entities.User.list(),
        base44.asServiceRole.entities.Ride.list(),
        base44.asServiceRole.entities.DriverProfile.list(),
        base44.asServiceRole.entities.Country.list(),
        base44.asServiceRole.entities.City.list(),
      ]);

      const today = new Date().toDateString();
      
      // Trip Statistics
      const completedRides = rides.filter(r => r.status === 'completed');
      const cancelledByPassenger = rides.filter(r => 
        r.status === 'cancelled' && r.cancelled_by === 'passenger'
      );
      const cancelledByDriver = rides.filter(r => 
        r.status === 'cancelled' && r.cancelled_by === 'driver'
      );
      const cancelledBySystem = rides.filter(r => 
        r.status === 'cancelled' && ['admin', 'system'].includes(r.cancelled_by)
      );
      const runningRides = rides.filter(r => 
        ['requested', 'negotiating', 'accepted', 'in_progress'].includes(r.status)
      );

      // Payment Statistics
      const totalPayments = completedRides.reduce((sum, r) => sum + (r.agreed_price || 0), 0);
      const cardPayments = completedRides
        .filter(r => r.payment_method === 'card')
        .reduce((sum, r) => sum + (r.agreed_price || 0), 0);
      const cashPayments = completedRides
        .filter(r => r.payment_method === 'cash')
        .reduce((sum, r) => sum + (r.agreed_price || 0), 0);
      const walletPayments = completedRides
        .filter(r => r.payment_method === 'wallet')
        .reduce((sum, r) => sum + (r.agreed_price || 0), 0);

      // Earnings (assuming 15% commission)
      const adminEarnings = totalPayments * 0.15;
      const driverEarnings = totalPayments * 0.85;

      // Payment Percentages
      const cardPaymentsPer = totalPayments > 0 ? (cardPayments / totalPayments) * 100 : 0;
      const cashPaymentsPer = totalPayments > 0 ? (cashPayments / totalPayments) * 100 : 0;
      const walletPaymentsPer = totalPayments > 0 ? (walletPayments / totalPayments) * 100 : 0;

      // Monthly Registration Data (last 6 months)
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const currentDate = new Date();
      const monthlyData = [];

      for (let i = 5; i >= 0; i--) {
        const monthDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
        const nextMonth = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 1);
        
        const monthUsers = users.filter(u => {
          const createdDate = new Date(u.created_date);
          return createdDate >= monthDate && createdDate < nextMonth;
        }).length;

        const monthDrivers = drivers.filter(d => {
          const createdDate = new Date(d.created_date);
          return createdDate >= monthDate && createdDate < nextMonth;
        }).length;

        const monthRides = rides.filter(r => {
          const createdDate = new Date(r.created_date);
          return createdDate >= monthDate && createdDate < nextMonth;
        }).length;

        monthlyData.push({
          month: monthNames[monthDate.getMonth()],
          users: monthUsers,
          drivers: monthDrivers,
          rides: monthRides
        });
      }

      return {
        // Basic Stats
        totalUsers: users.length,
        totalDrivers: drivers.length,
        totalCountries: countries.length,
        totalCities: cities.length,
        onlineDrivers: drivers.filter(d => d.is_online).length,

        // Trip Stats
        totalTrips: rides.length,
        todayRequests: rides.filter(r => 
          new Date(r.created_date).toDateString() === today
        ).length,
        completedTrips: completedRides.length,
        cancelledByPassenger: cancelledByPassenger.length,
        cancelledByDriver: cancelledByDriver.length,
        cancelledBySystem: cancelledBySystem.length,
        runningTrips: runningRides.length,

        // Payment Stats
        totalPayments,
        cardPayments,
        cashPayments,
        walletPayments,
        cardPaymentsPer,
        cashPaymentsPer,
        walletPaymentsPer,

        // Earnings
        adminEarnings,
        driverEarnings,

        // Monthly Data
        monthlyData,
      };
    },
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const statsCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "bg-blue-500",
      bgLight: "bg-blue-50",
      textColor: "text-blue-600 dark:text-blue-400"
    },
    {
      title: "Total Drivers",
      value: stats.totalDrivers,
      icon: Car,
      color: "bg-green-500",
      bgLight: "bg-green-50",
      textColor: "text-green-600 dark:text-green-400"
    },
    {
      title: "Online Drivers",
      value: stats.onlineDrivers,
      icon: Car,
      color: "bg-emerald-500",
      bgLight: "bg-emerald-50",
      textColor: "text-emerald-600",
      badge: "Live"
    },
    {
      title: "Countries",
      value: stats.totalCountries,
      icon: Globe,
      color: "bg-purple-500",
      bgLight: "bg-purple-50",
      textColor: "text-purple-600 dark:text-purple-400"
    },
    {
      title: "Cities",
      value: stats.totalCities,
      icon: MapPin,
      color: "bg-orange-500",
      bgLight: "bg-orange-50",
      textColor: "text-orange-600 dark:text-orange-400"
    },
    {
      title: "Today's Requests",
      value: stats.todayRequests,
      icon: Clock,
      color: "bg-indigo-500",
      bgLight: "bg-indigo-50",
      textColor: "text-indigo-600 dark:text-indigo-400"
    },
  ];

  const tripStatsCards = [
    {
      title: "Total Trips",
      value: stats.totalTrips,
      icon: Car,
      color: "bg-muted/500",
      textColor: "text-muted-foreground"
    },
    {
      title: "Completed",
      value: stats.completedTrips,
      icon: CheckCircle,
      color: "bg-green-500",
      textColor: "text-green-600 dark:text-green-400"
    },
    {
      title: "Running",
      value: stats.runningTrips,
      icon: Clock,
      color: "bg-blue-500",
      textColor: "text-blue-600 dark:text-blue-400",
      badge: "Active"
    },
    {
      title: "Cancelled by Users",
      value: stats.cancelledByPassenger,
      icon: XCircle,
      color: "bg-red-500",
      textColor: "text-red-600 dark:text-red-400"
    },
    {
      title: "Cancelled by Drivers",
      value: stats.cancelledByDriver,
      icon: XCircle,
      color: "bg-orange-500",
      textColor: "text-orange-600 dark:text-orange-400"
    },
    {
      title: "Cancelled by System",
      value: stats.cancelledBySystem,
      icon: AlertCircle,
      color: "bg-yellow-500",
      textColor: "text-yellow-600"
    },
  ];

  // Payment Method Distribution Data for Pie Chart
  const paymentData = [
    { name: 'Card', value: stats.cardPayments, color: '#3B82F6' },
    { name: 'Cash', value: stats.cashPayments, color: '#10B981' },
    { name: 'Wallet', value: stats.walletPayments, color: '#8B5CF6' },
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-6">
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {statsCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${card.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    {card.badge && (
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    )}
                  </div>
                  <p className={`text-3xl font-bold ${card.textColor} mb-1`}>
                    {card.value.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Trip Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Car className="w-5 h-5" />
            Trip Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {tripStatsCards.map((card, index) => {
              const Icon = card.icon;
              return (
                <div
                  key={index}
                  className="text-center p-4 rounded-xl bg-muted/50 hover:bg-muted transition-colors"
                >
                  <Icon className={`w-8 h-8 ${card.textColor} mx-auto mb-2`} />
                  <p className={`text-2xl font-bold ${card.textColor} mb-1`}>
                    {card.value.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">{card.title}</p>
                  {card.badge && (
                    <div className="mt-2">
                      <span className="text-xs bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 px-2 py-1 rounded-full">
                        {card.badge}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Revenue & Earnings */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Revenue Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Revenue</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    ${stats.totalPayments.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                </div>
                <TrendingUp className="w-12 h-12 text-green-600 dark:text-green-400 opacity-50" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-blue-50 rounded-xl">
                  <p className="text-xs text-muted-foreground mb-1">Admin Earnings</p>
                  <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                    ${stats.adminEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">15% Commission</p>
                </div>

                <div className="p-4 bg-purple-50 rounded-xl">
                  <p className="text-xs text-muted-foreground mb-1">Driver Earnings</p>
                  <p className="text-xl font-bold text-purple-600 dark:text-purple-400">
                    ${stats.driverEarnings.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">85% of Total</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Payment Methods
            </CardTitle>
          </CardHeader>
          <CardContent>
            {paymentData.length > 0 ? (
              <div className="flex items-center justify-between">
                <div className="space-y-3 flex-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-muted-foreground">Card</span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">
                        ${stats.cardPayments.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {stats.cardPaymentsPer.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-muted-foreground">Cash</span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">
                        ${stats.cashPayments.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {stats.cashPaymentsPer.toFixed(1)}%
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                      <span className="text-sm text-muted-foreground">Wallet</span>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">
                        ${stats.walletPayments.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {stats.walletPaymentsPer.toFixed(1)}%
                      </p>
                    </div>
                  </div>
                </div>

                <div className="w-40 h-40 ml-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={70}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {paymentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No payment data yet</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Registration Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Monthly Registrations (Last 6 Months)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#888" />
                <YAxis stroke="#888" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e0e0e0',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend />
                <Bar dataKey="users" fill="#3B82F6" name="Users" radius={[8, 8, 0, 0]} />
                <Bar dataKey="drivers" fill="#10B981" name="Drivers" radius={[8, 8, 0, 0]} />
                <Bar dataKey="rides" fill="#8B5CF6" name="Rides" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}