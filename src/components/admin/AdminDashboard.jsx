import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  Car,
  DollarSign,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Calendar,
} from "lucide-react";
import { motion } from "framer-motion";

export default function AdminDashboard() {
  const { data: stats } = useQuery({
    queryKey: ['dashboardStats'],
    queryFn: async () => {
      const [users, rides, transactions, drivers] = await Promise.all([
        base44.entities.User.list(),
        base44.entities.Ride.list(),
        base44.entities.Transaction.list(),
        base44.entities.DriverProfile.list(),
      ]);

      const today = new Date().toDateString();
      
      return {
        totalUsers: users.length,
        totalDrivers: drivers.length,
        onlineDrivers: drivers.filter(d => d.is_online).length,
        
        todayRequests: rides.filter(r => 
          new Date(r.created_date).toDateString() === today
        ).length,
        
        completedRequests: rides.filter(r => r.status === 'completed').length,
        
        scheduledRequests: rides.filter(r => 
          r.status === 'requested' && r.scheduled_time
        ).length,
        
        cancelledRequests: rides.filter(r => 
          r.status === 'cancelled'
        ).length,
        
        todayRevenue: transactions
          .filter(t => t.status === 'completed' && 
            new Date(t.created_date).toDateString() === today)
          .reduce((sum, t) => sum + (t.amount || 0), 0),
          
        totalRevenue: transactions
          .filter(t => t.status === 'completed')
          .reduce((sum, t) => sum + (t.amount || 0), 0),
      };
    },
    refetchInterval: 30000,
  });

  const dashboardCards = [
    {
      title: "Today's Requests",
      value: stats?.todayRequests || 0,
      icon: Clock,
      color: "bg-blue-500",
      textColor: "text-blue-600",
    },
    {
      title: "Completed Requests",
      value: stats?.completedRequests || 0,
      icon: CheckCircle,
      color: "bg-green-500",
      textColor: "text-green-600",
    },
    {
      title: "Scheduled Requests",
      value: stats?.scheduledRequests || 0,
      icon: Calendar,
      color: "bg-purple-500",
      textColor: "text-purple-600",
    },
    {
      title: "Cancelled Requests",
      value: stats?.cancelledRequests || 0,
      icon: XCircle,
      color: "bg-red-500",
      textColor: "text-red-600",
    },
    {
      title: "Total Users",
      value: stats?.totalUsers || 0,
      icon: Users,
      color: "bg-indigo-500",
      textColor: "text-indigo-600",
    },
    {
      title: "Total Drivers",
      value: stats?.totalDrivers || 0,
      icon: Car,
      color: "bg-orange-500",
      textColor: "text-orange-600",
    },
    {
      title: "Online Drivers",
      value: stats?.onlineDrivers || 0,
      icon: Car,
      color: "bg-green-500",
      textColor: "text-green-600",
    },
    {
      title: "Today's Revenue",
      value: `$${(stats?.todayRevenue || 0).toFixed(2)}`,
      icon: DollarSign,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {dashboardCards.map((card, index) => {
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
                    {card.title.includes("Online") && (
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                    )}
                  </div>
                  <p className={`text-3xl font-bold ${card.textColor} mb-1`}>
                    {card.value}
                  </p>
                  <p className="text-sm text-gray-600">{card.title}</p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Revenue Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Today's Revenue</p>
                  <p className="text-3xl font-bold text-green-600">
                    ${(stats?.todayRevenue || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-blue-600">
                    ${(stats?.totalRevenue || 0).toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}