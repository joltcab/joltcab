import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { createPageUrl } from "@/utils";

const SocialLogin = ({ onSuccess, onError, buttonText }) => {
  const [loadingProvider, setLoadingProvider] = useState(null);

  const simulateLogin = (provider) => {
    setLoadingProvider(provider);
    setTimeout(() => {
      if (Math.random() > 0.3) {
        onSuccess({
          email: `${provider.toLowerCase()}@example.com`,
          full_name: `${provider} User`,
        });
      } else {
        onError(`Failed to sign up with ${provider}. Please try again.`);
      }
      setLoadingProvider(null);
    }, 1500);
  };

  return (
    <div className="flex flex-col space-y-3">
      <Button
        variant="outline"
        className="w-full"
        onClick={() => simulateLogin("Google")}
        disabled={!!loadingProvider}
      >
        {loadingProvider === "Google" ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : null}
        {buttonText} Google
      </Button>
      <Button
        variant="outline"
        className="w-full"
        onClick={() => simulateLogin("Apple")}
        disabled={!!loadingProvider}
      >
        {loadingProvider === "Apple" ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : null}
        {buttonText} Apple
      </Button>
      <Button
        variant="outline"
        className="w-full"
        onClick={() => simulateLogin("Facebook")}
        disabled={!!loadingProvider}
      >
        {loadingProvider === "Facebook" ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : null}
        {buttonText} Facebook
      </Button>
    </div>
  );
};

export default function HotelSignUpForm() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    hotel_name: "",
    contact_name: "",
    email: "",
    hotel_phone: "",
    address: "",
    star_rating: "",
  });
  const [error, setError] = useState(null);

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.HotelProfile.create({
        user_email: data.email,
        hotel_name: data.hotel_name,
        contact_name: data.contact_name,
        hotel_phone: data.hotel_phone,
        address: data.address,
        star_rating: parseInt(data.star_rating) || 3,
        status: "pending",
      });
    },
    onSuccess: () => {
      toast({
        title: "Registration successful! 🎉",
        description: "Your hotel profile has been created. Redirecting to verification.",
      });
      window.location.href = createPageUrl("CompleteVerification");
    },
    onError: (err) => {
      const errorMessage = err.message || "Registration failed. Please try again.";
      setError(errorMessage);
      toast({
        title: "Registration failed",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleSocialSuccess = async (userData) => {
    setError(null);
    try {
      await base44.entities.HotelProfile.create({
        user_email: userData.email,
        hotel_name: userData.hotel_name || "",
        contact_name: userData.full_name || "",
        status: "pending",
      });
      toast({
        title: "Social Sign-up Successful! 🎉",
        description: "Your hotel profile has been created. Redirecting to verification.",
      });
      window.location.href = createPageUrl("CompleteVerification");
    } catch (err) {
      const errorMessage = err.message || "Failed to create hotel profile. Please try again.";
      setError(errorMessage);
      toast({
        title: "Social Sign-up Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setError(null);
    registerMutation.mutate(formData);
  };

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Hotel Partnership</h2>
        <p className="text-gray-600">Offer premium transport to your guests</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <SocialLogin
        onSuccess={handleSocialSuccess}
        onError={setError}
        buttonText="Sign up with"
      />

      <div className="relative flex items-center">
        <div className="flex-grow border-t border-gray-300"></div>
        <span className="flex-shrink mx-4 text-gray-400 text-sm">OR</span>
        <div className="flex-grow border-t border-gray-300"></div>
      </div>

      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Hotel Name *</Label>
            <Input
              value={formData.hotel_name}
              onChange={(e) => updateField("hotel_name", e.target.value)}
              placeholder="Grand Hotel"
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
              placeholder="contact@hotel.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label>Phone *</Label>
            <Input
              type="tel"
              value={formData.hotel_phone}
              onChange={(e) => updateField("hotel_phone", e.target.value)}
              placeholder="+1 (555) 123-4567"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Hotel Address *</Label>
          <Input
            value={formData.address}
            onChange={(e) => updateField("address", e.target.value)}
            placeholder="123 Hotel Ave, City, State, ZIP"
            required
          />
        </div>

        <div className="space-y-2">
          <Label>Star Rating</Label>
          <Input
            type="number"
            value={formData.star_rating}
            onChange={(e) => updateField("star_rating", e.target.value)}
            placeholder="3"
            min="1"
            max="5"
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