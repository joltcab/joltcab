import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, Users, Car, DollarSign } from "lucide-react";

export default function Analytics({ stats }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Analytics Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="p-4 bg-blue-50 rounded-xl">
            <Users className="w-8 h-8 text-blue-600 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.totalUsers || 0}</p>
            <p className="text-sm text-gray-600">Total Users</p>
          </div>

          <div className="p-4 bg-green-50 rounded-xl">
            <Car className="w-8 h-8 text-green-600 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.totalTrips || 0}</p>
            <p className="text-sm text-gray-600">Total Trips</p>
          </div>

          <div className="p-4 bg-purple-50 rounded-xl">
            <DollarSign className="w-8 h-8 text-purple-600 mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              ${(stats?.totalRevenue || 0).toFixed(2)}
            </p>
            <p className="text-sm text-gray-600">Total Revenue</p>
          </div>

          <div className="p-4 bg-orange-50 rounded-xl">
            <Users className="w-8 h-8 text-orange-600 mb-2" />
            <p className="text-2xl font-bold text-gray-900">{stats?.totalDrivers || 0}</p>
            <p className="text-sm text-gray-600">Active Drivers</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}