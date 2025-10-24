
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings, Globe, DollarSign, Clock, Mail, MessageSquare,
  Key, Shield, Bell, Palette, Database, Zap
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";

export default function AdminSettings() {
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState({
    countryname: '',
    adminCurrencyCode: '',
    adminCurrency: '',
    adminTimeZone: '',
    timezone_for_display_date: '',
  });

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
    loadSettings();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const loadSettings = async () => {
    try {
      // Load from SystemConfiguration entity
      const configs = await base44.entities.SystemConfiguration.list();
      
      const settingsMap = {};
      configs.forEach(config => {
        settingsMap[config.config_key] = config.config_value;
      });

      setSettings({
        countryname: settingsMap.admin_country || '',
        adminCurrencyCode: settingsMap.admin_currency_code || '',
        adminCurrency: settingsMap.admin_currency_sign || '',
        adminTimeZone: settingsMap.admin_timezone || '',
        timezone_for_display_date: settingsMap.display_timezone || '',
      });
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  // Get countries list
  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  // Save settings mutation
  const saveSettingsMutation = useMutation({
    mutationFn: async (newSettings) => {
      // Update or create system configuration entries
      const configsToUpdate = [
        { key: 'admin_country', value: newSettings.countryname, category: 'general' },
        { key: 'admin_currency_code', value: newSettings.adminCurrencyCode, category: 'general' },
        { key: 'admin_currency_sign', value: newSettings.adminCurrency, category: 'general' },
        { key: 'admin_timezone', value: newSettings.adminTimeZone, category: 'general' },
        { key: 'display_timezone', value: newSettings.timezone_for_display_date, category: 'general' },
      ];

      for (const config of configsToUpdate) {
        const existing = await base44.entities.SystemConfiguration.filter({
          config_key: config.key
        });

        if (existing[0]) {
          await base44.entities.SystemConfiguration.update(existing[0].id, {
            config_value: config.value
          });
        } else {
          await base44.entities.SystemConfiguration.create({
            config_key: config.key,
            config_value: config.value,
            config_category: config.category,
            data_type: 'string',
            is_public: false
          });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast({ title: "Settings saved successfully" });
    },
  });

  const timezones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Asia/Tokyo',
    'Asia/Dubai',
    'Australia/Sydney',
    'Pacific/Auckland'
  ];

  const handleSave = () => {
    saveSettingsMutation.mutate(settings);
  };

  const handleCountryChange = (countryName) => {
    const country = countries.find(c => c.name === countryName);
    if (country) {
      setSettings({
        ...settings,
        countryname: country.name,
        adminCurrencyCode: country.currency,
        adminCurrency: country.currency_sign
      });
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Settings</h1>
          <p className="text-gray-600 mt-1">Configure your JoltCab platform</p>
        </div>
      </div>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="grid grid-cols-6 w-full max-w-3xl">
          <TabsTrigger value="basic">
            <Settings className="w-4 h-4 mr-2" />
            Basic
          </TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="w-4 h-4 mr-2" />
            Email
          </TabsTrigger>
          <TabsTrigger value="sms">
            <MessageSquare className="w-4 h-4 mr-2" />
            SMS
          </TabsTrigger>
          <TabsTrigger value="payment">
            <DollarSign className="w-4 h-4 mr-2" />
            Payment
          </TabsTrigger>
          <TabsTrigger value="integrations">
            <Zap className="w-4 h-4 mr-2" />
            Integrations
          </TabsTrigger>
          <TabsTrigger value="advanced">
            <Database className="w-4 h-4 mr-2" />
            Advanced
          </TabsTrigger>
        </TabsList>

        {/* Basic Settings */}
        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="w-5 h-5" />
                Basic App Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Country */}
                <div className="space-y-2">
                  <Label>Admin Country</Label>
                  <Select
                    value={settings.countryname}
                    onValueChange={handleCountryChange}
                    disabled={!!settings.countryname}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map(country => (
                        <SelectItem key={country.id} value={country.name}>
                          {country.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500">
                    Country cannot be changed after initial setup
                  </p>
                </div>

                {/* Currency Code */}
                <div className="space-y-2">
                  <Label>Currency Code</Label>
                  <Input
                    value={settings.adminCurrencyCode}
                    onChange={(e) => setSettings({ ...settings, adminCurrencyCode: e.target.value })}
                    placeholder="USD"
                    disabled={!!settings.countryname}
                  />
                </div>

                {/* Currency Symbol */}
                <div className="space-y-2">
                  <Label>Currency Symbol</Label>
                  <Input
                    value={settings.adminCurrency}
                    onChange={(e) => setSettings({ ...settings, adminCurrency: e.target.value })}
                    placeholder="$"
                    disabled={!!settings.countryname}
                  />
                </div>

                {/* Admin Timezone */}
                <div className="space-y-2">
                  <Label>Admin Timezone</Label>
                  <Select
                    value={settings.adminTimeZone}
                    onValueChange={(value) => setSettings({ ...settings, adminTimeZone: value })}
                    disabled={!!settings.countryname}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map(tz => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Display Timezone */}
                <div className="space-y-2 md:col-span-2">
                  <Label>Display Date Timezone</Label>
                  <Select
                    value={settings.timezone_for_display_date}
                    onValueChange={(value) => setSettings({ ...settings, timezone_for_display_date: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Display Timezone" />
                    </SelectTrigger>
                    <SelectContent>
                      {timezones.map(tz => (
                        <SelectItem key={tz} value={tz}>{tz}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-gray-500">
                    This timezone will be used to display dates throughout the admin panel
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button 
                  onClick={handleSave}
                  disabled={saveSettingsMutation.isPending}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  {saveSettingsMutation.isPending ? 'Saving...' : 'Save Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Settings */}
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Email settings are managed in the Email Settings section.
              </p>
              <Button onClick={() => window.location.href = createPageUrl('EmailSettings')}>
                Go to Email Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SMS Settings */}
        <TabsContent value="sms">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                SMS Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                SMS settings are managed in the SMS Settings section.
              </p>
              <Button onClick={() => window.location.href = createPageUrl('SMSSettings')}>
                Go to SMS Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payment Settings */}
        <TabsContent value="payment">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                Payment Gateway Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Payment gateway settings are managed in the Integration Settings section.
              </p>
              <Button onClick={() => window.location.href = createPageUrl('IntegrationSettings')}>
                Go to Integration Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Third-Party Integrations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                Configure integrations with maps, payment gateways, and more.
              </p>
              <Button onClick={() => window.location.href = createPageUrl('IntegrationSettings')}>
                Go to Integration Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced */}
        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-5 h-5" />
                Advanced Settings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Advanced configuration options for developers.
              </p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
