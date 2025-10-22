import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

export default function DispatcherSignUpForm({ onSuccess }) {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    dispatcher_name: "",
    email: "",
    phone: "",
    cities: "",
  });

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      await base44.entities.DispatcherProfile.create({
        user_email: data.email,
        dispatcher_name: data.dispatcher_name,
        coverage_cities: data.cities.split(',').map(c => c.trim()),
        status: "pending",
      });
    },
    onSuccess: () => {
      toast({
        title: "Registration successful! 🎉",
        description: "Please login to access your dispatcher dashboard",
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
  );
}