import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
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
  Key, Shield, Bell, Palette, Database, Zap, Image as ImageIcon,
  Smartphone, Upload, Save, Info
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "@/components/ui/use-toast";
import { createPageUrl } from "@/utils";

export default function AdminSettings() {
  const [user, setUser] = useState(null);
  const [basicSettings, setBasicSettings] = useState({
    countryname: '',
    adminCurrencyCode: '',
    adminCurrency: '',
    adminTimeZone: '',
    timezone_for_display_date: '',
    admin_phone: '',
    admin_email: '',
    contactUsEmail: '',
    latitude: '',
    longitude: '',
    provider_timeout: 60,
    provider_offline_min: 5,
    default_Search_radious: 50,
    scheduled_request_pre_start_minute: 30,
    number_of_try_for_scheduled_request: 3,
    find_nearest_driver_type: 'single',
    request_send_to_no_of_providers: 5
  });

  const [notificationSettings, setNotificationSettings] = useState({
    sms_notification: true,
    email_notification: true,
    userPath: true,
    providerPath: true,
    get_referral_profit_on_card_payment: true,
    get_referral_profit_on_cash_payment: true,
    userEmailVerification: true,
    providerEmailVerification: true,
    userSms: true,
    providerSms: true,
    is_tip: true,
    is_toll: true,
    android_user_app_force_update: false,
    android_provider_app_force_update: false,
    ios_user_app_force_update: false,
    ios_provider_app_force_update: false,
    is_provider_initiate_trip: false,
    twilio_call_masking: false,
    is_show_estimation_in_provider_app: true,
    is_show_estimation_in_user_app: true
  });

  const [iosSettings, setIosSettings] = useState({
    ios_certificate_mode: 'sandbox',
    user_passphrase: '',
    provider_passphrase: ''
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
      const configs = await base44.entities.SystemConfiguration.list();
      
      const settingsMap = {};
      configs.forEach(config => {
        settingsMap[config.config_key] = config.config_value;
      });

      // Parse basic settings
      setBasicSettings({
        countryname: settingsMap.admin_country || '',
        adminCurrencyCode: settingsMap.admin_currency_code || '',
        adminCurrency: settingsMap.admin_currency_sign || '',
        adminTimeZone: settingsMap.admin_timezone || '',
        timezone_for_display_date: settingsMap.display_timezone || '',
        admin_phone: settingsMap.admin_phone || '',
        admin_email: settingsMap.admin_email || '',
        contactUsEmail: settingsMap.contact_email || '',
        latitude: settingsMap.default_latitude || '',
        longitude: settingsMap.default_longitude || '',
        provider_timeout: parseInt(settingsMap.provider_timeout) || 60,
        provider_offline_min: parseInt(settingsMap.provider_offline_min) || 5,
        default_Search_radious: parseInt(settingsMap.default_search_radius) || 50,
        scheduled_request_pre_start_minute: parseInt(settingsMap.scheduled_pre_start_min) || 30,
        number_of_try_for_scheduled_request: parseInt(settingsMap.scheduled_retry_count) || 3,
        find_nearest_driver_type: settingsMap.find_nearest_driver_type || 'single',
        request_send_to_no_of_providers: parseInt(settingsMap.request_send_to_providers) || 5
      });

      // Parse notification settings
      setNotificationSettings({
        sms_notification: settingsMap.sms_notification === 'true',
        email_notification: settingsMap.email_notification === 'true',
        userPath: settingsMap.user_path === 'true',
        providerPath: settingsMap.provider_path === 'true',
        get_referral_profit_on_card_payment: settingsMap.referral_card_payment === 'true',
        get_referral_profit_on_cash_payment: settingsMap.referral_cash_payment === 'true',
        userEmailVerification: settingsMap.user_email_verification === 'true',
        providerEmailVerification: settingsMap.provider_email_verification === 'true',
        userSms: settingsMap.user_sms_verification === 'true',
        providerSms: settingsMap.provider_sms_verification === 'true',
        is_tip: settingsMap.enable_tip === 'true',
        is_toll: settingsMap.enable_toll === 'true',
        android_user_app_force_update: settingsMap.android_user_force_update === 'true',
        android_provider_app_force_update: settingsMap.android_provider_force_update === 'true',
        ios_user_app_force_update: settingsMap.ios_user_force_update === 'true',
        ios_provider_app_force_update: settingsMap.ios_provider_force_update === 'true',
        is_provider_initiate_trip: settingsMap.provider_initiate_trip === 'true',
        twilio_call_masking: settingsMap.twilio_call_masking === 'true',
        is_show_estimation_in_provider_app: settingsMap.show_estimation_provider === 'true',
        is_show_estimation_in_user_app: settingsMap.show_estimation_user === 'true'
      });

      // Parse iOS settings
      setIosSettings({
        ios_certificate_mode: settingsMap.ios_cert_mode || 'sandbox',
        user_passphrase: settingsMap.ios_user_passphrase || '',
        provider_passphrase: settingsMap.ios_provider_passphrase || ''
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

  const timezones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'America/Phoenix',
    'America/Anchorage',
    'Pacific/Honolulu',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Europe/Madrid',
    'Europe/Rome',
    'Europe/Moscow',
    'Asia/Dubai',
    'Asia/Kolkata',
    'Asia/Singapore',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Hong_Kong',
    'Australia/Sydney',
    'Australia/Melbourne',
    'Pacific/Auckland'
  ];

  // Save basic settings
  const saveBasicSettingsMutation = useMutation({
    mutationFn: async (settings) => {
      const configsToUpdate = [
        { key: 'admin_country', value: settings.countryname, category: 'general' },
        { key: 'admin_currency_code', value: settings.adminCurrencyCode, category: 'general' },
        { key: 'admin_currency_sign', value: settings.adminCurrency, category: 'general' },
        { key: 'admin_timezone', value: settings.adminTimeZone, category: 'general' },
        { key: 'display_timezone', value: settings.timezone_for_display_date, category: 'general' },
        { key: 'admin_phone', value: settings.admin_phone, category: 'contact' },
        { key: 'admin_email', value: settings.admin_email, category: 'contact' },
        { key: 'contact_email', value: settings.contactUsEmail, category: 'contact' },
        { key: 'default_latitude', value: settings.latitude, category: 'general' },
        { key: 'default_longitude', value: settings.longitude, category: 'general' },
        { key: 'provider_timeout', value: String(settings.provider_timeout), category: 'operational' },
        { key: 'provider_offline_min', value: String(settings.provider_offline_min), category: 'operational' },
        { key: 'default_search_radius', value: String(settings.default_Search_radious), category: 'operational' },
        { key: 'scheduled_pre_start_min', value: String(settings.scheduled_request_pre_start_minute), category: 'operational' },
        { key: 'scheduled_retry_count', value: String(settings.number_of_try_for_scheduled_request), category: 'operational' },
        { key: 'find_nearest_driver_type', value: settings.find_nearest_driver_type, category: 'operational' },
        { key: 'request_send_to_providers', value: String(settings.request_send_to_no_of_providers), category: 'operational' }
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
      toast({ title: "Basic settings saved successfully" });
    },
    onError: (error) => {
      toast({ title: "Error saving settings", description: error.message, variant: "destructive" });
    }
  });

  // Save notification settings
  const saveNotificationSettingsMutation = useMutation({
    mutationFn: async (settings) => {
      const configsToUpdate = Object.entries(settings).map(([key, value]) => {
        const keyMap = {
          sms_notification: 'sms_notification',
          email_notification: 'email_notification',
          userPath: 'user_path',
          providerPath: 'provider_path',
          get_referral_profit_on_card_payment: 'referral_card_payment',
          get_referral_profit_on_cash_payment: 'referral_cash_payment',
          userEmailVerification: 'user_email_verification',
          providerEmailVerification: 'provider_email_verification',
          userSms: 'user_sms_verification',
          providerSms: 'provider_sms_verification',
          is_tip: 'enable_tip',
          is_toll: 'enable_toll',
          android_user_app_force_update: 'android_user_force_update',
          android_provider_app_force_update: 'android_provider_force_update',
          ios_user_app_force_update: 'ios_user_force_update',
          ios_provider_app_force_update: 'ios_provider_force_update',
          is_provider_initiate_trip: 'provider_initiate_trip',
          twilio_call_masking: 'twilio_call_masking',
          is_show_estimation_in_provider_app: 'show_estimation_provider',
          is_show_estimation_in_user_app: 'show_estimation_user'
        };

        return {
          key: keyMap[key],
          value: String(value),
          category: 'notifications'
        };
      });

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
            data_type: 'boolean',
            is_public: false
          });
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
      toast({ title: "Notification settings saved successfully" });
    }
  });

  // Save iOS settings
  const saveIosSettingsMutation = useMutation({
    mutationFn: async (settings) => {
      const configsToUpdate = [
        { key: 'ios_cert_mode', value: settings.ios_certificate_mode, category: 'app_config' },
        { key: 'ios_user_passphrase', value: settings.user_passphrase, category: 'app_config' },
        { key: 'ios_provider_passphrase', value: settings.provider_passphrase, category: 'app_config' }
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
      toast({ title: "iOS settings saved successfully" });
    }
  });

  const handleCountryChange = (countryName) => {
    const country = countries.find(c => c.name === countryName);
    if (country) {
      setBasicSettings({
        ...basicSettings,
        countryname: country.name,
        adminCurrencyCode: country.currency,
        adminCurrency: country.currency_sign,
        adminTimeZone: timezones[0] // Default timezone
      });
    }
  };

  const handleLogoUpload = async (file, type) => {
    try {
      const { data } = await base44.functions.invoke('uploadLogo', {
        file,
        type // 'logo', 'title', 'mail_title', 'authorised', 'user_logo'
      });
      
      toast({ title: `${type} uploaded successfully` });
      
      // Reload the page to show new logo
      window.location.reload();
    } catch (error) {
      toast({ 
        title: "Error uploading logo", 
        description: error.message, 
        variant: "destructive" 
      });
    }
  };

  const handleIosCertUpload = async (file, certType) => {
    try {
      const { data } = await base44.functions.invoke('uploadIosCertificate', {
        file,
        cert_type: certType // 'user_cert', 'user_key', 'provider_cert', 'provider_key'
      });
      
      toast({ title: `${certType} uploaded successfully` });
    } catch (error) {
      toast({ 
        title: "Error uploading certificate", 
        description: error.message, 
        variant: "destructive" 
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
        <TabsList className="grid grid-cols-4 w-full max-w-2xl">
          <TabsTrigger value="basic">
            <Globe className="w-4 h-4 mr-2" />
            Basic
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="theme">
            <Palette className="w-4 h-4 mr-2" />
            Theme
          </TabsTrigger>
          <TabsTrigger value="ios">
            <Smartphone className="w-4 h-4 mr-2" />
            iOS Certificates
          </TabsTrigger>
        </TabsList>

        {/* Basic Settings */}
        <TabsContent value="basic">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Basic Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Country */}
                <div className="space-y-2">
                  <Label>Admin Country</Label>
                  <Select
                    value={basicSettings.countryname}
                    onValueChange={handleCountryChange}
                    disabled={!!basicSettings.countryname}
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
                    value={basicSettings.adminCurrencyCode}
                    onChange={(e) => setBasicSettings({ ...basicSettings, adminCurrencyCode: e.target.value })}
                    placeholder="USD"
                    disabled={!!basicSettings.countryname}
                  />
                </div>

                {/* Currency Symbol */}
                <div className="space-y-2">
                  <Label>Currency Symbol</Label>
                  <Input
                    value={basicSettings.adminCurrency}
                    onChange={(e) => setBasicSettings({ ...basicSettings, adminCurrency: e.target.value })}
                    placeholder="$"
                    disabled={!!basicSettings.countryname}
                  />
                </div>

                {/* Admin Timezone */}
                <div className="space-y-2">
                  <Label>Admin Timezone</Label>
                  <Select
                    value={basicSettings.adminTimeZone}
                    onValueChange={(value) => setBasicSettings({ ...basicSettings, adminTimeZone: value })}
                    disabled={!!basicSettings.countryname}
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
                    value={basicSettings.timezone_for_display_date}
                    onValueChange={(value) => setBasicSettings({ ...basicSettings, timezone_for_display_date: value })}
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

                {/* Admin Phone */}
                <div className="space-y-2">
                  <Label>Admin Phone Number</Label>
                  <Input
                    type="tel"
                    value={basicSettings.admin_phone}
                    onChange={(e) => setBasicSettings({ ...basicSettings, admin_phone: e.target.value })}
                    placeholder="+1 234 567 8900"
                  />
                </div>

                {/* Admin Email */}
                <div className="space-y-2">
                  <Label>Admin Email Address</Label>
                  <Input
                    type="email"
                    value={basicSettings.admin_email}
                    onChange={(e) => setBasicSettings({ ...basicSettings, admin_email: e.target.value })}
                    placeholder="admin@joltcab.com"
                  />
                </div>

                {/* Contact Email */}
                <div className="space-y-2 md:col-span-2">
                  <Label>Contact Us Email</Label>
                  <Input
                    type="email"
                    value={basicSettings.contactUsEmail}
                    onChange={(e) => setBasicSettings({ ...basicSettings, contactUsEmail: e.target.value })}
                    placeholder="support@joltcab.com"
                  />
                </div>

                {/* Latitude */}
                <div className="space-y-2">
                  <Label>Default Map Latitude</Label>
                  <Input
                    type="number"
                    step="any"
                    value={basicSettings.latitude}
                    onChange={(e) => setBasicSettings({ ...basicSettings, latitude: e.target.value })}
                    placeholder="40.7128"
                  />
                </div>

                {/* Longitude */}
                <div className="space-y-2">
                  <Label>Default Map Longitude</Label>
                  <Input
                    type="number"
                    step="any"
                    value={basicSettings.longitude}
                    onChange={(e) => setBasicSettings({ ...basicSettings, longitude: e.target.value })}
                    placeholder="-74.0060"
                  />
                </div>
              </div>

              {/* Operational Settings */}
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-4">Operational Settings</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Provider Timeout */}
                  <div className="space-y-2">
                    <Label>Provider Timeout (seconds)</Label>
                    <Input
                      type="number"
                      value={basicSettings.provider_timeout}
                      onChange={(e) => setBasicSettings({ ...basicSettings, provider_timeout: parseInt(e.target.value) || 0 })}
                      placeholder="60"
                    />
                    <p className="text-xs text-gray-500">
                      Maximum time for provider to respond to a request
                    </p>
                  </div>

                  {/* Provider Offline Minutes */}
                  <div className="space-y-2">
                    <Label>Provider Offline After (minutes)</Label>
                    <Input
                      type="number"
                      value={basicSettings.provider_offline_min}
                      onChange={(e) => setBasicSettings({ ...basicSettings, provider_offline_min: parseInt(e.target.value) || 0 })}
                      placeholder="5"
                    />
                  </div>

                  {/* Default Search Radius */}
                  <div className="space-y-2">
                    <Label>Default Search Radius (km)</Label>
                    <Input
                      type="number"
                      value={basicSettings.default_Search_radious}
                      onChange={(e) => setBasicSettings({ ...basicSettings, default_Search_radious: parseInt(e.target.value) || 0 })}
                      placeholder="50"
                    />
                  </div>

                  {/* Scheduled Request Pre-Start */}
                  <div className="space-y-2">
                    <Label>Scheduled Request Pre-Start (minutes)</Label>
                    <Input
                      type="number"
                      value={basicSettings.scheduled_request_pre_start_minute}
                      onChange={(e) => setBasicSettings({ ...basicSettings, scheduled_request_pre_start_minute: parseInt(e.target.value) || 0 })}
                      placeholder="30"
                    />
                    <p className="text-xs text-gray-500">
                      Minutes before scheduled time to start searching for driver
                    </p>
                  </div>

                  {/* Number of Tries for Scheduled */}
                  <div className="space-y-2">
                    <Label>Scheduled Request Retry Count</Label>
                    <Input
                      type="number"
                      value={basicSettings.number_of_try_for_scheduled_request}
                      onChange={(e) => setBasicSettings({ ...basicSettings, number_of_try_for_scheduled_request: parseInt(e.target.value) || 0 })}
                      placeholder="3"
                    />
                  </div>

                  {/* Find Nearest Driver Type */}
                  <div className="space-y-2">
                    <Label>Find Nearest Driver Type</Label>
                    <Select
                      value={basicSettings.find_nearest_driver_type}
                      onValueChange={(value) => setBasicSettings({ ...basicSettings, find_nearest_driver_type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single">Single (Closest Driver Only)</SelectItem>
                        <SelectItem value="multiple">Multiple (Send to Many Drivers)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Number of Providers (if multiple) */}
                  {basicSettings.find_nearest_driver_type === 'multiple' && (
                    <div className="space-y-2">
                      <Label>Request Send to Number of Providers</Label>
                      <Input
                        type="number"
                        min="2"
                        max="50"
                        value={basicSettings.request_send_to_no_of_providers}
                        onChange={(e) => setBasicSettings({ ...basicSettings, request_send_to_no_of_providers: parseInt(e.target.value) || 5 })}
                        placeholder="5"
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button 
                  onClick={() => saveBasicSettingsMutation.mutate(basicSettings)}
                  disabled={saveBasicSettingsMutation.isPending}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveBasicSettingsMutation.isPending ? 'Saving...' : 'Save Basic Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Settings */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Notification & Feature Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                {/* SMS & Email Notifications */}
                <div className="border-b pb-4">
                  <h3 className="text-md font-semibold mb-4">Communication</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>SMS Notification</Label>
                        <p className="text-xs text-gray-500">Send SMS notifications to users</p>
                      </div>
                      <Switch
                        checked={notificationSettings.sms_notification}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, sms_notification: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Email Notification</Label>
                        <p className="text-xs text-gray-500">Send email notifications</p>
                      </div>
                      <Switch
                        checked={notificationSettings.email_notification}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, email_notification: checked })}
                      />
                    </div>
                  </div>
                </div>

                {/* Path Settings */}
                <div className="border-b pb-4">
                  <h3 className="text-md font-semibold mb-4">Path Tracking</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>User Path</Label>
                        <p className="text-xs text-gray-500">Track passenger route</p>
                      </div>
                      <Switch
                        checked={notificationSettings.userPath}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, userPath: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Provider Path</Label>
                        <p className="text-xs text-gray-500">Track driver route</p>
                      </div>
                      <Switch
                        checked={notificationSettings.providerPath}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, providerPath: checked })}
                      />
                    </div>
                  </div>
                </div>

                {/* Referral Settings */}
                <div className="border-b pb-4">
                  <h3 className="text-md font-semibold mb-4">Referral Settings</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Referral Profit on Card Payment</Label>
                        <p className="text-xs text-gray-500">Cut referral bonus during card payment</p>
                      </div>
                      <Switch
                        checked={notificationSettings.get_referral_profit_on_card_payment}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, get_referral_profit_on_card_payment: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Referral Profit on Cash Payment</Label>
                        <p className="text-xs text-gray-500">Cut referral bonus during cash payment</p>
                      </div>
                      <Switch
                        checked={notificationSettings.get_referral_profit_on_cash_payment}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, get_referral_profit_on_cash_payment: checked })}
                      />
                    </div>
                  </div>
                </div>

                {/* Verification Settings */}
                <div className="border-b pb-4">
                  <h3 className="text-md font-semibold mb-4">Verification</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>User Email Verification</Label>
                        <p className="text-xs text-gray-500">Require email verification for users</p>
                      </div>
                      <Switch
                        checked={notificationSettings.userEmailVerification}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, userEmailVerification: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Provider Email Verification</Label>
                        <p className="text-xs text-gray-500">Require email verification for drivers</p>
                      </div>
                      <Switch
                        checked={notificationSettings.providerEmailVerification}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, providerEmailVerification: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>User SMS Verification</Label>
                        <p className="text-xs text-gray-500">Send SMS verification code to users</p>
                      </div>
                      <Switch
                        checked={notificationSettings.userSms}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, userSms: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Provider SMS Verification</Label>
                        <p className="text-xs text-gray-500">Send SMS verification code to drivers</p>
                      </div>
                      <Switch
                        checked={notificationSettings.providerSms}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, providerSms: checked })}
                      />
                    </div>
                  </div>
                </div>

                {/* Trip Features */}
                <div className="border-b pb-4">
                  <h3 className="text-md font-semibold mb-4">Trip Features</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Enable Tip</Label>
                        <p className="text-xs text-gray-500">Allow passengers to tip drivers</p>
                      </div>
                      <Switch
                        checked={notificationSettings.is_tip}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, is_tip: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Enable Toll</Label>
                        <p className="text-xs text-gray-500">Add toll charges to trips</p>
                      </div>
                      <Switch
                        checked={notificationSettings.is_toll}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, is_toll: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Provider Initiate Trip</Label>
                        <p className="text-xs text-gray-500">Allow drivers to initiate trips</p>
                      </div>
                      <Switch
                        checked={notificationSettings.is_provider_initiate_trip}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, is_provider_initiate_trip: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Twilio Call Masking</Label>
                        <p className="text-xs text-gray-500">Hide real phone numbers</p>
                      </div>
                      <Switch
                        checked={notificationSettings.twilio_call_masking}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, twilio_call_masking: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Show Estimation in Provider App</Label>
                        <p className="text-xs text-gray-500">Display fare estimates to drivers</p>
                      </div>
                      <Switch
                        checked={notificationSettings.is_show_estimation_in_provider_app}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, is_show_estimation_in_provider_app: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Show Estimation in User App</Label>
                        <p className="text-xs text-gray-500">Display fare estimates to passengers</p>
                      </div>
                      <Switch
                        checked={notificationSettings.is_show_estimation_in_user_app}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, is_show_estimation_in_user_app: checked })}
                      />
                    </div>
                  </div>
                </div>

                {/* Force Update Settings */}
                <div className="border-b pb-4">
                  <h3 className="text-md font-semibold mb-4">App Force Update</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Android User App Force Update</Label>
                        <p className="text-xs text-gray-500">Force update for Android passenger app</p>
                      </div>
                      <Switch
                        checked={notificationSettings.android_user_app_force_update}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, android_user_app_force_update: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Android Provider App Force Update</Label>
                        <p className="text-xs text-gray-500">Force update for Android driver app</p>
                      </div>
                      <Switch
                        checked={notificationSettings.android_provider_app_force_update}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, android_provider_app_force_update: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>iOS User App Force Update</Label>
                        <p className="text-xs text-gray-500">Force update for iOS passenger app</p>
                      </div>
                      <Switch
                        checked={notificationSettings.ios_user_app_force_update}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, ios_user_app_force_update: checked })}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>iOS Provider App Force Update</Label>
                        <p className="text-xs text-gray-500">Force update for iOS driver app</p>
                      </div>
                      <Switch
                        checked={notificationSettings.ios_provider_app_force_update}
                        onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, ios_provider_app_force_update: checked })}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button 
                  onClick={() => saveNotificationSettingsMutation.mutate(notificationSettings)}
                  disabled={saveNotificationSettingsMutation.isPending}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveNotificationSettingsMutation.isPending ? 'Saving...' : 'Save Notification Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Theme Settings */}
        <TabsContent value="theme">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5" />
                Theme & Branding
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-6">
                {/* Logo Image */}
                <div className="space-y-2">
                  <Label>Logo Image</Label>
                  <div className="flex items-center gap-4">
                    <img 
                      src="/web_images/logo.png" 
                      alt="Current Logo" 
                      className="h-12 border rounded"
                    />
                    <Input
                      type="file"
                      accept="image/png"
                      onChange={(e) => handleLogoUpload(e.target.files[0], 'logo')}
                    />
                  </div>
                  <p className="text-xs text-gray-500">Upload PNG image (recommended: 200x50px)</p>
                </div>

                {/* Title Image */}
                <div className="space-y-2">
                  <Label>Title Image</Label>
                  <div className="flex items-center gap-4">
                    <img 
                      src="/web_images/title_image.png" 
                      alt="Current Title" 
                      className="h-12 border rounded"
                    />
                    <Input
                      type="file"
                      accept="image/png"
                      onChange={(e) => handleLogoUpload(e.target.files[0], 'title')}
                    />
                  </div>
                  <p className="text-xs text-gray-500">Upload PNG image (recommended: 32x32px)</p>
                </div>

                {/* Mail Title Image */}
                <div className="space-y-2">
                  <Label>Email Header Image</Label>
                  <div className="flex items-center gap-4">
                    <img 
                      src="/web_images/mail_title_image.png" 
                      alt="Current Mail Header" 
                      className="h-12 border rounded"
                    />
                    <Input
                      type="file"
                      accept="image/png"
                      onChange={(e) => handleLogoUpload(e.target.files[0], 'mail_title')}
                    />
                  </div>
                  <p className="text-xs text-gray-500">Upload PNG image for email templates</p>
                </div>

                {/* Authorised Signature */}
                <div className="space-y-2">
                  <Label>Authorized Signature</Label>
                  <div className="flex items-center gap-4">
                    <img 
                      src="/web_images/authorised_image.png" 
                      alt="Signature" 
                      className="h-12 border rounded"
                    />
                    <Input
                      type="file"
                      accept="image/png"
                      onChange={(e) => handleLogoUpload(e.target.files[0], 'authorised')}
                    />
                  </div>
                  <p className="text-xs text-gray-500">Upload PNG signature image</p>
                </div>

                {/* User Panel Logo */}
                <div className="space-y-2">
                  <Label>User Panel Logo</Label>
                  <div className="flex items-center gap-4">
                    <img 
                      src="/web_images/user_logo.png" 
                      alt="User Panel Logo" 
                      className="h-12 border rounded"
                    />
                    <Input
                      type="file"
                      accept="image/png"
                      onChange={(e) => handleLogoUpload(e.target.files[0], 'user_logo')}
                    />
                  </div>
                  <p className="text-xs text-gray-500">Upload PNG logo for user panel</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* iOS Certificates */}
        <TabsContent value="ios">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Key className="w-5 h-5" />
                iOS Push Notification Certificates
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Certificate Mode */}
              <div className="space-y-2">
                <Label>iOS Certificate Mode</Label>
                <Select
                  value={iosSettings.ios_certificate_mode}
                  onValueChange={(value) => setIosSettings({ ...iosSettings, ios_certificate_mode: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sandbox">Sandbox (Development)</SelectItem>
                    <SelectItem value="production">Production</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* User App Certificates */}
              <div className="border-t pt-6">
                <h3 className="text-md font-semibold mb-4">User App (Passenger)</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>User Certificate File (.pem)</Label>
                    <Input
                      type="file"
                      accept=".pem"
                      onChange={(e) => handleIosCertUpload(e.target.files[0], 'user_cert')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>User Key File (.pem)</Label>
                    <Input
                      type="file"
                      accept=".pem"
                      onChange={(e) => handleIosCertUpload(e.target.files[0], 'user_key')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>User Passphrase</Label>
                    <Input
                      type="password"
                      value={iosSettings.user_passphrase}
                      onChange={(e) => setIosSettings({ ...iosSettings, user_passphrase: e.target.value })}
                      placeholder="Enter passphrase"
                    />
                  </div>
                </div>
              </div>

              {/* Provider App Certificates */}
              <div className="border-t pt-6">
                <h3 className="text-md font-semibold mb-4">Provider App (Driver)</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>Provider Certificate File (.pem)</Label>
                    <Input
                      type="file"
                      accept=".pem"
                      onChange={(e) => handleIosCertUpload(e.target.files[0], 'provider_cert')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Provider Key File (.pem)</Label>
                    <Input
                      type="file"
                      accept=".pem"
                      onChange={(e) => handleIosCertUpload(e.target.files[0], 'provider_key')}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Provider Passphrase</Label>
                    <Input
                      type="password"
                      value={iosSettings.provider_passphrase}
                      onChange={(e) => setIosSettings({ ...iosSettings, provider_passphrase: e.target.value })}
                      placeholder="Enter passphrase"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t">
                <Button 
                  onClick={() => saveIosSettingsMutation.mutate(iosSettings)}
                  disabled={saveIosSettingsMutation.isPending}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {saveIosSettingsMutation.isPending ? 'Saving...' : 'Save iOS Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}