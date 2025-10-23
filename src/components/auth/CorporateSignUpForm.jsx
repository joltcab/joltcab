import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function CorporateSignUpForm({ onSuccess }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    company_name: "",
    contact_name: "",
    company_phone: "",
    tax_id: "",
    billing_address: "",
    employee_count: "",
    acceptTerms: false,
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formData.acceptTerms) {
      setError("You must accept the Terms and Conditions");
      setLoading(false);
      return;
    }

    try {
      // Register user
      await base44.auth.register({
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
      });

      // Update user with additional data
      await base44.auth.updateMe({
        phone: formData.phone,
        role: "corporate",
        status: "pending",
      });

      // Create corporate profile
      await base44.entities.CorporateProfile.create({
        user_email: formData.email,
        company_name: formData.company_name,
        contact_name: formData.contact_name,
        company_phone: formData.company_phone,
        tax_id: formData.tax_id,
        billing_address: formData.billing_address,
        employee_count: parseInt(formData.employee_count) || 0,
        status: "pending",
      });

      setSuccess(true);
      setTimeout(() => {
        window.location.href = createPageUrl("CompleteVerification");
      }, 2000);
    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (success) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Registration Successful!</h3>
        <p className="text-gray-600 mb-4">Redirecting to complete your verification...</p>
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#15B46A]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Personal Information */}
        <div>
          <Label htmlFor="full_name">Full Name *</Label>
          <Input
            id="full_name"
            value={formData.full_name}
            onChange={(e) => updateField("full_name", e.target.value)}
            placeholder="John Doe"
            required
          />
        </div>

        <div>
          <Label htmlFor="email">Email *</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => updateField("email", e.target.value)}
            placeholder="john@company.com"
            required
          />
        </div>

        <div>
          <Label htmlFor="phone">Phone *</Label>
          <Input
            id="phone"
            type="tel"
            value={formData.phone}
            onChange={(e) => updateField("phone", e.target.value)}
            placeholder="+1 (555) 000-0000"
            required
          />
        </div>

        <div>
          <Label htmlFor="password">Password *</Label>
          <Input
            id="password"
            type="password"
            value={formData.password}
            onChange={(e) => updateField("password", e.target.value)}
            placeholder="••••••••"
            required
            minLength={6}
          />
        </div>

        {/* Company Information */}
        <div className="pt-4 border-t">
          <h4 className="font-semibold text-lg mb-4">Company Information</h4>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="company_name">Company Name *</Label>
              <Input
                id="company_name"
                value={formData.company_name}
                onChange={(e) => updateField("company_name", e.target.value)}
                placeholder="Acme Corp"
                required
              />
            </div>

            <div>
              <Label htmlFor="contact_name">Contact Person Name *</Label>
              <Input
                id="contact_name"
                value={formData.contact_name}
                onChange={(e) => updateField("contact_name", e.target.value)}
                placeholder="Jane Smith"
                required
              />
            </div>

            <div>
              <Label htmlFor="company_phone">Company Phone *</Label>
              <Input
                id="company_phone"
                type="tel"
                value={formData.company_phone}
                onChange={(e) => updateField("company_phone", e.target.value)}
                placeholder="+1 (555) 123-4567"
                required
              />
            </div>

            <div>
              <Label htmlFor="tax_id">Tax ID / Business Registration</Label>
              <Input
                id="tax_id"
                value={formData.tax_id}
                onChange={(e) => updateField("tax_id", e.target.value)}
                placeholder="12-3456789"
              />
            </div>

            <div>
              <Label htmlFor="employee_count">Number of Employees</Label>
              <Input
                id="employee_count"
                type="number"
                value={formData.employee_count}
                onChange={(e) => updateField("employee_count", e.target.value)}
                placeholder="50"
              />
            </div>

            <div>
              <Label htmlFor="billing_address">Billing Address</Label>
              <Textarea
                id="billing_address"
                value={formData.billing_address}
                onChange={(e) => updateField("billing_address", e.target.value)}
                placeholder="123 Business St, Suite 100, City, State, ZIP"
                rows={3}
              />
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2">
          <Checkbox
            id="acceptTerms"
            checked={formData.acceptTerms}
            onCheckedChange={(checked) => updateField("acceptTerms", checked)}
          />
          <Label htmlFor="acceptTerms" className="text-sm leading-relaxed cursor-pointer">
            I accept the{" "}
            <a href="#" className="text-[#15B46A] hover:underline">
              Terms and Conditions
            </a>{" "}
            and{" "}
            <a href="#" className="text-[#15B46A] hover:underline">
              Privacy Policy
            </a>
          </Label>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full h-12 bg-[#15B46A] hover:bg-[#0F9456] text-white rounded-xl"
          disabled={loading}
        >
          {loading ? (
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