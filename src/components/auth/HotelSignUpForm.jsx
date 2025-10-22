import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

export default function HotelSignUpForm({ onSuccess }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    hotel_name: "",
    contact_name: "",
    email: "",
    hotel_phone: "",
    address: "",
    star_rating: "",
  });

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
        description: "Please login to access your hotel dashboard",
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
  );
}