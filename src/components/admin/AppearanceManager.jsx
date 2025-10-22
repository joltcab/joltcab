import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Save, Upload, Plus, Trash2, Palette, Layout, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function AppearanceManager() {
  const [headerSettings, setHeaderSettings] = useState({});
  const [footerSettings, setFooterSettings] = useState({});
  const [generalSettings, setGeneralSettings] = useState({});
  const [saving, setSaving] = useState(null);
  const [saved, setSaved] = useState(null);
  const queryClient = useQueryClient();

  const { data: appearanceConfigs = [] } = useQuery({
    queryKey: ['appearanceSettings'],
    queryFn: () => base44.entities.AppearanceSettings.list(),
  });

  useEffect(() => {
    if (appearanceConfigs.length > 0) {
      const header = appearanceConfigs.find(c => c.section === 'header') || {};
      const footer = appearanceConfigs.find(c => c.section === 'footer') || {};
      const general = appearanceConfigs.find(c => c.section === 'general') || {};
      
      setHeaderSettings(header);
      setFooterSettings(footer);
      setGeneralSettings(general);
    }
  }, [appearanceConfigs]);

  const createOrUpdateMutation = useMutation({
    mutationFn: async (data) => {
      const existing = appearanceConfigs.find(c => c.section === data.section);
      if (existing) {
        return base44.entities.AppearanceSettings.update(existing.id, data);
      } else {
        return base44.entities.AppearanceSettings.create(data);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['appearanceSettings'] }),
  });

  const handleSave = async (section, data) => {
    setSaving(section);
    try {
      await createOrUpdateMutation.mutateAsync({ section, ...data });
      setSaved(section);
      setTimeout(() => setSaved(null), 3000);
    } catch (error) {
      console.error("Error saving:", error);
    } finally {
      setSaving(null);
    }
  };

  const handleLogoUpload = async (e, section) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      if (section === 'header') {
        setHeaderSettings(prev => ({ ...prev, logo_url: file_url }));
      }
    } catch (error) {
      alert("Failed to upload logo");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Appearance Settings</h2>
        <p className="text-gray-600 mt-1">Customize your website's look and feel</p>
      </div>

      <Tabs defaultValue="header" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="header" className="flex items-center gap-2">
            <Layout className="w-4 h-4" />
            Header
          </TabsTrigger>
          <TabsTrigger value="footer" className="flex items-center gap-2">
            <Layout className="w-4 h-4" />
            Footer
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Palette className="w-4 h-4" />
            General
          </TabsTrigger>
        </TabsList>

        {/* HEADER SETTINGS */}
        <TabsContent value="header" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Header Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo */}
              <div>
                <Label>Logo</Label>
                {headerSettings.logo_url ? (
                  <div className="flex items-center gap-4 mt-2">
                    <img src={headerSettings.logo_url} alt="Logo" className="h-16 w-auto" />
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => document.getElementById('header-logo').click()}
                    >
                      Change Logo
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('header-logo').click()}
                    className="mt-2"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </Button>
                )}
                <input
                  type="file"
                  id="header-logo"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e, 'header')}
                />
              </div>

              <div>
                <Label>Site Name</Label>
                <Input
                  value={headerSettings.site_name || ''}
                  onChange={(e) => setHeaderSettings(prev => ({ ...prev, site_name: e.target.value }))}
                  placeholder="JoltCab"
                />
              </div>

              <div>
                <Label>Tagline</Label>
                <Input
                  value={headerSettings.tagline || ''}
                  onChange={(e) => setHeaderSettings(prev => ({ ...prev, tagline: e.target.value }))}
                  placeholder="Your ride, your price"
                />
              </div>

              {/* Menu Items */}
              <div>
                <Label className="mb-2 block">Navigation Menu</Label>
                <div className="space-y-3">
                  {(headerSettings.menu_items || []).map((item, idx) => (
                    <div key={idx} className="flex gap-3">
                      <Input
                        placeholder="Label"
                        value={item.label}
                        onChange={(e) => {
                          const newItems = [...(headerSettings.menu_items || [])];
                          newItems[idx].label = e.target.value;
                          setHeaderSettings(prev => ({ ...prev, menu_items: newItems }));
                        }}
                      />
                      <Input
                        placeholder="URL"
                        value={item.url}
                        onChange={(e) => {
                          const newItems = [...(headerSettings.menu_items || [])];
                          newItems[idx].url = e.target.value;
                          setHeaderSettings(prev => ({ ...prev, menu_items: newItems }));
                        }}
                      />
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          const newItems = (headerSettings.menu_items || []).filter((_, i) => i !== idx);
                          setHeaderSettings(prev => ({ ...prev, menu_items: newItems }));
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  ))}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3"
                  onClick={() => {
                    const newItems = [...(headerSettings.menu_items || []), { label: '', url: '', order: (headerSettings.menu_items || []).length }];
                    setHeaderSettings(prev => ({ ...prev, menu_items: newItems }));
                  }}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Menu Item
                </Button>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                {saved === 'header' && (
                  <Alert className="flex-1 bg-green-50 border-green-200">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Header settings saved successfully!
                    </AlertDescription>
                  </Alert>
                )}
                <Button
                  onClick={() => handleSave('header', headerSettings)}
                  disabled={saving === 'header'}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  {saving === 'header' ? <><Save className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save Header</>}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* FOOTER SETTINGS */}
        <TabsContent value="footer" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Footer Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label>Footer Copyright Text</Label>
                <Input
                  value={footerSettings.footer_text || ''}
                  onChange={(e) => setFooterSettings(prev => ({ ...prev, footer_text: e.target.value }))}
                  placeholder="© 2025 JoltCab. All rights reserved."
                />
              </div>

              {/* Contact Info */}
              <div className="space-y-4">
                <Label>Contact Information</Label>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Input
                      placeholder="Email"
                      value={footerSettings.contact_info?.email || ''}
                      onChange={(e) => setFooterSettings(prev => ({ 
                        ...prev, 
                        contact_info: { ...(prev.contact_info || {}), email: e.target.value }
                      }))}
                    />
                  </div>
                  <div>
                    <Input
                      placeholder="Phone"
                      value={footerSettings.contact_info?.phone || ''}
                      onChange={(e) => setFooterSettings(prev => ({ 
                        ...prev, 
                        contact_info: { ...(prev.contact_info || {}), phone: e.target.value }
                      }))}
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Input
                      placeholder="Address"
                      value={footerSettings.contact_info?.address || ''}
                      onChange={(e) => setFooterSettings(prev => ({ 
                        ...prev, 
                        contact_info: { ...(prev.contact_info || {}), address: e.target.value }
                      }))}
                    />
                  </div>
                </div>
              </div>

              {/* Social Links */}
              <div className="space-y-4">
                <Label>Social Media Links</Label>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Facebook URL"
                    value={footerSettings.social_links?.facebook || ''}
                    onChange={(e) => setFooterSettings(prev => ({ 
                      ...prev, 
                      social_links: { ...(prev.social_links || {}), facebook: e.target.value }
                    }))}
                  />
                  <Input
                    placeholder="Instagram URL"
                    value={footerSettings.social_links?.instagram || ''}
                    onChange={(e) => setFooterSettings(prev => ({ 
                      ...prev, 
                      social_links: { ...(prev.social_links || {}), instagram: e.target.value }
                    }))}
                  />
                  <Input
                    placeholder="Twitter URL"
                    value={footerSettings.social_links?.twitter || ''}
                    onChange={(e) => setFooterSettings(prev => ({ 
                      ...prev, 
                      social_links: { ...(prev.social_links || {}), twitter: e.target.value }
                    }))}
                  />
                  <Input
                    placeholder="LinkedIn URL"
                    value={footerSettings.social_links?.linkedin || ''}
                    onChange={(e) => setFooterSettings(prev => ({ 
                      ...prev, 
                      social_links: { ...(prev.social_links || {}), linkedin: e.target.value }
                    }))}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                {saved === 'footer' && (
                  <Alert className="flex-1 bg-green-50 border-green-200">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Footer settings saved successfully!
                    </AlertDescription>
                  </Alert>
                )}
                <Button
                  onClick={() => handleSave('footer', footerSettings)}
                  disabled={saving === 'footer'}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  {saving === 'footer' ? <><Save className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save Footer</>}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* GENERAL SETTINGS */}
        <TabsContent value="general" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Brand Colors</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label>Primary Color</Label>
                  <div className="flex gap-3 mt-2">
                    <input
                      type="color"
                      value={generalSettings.primary_color || '#15B46A'}
                      onChange={(e) => setGeneralSettings(prev => ({ ...prev, primary_color: e.target.value }))}
                      className="w-16 h-10 rounded border"
                    />
                    <Input
                      value={generalSettings.primary_color || '#15B46A'}
                      onChange={(e) => setGeneralSettings(prev => ({ ...prev, primary_color: e.target.value }))}
                    />
                  </div>
                </div>
                <div>
                  <Label>Secondary Color</Label>
                  <div className="flex gap-3 mt-2">
                    <input
                      type="color"
                      value={generalSettings.secondary_color || '#0F9456'}
                      onChange={(e) => setGeneralSettings(prev => ({ ...prev, secondary_color: e.target.value }))}
                      className="w-16 h-10 rounded border"
                    />
                    <Input
                      value={generalSettings.secondary_color || '#0F9456'}
                      onChange={(e) => setGeneralSettings(prev => ({ ...prev, secondary_color: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4">
                <div>
                  <Label>WhatsApp Floating Button</Label>
                  <p className="text-sm text-gray-500">Show WhatsApp button on all pages</p>
                </div>
                <Switch
                  checked={generalSettings.show_whatsapp_button !== false}
                  onCheckedChange={(checked) => setGeneralSettings(prev => ({ ...prev, show_whatsapp_button: checked }))}
                />
              </div>

              {generalSettings.show_whatsapp_button !== false && (
                <div>
                  <Label>WhatsApp Number</Label>
                  <Input
                    value={generalSettings.whatsapp_number || ''}
                    onChange={(e) => setGeneralSettings(prev => ({ ...prev, whatsapp_number: e.target.value }))}
                    placeholder="+1234567890"
                  />
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4">
                {saved === 'general' && (
                  <Alert className="flex-1 bg-green-50 border-green-200">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      General settings saved successfully!
                    </AlertDescription>
                  </Alert>
                )}
                <Button
                  onClick={() => handleSave('general', generalSettings)}
                  disabled={saving === 'general'}
                  className="bg-[#15B46A] hover:bg-[#0F9456]"
                >
                  {saving === 'general' ? <><Save className="w-4 h-4 mr-2 animate-spin" /> Saving...</> : <><Save className="w-4 h-4 mr-2" /> Save Settings</>}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}