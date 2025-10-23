import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { base44 } from "@/api/base44Client";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function HotelSignUpForm({ onSuccess }) {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    hotel_name: "",
    contact_name: "",
    hotel_phone: "",
    address: "",
    star_rating: "",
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
      await base44.auth.register({
        email: formData.email,
        password: formData.password,
        full_name: formData.full_name,
      });

      await base44.auth.updateMe({
        phone: formData.phone,
        role: "hotel",
        status: "pending",
      });

      await base44.entities.HotelProfile.create({
        user_email: formData.email,
        hotel_name: formData.hotel_name,
        contact_name: formData.contact_name,
        hotel_phone: formData.hotel_phone,
        address: formData.address,
        star_rating: parseInt(formData.star_rating) || 0,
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
            placeholder="contact@hotel.com"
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

        <div className="pt-4 border-t">
          <h4 className="font-semibold text-lg mb-4">Hotel Information</h4>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="hotel_name">Hotel Name *</Label>
              <Input
                id="hotel_name"
                value={formData.hotel_name}
                onChange={(e) => updateField("hotel_name", e.target.value)}
                placeholder="Grand Plaza Hotel"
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
              <Label htmlFor="hotel_phone">Hotel Phone *</Label>
              <Input
                id="hotel_phone"
                type="tel"
                value={formData.hotel_phone}
                onChange={(e) => updateField("hotel_phone", e.target.value)}
                placeholder="+1 (555) 123-4567"
                required
              />
            </div>

            <div>
              <Label htmlFor="address">Hotel Address *</Label>
              <Textarea
                id="address"
                value={formData.address}
                onChange={(e) => updateField("address", e.target.value)}
                placeholder="123 Main St, City, State, ZIP"
                rows={3}
                required
              />
            </div>

            <div>
              <Label htmlFor="star_rating">Star Rating</Label>
              <Input
                id="star_rating"
                type="number"
                min="1"
                max="5"
                value={formData.star_rating}
                onChange={(e) => updateField("star_rating", e.target.value)}
                placeholder="5"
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