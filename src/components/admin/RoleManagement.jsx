import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, ChevronRight, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function RoleManagement() {
  const [message, setMessage] = useState({ type: '', text: '' });
  const queryClient = useQueryClient();

  const { data: roles = [], isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => base44.entities.Role.list(),
  });

  const seedRolesMutation = useMutation({
    mutationFn: () => base44.functions.invoke('seedRoles'),
    onSuccess: (response) => {
      console.log('✅ Roles seeded:', response.data);
      setMessage({ type: 'success', text: '✓ Roles initialized successfully!' });
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      
      setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    },
    onError: (error) => {
      console.error('❌ Error seeding roles:', error);
      setMessage({ type: 'error', text: `❌ ${error.message}` });
    }
  });

  const getLevelColor = (level) => {
    if (level >= 90) return 'text-red-600 bg-red-100';
    if (level >= 70) return 'text-orange-600 bg-orange-100';
    if (level >= 50) return 'text-yellow-600 bg-yellow-100';
    if (level >= 30) return 'text-blue-600 bg-blue-100';
    return 'text-gray-600 bg-gray-100';
  };

  const countPermissions = (permissions) => {
    if (!permissions) return 0;
    let count = 0;
    Object.values(permissions).forEach(resource => {
      Object.values(resource).forEach(action => {
        if (action === true) count++;
      });
    });
    return count;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Role Management</h2>
          <p className="text-gray-600 mt-1">Manage system roles and permissions (RBAC)</p>
        </div>
        
        <Button 
          onClick={() => seedRolesMutation.mutate()}
          disabled={seedRolesMutation.isPending}
          className="bg-[#15B46A] hover:bg-[#0F9456]"
        >
          {seedRolesMutation.isPending ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              Initializing...
            </>
          ) : (
            <>
              <RefreshCw className="w-4 h-4 mr-2" />
              Initialize/Update Roles
            </>
          )}
        </Button>
      </div>

      {message.text && (
        <Alert className={message.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}>
          <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
            {message.text}
          </AlertDescription>
        </Alert>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : roles.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Shield className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p className="text-lg font-semibold mb-2 text-gray-700">No roles found</p>
            <p className="text-sm text-gray-500 mb-6">Click "Initialize/Update Roles" to create the 8 system roles</p>
            <Button 
              onClick={() => seedRolesMutation.mutate()}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Initialize Roles Now
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {roles
            .sort((a, b) => b.level - a.level)
            .map((role) => (
              <Card key={role.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="border-b">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center ${getLevelColor(role.level)}`}>
                        <Shield className="w-8 h-8" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl">{role.display_name}</CardTitle>
                        <p className="text-sm text-gray-600 mt-1">{role.description}</p>
                        <div className="flex items-center gap-3 mt-3">
                          <Badge className={getLevelColor(role.level)}>
                            Level {role.level}
                          </Badge>
                          <Badge variant="outline">
                            {countPermissions(role.permissions)} permissions
                          </Badge>
                          <Badge className={role.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                            {role.is_active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Permissions by Resource:</h4>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {role.permissions && Object.entries(role.permissions).map(([resource, actions]) => {
                      const activeActions = Object.entries(actions).filter(([_, value]) => value === true);
                      
                      if (activeActions.length === 0) return null;
                      
                      return (
                        <div key={resource} className="border border-gray-200 rounded-lg p-3">
                          <p className="font-semibold text-sm capitalize mb-2 text-gray-900">
                            {resource.replace('_', ' ')}
                          </p>
                          <div className="flex flex-wrap gap-1">
                            {activeActions.map(([action]) => (
                              <Badge 
                                key={action} 
                                variant="outline" 
                                className="text-xs bg-green-50 text-green-700 border-green-200"
                              >
                                {action}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            ))}
        </div>
      )}

      {/* Info Box */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-6">
          <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <Shield className="w-5 h-5" />
            About RBAC System
          </h4>
          <ul className="text-sm text-blue-800 space-y-1 ml-7">
            <li>• <strong>8 Roles:</strong> super_admin, admin, operations_manager, finance_manager, support_manager, support_agent, analyst, moderator</li>
            <li>• <strong>17 Resources:</strong> dashboard, users, providers, trips, payments, settings, reports, etc.</li>
            <li>• <strong>6 Actions:</strong> create, read, update, delete, export, approve</li>
            <li>• <strong>Level-based:</strong> Roles have levels from 20 to 100 indicating their authority</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}