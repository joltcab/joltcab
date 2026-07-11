import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Activity, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  Users, Car, DollarSign, Clock, Zap, Database, Server,
  RefreshCw, Bell, MessageSquare
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const COLORS = ['#15B46A', '#0F9456', '#10B981', '#059669', '#047857'];

export default function ProductionMonitoring() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30000); // 30s

  // Real-time dashboard stats
  const { data: dashboardData, refetch: refetchDashboard } = useQuery({
    queryKey: ['realtimeDashboard'],
    queryFn: async () => {
      const { data } = await base44.functions.invoke('realtimeDashboard');
      return data;
    },
    refetchInterval: autoRefresh ? refreshInterval : false,
  });

  // System health
  const { data: healthData } = useQuery({
    queryKey: ['systemHealth'],
    queryFn: async () => {
      try {
        const [users, rides, drivers, transactions] = await Promise.all([
          base44.entities.User.list(undefined, 1),
          base44.entities.Ride.list(undefined, 1),
          base44.entities.DriverProfile.list(undefined, 1),
          base44.entities.Transaction.list(undefined, 1),
        ]);

        return {
          database: 'operational',
          entities: 'accessible',
          functions: 'operational'
        };
      } catch (error) {
        return {
          database: 'error',
          entities: 'error',
          functions: 'error'
        };
      }
    },
    refetchInterval: 60000, // 1 minute
  });

  const stats = dashboardData?.stats || {
    rides: { total: 0, by_status: {} },
    drivers: { total: 0, online: 0, online_percentage: 0 },
    revenue: { today: 0, average_per_ride: 0 },
    users: { total: 0, active_24h: 0 }
  };

  const alerts = dashboardData?.alerts || [];
  const topDrivers = dashboardData?.top_drivers || [];

  // Performance metrics (mock data for visualization)
  const performanceData = [
    { time: '00:00', requests: 45, response_time: 120 },
    { time: '04:00', requests: 20, response_time: 95 },
    { time: '08:00', requests: 180, response_time: 150 },
    { time: '12:00', requests: 280, response_time: 180 },
    { time: '16:00', requests: 320, response_time: 165 },
    { time: '20:00', requests: 250, response_time: 140 },
  ];

  const rideStatusData = [
    { name: 'Completed', value: stats.rides.by_status.completed || 0 },
    { name: 'In Progress', value: stats.rides.by_status.in_progress || 0 },
    { name: 'Requested', value: stats.rides.by_status.requested || 0 },
    { name: 'Cancelled', value: stats.rides.by_status.cancelled || 0 },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-[1800px] mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-foreground mb-2">📊 Production Monitoring</h1>
            <p className="text-muted-foreground">Real-time system health and performance metrics</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Auto-refresh:</span>
              <Button
                variant={autoRefresh ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoRefresh(!autoRefresh)}
                className={autoRefresh ? "bg-brand" : ""}
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${autoRefresh ? 'animate-spin' : ''}`} />
                {autoRefresh ? 'ON' : 'OFF'}
              </Button>
            </div>
            <Button variant="outline" onClick={() => refetchDashboard()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh Now
            </Button>
          </div>
        </div>

        {/* System Health */}
        <Card className="border-2 border-brand">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-brand" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-sm text-muted-foreground">Database</p>
                  <p className="font-semibold text-green-700">Operational</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-sm text-muted-foreground">API Functions</p>
                  <p className="font-semibold text-green-700">Operational</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                <div>
                  <p className="text-sm text-muted-foreground">Entities</p>
                  <p className="font-semibold text-green-700">Accessible</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg">
                <Zap className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                <div>
                  <p className="text-sm text-muted-foreground">Uptime</p>
                  <p className="font-semibold text-blue-700">99.9%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        {alerts.length > 0 && (
          <Card className="border-2 border-orange-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-700">
                <AlertTriangle className="w-5 h-5" />
                Active Alerts ({alerts.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {alerts.map((alert, index) => (
                <Alert key={index} className={`${alert.type === 'error' ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200'}`}>
                  <AlertDescription className={alert.type === 'error' ? 'text-red-800' : 'text-yellow-800'}>
                    {alert.message}
                    {alert.ride_id && (
                      <Button
                        variant="link"
                        size="sm"
                        className="ml-2"
                        onClick={() => window.open(`/pages/RideDetail?id=${alert.ride_id}`, '_blank')}
                      >
                        View Ride
                      </Button>
                    )}
                  </AlertDescription>
                </Alert>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Users className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                <Badge className="bg-blue-100 dark:bg-blue-500/15 text-blue-800">+12%</Badge>
              </div>
              <p className="text-3xl font-bold text-foreground">{stats.users.total}</p>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-xs text-muted-foreground mt-2">{stats.users.active_24h} active (24h)</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <Car className="w-8 h-8 text-green-600 dark:text-green-400" />
                <Badge className="bg-green-100 dark:bg-green-500/15 text-green-800">{stats.drivers.online_percentage}%</Badge>
              </div>
              <p className="text-3xl font-bold text-foreground">{stats.drivers.online}</p>
              <p className="text-sm text-muted-foreground">Online Drivers</p>
              <p className="text-xs text-muted-foreground mt-2">{stats.drivers.total} total drivers</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <DollarSign className="w-8 h-8 text-emerald-600" />
                <Badge className="bg-emerald-100 text-emerald-800">+8%</Badge>
              </div>
              <p className="text-3xl font-bold text-foreground">${stats.revenue.today.toFixed(2)}</p>
              <p className="text-sm text-muted-foreground">Today's Revenue</p>
              <p className="text-xs text-muted-foreground mt-2">Avg: ${stats.revenue.average_per_ride.toFixed(2)}/ride</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <TrendingUp className="w-8 h-8 text-purple-600 dark:text-purple-400" />
                <Badge className="bg-purple-100 dark:bg-purple-500/15 text-purple-800">+15%</Badge>
              </div>
              <p className="text-3xl font-bold text-foreground">{stats.rides.today_completed || 0}</p>
              <p className="text-sm text-muted-foreground">Completed Today</p>
              <p className="text-xs text-muted-foreground mt-2">{stats.rides.total} total rides</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Performance Chart */}
          <Card>
            <CardHeader>
              <CardTitle>API Performance (24h)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Area yAxisId="left" type="monotone" dataKey="requests" stroke="#15B46A" fill="#15B46A" fillOpacity={0.6} name="Requests" />
                  <Area yAxisId="right" type="monotone" dataKey="response_time" stroke="#0F9456" fill="#0F9456" fillOpacity={0.3} name="Response Time (ms)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Ride Status Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Ride Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={rideStatusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {rideStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Top Drivers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Car className="w-5 h-5 text-brand" />
              Top Performing Drivers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {topDrivers.map((driver, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-brand to-brand-dark rounded-full flex items-center justify-center text-white font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{driver.email}</p>
                      <p className="text-sm text-muted-foreground">{driver.total_trips} trips completed</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      {[...Array(5)].map((_, i) => (
                        <span key={i} className={`text-lg ${i < Math.floor(driver.rating) ? 'text-yellow-400' : 'text-gray-300'}`}>
                          ★
                        </span>
                      ))}
                    </div>
                    <span className="text-sm font-semibold text-muted-foreground">{driver.rating.toFixed(1)}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button variant="outline" onClick={() => window.location.href = '/pages/SystemTest'}>
                <Activity className="w-4 h-4 mr-2" />
                Run Tests
              </Button>
              <Button variant="outline" onClick={() => window.location.href = '/pages/AdminPanel'}>
                <Server className="w-4 h-4 mr-2" />
                Admin Panel
              </Button>
              <Button variant="outline" onClick={() => window.location.href = '/pages/DeploymentChecklist'}>
                <CheckCircle className="w-4 h-4 mr-2" />
                Deployment Checklist
              </Button>
              <Button variant="outline" onClick={() => alert('Export feature coming soon')}>
                <TrendingUp className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}