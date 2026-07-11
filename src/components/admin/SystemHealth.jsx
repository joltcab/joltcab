import React from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Server, 
  Database, 
  Cpu, 
  HardDrive,
  Activity,
  CheckCircle,
  AlertTriangle,
  XCircle
} from "lucide-react";

export default function SystemHealth() {
  // Simulated system metrics - In production, fetch from monitoring service
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['systemMetrics'],
    queryFn: async () => {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      return {
        api: {
          status: 'healthy',
          uptime: 99.98,
          responseTime: 145,
          requestsPerMinute: 1250,
        },
        database: {
          status: 'healthy',
          connections: 45,
          maxConnections: 100,
          queryTime: 23,
          size: '2.4 GB',
        },
        redis: {
          status: 'healthy',
          memory: 67,
          maxMemory: 512,
          hitRate: 94.2,
          operations: 8500,
        },
        server: {
          status: 'healthy',
          cpu: 34,
          memory: 62,
          disk: 45,
        },
      };
    },
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading system metrics...</p>
        </CardContent>
      </Card>
    );
  }

  const getStatusBadge = (status) => {
    const configs = {
      healthy: { bg: "bg-green-100 dark:bg-green-500/15 text-green-800", icon: CheckCircle, text: "Healthy" },
      warning: { bg: "bg-yellow-100 text-yellow-800", icon: AlertTriangle, text: "Warning" },
      critical: { bg: "bg-red-100 dark:bg-red-500/15 text-red-800", icon: XCircle, text: "Critical" },
    };
    return configs[status] || configs.healthy;
  };

  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <Server className="w-8 h-8 text-blue-500" />
              <Badge className={getStatusBadge(metrics.api.status).bg}>
                {getStatusBadge(metrics.api.status).text}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">API Service</p>
            <p className="text-2xl font-bold text-foreground">{metrics.api.uptime}%</p>
            <p className="text-xs text-muted-foreground">Uptime</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <Database className="w-8 h-8 text-green-500" />
              <Badge className={getStatusBadge(metrics.database.status).bg}>
                {getStatusBadge(metrics.database.status).text}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Database</p>
            <p className="text-2xl font-bold text-foreground">{metrics.database.queryTime}ms</p>
            <p className="text-xs text-muted-foreground">Avg Query Time</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <Activity className="w-8 h-8 text-purple-500" />
              <Badge className={getStatusBadge(metrics.redis.status).bg}>
                {getStatusBadge(metrics.redis.status).text}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Redis Cache</p>
            <p className="text-2xl font-bold text-foreground">{metrics.redis.hitRate}%</p>
            <p className="text-xs text-muted-foreground">Hit Rate</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-3">
              <Cpu className="w-8 h-8 text-orange-500" />
              <Badge className={getStatusBadge(metrics.server.status).bg}>
                {getStatusBadge(metrics.server.status).text}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">Server</p>
            <p className="text-2xl font-bold text-foreground">{metrics.server.cpu}%</p>
            <p className="text-xs text-muted-foreground">CPU Usage</p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* API Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="w-5 h-5" />
              API Service
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Response Time</span>
                <span className="text-sm font-semibold">{metrics.api.responseTime}ms</span>
              </div>
              <Progress value={Math.min((metrics.api.responseTime / 500) * 100, 100)} />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Requests/Minute</span>
                <span className="text-sm font-semibold">{metrics.api.requestsPerMinute}</span>
              </div>
              <Progress value={Math.min((metrics.api.requestsPerMinute / 2000) * 100, 100)} className="[&>div]:bg-blue-500" />
            </div>
            <div className="pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Status</span>
                <Badge className={getStatusBadge(metrics.api.status).bg}>
                  {getStatusBadge(metrics.api.status).text}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Database Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Database
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Connections</span>
                <span className="text-sm font-semibold">{metrics.database.connections}/{metrics.database.maxConnections}</span>
              </div>
              <Progress value={(metrics.database.connections / metrics.database.maxConnections) * 100} className="[&>div]:bg-green-500" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Query Time</span>
                <span className="text-sm font-semibold">{metrics.database.queryTime}ms</span>
              </div>
              <Progress value={Math.min((metrics.database.queryTime / 100) * 100, 100)} className="[&>div]:bg-green-500" />
            </div>
            <div className="pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Database Size</span>
                <span className="font-semibold">{metrics.database.size}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Redis Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Redis Cache
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Memory Usage</span>
                <span className="text-sm font-semibold">{metrics.redis.memory}MB / {metrics.redis.maxMemory}MB</span>
              </div>
              <Progress value={(metrics.redis.memory / metrics.redis.maxMemory) * 100} className="[&>div]:bg-purple-500" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Hit Rate</span>
                <span className="text-sm font-semibold">{metrics.redis.hitRate}%</span>
              </div>
              <Progress value={metrics.redis.hitRate} className="[&>div]:bg-purple-500" />
            </div>
            <div className="pt-4 border-t">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Operations/sec</span>
                <span className="font-semibold">{metrics.redis.operations}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Server Resources */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5" />
              Server Resources
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <Cpu className="w-4 h-4" />
                  CPU Usage
                </span>
                <span className="text-sm font-semibold">{metrics.server.cpu}%</span>
              </div>
              <Progress value={metrics.server.cpu} className="[&>div]:bg-orange-500" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4" />
                  Memory Usage
                </span>
                <span className="text-sm font-semibold">{metrics.server.memory}%</span>
              </div>
              <Progress value={metrics.server.memory} className="[&>div]:bg-orange-500" />
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <HardDrive className="w-4 h-4" />
                  Disk Usage
                </span>
                <span className="text-sm font-semibold">{metrics.server.disk}%</span>
              </div>
              <Progress value={metrics.server.disk} className="[&>div]:bg-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}