import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

export default function CorporateSignUpForm({ onSuccess }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    company_name: "",
    contact_name: "",
    email: "",
    company_phone: "",
    tax_id: "",
    billing_address: "",
    employee_count: "",
  });

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.CorporateProfile.create({
        user_email: data.email,
        company_name: data.company_name,
        contact_name: data.contact_name,
        company_phone: data.company_phone,
        tax_id: data.tax_id,
        billing_address: data.billing_address,
        employee_count: parseInt(data.employee_count) || 0,
        status: "pending",
      });
    },
    onSuccess: () => {
      toast({
        title: "Registration successful! 🎉",
        description: "Please login to access your corporate dashboard",
      });
      if (onSuccess) onSuccess();
    },
    onError: () => {
      toast({
        title: "Registration failed",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    registerMutation.mutate(formData);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Company Name *</Label>
          <Input
            value={formData.company_name}
            onChange={(e) => updateField("company_name", e.target.value)}
            placeholder="Acme Corp"
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Contact Name *</Label>
          <Input
            value={formData.contact_name}
            onChange={(e) => updateField("contact_name", e.target.value)}
            placeholder="John Doe"
            required
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Email *</Label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="contact@company.com"
            required
          />
        </div>
        <div className="space-y-2">
          <Label>Phone *</Label>
          <Input
            type="tel"
            value={formData.company_phone}
            onChange={(e) => updateField("company_phone", e.target.value)}
            placeholder="+1 (555) 123-4567"
            required
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Tax ID / Business Registration</Label>
          <Input
            value={formData.tax_id}
            onChange={(e) => updateField("tax_id", e.target.value)}
            placeholder="12-3456789"
          />
        </div>
        <div className="space-y-2">
          <Label>Number of Employees</Label>
          <Input
            type="number"
            value={formData.employee_count}
            onChange={(e) => updateField("employee_count", e.target.value)}
            placeholder="50"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>Billing Address</Label>
        <Textarea
          value={formData.billing_address}
          onChange={(e) => updateField("billing_address", e.target.value)}
          placeholder="123 Business St, Suite 100, City, State, ZIP"
          rows={3}
        />
      </div>

      <Button
        type="submit"
        size="lg"
        className="w-full h-12 bg-[#15B46A] hover:bg-[#0F9456] text-white rounded-xl"
        disabled={registerMutation.isPending}
      >
        {registerMutation.isPending ? (
          <>
            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
            Registering...
          </>
        ) : (
          "Complete Registration"
        )}
      </Button>
    </form>
  );
}