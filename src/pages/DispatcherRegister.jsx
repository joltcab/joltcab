import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Radio, AlertCircle, CheckCircle2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createPageUrl } from "@/utils";

export default function DispatcherRegister() {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    country: "",
    phone: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Fetch countries
  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => base44.entities.Country.list(),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    // Validations
    if (!formData.first_name || !formData.last_name) {
      setMessage({ type: "error", text: "❌ First name and last name are required" });
      setLoading(false);
      return;
    }

    if (!formData.email || !formData.email.includes('@')) {
      setMessage({ type: "error", text: "❌ Valid email is required" });
      setLoading(false);
      return;
    }

    if (!formData.password || formData.password.length < 6) {
      setMessage({ type: "error", text: "❌ Password must be at least 6 characters" });
      setLoading(false);
      return;
    }

    if (!formData.country) {
      setMessage({ type: "error", text: "❌ Please select a country" });
      setLoading(false);
      return;
    }

    if (!formData.phone) {
      setMessage({ type: "error", text: "❌ Phone number is required" });
      setLoading(false);
      return;
    }

    try {
      console.log('📤 [DispatcherRegister] Submitting:', formData);

      const response = await base44.functions.invoke('registerDispatcher', {
        full_name: `${formData.first_name} ${formData.last_name}`,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        dispatcher_name: `${formData.first_name} ${formData.last_name}`,
        country: formData.country,
        city: '', // Opcional
      });

      console.log('✅ [DispatcherRegister] Response:', response);

      if (response.data?.success) {
        setMessage({ 
          type: "success", 
          text: "✓ Dispatcher registered successfully! Redirecting to login..." 
        });

        // Redirect after 2 seconds
        setTimeout(() => {
          window.location.href = createPageUrl("Home");
        }, 2000);
      } else {
        setMessage({ 
          type: "error", 
          text: `❌ ${response.data?.error || 'Registration failed'}` 
        });
      }
    } catch (error) {
      console.error('❌ [DispatcherRegister] Error:', error);
      setMessage({ 
        type: "error", 
        text: `❌ ${error.message || 'Registration failed'}` 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setMessage({ type: "", text: "" }); // Clear message on input
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center space-y-2 bg-gradient-to-r from-gray-900 to-gray-700 text-white rounded-t-xl">
          <div className="flex justify-center mb-4">
            <div className="w-20 h-20 bg-card rounded-full flex items-center justify-center shadow-lg">
              <Radio className="w-12 h-12 text-foreground" />
            </div>
          </div>
          <CardTitle className="text-3xl font-bold">Add Dispatcher</CardTitle>
          <CardDescription className="text-gray-200">
            Register a new dispatcher account
          </CardDescription>
        </CardHeader>

        <CardContent className="p-8">
          {/* Message Alert */}
          {message.text && (
            <Alert className={`mb-6 ${message.type === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              {message.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
              )}
              <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                {message.text}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* First Name */}
            <div className="space-y-2">
              <Label htmlFor="first_name" className="text-sm font-semibold text-muted-foreground">
                First Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="first_name"
                type="text"
                value={formData.first_name}
                onChange={(e) => handleInputChange('first_name', e.target.value)}
                placeholder="Enter first name"
                className="h-12"
                required
              />
            </div>

            {/* Last Name */}
            <div className="space-y-2">
              <Label htmlFor="last_name" className="text-sm font-semibold text-muted-foreground">
                Last Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="last_name"
                type="text"
                value={formData.last_name}
                onChange={(e) => handleInputChange('last_name', e.target.value)}
                placeholder="Enter last name"
                className="h-12"
                required
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-muted-foreground">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                placeholder="Enter email address"
                className="h-12"
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-semibold text-muted-foreground">
                Password <span className="text-red-500">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                placeholder="Minimum 6 characters"
                className="h-12"
                required
                minLength={6}
              />
              <p className="text-xs text-muted-foreground">Minimum 6 characters required</p>
            </div>

            {/* Country */}
            <div className="space-y-2">
              <Label htmlFor="country" className="text-sm font-semibold text-muted-foreground">
                Country <span className="text-red-500">*</span>
              </Label>
              <Select
                value={formData.country}
                onValueChange={(value) => handleInputChange('country', value)}
                required
              >
                <SelectTrigger className="h-12">
                  <SelectValue placeholder="Select country" />
                </SelectTrigger>
                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.id} value={country.name}>
                      {country.country_code} {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label htmlFor="phone" className="text-sm font-semibold text-muted-foreground">
                Phone Number <span className="text-red-500">*</span>
              </Label>
              <Input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) => {
                  // Only allow numbers
                  const value = e.target.value.replace(/\D/g, '');
                  handleInputChange('phone', value);
                }}
                placeholder="Enter phone number"
                className="h-12"
                maxLength={15}
                required
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-gradient-to-r from-gray-900 to-gray-700 hover:from-gray-800 hover:to-gray-600 text-white font-semibold text-lg shadow-lg"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Registering...
                  </div>
                ) : (
                  "Submit"
                )}
              </Button>
            </div>

            {/* Back to Home */}
            <div className="text-center pt-4">
              <Button
                type="button"
                variant="link"
                onClick={() => window.location.href = createPageUrl("Home")}
                className="text-muted-foreground hover:text-foreground"
              >
                ← Back to Home
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}