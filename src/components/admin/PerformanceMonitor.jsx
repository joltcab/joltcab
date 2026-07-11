import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Zap, AlertTriangle, TrendingUp, Clock, Database, Activity } from "lucide-react";

export default function PerformanceMonitor() {
  const [metrics, setMetrics] = useState({
    apiResponseTime: [],
    activeConnections: 0,
    queriesPerSecond: 0,
    errorRate: 0,
    memoryUsage: 0,
    cpuUsage: 0
  });

  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // Simulate real-time metrics
    const interval = setInterval(() => {
      const newMetric = {
        time: new Date().toLocaleTimeString(),
        responseTime: Math.random() * 200 + 50,
        queries: Math.floor(Math.random() * 100) + 50,
        errors: Math.random() * 5
      };

      setMetrics(prev => ({
        ...prev,
        apiResponseTime: [...prev.apiResponseTime.slice(-20), newMetric],
        activeConnections: Math.floor(Math.random() * 500) + 100,
        queriesPerSecond: newMetric.queries,
        errorRate: newMetric.errors,
        memoryUsage: Math.random() * 40 + 30,
        cpuUsage: Math.random() * 60 + 20
      }));

      // Check for alerts
      if (newMetric.responseTime > 200) {
        setAlerts(prev => [...prev, {
          id: Date.now(),
          type: 'warning',
          message: `High API response time: ${newMetric.responseTime.toFixed(0)}ms`,
          timestamp: new Date()
        }]);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Performance Monitoring</h2>

      {/* Alerts */}
      {alerts.length > 0 && (
        <Alert className="border-orange-500 bg-orange-50">
          <AlertTriangle className="text-orange-600 dark:text-orange-400" />
          <AlertDescription>
            <div className="space-y-1">
              {alerts.slice(-3).map(alert => (
                <p key={alert.id} className="text-sm">
                  {alert.message}
                </p>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Metrics Grid */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Response Time</p>
                <p className="text-2xl font-bold">
                  {metrics.apiResponseTime.length > 0 
                    ? (metrics.apiResponseTime.reduce((a, b) => a + b.responseTime, 0) / metrics.apiResponseTime.length).toFixed(0)
                    : 0}ms
                </p>
              </div>
              <Clock className="w-8 h-8 text-blue-600 dark:text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Connections</p>
                <p className="text-2xl font-bold">{metrics.activeConnections}</p>
              </div>
              <Activity className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Queries/Sec</p>
                <p className="text-2xl font-bold">{metrics.queriesPerSecond}</p>
              </div>
              <Database className="w-8 h-8 text-purple-600 dark:text-purple-400" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Error Rate</p>
                <p className="text-2xl font-bold">{metrics.errorRate.toFixed(2)}%</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Response Time Chart */}
      <Card>
        <CardHeader>
          <CardTitle>API Response Time</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={metrics.apiResponseTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="responseTime" stroke="#15B46A" name="Response Time (ms)" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* System Health */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Memory Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Used</span>
                <span className="font-semibold">{metrics.memoryUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-4">
                <div
                  className="bg-blue-600 h-4 rounded-full transition-all"
                  style={{ width: `${metrics.memoryUsage}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>CPU Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Used</span>
                <span className="font-semibold">{metrics.cpuUsage.toFixed(1)}%</span>
              </div>
              <div className="w-full bg-muted rounded-full h-4">
                <div
                  className="bg-green-600 h-4 rounded-full transition-all"
                  style={{ width: `${metrics.cpuUsage}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}