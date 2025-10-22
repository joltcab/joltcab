import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Shield, CreditCard, MessageSquare, Mail, Map, Bell, Save, Check, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function IntegrationSettings() {
  const [settings, setSettings] = useState({});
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
        return base44.entities.SystemConfiguration.update(existing.id, { config_value: value });
      } else {
        return base44.entities.SystemConfiguration.create({ 
          config_key: key, 
          config_value: value, 
          config_category: category,
          is_encrypted: true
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
      systemConfigs.forEach(c => {
        configMap[c.config_key] = c.config_value;
      });
      setSettings(configMap);
    }
  }, [systemConfigs]);

  const handleSave = async (category) => {
    setSaving(true);
    
    let configsToSave = [];
    
    switch (category) {
      case 'payment':
        configsToSave = [
          { key: 'stripe_publishable_key', value: settings.stripe_publishable_key || '', category: 'payment' },
          { key: 'stripe_secret_key', value: settings.stripe_secret_key || '', category: 'payment' },
          { key: 'paypal_client_id', value: settings.paypal_client_id || '', category: 'payment' },
          { key: 'paypal_secret', value: settings.paypal_secret || '', category: 'payment' },
        ];
        break;
      case 'sms':
        configsToSave = [
          { key: 'twilio_sid', value: settings.twilio_sid || '', category: 'sms' },
          { key: 'twilio_auth_token', value: settings.twilio_auth_token || '', category: 'sms' },
          { key: 'twilio_phone_number', value: settings.twilio_phone_number || '', category: 'sms' },
        ];
        break;
      case 'email':
        configsToSave = [
          { key: 'smtp_host', value: settings.smtp_host || '', category: 'email' },
          { key: 'smtp_port', value: settings.smtp_port || '', category: 'email' },
          { key: 'smtp_username', value: settings.smtp_username || '', category: 'email' },
          { key: 'smtp_password', value: settings.smtp_password || '', category: 'email' },
          { key: 'smtp_from_email', value: settings.smtp_from_email || '', category: 'email' },
        ];
        break;
      case 'google_maps':
        configsToSave = [
          { key: 'google_maps_api_key', value: settings.google_maps_api_key || '', category: 'google_maps' },
        ];
        break;
      case 'firebase':
        configsToSave = [
          { key: 'firebase_server_key', value: settings.firebase_server_key || '', category: 'firebase' },
          { key: 'firebase_sender_id', value: settings.firebase_sender_id || '', category: 'firebase' },
        ];
        break;
    }

    try {
      for (const config of configsToSave) {
        await createOrUpdateMutation.mutateAsync(config);
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Integration Settings</h2>
        <p className="text-gray-600 mt-1">Configure third-party services and API keys</p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          These are sensitive credentials. They are encrypted in the database. Never share your API keys publicly.
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="payment">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="payment">💳 Payment</TabsTrigger>
          <TabsTrigger value="sms">📱 SMS</TabsTrigger>
          <TabsTrigger value="email">📧 Email</TabsTrigger>
          <TabsTrigger value="maps">🗺️ Maps</TabsTrigger>
          <TabsTrigger value="push">🔔 Push</TabsTrigger>
        </TabsList>

        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Payment Gateway Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Stripe */}
              <div className="space-y-4 p-4 bg-purple-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg" alt="Stripe" className="h-6" />
                  Stripe
                </h3>
                <div className="space-y-3">
                  <div>
                    <Label>Publishable Key</Label>
                    <Input
                      type="text"
                      value={settings.stripe_publishable_key || ''}
                      onChange={(e) => updateSetting('stripe_publishable_key', e.target.value)}
                      placeholder="pk_live_..."
                    />
                  </div>
                  <div>
                    <Label>Secret Key</Label>
                    <Input
                      type="password"
                      value={settings.stripe_secret_key || ''}
                      onChange={(e) => updateSetting('stripe_secret_key', e.target.value)}
                      placeholder="sk_live_..."
                    />
                  </div>
                </div>
              </div>

              {/* PayPal */}
              <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <img src="https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg" alt="PayPal" className="h-6" />
                  PayPal
                </h3>
                <div className="space-y-3">
                  <div>
                    <Label>Client ID</Label>
                    <Input
                      type="text"
                      value={settings.paypal_client_id || ''}
                      onChange={(e) => updateSetting('paypal_client_id', e.target.value)}
                      placeholder="AXX..."
                    />
                  </div>
                  <div>
                    <Label>Secret</Label>
                    <Input
                      type="password"
                      value={settings.paypal_secret || ''}
                      onChange={(e) => updateSetting('paypal_secret', e.target.value)}
                      placeholder="EXX..."
                    />
                  </div>
                </div>
              </div>

              <Button
                onClick={() => handleSave('payment')}
                disabled={saving}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {saved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Payment Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sms">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                SMS Configuration (Twilio)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Account SID</Label>
                <Input
                  type="text"
                  value={settings.twilio_sid || ''}
                  onChange={(e) => updateSetting('twilio_sid', e.target.value)}
                  placeholder="ACxxxxx..."
                />
              </div>
              <div>
                <Label>Auth Token</Label>
                <Input
                  type="password"
                  value={settings.twilio_auth_token || ''}
                  onChange={(e) => updateSetting('twilio_auth_token', e.target.value)}
                  placeholder="Your auth token"
                />
              </div>
              <div>
                <Label>Phone Number</Label>
                <Input
                  type="text"
                  value={settings.twilio_phone_number || ''}
                  onChange={(e) => updateSetting('twilio_phone_number', e.target.value)}
                  placeholder="+1234567890"
                />
              </div>

              <Button
                onClick={() => handleSave('sms')}
                disabled={saving}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {saved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {saved ? 'Saved!' : saving ? 'Saving...' : 'Save SMS Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Configuration (SMTP)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>SMTP Host</Label>
                  <Input
                    type="text"
                    value={settings.smtp_host || ''}
                    onChange={(e) => updateSetting('smtp_host', e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div>
                  <Label>SMTP Port</Label>
                  <Input
                    type="text"
                    value={settings.smtp_port || ''}
                    onChange={(e) => updateSetting('smtp_port', e.target.value)}
                    placeholder="587"
                  />
                </div>
              </div>
              <div>
                <Label>Username</Label>
                <Input
                  type="text"
                  value={settings.smtp_username || ''}
                  onChange={(e) => updateSetting('smtp_username', e.target.value)}
                  placeholder="your-email@gmail.com"
                />
              </div>
              <div>
                <Label>Password</Label>
                <Input
                  type="password"
                  value={settings.smtp_password || ''}
                  onChange={(e) => updateSetting('smtp_password', e.target.value)}
                  placeholder="Your app password"
                />
              </div>
              <div>
                <Label>From Email</Label>
                <Input
                  type="email"
                  value={settings.smtp_from_email || ''}
                  onChange={(e) => updateSetting('smtp_from_email', e.target.value)}
                  placeholder="noreply@joltcab.com"
                />
              </div>

              <Button
                onClick={() => handleSave('email')}
                disabled={saving}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {saved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Email Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="maps">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="w-5 h-5" />
                Google Maps Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Google Maps API Key</Label>
                <Input
                  type="password"
                  value={settings.google_maps_api_key || ''}
                  onChange={(e) => updateSetting('google_maps_api_key', e.target.value)}
                  placeholder="AIzaSyXXXXXXXXX"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Required for: Maps, Geocoding, Directions API
                </p>
              </div>

              <Button
                onClick={() => handleSave('google_maps')}
                disabled={saving}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {saved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Maps Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="push">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Push Notifications (Firebase Cloud Messaging)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Firebase Server Key</Label>
                <Input
                  type="password"
                  value={settings.firebase_server_key || ''}
                  onChange={(e) => updateSetting('firebase_server_key', e.target.value)}
                  placeholder="AAAAxxxx..."
                />
              </div>
              <div>
                <Label>Firebase Sender ID</Label>
                <Input
                  type="text"
                  value={settings.firebase_sender_id || ''}
                  onChange={(e) => updateSetting('firebase_sender_id', e.target.value)}
                  placeholder="1234567890"
                />
              </div>

              <Button
                onClick={() => handleSave('firebase')}
                disabled={saving}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {saved ? <Check className="w-4 h-4 mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                {saved ? 'Saved!' : saving ? 'Saving...' : 'Save Push Settings'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}