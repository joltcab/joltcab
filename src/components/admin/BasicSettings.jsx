import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Globe, Bell, Image, Save } from "lucide-react";

export default function BasicSettings() {
  const [settings, setSettings] = useState({
    appName: "JoltCab",
    adminEmail: "admin@joltcab.com",
    adminPhone: "+1 470 748 4747",
    defaultCountry: "United States",
    defaultCurrency: "USD",
    defaultTimezone: "America/New_York",
    smsNotifications: true,
    emailNotifications: true,
    pushNotifications: true,
  });

  const handleSave = () => {
    alert("Settings saved successfully!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Basic Settings</h2>
          <p className="text-gray-600 mt-1">Configure your app's basic settings</p>
        </div>
        <Button onClick={handleSave} className="bg-[#15B46A] hover:bg-[#0F9456]">
          <Save className="w-4 h-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-white">
          <TabsTrigger value="general">
            <Settings className="w-4 h-4 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="regional">
            <Globe className="w-4 h-4 mr-2" />
            Regional
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-4 h-4 mr-2" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="theme">
            <Image className="w-4 h-4 mr-2" />
            Theme
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>App Name</Label>
                  <Input
                    value={settings.appName}
                    onChange={(e) => setSettings({...settings, appName: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Admin Email</Label>
                  <Input
                    type="email"
                    value={settings.adminEmail}
                    onChange={(e) => setSettings({...settings, adminEmail: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Admin Phone</Label>
                  <Input
                    value={settings.adminPhone}
                    onChange={(e) => setSettings({...settings, adminPhone: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Contact Email</Label>
                  <Input
                    type="email"
                    placeholder="support@joltcab.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Default Search Radius (km)</Label>
                <Input type="number" defaultValue="10" />
              </div>

              <div className="space-y-2">
                <Label>Provider Timeout (seconds)</Label>
                <Input type="number" defaultValue="30" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="regional">
          <Card>
            <CardHeader>
              <CardTitle>Regional Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Default Country</Label>
                  <Input
                    value={settings.defaultCountry}
                    onChange={(e) => setSettings({...settings, defaultCountry: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Default Currency</Label>
                  <Input
                    value={settings.defaultCurrency}
                    onChange={(e) => setSettings({...settings, defaultCurrency: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Currency Symbol</Label>
                  <Input defaultValue="$" />
                </div>

                <div className="space-y-2">
                  <Label>Default Timezone</Label>
                  <Input
                    value={settings.defaultTimezone}
                    onChange={(e) => setSettings({...settings, defaultTimezone: e.target.value})}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Default Map Latitude</Label>
                  <Input type="number" step="any" defaultValue="33.7490" />
                </div>

                <div className="space-y-2">
                  <Label>Default Map Longitude</Label>
                  <Input type="number" step="any" defaultValue="-84.3880" />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between py-4 border-b">
                <div>
                  <p className="font-semibold text-gray-900">SMS Notifications</p>
                  <p className="text-sm text-gray-600">Send SMS notifications to users</p>
                </div>
                <Switch
                  checked={settings.smsNotifications}
                  onCheckedChange={(checked) => setSettings({...settings, smsNotifications: checked})}
                />
              </div>

              <div className="flex items-center justify-between py-4 border-b">
                <div>
                  <p className="font-semibold text-gray-900">Email Notifications</p>
                  <p className="text-sm text-gray-600">Send email notifications to users</p>
                </div>
                <Switch
                  checked={settings.emailNotifications}
                  onCheckedChange={(checked) => setSettings({...settings, emailNotifications: checked})}
                />
              </div>

              <div className="flex items-center justify-between py-4 border-b">
                <div>
                  <p className="font-semibold text-gray-900">Push Notifications</p>
                  <p className="text-sm text-gray-600">Send push notifications to mobile apps</p>
                </div>
                <Switch
                  checked={settings.pushNotifications}
                  onCheckedChange={(checked) => setSettings({...settings, pushNotifications: checked})}
                />
              </div>

              <div className="flex items-center justify-between py-4">
                <div>
                  <p className="font-semibold text-gray-900">User Email Verification</p>
                  <p className="text-sm text-gray-600">Require email verification for new users</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme">
          <Card>
            <CardHeader>
              <CardTitle>Theme Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label className="mb-2 block">App Logo</Label>
                  <div className="flex items-center gap-4">
                    <img
                      src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
                      alt="Logo"
                      className="h-16 w-16 rounded-lg object-cover border"
                    />
                    <Button variant="outline">
                      <Image className="w-4 h-4 mr-2" />
                      Upload New Logo
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Recommended: 250x250px, PNG format</p>
                </div>

                <div>
                  <Label className="mb-2 block">Favicon</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded border flex items-center justify-center bg-gray-50">
                      <span className="text-2xl">🚕</span>
                    </div>
                    <Button variant="outline">
                      <Image className="w-4 h-4 mr-2" />
                      Upload Favicon
                    </Button>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Recommended: 45x45px, PNG format</p>
                </div>

                <div>
                  <Label className="mb-2 block">Primary Color</Label>
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-lg bg-[#15B46A] border-2 border-gray-300"></div>
                    <Input type="color" defaultValue="#15B46A" className="w-24 h-12" />
                    <span className="text-sm text-gray-600">#15B46A</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}