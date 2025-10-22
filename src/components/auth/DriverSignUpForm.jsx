import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";
import { 
  User, Mail, Phone, Car, Calendar, Palette, 
  FileText, Upload, CheckCircle, ChevronRight, Loader2 
} from "lucide-react";

export default function DriverSignUpForm({ onSuccess }) {
  const [step, setStep] = useState(1);
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    // Personal Info
    full_name: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    
    // Vehicle Info
    vehicle_make: "",
    vehicle_model: "",
    vehicle_year: "",
    vehicle_color: "",
    vehicle_plate: "",
    vehicle_vin: "",
    vehicle_seats: 4,
    
    // Documents
    license_front: null,
    license_back: null,
    insurance_doc: null,
    vehicle_photos: [],
  });

  const [uploadedFiles, setUploadedFiles] = useState({
    license_front: null,
    license_back: null,
    insurance_doc: null,
  });

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = async (file, fieldName) => {
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setUploadedFiles(prev => ({ ...prev, [fieldName]: file_url }));
      updateField(fieldName, file_url);
      toast({
        title: "File uploaded successfully",
        description: `${fieldName.replace('_', ' ')} uploaded`,
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const registerMutation = useMutation({
    mutationFn: async (data) => {
      // First create user (this would trigger base44 user creation)
      // Then create driver profile
      await base44.entities.DriverProfile.create({
        user_email: data.email,
        vehicle_make: data.vehicle_make,
        vehicle_model: data.vehicle_model,
        vehicle_year: data.vehicle_year,
        vehicle_color: data.vehicle_color,
        vehicle_plate: data.vehicle_plate,
        vehicle_vin: data.vehicle_vin,
        vehicle_seats: data.vehicle_seats,
        license_front: data.license_front,
        license_back: data.license_back,
        insurance_doc: data.insurance_doc,
        background_check_status: "pending",
      });

      // Create wallet
      await base44.entities.Wallet.create({
        user_email: data.email,
        balance: 0,
      });
    },
    onSuccess: () => {
      toast({
        title: "Registration successful! 🎉",
        description: "Please login to access your driver dashboard",
      });
      if (onSuccess) onSuccess();
    },
    onError: () => {
      toast({
        title: "Registration failed",
        description: "Please try again or contact support",
        variant: "destructive",
      });
    },
  });

  const nextStep = () => {
    if (step < 4) setStep(step + 1);
  };

  const prevStep = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    registerMutation.mutate(formData);
  };

  const steps = [
    { number: 1, title: "Personal Info", icon: User },
    { number: 2, title: "Vehicle Info", icon: Car },
    { number: 3, title: "Documents", icon: FileText },
    { number: 4, title: "Review", icon: CheckCircle },
  ];

  return (
    <div className="space-y-8">
      {/* Progress Steps */}
      <div className="flex items-center justify-between">
        {steps.map((s, index) => {
          const StepIcon = s.icon;
          return (
            <React.Fragment key={s.number}>
              <div className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    step >= s.number
                      ? "bg-[#15B46A] text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  <StepIcon className="w-6 h-6" />
                </div>
                <span className={`text-xs mt-2 ${step >= s.number ? "text-[#15B46A] font-semibold" : "text-gray-500"}`}>
                  {s.title}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`flex-1 h-1 mx-2 ${step > s.number ? "bg-[#15B46A]" : "bg-gray-200"}`} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Step 1: Personal Info */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input
                value={formData.full_name}
                onChange={(e) => updateField("full_name", e.target.value)}
                placeholder="John Doe"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => updateField("email", e.target.value)}
                placeholder="john@example.com"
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
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City *</Label>
                <Input
                  value={formData.city}
                  onChange={(e) => updateField("city", e.target.value)}
                  placeholder="Atlanta"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Country *</Label>
                <Input
                  value={formData.country}
                  onChange={(e) => updateField("country", e.target.value)}
                  placeholder="USA"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Vehicle Info */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Vehicle Make *</Label>
                <Input
                  value={formData.vehicle_make}
                  onChange={(e) => updateField("vehicle_make", e.target.value)}
                  placeholder="Toyota"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Vehicle Model *</Label>
                <Input
                  value={formData.vehicle_model}
                  onChange={(e) => updateField("vehicle_model", e.target.value)}
                  placeholder="Camry"
                  required
                />
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Year *</Label>
                <Input
                  value={formData.vehicle_year}
                  onChange={(e) => updateField("vehicle_year", e.target.value)}
                  placeholder="2020"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Color *</Label>
                <Input
                  value={formData.vehicle_color}
                  onChange={(e) => updateField("vehicle_color", e.target.value)}
                  placeholder="Black"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Seats *</Label>
                <Input
                  type="number"
                  value={formData.vehicle_seats}
                  onChange={(e) => updateField("vehicle_seats", parseInt(e.target.value))}
                  min="2"
                  max="8"
                  required
                />
              </div>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>License Plate *</Label>
                <Input
                  value={formData.vehicle_plate}
                  onChange={(e) => updateField("vehicle_plate", e.target.value)}
                  placeholder="ABC-1234"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>VIN *</Label>
                <Input
                  value={formData.vehicle_vin}
                  onChange={(e) => updateField("vehicle_vin", e.target.value)}
                  placeholder="1HGBH41JXMN109186"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Documents */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Driver License (Front) *</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#15B46A] transition-colors">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">Click to upload or drag and drop</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files[0], "license_front")}
                  className="hidden"
                  id="license-front"
                />
                <label htmlFor="license-front">
                  <Button type="button" variant="outline" asChild>
                    <span>Choose File</span>
                  </Button>
                </label>
                {uploadedFiles.license_front && (
                  <p className="text-xs text-green-600 mt-2">✓ Uploaded</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Driver License (Back) *</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#15B46A] transition-colors">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">Click to upload or drag and drop</p>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e.target.files[0], "license_back")}
                  className="hidden"
                  id="license-back"
                />
                <label htmlFor="license-back">
                  <Button type="button" variant="outline" asChild>
                    <span>Choose File</span>
                  </Button>
                </label>
                {uploadedFiles.license_back && (
                  <p className="text-xs text-green-600 mt-2">✓ Uploaded</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Insurance Document *</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#15B46A] transition-colors">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">Click to upload or drag and drop</p>
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={(e) => handleFileUpload(e.target.files[0], "insurance_doc")}
                  className="hidden"
                  id="insurance-doc"
                />
                <label htmlFor="insurance-doc">
                  <Button type="button" variant="outline" asChild>
                    <span>Choose File</span>
                  </Button>
                </label>
                {uploadedFiles.insurance_doc && (
                  <p className="text-xs text-green-600 mt-2">✓ Uploaded</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <h3 className="font-bold text-lg text-gray-900">Personal Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Name</p>
                  <p className="font-semibold">{formData.full_name}</p>
                </div>
                <div>
                  <p className="text-gray-500">Email</p>
                  <p className="font-semibold">{formData.email}</p>
                </div>
                <div>
                  <p className="text-gray-500">Phone</p>
                  <p className="font-semibold">{formData.phone}</p>
                </div>
                <div>
                  <p className="text-gray-500">Location</p>
                  <p className="font-semibold">{formData.city}, {formData.country}</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <h3 className="font-bold text-lg text-gray-900">Vehicle Information</h3>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">Vehicle</p>
                  <p className="font-semibold">{formData.vehicle_year} {formData.vehicle_make} {formData.vehicle_model}</p>
                </div>
                <div>
                  <p className="text-gray-500">Color</p>
                  <p className="font-semibold">{formData.vehicle_color}</p>
                </div>
                <div>
                  <p className="text-gray-500">License Plate</p>
                  <p className="font-semibold">{formData.vehicle_plate}</p>
                </div>
                <div>
                  <p className="text-gray-500">Seats</p>
                  <p className="font-semibold">{formData.vehicle_seats} passengers</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-xl p-6 space-y-4">
              <h3 className="font-bold text-lg text-gray-900">Documents</h3>
              <div className="space-y-2 text-sm">
                <p className={uploadedFiles.license_front ? "text-green-600" : "text-red-600"}>
                  {uploadedFiles.license_front ? "✓" : "✗"} Driver License (Front)
                </p>
                <p className={uploadedFiles.license_back ? "text-green-600" : "text-red-600"}>
                  {uploadedFiles.license_back ? "✓" : "✗"} Driver License (Back)
                </p>
                <p className={uploadedFiles.insurance_doc ? "text-green-600" : "text-red-600"}>
                  {uploadedFiles.insurance_doc ? "✓" : "✗"} Insurance Document
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6">
          {step > 1 && (
            <Button
              type="button"
              variant="outline"
              onClick={prevStep}
              className="px-8"
            >
              Back
            </Button>
          )}
          {step < 4 ? (
            <Button
              type="button"
              onClick={nextStep}
              className="ml-auto px-8 bg-[#15B46A] hover:bg-[#0F9456]"
            >
              Next <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={registerMutation.isPending}
              className="ml-auto px-8 bg-[#15B46A] hover:bg-[#0F9456]"
            >
              {registerMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Registering...
                </>
              ) : (
                "Complete Registration"
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}