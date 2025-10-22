import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Server, Database, Zap, Activity } from "lucide-react";

export default function SystemHealth() {
  const metrics = [
    { label: "API Response Time", value: "145ms", status: "healthy", icon: Zap },
    { label: "Database Queries", value: "1,234/min", status: "healthy", icon: Database },
    { label: "Active Connections", value: "89", status: "healthy", icon: Activity },
    { label: "Server Load", value: "23%", status: "healthy", icon: Server },
  ];

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric, index) => {
          const Icon = metric.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <Icon className="w-5 h-5 text-blue-600" />
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                </div>
                <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                <p className="text-sm text-gray-600">{metric.label}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Logs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm h-64 overflow-y-auto">
            <div>[{new Date().toISOString()}] ✓ System startup complete</div>
            <div>[{new Date().toISOString()}] ✓ Database connected</div>
            <div>[{new Date().toISOString()}] ✓ Redis connected</div>
            <div>[{new Date().toISOString()}] ✓ All services operational</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}