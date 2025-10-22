
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Mail, Phone, MapPin, MessageSquare, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";

export default function CorporateRegister() {
  const [formData, setFormData] = useState({
    companyName: "",
    contactName: "",
    emailAddress: "",
    phoneNumber: "",
    cityName: "",
    message: "",
  });
  const [errors, setErrors] = useState({});
  const [showSuccess, setShowSuccess] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.companyName || formData.companyName.length < 3 || formData.companyName.length > 80) {
      newErrors.companyName = "Company name must be between 3 and 80 characters";
    }

    if (!formData.contactName || formData.contactName.length < 3 || formData.contactName.length > 60) {
      newErrors.contactName = "Contact name must be between 3 and 60 characters";
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.emailAddress || !emailRegex.test(formData.emailAddress)) {
      newErrors.emailAddress = "Please enter a valid email address";
    }

    const phoneRegex = /^[0-9+\-\s]{7,}$/;
    if (!formData.phoneNumber || !phoneRegex.test(formData.phoneNumber)) {
      newErrors.phoneNumber = "Please enter a valid phone number";
    }

    if (!formData.cityName || formData.cityName.length < 2 || formData.cityName.length > 60) {
      newErrors.cityName = "City name must be between 2 and 60 characters";
    }

    if (formData.message && formData.message.length > 500) {
      newErrors.message = "Message must not exceed 500 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      // TODO: Later connect to POST /api/corporate/register
      return await base44.entities.CorporateProfile.create({
        ...data,
        user_email: data.emailAddress,
        company_phone: data.phoneNumber,
        status: "pending",
      });
    },
    onSuccess: () => {
      setShowSuccess(true);
    },
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      registerMutation.mutate(formData);
    }
  };

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header - Fondo claro, usa logo verde */}
        <div className="text-center mb-8">
          <Link to={createPageUrl("Home")} className="inline-flex items-center gap-3 mb-6">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
              alt="JoltCab"
              className="h-12 w-12 rounded-xl"
            />
            <span className="text-2xl font-bold text-gray-900">JoltCab</span>
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Corporate Registration</h1>
          <p className="text-gray-600">Join our corporate transportation network</p>
        </div>

        <AnimatePresence mode="wait">
          {!showSuccess ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="shadow-xl">
                <CardHeader className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="w-6 h-6" />
                    Company Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Company Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Company Name *
                      </label>
                      <Input
                        placeholder="Acme Corporation"
                        value={formData.companyName}
                        onChange={(e) => handleChange("companyName", e.target.value)}
                        className={errors.companyName ? "border-red-500" : ""}
                      />
                      {errors.companyName && (
                        <p className="text-red-500 text-sm mt-1">{errors.companyName}</p>
                      )}
                    </div>

                    {/* Contact Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Contact Person *
                      </label>
                      <Input
                        placeholder="John Doe"
                        value={formData.contactName}
                        onChange={(e) => handleChange("contactName", e.target.value)}
                        className={errors.contactName ? "border-red-500" : ""}
                      />
                      {errors.contactName && (
                        <p className="text-red-500 text-sm mt-1">{errors.contactName}</p>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email Address *
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          type="email"
                          placeholder="john@company.com"
                          value={formData.emailAddress}
                          onChange={(e) => handleChange("emailAddress", e.target.value)}
                          className={`pl-10 ${errors.emailAddress ? "border-red-500" : ""}`}
                        />
                      </div>
                      {errors.emailAddress && (
                        <p className="text-red-500 text-sm mt-1">{errors.emailAddress}</p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          type="tel"
                          placeholder="+1 (555) 123-4567"
                          value={formData.phoneNumber}
                          onChange={(e) => handleChange("phoneNumber", e.target.value)}
                          className={`pl-10 ${errors.phoneNumber ? "border-red-500" : ""}`}
                        />
                      </div>
                      {errors.phoneNumber && (
                        <p className="text-red-500 text-sm mt-1">{errors.phoneNumber}</p>
                      )}
                    </div>

                    {/* City */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        City *
                      </label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <Input
                          placeholder="New York"
                          value={formData.cityName}
                          onChange={(e) => handleChange("cityName", e.target.value)}
                          className={`pl-10 ${errors.cityName ? "border-red-500" : ""}`}
                        />
                      </div>
                      {errors.cityName && (
                        <p className="text-red-500 text-sm mt-1">{errors.cityName}</p>
                      )}
                    </div>

                    {/* Message */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message (Optional)
                      </label>
                      <div className="relative">
                        <MessageSquare className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
                        <Textarea
                          placeholder="Tell us about your transportation needs..."
                          value={formData.message}
                          onChange={(e) => handleChange("message", e.target.value)}
                          className={`pl-10 min-h-[100px] ${errors.message ? "border-red-500" : ""}`}
                        />
                      </div>
                      {errors.message && (
                        <p className="text-red-500 text-sm mt-1">{errors.message}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        {formData.message.length}/500 characters
                      </p>
                    </div>

                    {/* Submit Button */}
                    <Button
                      type="submit"
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg rounded-xl shadow-lg"
                      disabled={registerMutation.isPending}
                    >
                      {registerMutation.isPending ? (
                        <span className="flex items-center gap-2">
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Submitting...
                        </span>
                      ) : (
                        "Submit Registration"
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <Card className="shadow-xl">
                <CardContent className="p-12">
                  <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-12 h-12 text-green-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-4">Thank You!</h2>
                  <p className="text-lg text-gray-600 mb-8">
                    We received your request and our team will reach out shortly.
                  </p>
                  <Link to={createPageUrl("Home")}>
                    <Button className="bg-[#15B46A] hover:bg-[#0F9456] rounded-full px-8">
                      Back to Home
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
