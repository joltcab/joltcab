
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Radio,
  MapPin,
  DollarSign,
  TrendingUp,
  Users,
  Navigation,
  Plus,
  Clock,
} from "lucide-react";
import { motion } from "framer-motion";
import AIChat from "../components/AIChat";

export default function DispatcherDashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  const { data: dispatcherProfile } = useQuery({
    queryKey: ["dispatcherProfile"],
    queryFn: () => base44.entities.DispatcherProfile.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const stats = [
    {
      icon: Navigation,
      label: "Today's Dispatches",
      value: "28",
      change: "+12%",
      color: "bg-blue-500",
    },
    {
      icon: DollarSign,
      label: "Commission Earned",
      value: "$840",
      change: "+15%",
      color: "bg-green-500",
    },
    {
      icon: TrendingUp,
      label: "Total Dispatched",
      value: dispatcherProfile?.[0]?.total_dispatched || 0,
      change: "",
      color: "bg-purple-500",
    },
    {
      icon: Users,
      label: "Available Drivers",
      value: "42",
      change: "",
      color: "bg-orange-500",
    },
  ];

  return (
    <>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-gray-900 to-gray-800 rounded-3xl p-8 text-white shadow-xl"
        >
          <h1 className="text-3xl font-bold mb-2">Dispatcher Dashboard 📡</h1>
          <p className="text-white/90">
            Coordinate rides efficiently across your coverage area
          </p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Button
            size="lg"
            className="h-20 bg-gray-900 hover:bg-gray-800 text-white rounded-2xl shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            Dispatch New Ride
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-20 border-2 border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white rounded-2xl"
          >
            <Users className="w-5 h-5 mr-2" />
            Available Drivers
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex items-end justify-between">
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                        <p className="text-sm text-gray-600">{stat.label}</p>
                      </div>
                      {stat.change && (
                        <span className="text-sm font-medium text-green-600">{stat.change}</span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Dispatcher Info */}
        {dispatcherProfile?.[0] && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Radio className="w-5 h-5 text-gray-900" />
                Dispatcher Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm text-gray-500 mb-1">Dispatcher Name</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {dispatcherProfile[0].dispatcher_name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Commission Rate</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {dispatcherProfile[0].commission_rate}%
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Coverage Cities</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {dispatcherProfile[0].coverage_cities?.map((city, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                      >
                        {city}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                    dispatcherProfile[0].status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}>
                    {dispatcherProfile[0].status}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Active Dispatches */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-gray-900" />
              Active Dispatches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <Radio className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">No active dispatches</p>
              <Button className="bg-gray-900 hover:bg-gray-800">
                Start Dispatching
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Chat Component */}
      <AIChat role="dispatcher" />
    </>
  );
}
