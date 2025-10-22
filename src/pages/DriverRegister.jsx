
import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Car,
  Upload,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom"; // Assuming react-router-dom for Link component

// Helper function to create page URLs. This function needs to be defined
// based on your application's routing strategy.
// For this context, assuming "Home" maps to the root path.
const createPageUrl = (pageName) => {
  if (pageName === "Home") {
    return "/";
  }
  // Add more cases if you have other named pages
  return `/${pageName.toLowerCase()}`; // A generic fallback
};

export default function DriverRegister() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    // Personal Info
    fullName: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    // Vehicle Info
    vehicleMake: "",
    vehicleModel: "",
    vehicleYear: "",
    vehicleColor: "",
    vehiclePlate: "",
    vehicleVIN: "",
    vehicleSeats: "",
    // Documents (file URLs after upload)
    licenseFront: null,
    licenseBack: null,
    insuranceDoc: null,
    profileImage: null,
    vehiclePhotos: [],
    // Terms
    acceptedTerms: false,
  });

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
  };

  const handleFileUpload = async (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      // Upload file using Base44 integration
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      
      if (fieldName === "vehiclePhotos") {
        setFormData({
          ...formData,
          vehiclePhotos: [...formData.vehiclePhotos, file_url],
        });
      } else {
        setFormData({ ...formData, [fieldName]: file_url });
      }
    } catch (error) {
      alert("File upload failed. Please try again.");
    }
  };

  const handleSubmit = async () => {
    setLoading(true);

    try {
      // TODO: Connect to your backend /api/drivers/register
      // For now using Base44 entities
      
      // Create user first
      await base44.entities.User.create({
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        role: "driver",
        city: formData.city,
        country: formData.country,
        profile_image: formData.profileImage,
        status: "pending",
      });

      // Create driver profile
      await base44.entities.DriverProfile.create({
        user_email: formData.email,
        vehicle_make: formData.vehicleMake,
        vehicle_model: formData.vehicleModel,
        vehicle_year: formData.vehicleYear,
        vehicle_color: formData.vehicleColor,
        vehicle_plate: formData.vehiclePlate,
        vehicle_vin: formData.vehicleVIN,
        vehicle_seats: parseInt(formData.vehicleSeats),
        license_front: formData.licenseFront,
        license_back: formData.licenseBack,
        insurance_doc: formData.insuranceDoc,
        vehicle_photos: formData.vehiclePhotos,
        background_check_status: "pending",
      });

      setSuccess(true);
    } catch (error) {
      alert("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => {
    if (step < totalSteps) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="text-center shadow-2xl">
            <CardContent className="p-12">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Thank You!</h2>
              <p className="text-gray-600 mb-8">
                We received your driver application and our team will reach out shortly to verify your documents.
              </p>
              <Button
                onClick={() => (window.location.href = "/")}
                className="w-full bg-[#15B46A] hover:bg-[#0F9456] py-6 text-lg"
              >
                Back to Home
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header - Fondo claro, usa logo verde */}
        <div className="text-center mb-8">
          <Link to={createPageUrl("Home")} className="inline-flex items-center gap-3 mb-4">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f7eae9d9887c2ac98e6d49/870b77da8_LogoAppjolt26.png"
              alt="JoltCab"
              className="h-16 w-16 rounded-2xl"
            />
            <span className="text-2xl font-bold text-gray-900">JoltCab</span>
          </Link>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Become a JoltCab Driver</h1>
          <p className="text-gray-600">Step {step} of {totalSteps}</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>
              {step === 1 && "Personal Information"}
              {step === 2 && "Vehicle Information"}
              {step === 3 && "Upload Documents"}
              {step === 4 && "Review & Submit"}
            </CardTitle>
          </CardHeader>

          <CardContent>
            <AnimatePresence mode="wait">
              {/* Step 1: Personal Info */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Full Name</label>
                    <Input
                      name="fullName"
                      placeholder="John Doe"
                      value={formData.fullName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email</label>
                      <Input
                        type="email"
                        name="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Phone</label>
                      <Input
                        type="tel"
                        name="phone"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">City</label>
                      <Input
                        name="city"
                        placeholder="New York"
                        value={formData.city}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Country</label>
                      <Input
                        name="country"
                        placeholder="USA"
                        value={formData.country}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Vehicle Info */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-4"
                >
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Make</label>
                      <Input
                        name="vehicleMake"
                        placeholder="Toyota"
                        value={formData.vehicleMake}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Model</label>
                      <Input
                        name="vehicleModel"
                        placeholder="Camry"
                        value={formData.vehicleModel}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Year</label>
                      <Input
                        name="vehicleYear"
                        placeholder="2022"
                        value={formData.vehicleYear}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Color</label>
                      <Input
                        name="vehicleColor"
                        placeholder="Silver"
                        value={formData.vehicleColor}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Seats</label>
                      <Input
                        type="number"
                        name="vehicleSeats"
                        placeholder="4"
                        value={formData.vehicleSeats}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">License Plate</label>
                      <Input
                        name="vehiclePlate"
                        placeholder="ABC-1234"
                        value={formData.vehiclePlate}
                        onChange={handleChange}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">VIN</label>
                      <Input
                        name="vehicleVIN"
                        placeholder="1HGBH41JXMN109186"
                        value={formData.vehicleVIN}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Documents */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Profile Photo</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-[#15B46A] transition-colors cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleFileUpload(e, "profileImage")}
                        className="hidden"
                        id="profileImage"
                      />
                      <label htmlFor="profileImage" className="cursor-pointer">
                        {formData.profileImage ? (
                          <div>
                            <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-2" />
                            <p className="text-sm text-green-600 font-medium">Photo uploaded</p>
                          </div>
                        ) : (
                          <div>
                            <Upload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                            <p className="text-sm text-gray-600">Click to upload profile photo</p>
                          </div>
                        )}
                      </label>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Driver License (Front)</label>
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#15B46A] transition-colors cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, "licenseFront")}
                          className="hidden"
                          id="licenseFront"
                        />
                        <label htmlFor="licenseFront" className="cursor-pointer">
                          {formData.licenseFront ? (
                            <CheckCircle className="w-8 h-8 text-green-500 mx-auto" />
                          ) : (
                            <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                          )}
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium">Driver License (Back)</label>
                      <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#15B46A] transition-colors cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFileUpload(e, "licenseBack")}
                          className="hidden"
                          id="licenseBack"
                        />
                        <label htmlFor="licenseBack" className="cursor-pointer">
                          {formData.licenseBack ? (
                            <CheckCircle className="w-8 h-8 text-green-500 mx-auto" />
                          ) : (
                            <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                          )}
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Insurance Document</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#15B46A] transition-colors cursor-pointer">
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => handleFileUpload(e, "insuranceDoc")}
                        className="hidden"
                        id="insuranceDoc"
                      />
                      <label htmlFor="insuranceDoc" className="cursor-pointer">
                        {formData.insuranceDoc ? (
                          <CheckCircle className="w-8 h-8 text-green-500 mx-auto" />
                        ) : (
                          <Upload className="w-8 h-8 text-gray-400 mx-auto" />
                        )}
                      </label>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Vehicle Photos (1-6 photos)</label>
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#15B46A] transition-colors cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          Array.from(e.target.files).forEach(file => {
                            handleFileUpload({ target: { files: [file] } }, "vehiclePhotos");
                          });
                        }}
                        className="hidden"
                        id="vehiclePhotos"
                      />
                      <label htmlFor="vehiclePhotos" className="cursor-pointer">
                        <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm text-gray-600">
                          {formData.vehiclePhotos.length} photo(s) uploaded
                        </p>
                      </label>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Review */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-lg">Personal Information</h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Name</p>
                        <p className="font-medium">{formData.fullName}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Email</p>
                        <p className="font-medium">{formData.email}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Phone</p>
                        <p className="font-medium">{formData.phone}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Location</p>
                        <p className="font-medium">{formData.city}, {formData.country}</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-lg">Vehicle Information</h3>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Vehicle</p>
                        <p className="font-medium">
                          {formData.vehicleYear} {formData.vehicleMake} {formData.vehicleModel}
                        </p>
                      </div>
                      <div>
                        <p className="text-gray-500">Color</p>
                        <p className="font-medium">{formData.vehicleColor}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">License Plate</p>
                        <p className="font-medium">{formData.vehiclePlate}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Seats</p>
                        <p className="font-medium">{formData.vehicleSeats} passengers</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-xl p-6 space-y-4">
                    <h3 className="font-semibold text-lg">Documents</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="text-center">
                        <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-1" />
                        <p className="text-xs">Profile Photo</p>
                      </div>
                      <div className="text-center">
                        <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-1" />
                        <p className="text-xs">License Front</p>
                      </div>
                      <div className="text-center">
                        <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-1" />
                        <p className="text-xs">License Back</p>
                      </div>
                      <div className="text-center">
                        <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-1" />
                        <p className="text-xs">Insurance</p>
                      </div>
                    </div>
                  </div>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      name="acceptedTerms"
                      checked={formData.acceptedTerms}
                      onChange={handleChange}
                      className="mt-1 rounded"
                      required
                    />
                    <span className="text-sm text-gray-600">
                      I accept the{" "}
                      <a href="#" className="text-[#15B46A] font-medium">
                        Terms & Conditions
                      </a>{" "}
                      and confirm that all information provided is accurate.
                    </span>
                  </label>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t">
              {step > 1 && (
                <Button
                  onClick={prevStep}
                  variant="outline"
                  size="lg"
                  className="px-8"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Previous
                </Button>
              )}

              {step < totalSteps ? (
                <Button
                  onClick={nextStep}
                  size="lg"
                  className="bg-[#15B46A] hover:bg-[#0F9456] px-8 ml-auto"
                >
                  Next
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              ) : (
                <Button
                  onClick={handleSubmit}
                  disabled={!formData.acceptedTerms || loading}
                  size="lg"
                  className="bg-[#15B46A] hover:bg-[#0F9456] px-8 ml-auto"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Submitting...
                    </span>
                  ) : (
                    "Submit Application"
                  )}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
