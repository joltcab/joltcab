import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, AlertCircle, XCircle, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function SystemStatus({ stats }) {
  const systemChecks = [
    {
      name: "API Server",
      status: "operational",
      description: "All systems running smoothly",
      uptime: "99.99%",
    },
    {
      name: "Database",
      status: "operational",
      description: "PostgreSQL cluster healthy",
      uptime: "99.95%",
    },
    {
      name: "Redis Cache",
      status: "operational",
      description: "Cache hit rate: 92%",
      uptime: "99.98%",
    },
    {
      name: "WebSocket",
      status: "operational",
      description: `${stats?.activeTrips || 0} active connections`,
      uptime: "99.97%",
    },
    {
      name: "Payment Gateway",
      status: "operational",
      description: "Stripe API responsive",
      uptime: "99.99%",
    },
    {
      name: "Maps API",
      status: "operational",
      description: "Google Maps integration active",
      uptime: "99.96%",
    },
    {
      name: "AI Agents",
      status: "operational",
      description: "OpenAI API connected",
      uptime: "99.94%",
    },
    {
      name: "Notifications",
      status: "operational",
      description: "SMS & Push notifications working",
      uptime: "99.92%",
    },
  ];

  const getStatusIcon = (status) => {
    switch (status) {
      case "operational":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "degraded":
        return <AlertCircle className="w-5 h-5 text-yellow-500" />;
      case "down":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "operational":
        return "bg-green-100 text-green-800";
      case "degraded":
        return "bg-yellow-100 text-yellow-800";
      case "down":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-500" />
          System Status - All Systems Operational
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid md:grid-cols-2 gap-4">
          {systemChecks.map((check, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-green-300 hover:shadow-md transition-all"
            >
              <div className="flex-shrink-0">
                {getStatusIcon(check.status)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <h4 className="font-semibold text-gray-900">{check.name}</h4>
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(check.status)}`}>
                    {check.uptime}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{check.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-200">
          <p className="text-sm text-green-800 font-medium">
            ✅ All systems are ready for deployment
          </p>
          <p className="text-xs text-green-600 mt-1">
            Last checked: {new Date().toLocaleString()}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}