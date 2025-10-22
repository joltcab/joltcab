import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Briefcase, Search, Building } from "lucide-react";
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
      employee_count: parseInt(formData.get('employee_count')) || 0,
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
          <h2 className="text-3xl font-bold text-gray-900">Corporate Management</h2>
          <p className="text-gray-600 mt-1">Manage corporate accounts and business clients</p>
        </div>
        <Button className="bg-[#15B46A] hover:bg-[#0F9456]" onClick={() => { setEditingCorporate(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Corporate Account
        </Button>
      </div>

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
                      placeholder="Acme Corporation"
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
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>

                  <div>
                    <Label>Tax ID / Business Registration</Label>
                    <Input
                      name="tax_id"
                      defaultValue={editingCorporate?.tax_id}
                      placeholder="XX-XXXXXXX"
                    />
                  </div>

                  <div>
                    <Label>Employee Count</Label>
                    <Input
                      name="employee_count"
                      type="number"
                      defaultValue={editingCorporate?.employee_count}
                      min="0"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Label>Billing Address</Label>
                    <Textarea
                      name="billing_address"
                      defaultValue={editingCorporate?.billing_address}
                      placeholder="123 Business St, Suite 100, City, State, ZIP"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Status</Label>
                    <Select name="status" defaultValue={editingCorporate?.status || "pending"}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending Approval</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-4 border-t">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" className="bg-[#15B46A] hover:bg-[#0F9456]">
                    {editingCorporate ? 'Update' : 'Create'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search corporate accounts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCorporates.map((corp) => (
          <Card key={corp.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Building className="w-6 h-6 text-blue-600" />
                </div>
                {corp.status === 'active' ? (
                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                ) : corp.status === 'pending' ? (
                  <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-800">Suspended</Badge>
                )}
              </div>

              <h3 className="text-lg font-bold text-gray-900 mb-1">{corp.company_name}</h3>
              <p className="text-sm text-gray-600 mb-1">{corp.contact_name}</p>
              <p className="text-xs text-gray-500 mb-4">{corp.user_email}</p>

              <div className="space-y-2 text-sm mb-4">
                {corp.employee_count > 0 && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Employees:</span>
                    <span className="font-semibold">{corp.employee_count}</span>
                  </div>
                )}
                {corp.company_phone && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Phone:</span>
                    <span className="font-semibold text-xs">{corp.company_phone}</span>
                  </div>
                )}
                {corp.tax_id && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax ID:</span>
                    <span className="font-semibold text-xs">{corp.tax_id}</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-4 border-t">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setEditingCorporate(corp);
                    setIsDialogOpen(true);
                  }}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-red-600 hover:text-red-700"
                  onClick={() => {
                    if (confirm('Are you sure you want to delete this corporate account?')) {
                      deleteMutation.mutate(corp.id);
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredCorporates.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Briefcase className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">No corporate accounts found</p>
            <Button 
              className="bg-[#15B46A] hover:bg-[#0F9456]"
              onClick={() => setIsDialogOpen(true)}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Corporate Account
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}