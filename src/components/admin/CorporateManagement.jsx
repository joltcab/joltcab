import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Briefcase, Search, CheckCircle, XCircle } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

export default function CorporateManagement() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCorporate, setEditingCorporate] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const queryClient = useQueryClient();

  const { data: corporates = [] } = useQuery({
    queryKey: ['corporates'],
    queryFn: () => base44.entities.CorporateProfile.list('-created_date'),
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CorporateProfile.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['corporates'] });
      setIsDialogOpen(false);
      setEditingCorporate(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CorporateProfile.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['corporates'] });
      setIsDialogOpen(false);
      setEditingCorporate(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CorporateProfile.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['corporates'] });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    
    const data = {
      user_email: formData.get('user_email'),
      company_name: formData.get('company_name'),
      contact_name: formData.get('contact_name'),
      company_phone: formData.get('company_phone'),
      tax_id: formData.get('tax_id'),
      billing_address: formData.get('billing_address'),
      employee_count: parseInt(formData.get('employee_count')),
      status: formData.get('status'),
    };

    if (editingCorporate) {
      updateMutation.mutate({ id: editingCorporate.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const filteredCorporates = corporates.filter(corp =>
    corp.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    corp.contact_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Corporate Accounts</h2>
          <p className="text-gray-600 mt-1">Manage corporate transportation accounts</p>
        </div>
        <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingCorporate(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Corporate Account
        </Button>
      </div>

      {/* Stats */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Corporates</p>
                <p className="text-3xl font-bold text-gray-900">{corporates.length}</p>
              </div>
              <Briefcase className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active</p>
                <p className="text-3xl font-bold text-green-600">
                  {corporates.filter(c => c.status === 'active').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-yellow-600">
                  {corporates.filter(c => c.status === 'pending').length}
                </p>
              </div>
              <XCircle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Employees</p>
                <p className="text-3xl font-bold text-purple-600">
                  {corporates.reduce((sum, c) => sum + (c.employee_count || 0), 0)}
                </p>
              </div>
              <Briefcase className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search by company or contact name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold">{editingCorporate ? 'Edit Corporate Account' : 'Add New Corporate Account'}</h3>
                <Button variant="ghost" size="icon" onClick={() => setIsDialogOpen(false)}>×</Button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Contact Email *</Label>
                    <Input
                      name="user_email"
                      type="email"
                      defaultValue={editingCorporate?.user_email}
                      placeholder="contact@company.com"
                      required
                    />
                  </div>

                  <div>
                    <Label>Company Name *</Label>
                    <Input
                      name="company_name"
                      defaultValue={editingCorporate?.company_name}
                      placeholder="Company Inc."
                      required
                    />
                  </div>

                  <div>
                    <Label>Contact Person *</Label>
                    <Input
                      name="contact_name"
                      defaultValue={editingCorporate?.contact_name}
                      placeholder="John Doe"
                      required
                    />
                  </div>

                  <div>
                    <Label>Company Phone</Label>
                    <Input
                      name="company_phone"
                      type="tel"
                      defaultValue={editingCorporate?.company_phone}
                      placeholder="+1 (xxx) xxx-xxxx"
                    />
                  </div>

                  <div>
                    <Label>Tax ID / Business Number</Label>
                    <Input
                      name="tax_id"
                      defaultValue={editingCorporate?.tax_id}
                      placeholder="XX-XXXXXXX"
                    />
                  </div>

                  <div>
                    <Label>Number of Employees</Label>
                    <Input
                      name="employee_count"
                      type="number"
                      defaultValue={editingCorporate?.employee_count}
                      placeholder="10"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label>Billing Address</Label>
                    <Textarea
                      name="billing_address"
                      defaultValue={editingCorporate?.billing_address}
                      placeholder="123 Business St, City, State ZIP"
                      rows={2}
                    />
                  </div>

                  <div>
                    <Label>Account Status</Label>
                    <Select name="status" defaultValue={editingCorporate?.status || "pending"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                    {editingCorporate ? 'Update' : 'Create'} Account
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Corporates Table */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-4">
            {filteredCorporates.map((corp) => (
              <div
                key={corp.id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                    {corp.company_name?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{corp.company_name}</p>
                    <p className="text-sm text-gray-600">Contact: {corp.contact_name}</p>
                    <p className="text-xs text-gray-500">{corp.user_email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge className={
                    corp.status === 'active' ? 'bg-green-100 text-green-800' :
                    corp.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }>
                    {corp.status}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => { setEditingCorporate(corp); setIsDialogOpen(true); }}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (confirm('Are you sure you want to delete this corporate account?')) {
                        deleteMutation.mutate(corp.id);
                      }
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-600" />
                  </Button>
                </div>
              </div>
            ))}

            {filteredCorporates.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <Briefcase className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p>No corporate accounts found</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}