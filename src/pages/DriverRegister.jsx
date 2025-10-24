
import React, { useState, useRef, useCallback } from "react";
import { Car, Loader2, Camera, UploadCloud } from "lucide-react";

// Assuming UI components are available from a library like Shadcn UI
// If using a different UI library, adjust these imports accordingly.
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
// import { Textarea } from "@/components/ui/textarea"; // Not explicitly used but good to have if needed

// For selfie capture
import Webcam from "react-webcam";

// Declare global interfaces for Base44 SDK if not explicitly imported
// This assumes `base44` and `createPageUrl` are available on the window object
declare global {
  interface Window {
    base44: {
      functions: {
        invoke: (functionName: string, payload: any) => Promise<any>;
      };
      files: {
        upload: (file: File) => Promise<{ fileUrl: string }>;
      };
    };
    createPageUrl: (pageName: string) => string;
  }
}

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
    vehicle_seats: "4", // Default to 4 seats, as a string
    service_type_id: "",
  });

  const [documents, setDocuments] = useState<{
    license_front?: string;
    license_back?: string;
    vehicle_registration?: string;
    vehicle_insurance?: string;
    selfie?: string; // Storing selfie as a base64 string initially, then could be uploaded
  }>({});

  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selfie, setSelfie] = useState<string | null>(null); // Base64 string of the selfie
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [imageCaptureReady, setImageCaptureReady] = useState(false); // To control webcam activation

  const webcamRef = useRef<Webcam>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, docType: keyof typeof documents) => {
    const file = e.target.files?.[0];
    if (file) {
      setLoading(true);
      setError("");
      try {
        if (!window.base44 || !window.base44.files || !window.base44.files.upload) {
          throw new Error("Base44 file upload service is not available. Please ensure the Base44 SDK is loaded.");
        }
        const response = await window.base44.files.upload(file);
        setDocuments((prevDocs) => ({ ...prevDocs, [docType]: response.fileUrl }));
        setError(""); // Clear previous errors if upload is successful
      } catch (err: any) {
        console.error(`Error uploading ${docType}:`, err);
        setError(`Failed to upload ${docType}: ${err.message || "An unknown error occurred."}`);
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
        setDocuments((prevDocs) => ({ ...prevDocs, selfie: imageSrc })); // Store selfie in documents state too
      } else {
        setError("Failed to capture selfie. Please try again.");
      }
    }
  }, [webcamRef]);

  const handleNextStep = () => {
    setError(""); // Clear error on step change

    // Step 1 validation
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
      const phoneRegex = /^\+?[0-9\s-()]{7,20}$/; // Simple phone validation
      if (!phoneRegex.test(formData.phone)) {
        setError("Please enter a valid phone number (e.g., +15551234567).");
        return;
      }
    }

    // Step 2 validation
    if (currentStep === 2) {
      if (!formData.vehicle_make || !formData.vehicle_model || !formData.vehicle_year || !formData.vehicle_color || !formData.vehicle_plate || !formData.service_type_id) {
        setError("Please fill in all required vehicle details.");
        return;
      }
      const vehicleYear = parseInt(formData.vehicle_year);
      const currentYear = new Date().getFullYear();
      if (isNaN(vehicleYear) || vehicleYear < 1900 || vehicleYear > currentYear + 1) {
        setError("Please enter a valid vehicle year (e.g., between 1900 and " + (currentYear + 1) + ").");
        return;
      }
      const vehicleSeats = parseInt(formData.vehicle_seats);
      if (isNaN(vehicleSeats) || vehicleSeats < 1 || vehicleSeats > 8) { // Common limits for ride-sharing
        setError("Please enter a valid number of seats (1-8).");
        return;
      }
    }
    setCurrentStep((prevStep) => prevStep + 1);
  };

  const handlePrevStep = () => {
    setError(""); // Clear error on step change
    setCurrentStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // General validation (also covered by step-specific checks, but good for a final safety net)
      if (!formData.email || !formData.phone || !formData.vehicle_make || !formData.vehicle_model) {
        setError("Please fill in all required driver and vehicle fields.");
        setLoading(false);
        return;
      }

      // Final step (Step 3) specific validation
      if (currentStep === 3) {
        const uploadedDocs = ['license_front', 'license_back', 'vehicle_registration', 'vehicle_insurance'];
        const missingDocs = uploadedDocs.filter(doc => !documents[doc as keyof typeof documents]);
        
        if (missingDocs.length > 0) {
          setError(`Please upload all required documents: ${missingDocs.map(d => d.replace(/_/g, ' ')).join(', ')}.`);
          setLoading(false);
          return;
        }

        if (!selfie) {
          setError("Please capture a selfie for verification.");
          setLoading(false);
          return;
        }

        if (!agreedToTerms) {
          setError("Please accept the Terms and Conditions to proceed.");
          setLoading(false);
          return;
        }
      }

      // If in development/testing mode, create user directly using base44 functions
      const isDevelopment = window.location.hostname.includes('localhost') || 
                           window.location.hostname.includes('base44') ||
                           window.location.hostname.includes('127.0.0.1');

      if (isDevelopment) {
        if (!window.base44 || !window.base44.functions || !window.base44.functions.invoke) {
          throw new Error("Base44 functions service is not available. Ensure the Base44 SDK is loaded.");
        }
        if (!window.createPageUrl) {
          throw new Error("createPageUrl function is not available. Ensure it's defined globally or imported.");
        }
        
        // Prepare data for submission, converting number fields and including documents/selfie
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
            selfie: selfie // Explicitly add selfie here, already stored in documents state but good to be clear
          }
        };

        await window.base44.functions.invoke('registerDriver', payload);

        // Redirect to verification pending page
        window.location.href = window.createPageUrl("VerificationPending");
      } else {
        // Production environment: A different flow might be expected, e.g., initial Base44 signup
        // This message guides the user to a presumed initial signup step if this form isn't the first.
        setError("This form is for completing driver details. Please ensure you have signed up for an account first.");
        setLoading(false);
      }

    } catch (err: any) {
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
                  <Input id="full_name" name="full_name" type="text" value={formData.full_name} onChange={handleInputChange} placeholder="John Doe" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" name="email" type="email" value={formData.email} onChange={handleInputChange} placeholder="john.doe@example.com" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleInputChange} placeholder="+15551234567" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">City</Label>
                  <Input id="city" name="city" type="text" value={formData.city} onChange={handleInputChange} placeholder="New York" required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="country">Country</Label>
                <Input id="country" name="country" type="text" value={formData.country} onChange={handleInputChange} placeholder="USA" required />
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
                  <Input id="vehicle_make" name="vehicle_make" type="text" value={formData.vehicle_make} onChange={handleInputChange} placeholder="Toyota" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_model">Vehicle Model</Label>
                  <Input id="vehicle_model" name="vehicle_model" type="text" value={formData.vehicle_model} onChange={handleInputChange} placeholder="Camry" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle_year">Vehicle Year</Label>
                  <Input id="vehicle_year" name="vehicle_year" type="number" value={formData.vehicle_year} onChange={handleInputChange} placeholder="2020" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_color">Vehicle Color</Label>
                  <Input id="vehicle_color" name="vehicle_color" type="text" value={formData.vehicle_color} onChange={handleInputChange} placeholder="Black" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle_plate">Vehicle Plate Number</Label>
                  <Input id="vehicle_plate" name="vehicle_plate" type="text" value={formData.vehicle_plate} onChange={handleInputChange} placeholder="ABC-123" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_seats">Number of Seats</Label>
                  <Input id="vehicle_seats" name="vehicle_seats" type="number" value={formData.vehicle_seats} onChange={handleInputChange} placeholder="4" required min="1" max="8" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="service_type_id">Service Type</Label>
                <Select onValueChange={(value) => handleSelectChange("service_type_id", value)} value={formData.service_type_id} required>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select service type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">Standard Ride</SelectItem>
                    <SelectItem value="2">Premium Ride</SelectItem>
                    <SelectItem value="3">Cargo/Delivery</SelectItem>
                    {/* Add more service types as needed */}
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
            <p className="text-sm text-gray-600 text-center mb-4">Please upload clear images or PDFs of the following documents and capture a selfie.</p>
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="license_front">Driver's License (Front)</Label>
                  <Input id="license_front" type="file" onChange={(e) => handleFileChange(e, "license_front")} accept="image/*,application/pdf" disabled={loading} />
                  {documents.license_front && <p className="text-sm text-green-600">Uploaded: <a href={documents.license_front} target="_blank" rel="noopener noreferrer" className="underline">View</a></p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="license_back">Driver's License (Back)</Label>
                  <Input id="license_back" type="file" onChange={(e) => handleFileChange(e, "license_back")} accept="image/*,application/pdf" disabled={loading} />
                  {documents.license_back && <p className="text-sm text-green-600">Uploaded: <a href={documents.license_back} target="_blank" rel="noopener noreferrer" className="underline">View</a></p>}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicle_registration">Vehicle Registration</Label>
                  <Input id="vehicle_registration" type="file" onChange={(e) => handleFileChange(e, "vehicle_registration")} accept="image/*,application/pdf" disabled={loading} />
                  {documents.vehicle_registration && <p className="text-sm text-green-600">Uploaded: <a href={documents.vehicle_registration} target="_blank" rel="noopener noreferrer" className="underline">View</a></p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vehicle_insurance">Vehicle Insurance</Label>
                  <Input id="vehicle_insurance" type="file" onChange={(e) => handleFileChange(e, "vehicle_insurance")} accept="image/*,application/pdf" disabled={loading} />
                  {documents.vehicle_insurance && <p className="text-sm text-green-600">Uploaded: <a href={documents.vehicle_insurance} target="_blank" rel="noopener noreferrer" className="underline">View</a></p>}
                </div>
              </div>

              <div className="space-y-2 mt-6 p-4 border rounded-md bg-gray-50">
                <Label className="text-lg font-semibold block mb-2">Selfie Verification</Label>
                {!imageCaptureReady && (
                    <Button onClick={() => setImageCaptureReady(true)} className="w-full" disabled={loading}>
                        <Camera className="mr-2 h-4 w-4" /> Activate Camera
                    </Button>
                )}
                {imageCaptureReady && !selfie && (
                  <div className="flex flex-col items-center space-y-4">
                    <Webcam
                      audio={false}
                      ref={webcamRef}
                      screenshotFormat="image/jpeg"
                      width={480} // Standard webcam capture size
                      height={360}
                      videoConstraints={{
                        width: 480,
                        height: 360,
                        facingMode: "user" // Use front camera
                      }}
                      className="rounded-md border aspect-video max-w-full"
                    />
                    <Button onClick={handleSelfieCapture} className="w-full" disabled={loading}>
                      <Camera className="mr-2 h-4 w-4" /> Capture Selfie
                    </Button>
                  </div>
                )}
                {selfie && (
                  <div className="flex flex-col items-center space-y-2 mt-4">
                    <p className="text-sm text-gray-700">Selfie captured:</p>
                    <img src={selfie} alt="Selfie" className="rounded-md border max-w-full h-auto object-cover" />
                    <Button variant="outline" onClick={() => { setSelfie(null); setImageCaptureReady(true); }} className="mt-2" disabled={loading}>Retake Selfie</Button>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-2 mt-6">
                <Checkbox id="terms" checked={agreedToTerms} onCheckedChange={(checked: boolean | 'indeterminate') => setAgreedToTerms(checked as boolean)} disabled={loading} />
                <Label htmlFor="terms" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                  I agree to the <a href="#" target="_blank" rel="noopener noreferrer" className="underline text-blue-600 hover:text-blue-800">Terms and Conditions</a>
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
            Join us as a driver in a few simple steps.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-between items-center py-4 px-2 bg-gray-100 rounded-md">
          {steps.map((step, index) => (
            <div key={index} className={`flex flex-col items-center flex-1 text-center ${index + 1 === currentStep ? "text-blue-600 font-bold" : "text-gray-500"}`}>
              <step.icon className={`h-6 w-6 mb-1 ${index + 1 === currentStep ? "text-blue-600" : "text-gray-400"}`} />
              <span className="text-xs sm:text-sm">Step {index + 1}: {step.title}</span>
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
              <Button type="button" onClick={handlePrevStep} variant="outline" disabled={loading}>
                Previous
              </Button>
            )}
            {currentStep < steps.length && (
              <Button type="button" onClick={handleNextStep} disabled={loading} className="ml-auto">
                Next
              </Button>
            )}
            {currentStep === steps.length && (
              <Button type="submit" disabled={loading} className="w-full md:w-auto ml-auto">
                {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Car className="mr-2 h-4 w-4" />}
                {loading ? "Registering..." : "Complete Registration"}
              </Button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
