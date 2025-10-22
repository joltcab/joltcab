import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2, Save, Eye, ArrowLeft, Upload, X } from "lucide-react";
import { createPageUrl } from "@/utils";
import ReactQuill from 'react-quill';

export default function PageEditor() {
  const [user, setUser] = useState(null);
  const [pageId, setPageId] = useState(null);
  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    content: "",
    featured_image: "",
    template: "default",
    status: "draft",
    show_in_menu: true,
    menu_order: 0,
    seo_title: "",
    seo_description: "",
  });
  const [saving, setSaving] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    if (id) {
      setPageId(id);
      loadPage(id);
    }
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      if (!pageId) {
        setFormData(prev => ({ ...prev, author_email: userData.email }));
      }
    } catch (error) {
      window.location.href = createPageUrl("Home");
    }
  };

  const loadPage = async (id) => {
    try {
      const pages = await base44.entities.CustomPage.list();
      const page = pages.find(p => p.id === id);
      if (page) setFormData(page);
    } catch (error) {
      console.error("Error loading page:", error);
    }
  };

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CustomPage.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['customPages'] });
      window.location.href = createPageUrl(`Page?slug=${data.slug}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CustomPage.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customPages'] });
      alert("Page updated successfully!");
    },
  });

  const generateSlug = (title) => {
    return title.toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-').trim();
  };

  const handleSave = async (status = formData.status) => {
    if (!formData.title || !formData.content) {
      alert("Title and content are required");
      return;
    }

    setSaving(true);
    try {
      const dataToSave = {
        ...formData,
        status,
        slug: formData.slug || generateSlug(formData.title),
        author_email: user.email,
      };

      if (pageId) {
        await updateMutation.mutateAsync({ id: pageId, data: dataToSave });
      } else {
        await createMutation.mutateAsync(dataToSave);
      }
    } catch (error) {
      alert("Failed to save page");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => window.location.href = createPageUrl("AdminPanel")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
            <h1 className="text-3xl font-bold text-gray-900">
              {pageId ? 'Edit Page' : 'Create New Page'}
            </h1>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => handleSave('draft')} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              Save Draft
            </Button>
            <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => handleSave('published')} disabled={saving}>
              <Eye className="w-4 h-4 mr-2" />
              Publish
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6 space-y-6">
                <div>
                  <Label>Page Title *</Label>
                  <Input
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value, slug: prev.slug || generateSlug(e.target.value) }))}
                    placeholder="Page title..."
                    className="text-2xl font-bold h-auto py-4"
                  />
                </div>

                <div>
                  <Label>Content *</Label>
                  <div className="mt-2 border rounded-lg overflow-hidden">
                    <ReactQuill
                      theme="snow"
                      value={formData.content}
                      onChange={(content) => setFormData(prev => ({ ...prev, content }))}
                      className="min-h-[400px]"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Page Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Template</Label>
                  <Select value={formData.template} onValueChange={(value) => setFormData(prev => ({ ...prev, template: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="full-width">Full Width</SelectItem>
                      <SelectItem value="landing">Landing Page</SelectItem>
                      <SelectItem value="contact">Contact</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <Label>Show in Menu</Label>
                  <Switch
                    checked={formData.show_in_menu}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, show_in_menu: checked }))}
                  />
                </div>

                <div>
                  <Label>Menu Order</Label>
                  <Input
                    type="number"
                    value={formData.menu_order}
                    onChange={(e) => setFormData(prev => ({ ...prev, menu_order: parseInt(e.target.value) || 0 }))}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">SEO</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>SEO Title</Label>
                  <Input
                    value={formData.seo_title}
                    onChange={(e) => setFormData(prev => ({ ...prev, seo_title: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Meta Description</Label>
                  <textarea
                    value={formData.seo_description}
                    onChange={(e) => setFormData(prev => ({ ...prev, seo_description: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-lg resize-none"
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}