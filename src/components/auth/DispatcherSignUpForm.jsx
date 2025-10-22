
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"; // New import for error display
import { createPageUrl } from "@/utils/url"; // Assuming utility function for URL creation
import SocialLogin from "@/components/SocialLogin"; // Assuming SocialLogin component exists

// Removed onSuccess prop as per the outline's updated signature
export default function DispatcherSignUpForm() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    dispatcher_name: "",
    email: "",
    phone: "",
    cities: "",
  });
  // New state for handling errors from both form submission and social login
  const [error, setError] = useState(null);

  // New handler for successful social login
  const handleSocialSuccess = async (userData) => {
    try {
      setError(null); // Clear any previous errors
      await base44.entities.DispatcherProfile.create({
        user_email: userData.email,
        dispatcher_name: userData.full_name || "", // Use full_name from social data, or empty string
        // Note: phone and cities are not typically provided by social login.
        // The backend might need to handle these as optional or prompt the user for them later.
        status: "pending",
      });
      toast({
        title: "Registration successful! 🎉",
        description: "Your social account is linked. Please complete your profile details.",
      });
      // Navigate to a verification or profile completion page
      window.location.href = createPageUrl("CompleteVerification");
    } catch (err) {
      console.error("Social login profile creation failed:", err);
      setError("Failed to create dispatcher profile with social account. Please try again or use the form below.");
    }
  };

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      setError(null); // Clear any previous errors before new attempt
      await base44.entities.DispatcherProfile.create({
        user_email: data.email,
        dispatcher_name: data.dispatcher_name,
        // Split cities by comma, trim whitespace, and filter out any empty strings
        coverage_cities: data.cities.split(',').map(c => c.trim()).filter(Boolean),
        status: "pending",
      });
    },
    onSuccess: () => {
      toast({
        title: "Registration successful! 🎉",
        description: "Please check your email to complete verification.",
      });
      // After successful registration, navigate to a verification page
      window.location.href = createPageUrl("CompleteVerification");
    },
    onError: (err) => {
      console.error("Manual registration failed:", err);
      toast({
        title: "Registration failed",
        description: "An error occurred during registration. Please check your details and try again.",
        variant: "destructive",
      });
      setError("Registration failed. Please ensure all fields are correct or try again later.");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(null); // Clear previous errors before submission
    registerMutation.mutate(formData);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      {/* New: Title and description section */}
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Become a Dispatcher</h2>
        <p className="text-gray-600">Coordinate rides and earn income</p>
      </div>

      {/* New: Social Login component */}
      <SocialLogin
        onSuccess={handleSocialSuccess}
        onError={(socialError) => {
          console.error("Social login error:", socialError);
          setError("Social login failed. Please try a different method or use the form below.");
        }}
        buttonText="Sign up with"
      />

      {/* New: Separator between social login and form */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-muted-foreground">
            Or continue with email
          </span>
        </div>
      </div>

      {/* New: Error Alert display */}
      {error && (
        <Alert variant="destructive">
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Existing form for manual registration */}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label>Dispatcher Name / Company *</Label>
          <Input
            value={formData.dispatcher_name}
            onChange={(e) => updateField("dispatcher_name", e.target.value)}
            placeholder="ABC Dispatch Services"
            required
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Email *</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="contact@dispatcher.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Phone *</Label>
            <Input
              type="tel"
              value={formData.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="+1 (555) 123-4567"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Coverage Cities *</Label>
          <Input
            value={formData.cities}
            onChange={(e) => updateField("cities", e.target.value)}
            placeholder="Atlanta, New York, Miami (comma separated)"
            required
          />
          <p className="text-xs text-gray-500">Enter cities separated by commas</p>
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
