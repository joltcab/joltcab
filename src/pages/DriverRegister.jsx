import React, { useState, useRef, useCallback } from "react";
import { Car, Loader2, Camera, UploadCloud } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import Webcam from "react-webcam";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "@/utils";

export default function DriverRegister() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone: "",
    city: "",
    country: "",
    vehicle_make: "",
    vehicle_model: "",
    vehicle_year: "",
    vehicle_color: "",
    vehicle_plate: "",
    vehicle_seats: "4",
    service_type_id: "",
  });

  const [documents, setDocuments] = useState({});
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selfie, setSelfie] = useState(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [imageCaptureReady, setImageCaptureReady] = useState(false);

  const webcamRef = useRef(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleFileChange = async (e, docType) => {
    const file = e.target.files?.[0];
    if (file) {
      setLoading(true);
      setError("");
      try {
        const { file_url } = await base44.integrations.Core.UploadFile({ file });
        setDocuments((prevDocs) => ({ ...prevDocs, [docType]: file_url }));
        setError("");
      } catch (err) {
        console.error(`Error uploading ${docType}:`, err);
        setError(`Failed to upload ${docType}: ${err.message || "Unknown error"}`);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSelfieCapture = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setSelfie(imageSrc);
        setError("");
        setDocuments((prevDocs) => ({ ...prevDocs, selfie: imageSrc }));
      } else {
        setError("Failed to capture selfie. Please try again.");
      }
    }
  }, [webcamRef]);

  const handleNextStep = () => {
    setError("");

    if (currentStep === 1) {
      if (!formData.full_name || !formData.email || !formData.phone || !formData.city || !formData.country) {
        setError("Please fill in all required driver details.");
        return;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        setError("Please enter a valid email address.");
        return;
      }
      const phoneRegex = /^\+?[0-9\s-()]{7,20}$/;
      if (!phoneRegex.test(formData.phone)) {
        setError("Please enter a valid phone number (e.g., +15551234567).");
        return;
      }
    }

    if (currentStep === 2) {
      if (!formData.vehicle_make || !formData.vehicle_model || !formData.vehicle_year || !formData.vehicle_color || !formData.vehicle_plate || !formData.service_type_id) {
        setError("Please fill in all required vehicle details.");
        return;
      }
      const vehicleYear = parseInt(formData.vehicle_year);
      const currentYear = new Date().getFullYear();
      if (isNaN(vehicleYear) || vehicleYear < 1900 || vehicleYear > currentYear + 1) {
        setError("Please enter a valid vehicle year.");
        return;
      }
      const vehicleSeats = parseInt(formData.vehicle_seats);
      if (isNaN(vehicleSeats) || vehicleSeats < 1 || vehicleSeats > 8) {
        setError("Please enter a valid number of seats (1-8).");
        return;
      }
    }
    setCurrentStep((prevStep) => prevStep + 1);
  };

  const handlePrevStep = () => {
    setError("");
    setCurrentStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (!formData.email || !formData.phone || !formData.vehicle_make || !formData.vehicle_model) {
        setError("Please fill in all required fields.");
        setLoading(false);
        return;
      }

      if (currentStep === 3) {
        const uploadedDocs = ['license_front', 'license_back', 'vehicle_registration', 'vehicle_insurance'];
        const missingDocs = uploadedDocs.filter(doc => !documents[doc]);
        
        if (missingDocs.length > 0) {
          setError(`Please upload: ${missingDocs.map(d => d.replace(/_/g, ' ')).join(', ')}`);
          setLoading(false);
          return;
        }

        if (!selfie) {
          setError("Please capture a selfie for verification.");
          setLoading(false);
          return;
        }

        if (!agreedToTerms) {
          setError("Please accept the Terms and Conditions.");
          setLoading(false);
          return;
        }
      }

      const isDevelopment = window.location.hostname.includes('localhost') || 
                           window.location.hostname.includes('base44') ||
                           window.location.hostname.includes('127.0.0.1');

      if (isDevelopment) {
        const payload = {
          email: formData.email,
          full_name: formData.full_name,
          phone: formData.phone,
          city: formData.city,
          country: formData.country,
          vehicle_make: formData.vehicle_make,
          vehicle_model: formData.vehicle_model,
          vehicle_year: parseInt(formData.vehicle_year),
          vehicle_color: formData.vehicle_color,
          vehicle_plate: formData.vehicle_plate,
          vehicle_seats: parseInt(formData.vehicle_seats),
          service_type_id: formData.service_type_id,
          documents: {
            ...documents,
            selfie: selfie
          }
        };

        await base44.functions.invoke('registerDriver', payload);
        window.location.href = createPageUrl("VerificationPending");
      } else {
        setError("Please sign up for an account first, then complete this form.");
        setLoading(false);
      }

    } catch (err) {
      console.error("Registration error:", err);
      setError(err.message || "Registration failed. Please try again.");
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <>
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Driver Details</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Full Name</Label>
                  <Input 
                    id="full_name" 
                    name="full_name" 
                    value={formData.full_name} 
                    onChange={handleInputChange} 
                    placeholder="John Doe" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    name="email" 
                    type="email" 
                    value={formData.email} 
                    onChange={handleInputChange} 
                    placeholder="john@example.com" 
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input 
                    id="phone" 
                    name="phone" 
                    type="tel" 
                    value={formData.phone} 
                    onChange={handleInputChange} 
                    placeholder="+15551234567" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input 
                    id="city" 
                    name="city" 
                    value={formData.city} 
                    onChange={handleInputChange} 
                    placeholder="New York" 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input 
                  id="country" 
                  name="country" 
                  value={formData.country} 
                  onChange={handleInputChange} 
                  placeholder="USA" 
                  required 
                />
              </div>
            </div>
          </>
        );
      case 2:
        return (
          <>
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Vehicle Details</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle_make">Vehicle Make</Label>
                  <Input 
                    id="vehicle_make" 
                    name="vehicle_make" 
                    value={formData.vehicle_make} 
                    onChange={handleInputChange} 
                    placeholder="Toyota" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_model">Vehicle Model</Label>
                  <Input 
                    id="vehicle_model" 
                    name="vehicle_model" 
                    value={formData.vehicle_model} 
                    onChange={handleInputChange} 
                    placeholder="Camry" 
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle_year">Vehicle Year</Label>
                  <Input 
                    id="vehicle_year" 
                    name="vehicle_year" 
                    type="number" 
                    value={formData.vehicle_year} 
                    onChange={handleInputChange} 
                    placeholder="2020" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_color">Vehicle Color</Label>
                  <Input 
                    id="vehicle_color" 
                    name="vehicle_color" 
                    value={formData.vehicle_color} 
                    onChange={handleInputChange} 
                    placeholder="Black" 
                    required 
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle_plate">Vehicle Plate</Label>
                  <Input 
                    id="vehicle_plate" 
                    name="vehicle_plate" 
                    value={formData.vehicle_plate} 
                    onChange={handleInputChange} 
                    placeholder="ABC123" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_seats">Seats</Label>
                  <Input 
                    id="vehicle_seats" 
                    name="vehicle_seats" 
                    type="number" 
                    value={formData.vehicle_seats} 
                    onChange={handleInputChange} 
                    min="1" 
                    max="8" 
                    required 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="service_type_id">Service Type</Label>
                <Select 
                  onValueChange={(value) => handleSelectChange("service_type_id", value)} 
                  value={formData.service_type_id}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select service type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Standard Ride</SelectItem>
                    <SelectItem value="2">Premium Ride</SelectItem>
                    <SelectItem value="3">Cargo/Delivery</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </>
        );
      case 3:
        return (
          <>
            <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Documents & Selfie</h2>
            <p className="text-sm text-gray-600 text-center mb-4">Upload clear images of your documents and capture a selfie</p>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="license_front">Driver's License (Front)</Label>
                  <Input 
                    id="license_front" 
                    type="file" 
                    onChange={(e) => handleFileChange(e, "license_front")} 
                    accept="image/*,application/pdf" 
                    disabled={loading} 
                  />
                  {documents.license_front && (
                    <p className="text-sm text-green-600">✓ Uploaded</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license_back">Driver's License (Back)</Label>
                  <Input 
                    id="license_back" 
                    type="file" 
                    onChange={(e) => handleFileChange(e, "license_back")} 
                    accept="image/*,application/pdf" 
                    disabled={loading} 
                  />
                  {documents.license_back && (
                    <p className="text-sm text-green-600">✓ Uploaded</p>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle_registration">Vehicle Registration</Label>
                  <Input 
                    id="vehicle_registration" 
                    type="file" 
                    onChange={(e) => handleFileChange(e, "vehicle_registration")} 
                    accept="image/*,application/pdf" 
                    disabled={loading} 
                  />
                  {documents.vehicle_registration && (
                    <p className="text-sm text-green-600">✓ Uploaded</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_insurance">Vehicle Insurance</Label>
                  <Input 
                    id="vehicle_insurance" 
                    type="file" 
                    onChange={(e) => handleFileChange(e, "vehicle_insurance")} 
                    accept="image/*,application/pdf" 
                    disabled={loading} 
                  />
                  {documents.vehicle_insurance && (
                    <p className="text-sm text-green-600">✓ Uploaded</p>
                  )}
                </div>
              </div>

              <div className="space-y-2 mt-6 p-4 border rounded-md bg-gray-50">
                <Label className="text-lg font-semibold block mb-2">Selfie Verification</Label>
                {!imageCaptureReady && (
                  <Button 
                    type="button"
                    onClick={() => setImageCaptureReady(true)} 
                    className="w-full" 
                    disabled={loading}
                  >
                    <Camera className="mr-2 h-4 w-4" /> Activate Camera
                  </Button>
                )}
                {imageCaptureReady && !selfie && (
                  <div className="flex flex-col items-center space-y-4">
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      width={480}
                      height={360}
                      videoConstraints={{
                        width: 480,
                        height: 360,
                        facingMode: "user"
                      }}
                      className="rounded-md border w-full max-w-md"
                    />
                    <Button 
                      type="button"
                      onClick={handleSelfieCapture} 
                      className="w-full" 
                      disabled={loading}
                    >
                      <Camera className="mr-2 h-4 w-4" /> Capture Selfie
                    </Button>
                  </div>
                )}
                {selfie && (
                  <div className="flex flex-col items-center space-y-2 mt-4">
                    <p className="text-sm text-gray-700">Selfie captured:</p>
                    <img 
                      src={selfie} 
                      alt="Selfie" 
                      className="rounded-md border max-w-full h-auto" 
                    />
                    <Button 
                      type="button"
                      variant="outline" 
                      onClick={() => { 
                        setSelfie(null); 
                        setImageCaptureReady(true); 
                      }} 
                      disabled={loading}
                    >
                      Retake Selfie
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2 mt-6">
                <Checkbox 
                  id="terms" 
                  checked={agreedToTerms} 
                  onCheckedChange={(checked) => setAgreedToTerms(checked === true)} 
                  disabled={loading} 
                />
                <Label htmlFor="terms" className="text-sm font-medium">
                  I agree to the <a href="#" className="underline text-blue-600">Terms and Conditions</a>
                </Label>
              </div>
            </div>
          </>
        );
      default:
        return null;
    }
  };

  const steps = [
    { title: "Driver Details", icon: Car },
    { title: "Vehicle Details", icon: Car },
    { title: "Documents & Selfie", icon: UploadCloud },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8 p-10 bg-white shadow-lg rounded-xl">
        <div>
          <h1 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Driver Registration
          </h1>
          <p className="mt-2 text-center text-sm text-gray-600">
            Join us as a driver in a few simple steps
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-between items-center py-4 px-2 bg-gray-100 rounded-md">
          {steps.map((step, index) => (
            <div 
              key={index} 
              className={`flex flex-col items-center flex-1 text-center ${
                index + 1 === currentStep ? "text-blue-600 font-bold" : "text-gray-500"
              }`}
            >
              <step.icon className={`h-6 w-6 mb-1 ${
                index + 1 === currentStep ? "text-blue-600" : "text-gray-400"
              }`} />
              <span className="text-xs sm:text-sm">
                Step {index + 1}: {step.title}
              </span>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md border border-red-200">
              {error}
            </div>
          )}

          {renderStepContent()}

          <div className="flex justify-between mt-8">
            {currentStep > 1 && (
              <Button 
                type="button" 
                onClick={handlePrevStep} 
                variant="outline" 
                disabled={loading}
              >
                Previous
              </Button>
            )}
            {currentStep < steps.length && (
              <Button 
                type="button" 
                onClick={handleNextStep} 
                disabled={loading} 
                className="ml-auto"
              >
                Next
              </Button>
            )}
            {currentStep === steps.length && (
              <Button 
                type="submit" 
                disabled={loading} 
                className="w-full md:w-auto ml-auto"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Registering...
                  </>
                ) : (
                  <>
                    <Car className="mr-2 h-4 w-4" />
                    Complete Registration
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}