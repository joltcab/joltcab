import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, CreditCard, Mail, Smartphone, MapPin, Database, Save } from "lucide-react";

export default function IntegrationSettings() {
  const [configs, setConfigs] = useState({
    // SMS Configuration
    twilio_sid: "ACc43d8af3148cd23de51976057826738e",
    twilio_auth_token: "a3fec500b1fe337b1f3980aed8feba33",
    twilio_number: "+14707484747",
    twilio_call_url: "",
    
    // Payment Configuration
    payment_gateway: "Stripe",
    stripe_secret: "sk_test_51K4e7jLM1u3hGW9xljZuHKdSV7RiEd4USOUkLG7nz9wHlbVLafE7VyGmoTcY326iiLVNtZnY7KFIGZeEeCDZgAaW00LfExBhfc",
    stripe_publishable: "pk_test_51K4e7jLM1u3hGW9xjCIlayeJttpwjzPtci7lAMWc8V0pLPuE5LihmGS2OC4vMXihkDAFs24k9GPlpafcX1LNpfJB00D8elSce3",
    
    // Email Configuration
    email_domain: "",
    email_address: "joltcab@gmail.com",
    email_password: "•••••••••••••••••••",
    
    // GCM API Keys
    android_user_gcm: "",
    android_provider_gcm: "",
    
    // Google Places API Keys
    android_user_google: "AIzaSyDL8niceH8TH3jfMrV89UXat5NQeUuZQC4",
    android_provider_google: "AIzaSyDL8niceH8TH3jfMrV89UXat5NQeUuZQC4",
    ios_user_google: "AIzaSyBUcfd1xbONq2LMKAAprsoRlBGPJQ2wkaM",
    ios_provider_google: "AIzaSyBUcfd1xbONq2LMKAAprsoRlBGPJQ2wkaM",
    web_google: "AIzaSyAg_Cy59g0GfGOGh9bvoDX5kQvqCYmf0NU",
    road_api_google: "AIzaSyAg_Cy59g0GfGOGh9bvoDX5kQvqCYmf0NU",
    
    // Firebase Configuration
    firebase_api_key: "AIzaSyCmPPmaCnKSlzjWbjKEK2SNGgn-3iIbPJc",
    firebase_auth_domain: "joltcab-9cdde.firebaseapp.com",
    firebase_database_url: "https://joltcab-9cdde-default-rtdb.firebaseio.com",
    firebase_project_id: "joltcab-9cdde",
    firebase_storage_bucket: "joltcab-9cdde.appspot.com",
    firebase_messaging_sender: "35513520310",
    
    // iOS App URLs
    ios_client_url: "",
    ios_driver_url: "",
    
    // Android App URLs
    android_client_url: "",
    android_driver_url: "",
    
    // App Names
    admin_panel_name: "JoltCab",
    partner_panel_name: "Partner Panel",
    dispatcher_panel_name: "Dispatcher Panel",
    hotel_panel_name: "Hotel Panel",
    
    // App Versions
    android_user_version: "",
    android_provider_version: "",
    ios_user_version: "",
    ios_provider_version: "",
  });

  const handleSave = () => {
    alert("Configuration saved successfully!");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Integration Settings</h2>
          <p className="text-gray-600 mt-1">Configure all third-party integrations</p>
        </div>
        <Button onClick={handleSave} className="bg-[#15B46A] hover:bg-[#0F9456]">
          <Save className="w-4 h-4 mr-2" />
          Save All Changes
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
                    value={configs.twilio_sid}
                    onChange={(e) => setConfigs({...configs, twilio_sid: e.target.value})}
                    placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  />
                </div>
                <div>
                  <Label>Twilio Auth Token</Label>
                  <Input
                    type="password"
                    value={configs.twilio_auth_token}
                    onChange={(e) => setConfigs({...configs, twilio_auth_token: e.target.value})}
                    placeholder="Your auth token"
                  />
                </div>
                <div>
                  <Label>Twilio Phone Number</Label>
                  <Input
                    value={configs.twilio_number}
                    onChange={(e) => setConfigs({...configs, twilio_number: e.target.value})}
                    placeholder="+1 (xxx) xxx-xxxx"
                  />
                </div>
                <div>
                  <Label>Twilio Call URL</Label>
                  <Input
                    value={configs.twilio_call_url}
                    onChange={(e) => setConfigs({...configs, twilio_call_url: e.target.value})}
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
                <Select value={configs.payment_gateway} onValueChange={(value) => setConfigs({...configs, payment_gateway: value})}>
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
                    value={configs.stripe_secret}
                    onChange={(e) => setConfigs({...configs, stripe_secret: e.target.value})}
                    placeholder="sk_test_..."
                  />
                </div>
                <div>
                  <Label>Stripe Publishable Key</Label>
                  <Input
                    value={configs.stripe_publishable}
                    onChange={(e) => setConfigs({...configs, stripe_publishable: e.target.value})}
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
                    value={configs.email_domain}
                    onChange={(e) => setConfigs({...configs, email_domain: e.target.value})}
                    placeholder="mail.example.com"
                  />
                </div>
                <div>
                  <Label>Domain Email Address</Label>
                  <Input
                    type="email"
                    value={configs.email_address}
                    onChange={(e) => setConfigs({...configs, email_address: e.target.value})}
                    placeholder="noreply@example.com"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label>Password</Label>
                  <Input
                    type="password"
                    value={configs.email_password}
                    onChange={(e) => setConfigs({...configs, email_password: e.target.value})}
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
                    value={configs.android_user_gcm}
                    onChange={(e) => setConfigs({...configs, android_user_gcm: e.target.value})}
                    placeholder="GCM Key"
                  />
                </div>
                <div>
                  <Label>Android Provider App GCM Key</Label>
                  <Input
                    value={configs.android_provider_gcm}
                    onChange={(e) => setConfigs({...configs, android_provider_gcm: e.target.value})}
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
                    value={configs.android_user_google}
                    onChange={(e) => setConfigs({...configs, android_user_google: e.target.value})}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Android Provider App Google Key</Label>
                  <Input
                    value={configs.android_provider_google}
                    onChange={(e) => setConfigs({...configs, android_provider_google: e.target.value})}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>iOS User App Google Key</Label>
                  <Input
                    value={configs.ios_user_google}
                    onChange={(e) => setConfigs({...configs, ios_user_google: e.target.value})}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>iOS Provider App Google Key</Label>
                  <Input
                    value={configs.ios_provider_google}
                    onChange={(e) => setConfigs({...configs, ios_provider_google: e.target.value})}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Web App Google Key</Label>
                  <Input
                    value={configs.web_google}
                    onChange={(e) => setConfigs({...configs, web_google: e.target.value})}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Road API Google Key</Label>
                  <Input
                    value={configs.road_api_google}
                    onChange={(e) => setConfigs({...configs, road_api_google: e.target.value})}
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
                    value={configs.firebase_api_key}
                    onChange={(e) => setConfigs({...configs, firebase_api_key: e.target.value})}
                    placeholder="AIzaSy..."
                  />
                </div>
                <div>
                  <Label>Firebase Auth Domain</Label>
                  <Input
                    value={configs.firebase_auth_domain}
                    onChange={(e) => setConfigs({...configs, firebase_auth_domain: e.target.value})}
                    placeholder="yourapp.firebaseapp.com"
                  />
                </div>
                <div>
                  <Label>Firebase Database URL</Label>
                  <Input
                    value={configs.firebase_database_url}
                    onChange={(e) => setConfigs({...configs, firebase_database_url: e.target.value})}
                    placeholder="https://yourapp.firebaseio.com"
                  />
                </div>
                <div>
                  <Label>Firebase Project ID</Label>
                  <Input
                    value={configs.firebase_project_id}
                    onChange={(e) => setConfigs({...configs, firebase_project_id: e.target.value})}
                    placeholder="yourapp-xxxxx"
                  />
                </div>
                <div>
                  <Label>Firebase Storage Bucket</Label>
                  <Input
                    value={configs.firebase_storage_bucket}
                    onChange={(e) => setConfigs({...configs, firebase_storage_bucket: e.target.value})}
                    placeholder="yourapp.appspot.com"
                  />
                </div>
                <div>
                  <Label>Firebase Messaging Sender ID</Label>
                  <Input
                    value={configs.firebase_messaging_sender}
                    onChange={(e) => setConfigs({...configs, firebase_messaging_sender: e.target.value})}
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
                      value={configs.ios_client_url}
                      onChange={(e) => setConfigs({...configs, ios_client_url: e.target.value})}
                      placeholder="https://apps.apple.com/..."
                    />
                  </div>
                  <div>
                    <Label>iOS Driver App URL</Label>
                    <Input
                      value={configs.ios_driver_url}
                      onChange={(e) => setConfigs({...configs, ios_driver_url: e.target.value})}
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
                      value={configs.android_client_url}
                      onChange={(e) => setConfigs({...configs, android_client_url: e.target.value})}
                      placeholder="https://play.google.com/..."
                    />
                  </div>
                  <div>
                    <Label>Android Driver App URL</Label>
                    <Input
                      value={configs.android_driver_url}
                      onChange={(e) => setConfigs({...configs, android_driver_url: e.target.value})}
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
                      value={configs.admin_panel_name}
                      onChange={(e) => setConfigs({...configs, admin_panel_name: e.target.value})}
                      placeholder="JoltCab"
                    />
                  </div>
                  <div>
                    <Label>Partner Panel Name</Label>
                    <Input
                      value={configs.partner_panel_name}
                      onChange={(e) => setConfigs({...configs, partner_panel_name: e.target.value})}
                      placeholder="Partner Panel"
                    />
                  </div>
                  <div>
                    <Label>Dispatcher Panel Name</Label>
                    <Input
                      value={configs.dispatcher_panel_name}
                      onChange={(e) => setConfigs({...configs, dispatcher_panel_name: e.target.value})}
                      placeholder="Dispatcher Panel"
                    />
                  </div>
                  <div>
                    <Label>Hotel Panel Name</Label>
                    <Input
                      value={configs.hotel_panel_name}
                      onChange={(e) => setConfigs({...configs, hotel_panel_name: e.target.value})}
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
                    value={configs.android_user_version}
                    onChange={(e) => setConfigs({...configs, android_user_version: e.target.value})}
                    placeholder="1.0.0"
                  />
                </div>
                <div>
                  <Label>Android Provider App Version</Label>
                  <Input
                    value={configs.android_provider_version}
                    onChange={(e) => setConfigs({...configs, android_provider_version: e.target.value})}
                    placeholder="1.0.0"
                  />
                </div>
                <div>
                  <Label>iOS User App Version</Label>
                  <Input
                    value={configs.ios_user_version}
                    onChange={(e) => setConfigs({...configs, ios_user_version: e.target.value})}
                    placeholder="1.0.0"
                  />
                </div>
                <div>
                  <Label>iOS Provider App Version</Label>
                  <Input
                    value={configs.ios_provider_version}
                    onChange={(e) => setConfigs({...configs, ios_provider_version: e.target.value})}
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