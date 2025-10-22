
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import { createPageUrl } from "@/lib/utils"; // Assuming createPageUrl utility path
import SocialLogin from "@/components/auth/SocialLogin"; // Assuming SocialLogin component path

export default function CorporateSignUpForm() {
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
  const [error, setError] = useState(null); // State for general errors, especially from social login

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
      // The original onSuccess prop was removed as per the outline.
      // If a parent component needs to react to form submission,
      // a different mechanism (e.g., context, ref callback) would be required.
    },
    onError: () => {
      toast({
        title: "Registration failed",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleSocialSuccess = async (userData) => {
    try {
      setError(null); // Clear any previous errors
      await base44.entities.CorporateProfile.create({
        user_email: userData.email,
        company_name: "", // Company name is not typically provided by social login
        contact_name: userData.full_name || "", // Use full_name from social data
        status: "pending",
      });
      window.location.href = createPageUrl("CompleteVerification");
    } catch (err) {
      console.error("Social signup failed:", err);
      setError("Failed to create corporate profile. Please try again.");
      toast({
        title: "Social registration failed",
        description: "Please try again or use the form.",
        variant: "destructive",
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null); // Clear any social login errors before manual submission
    registerMutation.mutate(formData);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Corporate Account</h2>
        <p className="text-gray-600">Manage your company's transportation</p>
      </div>

      {/* Social Login */}
      <SocialLogin 
        onSuccess={handleSocialSuccess}
        onError={setError}
        buttonText="Sign up with"
      />

      {/* Display errors from social login or other general issues */}
      {error && (
        <div className="p-3 bg-red-100 text-red-700 rounded-md text-sm text-center">
          {error}
        </div>
      )}

      {/* Separator */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-300"></span>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-gray-500">Or continue with</span>
        </div>
      </div>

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
    </div>
  );
}
