import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { 
  Mail, Send, Server, Shield, CheckCircle, AlertCircle, 
  Loader2, Eye, EyeOff, TestTube, Settings
} from "lucide-react";
import { motion } from "framer-motion";

export default function EmailSettings() {
  const [config, setConfig] = useState({
    smtp_host: "",
    smtp_port: 587,
    smtp_user: "",
    smtp_password_encrypted: "",
    sender_email: "",
    sender_name: "JoltCab",
    reply_to_email: "",
    admin_notification_email: "",
    use_ssl: false,
    is_active: true,
    test_mode: false,
    daily_limit: 1000,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [testStatus, setTestStatus] = useState(null);
  const queryClient = useQueryClient();

  const { data: settings, isLoading } = useQuery({
    queryKey: ['emailSettings'],
    queryFn: () => base44.asServiceRole.entities.EmailSettings.filter({ config_key: 'smtp' }),
  });

  useEffect(() => {
    if (settings && settings[0]) {
      setConfig(settings[0]);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (data) => {
      if (settings && settings[0]) {
        return base44.asServiceRole.entities.EmailSettings.update(settings[0].id, data);
      } else {
        return base44.asServiceRole.entities.EmailSettings.create({ ...data, config_key: 'smtp' });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['emailSettings'] });
      alert("Email settings saved successfully!");
    },
  });

  const testMutation = useMutation({
    mutationFn: async () => {
      const { data } = await base44.functions.invoke('sendTestEmail', {
        to: testEmail,
        smtp_config: config,
      });
      return data;
    },
    onSuccess: (data) => {
      setTestStatus({ success: true, message: "Test email sent successfully!" });
    },
    onError: (error) => {
      setTestStatus({ success: false, message: error.message });
    },
  });

  const handleSave = () => {
    saveMutation.mutate(config);
  };

  const handleTest = () => {
    if (!testEmail) {
      alert("Please enter a test email address");
      return;
    }
    setTestStatus(null);
    testMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Email Settings</h2>
          <p className="text-gray-600 mt-1">Configure SMTP and email notifications</p>
        </div>
        <Badge variant={config.is_active ? "default" : "secondary"} className="text-sm px-4 py-2">
          {config.is_active ? "✓ Active" : "Inactive"}
        </Badge>
      </div>

      <Tabs defaultValue="smtp" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="smtp">
            <Server className="w-4 h-4 mr-2" />
            SMTP Configuration
          </TabsTrigger>
          <TabsTrigger value="sender">
            <Mail className="w-4 h-4 mr-2" />
            Sender Settings
          </TabsTrigger>
          <TabsTrigger value="test">
            <TestTube className="w-4 h-4 mr-2" />
            Test Email
          </TabsTrigger>
        </TabsList>

        {/* SMTP Configuration */}
        <TabsContent value="smtp" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>SMTP Server Configuration</CardTitle>
              <CardDescription>
                Configure your SMTP server (Gmail, Office365, or custom SMTP)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* SMTP Host */}
              <div>
                <Label>SMTP Host *</Label>
                <Input
                  placeholder="smtp.gmail.com"
                  value={config.smtp_host}
                  onChange={(e) => setConfig({ ...config, smtp_host: e.target.value })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Gmail: smtp.gmail.com | Office365: smtp.office365.com
                </p>
              </div>

              {/* SMTP Port */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>SMTP Port *</Label>
                  <Input
                    type="number"
                    placeholder="587"
                    value={config.smtp_port}
                    onChange={(e) => setConfig({ ...config, smtp_port: parseInt(e.target.value) })}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    TLS: 587 | SSL: 465
                  </p>
                </div>

                <div className="flex items-center space-x-2 mt-8">
                  <Switch
                    checked={config.use_ssl}
                    onCheckedChange={(checked) => setConfig({ ...config, use_ssl: checked })}
                  />
                  <Label>Use SSL (Port 465)</Label>
                </div>
              </div>

              {/* SMTP User */}
              <div>
                <Label>SMTP Username / Email *</Label>
                <Input
                  type="email"
                  placeholder="notifications@joltcab.com"
                  value={config.smtp_user}
                  onChange={(e) => setConfig({ ...config, smtp_user: e.target.value })}
                />
              </div>

              {/* SMTP Password */}
              <div>
                <Label>SMTP Password *</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={config.smtp_password_encrypted}
                    onChange={(e) => setConfig({ ...config, smtp_password_encrypted: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <Alert className="mt-2 bg-blue-50 border-blue-200">
                  <AlertCircle className="w-4 h-4 text-blue-600" />
                  <AlertDescription className="text-xs text-blue-900">
                    For Gmail: Use an App Password (https://myaccount.google.com/apppasswords)
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sender Settings */}
        <TabsContent value="sender" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Sender Information</CardTitle>
              <CardDescription>
                Configure who sends emails and where replies go
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Sender Email */}
              <div>
                <Label>Sender Email *</Label>
                <Input
                  type="email"
                  placeholder="notifications@joltcab.com"
                  value={config.sender_email}
                  onChange={(e) => setConfig({ ...config, sender_email: e.target.value })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  This email appears in the "From" field
                </p>
              </div>

              {/* Sender Name */}
              <div>
                <Label>Sender Name *</Label>
                <Input
                  placeholder="JoltCab"
                  value={config.sender_name}
                  onChange={(e) => setConfig({ ...config, sender_name: e.target.value })}
                />
              </div>

              {/* Reply-To Email */}
              <div>
                <Label>Reply-To Email</Label>
                <Input
                  type="email"
                  placeholder="support@joltcab.com"
                  value={config.reply_to_email}
                  onChange={(e) => setConfig({ ...config, reply_to_email: e.target.value })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Where replies should go (optional)
                </p>
              </div>

              {/* Admin Notification Email */}
              <div>
                <Label>Admin Notification Email *</Label>
                <Input
                  type="email"
                  placeholder="admin@joltcab.com"
                  value={config.admin_notification_email}
                  onChange={(e) => setConfig({ ...config, admin_notification_email: e.target.value })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Receive system notifications (new registrations, driver verifications, etc.)
                </p>
              </div>

              {/* Daily Limit */}
              <div>
                <Label>Daily Email Limit</Label>
                <Input
                  type="number"
                  value={config.daily_limit}
                  onChange={(e) => setConfig({ ...config, daily_limit: parseInt(e.target.value) })}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Maximum emails per day (prevents abuse)
                </p>
              </div>

              {/* Toggles */}
              <div className="space-y-4 pt-4 border-t">
                <div className="flex items-center justify-between">
                  <div>
                    <Label>Email System Active</Label>
                    <p className="text-xs text-gray-500">Enable/disable all email sending</p>
                  </div>
                  <Switch
                    checked={config.is_active}
                    onCheckedChange={(checked) => setConfig({ ...config, is_active: checked })}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>Test Mode</Label>
                    <p className="text-xs text-gray-500">Log emails to console instead of sending</p>
                  </div>
                  <Switch
                    checked={config.test_mode}
                    onCheckedChange={(checked) => setConfig({ ...config, test_mode: checked })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Test Email */}
        <TabsContent value="test" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Test Email Configuration</CardTitle>
              <CardDescription>
                Send a test email to verify your SMTP settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Test Email Address</Label>
                <Input
                  type="email"
                  placeholder="your-email@example.com"
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                />
              </div>

              <Button
                onClick={handleTest}
                disabled={testMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {testMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Sending Test Email...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Test Email
                  </>
                )}
              </Button>

              {testStatus && (
                <Alert className={testStatus.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}>
                  {testStatus.success ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  )}
                  <AlertDescription className={testStatus.success ? "text-green-900" : "text-red-900"}>
                    {testStatus.message}
                  </AlertDescription>
                </Alert>
              )}

              <Alert className="bg-yellow-50 border-yellow-200">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                <AlertDescription className="text-xs text-yellow-900">
                  <strong>Note:</strong> Make sure to save your settings before testing
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Save Button */}
      <div className="flex justify-end gap-4">
        <Button
          onClick={handleSave}
          disabled={saveMutation.isPending}
          className="bg-[#15B46A] hover:bg-[#0F9456] px-8"
        >
          {saveMutation.isPending ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Settings className="w-4 h-4 mr-2" />
              Save Settings
            </>
          )}
        </Button>
      </div>
    </div>
  );
}