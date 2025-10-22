import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, CreditCard, Mail, Smartphone, MapPin, Database, Save, Check } from "lucide-react";

export default function IntegrationSettings() {
  const [configs, setConfigs] = useState({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const queryClient = useQueryClient();

  const { data: systemConfigs = [], isLoading } = useQuery({
    queryKey: ['systemConfigurations'],
    queryFn: () => base44.entities.SystemConfiguration.list(),
  });

  const createOrUpdateMutation = useMutation({
    mutationFn: async ({ key, value, category }) => {
      const existing = systemConfigs.find(c => c.config_key === key);
      if (existing) {
        return base44.entities.SystemConfiguration.update(existing.id, {
          config_value: value,
        });
      } else {
        return base44.entities.SystemConfiguration.create({
          config_key: key,
          config_value: value,
          config_category: category,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemConfigurations'] });
    },
  });

  useEffect(() => {
    if (systemConfigs.length > 0) {
      const configMap = {};
      systemConfigs.forEach(config => {
        configMap[config.config_key] = config.config_value;
      });
      setConfigs(configMap);
    }
  }, [systemConfigs]);

  const handleSave = async () => {
    setSaving(true);
    
    const configsToSave = [
      // SMS Configuration
      { key: 'twilio_sid', value: configs.twilio_sid || '', category: 'sms' },
      { key: 'twilio_auth_token', value: configs.twilio_auth_token || '', category: 'sms' },
      { key: 'twilio_number', value: configs.twilio_number || '', category: 'sms' },
      { key: 'twilio_call_url', value: configs.twilio_call_url || '', category: 'sms' },
      
      // Payment Configuration
      { key: 'payment_gateway', value: configs.payment_gateway || 'Stripe', category: 'payment' },
      { key: 'stripe_secret', value: configs.stripe_secret || '', category: 'payment' },
      { key: 'stripe_publishable', value: configs.stripe_publishable || '', category: 'payment' },
      
      // Email Configuration
      { key: 'email_domain', value: configs.email_domain || '', category: 'email' },
      { key: 'email_address', value: configs.email_address || '', category: 'email' },
      { key: 'email_password', value: configs.email_password || '', category: 'email' },
      
      // GCM API Keys
      { key: 'android_user_gcm', value: configs.android_user_gcm || '', category: 'gcm' },
      { key: 'android_provider_gcm', value: configs.android_provider_gcm || '', category: 'gcm' },
      
      // Google Places API Keys
      { key: 'android_user_google', value: configs.android_user_google || '', category: 'google_maps' },
      { key: 'android_provider_google', value: configs.android_provider_google || '', category: 'google_maps' },
      { key: 'ios_user_google', value: configs.ios_user_google || '', category: 'google_maps' },
      { key: 'ios_provider_google', value: configs.ios_provider_google || '', category: 'google_maps' },
      { key: 'web_google', value: configs.web_google || '', category: 'google_maps' },
      { key: 'road_api_google', value: configs.road_api_google || '', category: 'google_maps' },
      
      // Firebase Configuration
      { key: 'firebase_api_key', value: configs.firebase_api_key || '', category: 'firebase' },
      { key: 'firebase_auth_domain', value: configs.firebase_auth_domain || '', category: 'firebase' },
      { key: 'firebase_database_url', value: configs.firebase_database_url || '', category: 'firebase' },
      { key: 'firebase_project_id', value: configs.firebase_project_id || '', category: 'firebase' },
      { key: 'firebase_storage_bucket', value: configs.firebase_storage_bucket || '', category: 'firebase' },
      { key: 'firebase_messaging_sender', value: configs.firebase_messaging_sender || '', category: 'firebase' },
      
      // iOS App URLs
      { key: 'ios_client_url', value: configs.ios_client_url || '', category: 'app_info' },
      { key: 'ios_driver_url', value: configs.ios_driver_url || '', category: 'app_info' },
      
      // Android App URLs
      { key: 'android_client_url', value: configs.android_client_url || '', category: 'app_info' },
      { key: 'android_driver_url', value: configs.android_driver_url || '', category: 'app_info' },
      
      // App Names
      { key: 'admin_panel_name', value: configs.admin_panel_name || 'JoltCab', category: 'app_info' },
      { key: 'partner_panel_name', value: configs.partner_panel_name || 'Partner Panel', category: 'app_info' },
      { key: 'dispatcher_panel_name', value: configs.dispatcher_panel_name || 'Dispatcher Panel', category: 'app_info' },
      { key: 'hotel_panel_name', value: configs.hotel_panel_name || 'Hotel Panel', category: 'app_info' },
      
      // App Versions
      { key: 'android_user_version', value: configs.android_user_version || '', category: 'app_info' },
      { key: 'android_provider_version', value: configs.android_provider_version || '', category: 'app_info' },
      { key: 'ios_user_version', value: configs.ios_user_version || '', category: 'app_info' },
      { key: 'ios_provider_version', value: configs.ios_provider_version || '', category: 'app_info' },
    ];

    try {
      for (const config of configsToSave) {
        await createOrUpdateMutation.mutateAsync(config);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving configs:', error);
      alert('Error saving configurations');
    } finally {
      setSaving(false);
    }
  };

  const updateConfig = (key, value) => {
    setConfigs(prev => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="w-12 h-12 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Integration Settings</h2>
          <p className="text-gray-600 mt-1">Configure all third-party integrations</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-[#15B46A] hover:bg-[#0F9456]"
        >
          {saving ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Saving...
            </>
          ) : saved ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Saved!
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              Save All Changes
            </>
          )}
        </Button>
      </div>

      <Tabs defaultValue="sms" className="space-y-6">
        <TabsList className="bg-white grid grid-cols-4 lg:grid-cols-8 gap-2">
          <TabsTrigger value="sms" className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">SMS</span>
          </TabsTrigger>
          <TabsTrigger value="payment" className="flex items-center gap-2">
            <CreditCard className="w-4 h-4" />
            <span className="hidden sm:inline">Payment</span>
          </TabsTrigger>
          <TabsTrigger value="email" className="flex items-center gap-2">
            <Mail className="w-4 h-4" />
            <span className="hidden sm:inline">Email</span>
          </TabsTrigger>
          <TabsTrigger value="gcm" className="flex items-center gap-2">
            <Smartphone className="w-4 h-4" />
            <span className="hidden sm:inline">GCM</span>
          </TabsTrigger>
          <TabsTrigger value="google" className="flex items-center gap-2">
            <MapPin className="w-4 h-4" />
            <span className="hidden sm:inline">Google</span>
          </TabsTrigger>
          <TabsTrigger value="firebase" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            <span className="hidden sm:inline">Firebase</span>
          </TabsTrigger>
          <TabsTrigger value="apps" className="flex items-center gap-2">
            <Smartphone className="w-4 h-4" />
            <span className="hidden sm:inline">Apps</span>
          </TabsTrigger>
          <TabsTrigger value="versions" className="flex items-center gap-2">
            <Database className="w-4 h-4" />
            <span className="hidden sm:inline">Versions</span>
          </TabsTrigger>
        </TabsList>

        {/* SMS Configuration */}
        <TabsContent value="sms">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#15B46A]" />
                SMS Configuration (Twilio)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Twilio Account SID</Label>
                  <Input
                    value={configs.twilio_sid || ''}
                    onChange={(e) => updateConfig('twilio_sid', e.target.value)}
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                </div>
                <div>
                  <Label>Twilio Auth Token</Label>
                  <Input
                    type="password"
                    value={configs.twilio_auth_token || ''}
                    onChange={(e) => updateConfig('twilio_auth_token', e.target.value)}
                    placeholder="Your auth token"
                  />
                </div>
                <div>
                  <Label>Twilio Phone Number</Label>
                  <Input
                    value={configs.twilio_number || ''}
                    onChange={(e) => updateConfig('twilio_number', e.target.value)}
                    placeholder="+1 (xxx) xxx-xxxx"
                  />
                </div>
                <div>
                  <Label>Twilio Call URL</Label>
                  <Input
                    value={configs.twilio_call_url || ''}
                    onChange={(e) => updateConfig('twilio_call_url', e.target.value)}
                    placeholder="https://..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Configuration */}
        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#15B46A]" />
                Payment Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Default Payment Gateway</Label>
                <Select 
                  value={configs.payment_gateway || 'Stripe'} 
                  onValueChange={(value) => updateConfig('payment_gateway', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Stripe">Stripe</SelectItem>
                    <SelectItem value="PayPal">PayPal</SelectItem>
                    <SelectItem value="Square">Square</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Stripe Secret Key</Label>
                  <Input
                    type="password"
                    value={configs.stripe_secret || ''}
                    onChange={(e) => updateConfig('stripe_secret', e.target.value)}
                    placeholder="sk_test_..."
                  />
                </div>
                <div>
                  <Label>Stripe Publishable Key</Label>
                  <Input
                    value={configs.stripe_publishable || ''}
                    onChange={(e) => updateConfig('stripe_publishable', e.target.value)}
                    placeholder="pk_test_..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Configuration */}
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-[#15B46A]" />
                Email Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Domain</Label>
                  <Input
                    value={configs.email_domain || ''}
                    onChange={(e) => updateConfig('email_domain', e.target.value)}
                    placeholder="mail.example.com"
                  />
                </div>
                <div>
                  <Label>Domain Email Address</Label>
                  <Input
                    type="email"
                    value={configs.email_address || ''}
                    onChange={(e) => updateConfig('email_address', e.target.value)}
                    placeholder="noreply@example.com"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Password</Label>
                  <Input
                    type="password"
                    value={configs.email_password || ''}
                    onChange={(e) => updateConfig('email_password', e.target.value)}
                    placeholder="Email password"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* GCM API Keys */}
        <TabsContent value="gcm">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-[#15B46A]" />
                GCM API Keys (Push Notifications)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Android User App GCM Key</Label>
                  <Input
                    value={configs.android_user_gcm || ''}
                    onChange={(e) => updateConfig('android_user_gcm', e.target.value)}
                    placeholder="GCM Key"
                  />
                </div>
                <div>
                  <Label>Android Provider App GCM Key</Label>
                  <Input
                    value={configs.android_provider_gcm || ''}
                    onChange={(e) => updateConfig('android_provider_gcm', e.target.value)}
                    placeholder="GCM Key"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Google Places API */}
        <TabsContent value="google">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#15B46A]" />
                Google Places API Keys
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Android User App Google Key</Label>
                  <Input
                    value={configs.android_user_google || ''}
                    onChange={(e) => updateConfig('android_user_google', e.target.value)}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Android Provider App Google Key</Label>
                  <Input
                    value={configs.android_provider_google || ''}
                    onChange={(e) => updateConfig('android_provider_google', e.target.value)}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>iOS User App Google Key</Label>
                  <Input
                    value={configs.ios_user_google || ''}
                    onChange={(e) => updateConfig('ios_user_google', e.target.value)}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>iOS Provider App Google Key</Label>
                  <Input
                    value={configs.ios_provider_google || ''}
                    onChange={(e) => updateConfig('ios_provider_google', e.target.value)}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Web App Google Key</Label>
                  <Input
                    value={configs.web_google || ''}
                    onChange={(e) => updateConfig('web_google', e.target.value)}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Road API Google Key</Label>
                  <Input
                    value={configs.road_api_google || ''}
                    onChange={(e) => updateConfig('road_api_google', e.target.value)}
                    placeholder="AIzaSy..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Firebase Configuration */}
        <TabsContent value="firebase">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5 text-[#15B46A]" />
                Firebase Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Firebase API Key</Label>
                  <Input
                    value={configs.firebase_api_key || ''}
                    onChange={(e) => updateConfig('firebase_api_key', e.target.value)}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Firebase Auth Domain</Label>
                  <Input
                    value={configs.firebase_auth_domain || ''}
                    onChange={(e) => updateConfig('firebase_auth_domain', e.target.value)}
                    placeholder="yourapp.firebaseapp.com"
                  />
                </div>
                <div>
                  <Label>Firebase Database URL</Label>
                  <Input
                    value={configs.firebase_database_url || ''}
                    onChange={(e) => updateConfig('firebase_database_url', e.target.value)}
                    placeholder="https://yourapp.firebaseio.com"
                  />
                </div>
                <div>
                  <Label>Firebase Project ID</Label>
                  <Input
                    value={configs.firebase_project_id || ''}
                    onChange={(e) => updateConfig('firebase_project_id', e.target.value)}
                    placeholder="yourapp-xxxxx"
                  />
                </div>
                <div>
                  <Label>Firebase Storage Bucket</Label>
                  <Input
                    value={configs.firebase_storage_bucket || ''}
                    onChange={(e) => updateConfig('firebase_storage_bucket', e.target.value)}
                    placeholder="yourapp.appspot.com"
                  />
                </div>
                <div>
                  <Label>Firebase Messaging Sender ID</Label>
                  <Input
                    value={configs.firebase_messaging_sender || ''}
                    onChange={(e) => updateConfig('firebase_messaging_sender', e.target.value)}
                    placeholder="123456789"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* App URLs & Names */}
        <TabsContent value="apps">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>iOS App URLs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>iOS Client App URL</Label>
                    <Input
                      value={configs.ios_client_url || ''}
                      onChange={(e) => updateConfig('ios_client_url', e.target.value)}
                      placeholder="https://apps.apple.com/..."
                    />
                  </div>
                  <div>
                    <Label>iOS Driver App URL</Label>
                    <Input
                      value={configs.ios_driver_url || ''}
                      onChange={(e) => updateConfig('ios_driver_url', e.target.value)}
                      placeholder="https://apps.apple.com/..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Android App URLs</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Android Client App URL</Label>
                    <Input
                      value={configs.android_client_url || ''}
                      onChange={(e) => updateConfig('android_client_url', e.target.value)}
                      placeholder="https://play.google.com/..."
                    />
                  </div>
                  <div>
                    <Label>Android Driver App URL</Label>
                    <Input
                      value={configs.android_driver_url || ''}
                      onChange={(e) => updateConfig('android_driver_url', e.target.value)}
                      placeholder="https://play.google.com/..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>App Names</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Admin Panel Name</Label>
                    <Input
                      value={configs.admin_panel_name || 'JoltCab'}
                      onChange={(e) => updateConfig('admin_panel_name', e.target.value)}
                      placeholder="JoltCab"
                    />
                  </div>
                  <div>
                    <Label>Partner Panel Name</Label>
                    <Input
                      value={configs.partner_panel_name || 'Partner Panel'}
                      onChange={(e) => updateConfig('partner_panel_name', e.target.value)}
                      placeholder="Partner Panel"
                    />
                  </div>
                  <div>
                    <Label>Dispatcher Panel Name</Label>
                    <Input
                      value={configs.dispatcher_panel_name || 'Dispatcher Panel'}
                      onChange={(e) => updateConfig('dispatcher_panel_name', e.target.value)}
                      placeholder="Dispatcher Panel"
                    />
                  </div>
                  <div>
                    <Label>Hotel Panel Name</Label>
                    <Input
                      value={configs.hotel_panel_name || 'Hotel Panel'}
                      onChange={(e) => updateConfig('hotel_panel_name', e.target.value)}
                      placeholder="Hotel Panel"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* App Versions */}
        <TabsContent value="versions">
          <Card>
            <CardHeader>
              <CardTitle>App Versions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Android User App Version</Label>
                  <Input
                    value={configs.android_user_version || ''}
                    onChange={(e) => updateConfig('android_user_version', e.target.value)}
                    placeholder="1.0.0"
                  />
                </div>
                <div>
                  <Label>Android Provider App Version</Label>
                  <Input
                    value={configs.android_provider_version || ''}
                    onChange={(e) => updateConfig('android_provider_version', e.target.value)}
                    placeholder="1.0.0"
                  />
                </div>
                <div>
                  <Label>iOS User App Version</Label>
                  <Input
                    value={configs.ios_user_version || ''}
                    onChange={(e) => updateConfig('ios_user_version', e.target.value)}
                    placeholder="1.0.0"
                  />
                </div>
                <div>
                  <Label>iOS Provider App Version</Label>
                  <Input
                    value={configs.ios_provider_version || ''}
                    onChange={(e) => updateConfig('ios_provider_version', e.target.value)}
                    placeholder="1.0.0"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}