import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Search, 
  AlertTriangle, 
  Info, 
  AlertCircle, 
  CheckCircle,
  Download,
  RefreshCw,
  Filter
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function SystemLogs() {
  const [searchTerm, setSearchTerm] = useState("");
  const [levelFilter, setLevelFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");

  // Simulated logs - In production, these would come from your logging system
  const { data: logs = [], refetch, isRefetching } = useQuery({
    queryKey: ['systemLogs', levelFilter, typeFilter],
    queryFn: async () => {
      // Simulated API call - replace with actual log fetching
      return generateMockLogs();
    },
    refetchInterval: 5000, // Auto-refresh every 5 seconds
  });

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.user?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesLevel = levelFilter === "all" || log.level === levelFilter;
    const matchesType = typeFilter === "all" || log.type === typeFilter;
    
    return matchesSearch && matchesLevel && matchesType;
  });

  const getLevelBadge = (level) => {
    const configs = {
      error: { bg: "bg-red-100 dark:bg-red-500/15 text-red-800", icon: AlertCircle },
      warning: { bg: "bg-yellow-100 text-yellow-800", icon: AlertTriangle },
      info: { bg: "bg-blue-100 dark:bg-blue-500/15 text-blue-800", icon: Info },
      success: { bg: "bg-green-100 dark:bg-green-500/15 text-green-800", icon: CheckCircle },
    };
    return configs[level] || configs.info;
  };

  const stats = {
    total: logs.length,
    errors: logs.filter(l => l.level === 'error').length,
    warnings: logs.filter(l => l.level === 'warning').length,
    info: logs.filter(l => l.level === 'info').length,
  };

  const exportLogs = () => {
    const logData = JSON.stringify(filteredLogs, null, 2);
    const blob = new Blob([logData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `joltcab-logs-${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Logs</p>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Errors</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.errors}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Warnings</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.warnings}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Info</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.info}</p>
              </div>
              <Info className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              System Logs ({filteredLogs.length} logs)
            </CardTitle>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => refetch()}
                disabled={isRefetching}
              >
                <RefreshCw className={`w-4 h-4 mr-1 ${isRefetching ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={exportLogs}
              >
                <Download className="w-4 h-4 mr-1" />
                Export
              </Button>
            </div>
          </div>
          
          <div className="flex gap-4 mt-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={levelFilter} onValueChange={setLevelFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="error">Error</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="success">Success</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="api">API</SelectItem>
                <SelectItem value="database">Database</SelectItem>
                <SelectItem value="auth">Authentication</SelectItem>
                <SelectItem value="payment">Payment</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>

        <CardContent>
          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {filteredLogs.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No logs found</p>
              </div>
            ) : (
              filteredLogs.map((log) => {
                const levelConfig = getLevelBadge(log.level);
                const LevelIcon = levelConfig.icon;
                
                return (
                  <div
                    key={log.id}
                    className="border border-border rounded-lg p-3 hover:border-blue-300 hover:shadow-sm transition-all font-mono text-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 flex-1">
                        <LevelIcon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${
                          log.level === 'error' ? 'text-red-600 dark:text-red-400' :
                          log.level === 'warning' ? 'text-yellow-600' :
                          log.level === 'success' ? 'text-green-600 dark:text-green-400' :
                          'text-blue-600 dark:text-blue-400'
                        }`} />
                        
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge className={levelConfig.bg}>
                              {log.level.toUpperCase()}
                            </Badge>
                            <Badge variant="outline">{log.type}</Badge>
                            <span className="text-xs text-muted-foreground">
                              {new Date(log.timestamp).toLocaleString()}
                            </span>
                          </div>
                          
                          <p className="text-foreground mb-1">{log.message}</p>
                          
                          {log.details && (
                            <pre className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mt-2 overflow-x-auto">
                              {JSON.stringify(log.details, null, 2)}
                            </pre>
                          )}
                          
                          <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                            {log.user && <span>User: {log.user}</span>}
                            {log.ip && <span>IP: {log.ip}</span>}
                            {log.endpoint && <span>Endpoint: {log.endpoint}</span>}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Mock log generator
function generateMockLogs() {
  const levels = ['error', 'warning', 'info', 'success'];
  const types = ['api', 'database', 'auth', 'payment', 'system'];
  const messages = [
    'User login successful',
    'Failed to connect to database',
    'Payment processed successfully',
    'Rate limit exceeded for user',
    'New trip created',
    'Driver verification pending',
    'API request timeout',
    'Cache cleared successfully',
    'Email sent to user',
    'Background job completed',
  ];

  return Array.from({ length: 50 }, (_, i) => ({
    id: `log-${i}`,
    timestamp: new Date(Date.now() - Math.random() * 3600000).toISOString(),
    level: levels[Math.floor(Math.random() * levels.length)],
    type: types[Math.floor(Math.random() * types.length)],
    message: messages[Math.floor(Math.random() * messages.length)],
    user: Math.random() > 0.5 ? `user${Math.floor(Math.random() * 100)}@example.com` : null,
    ip: `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
    endpoint: Math.random() > 0.5 ? `/api/v1/trips` : `/api/v1/users`,
    details: Math.random() > 0.7 ? {
      requestId: `req-${Math.random().toString(36).substr(2, 9)}`,
      duration: `${Math.floor(Math.random() * 1000)}ms`,
    } : null,
  })).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}