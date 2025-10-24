import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Upload, Camera, FileText, Car, Shield, CheckCircle, 
  XCircle, Clock, AlertCircle, Loader2, Eye 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function DriverDocumentUploader({ userEmail }) {
  const queryClient = useQueryClient();
  const [uploadingType, setUploadingType] = useState(null);

  // Fetch existing documents
  const { data: documents = [] } = useQuery({
    queryKey: ['documents', userEmail],
    queryFn: () => base44.entities.Document.filter({ user_email: userEmail }),
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async ({ file, document_type }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('document_type', document_type);
      formData.append('user_email', userEmail);

      const response = await base44.functions.invoke('uploadDocument', formData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['documents']);
      setUploadingType(null);
    },
    onError: (error) => {
      alert('Upload failed: ' + error.message);
      setUploadingType(null);
    }
  });

  const handleFileSelect = (e, docType) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadingType(docType);
      uploadMutation.mutate({ file, document_type: docType });
    }
  };

  const documentTypes = [
    {
      key: 'license_front',
      label: 'Driver License (Front)',
      icon: FileText,
      description: 'Clear photo of the front of your driver license',
      required: true,
      color: 'bg-blue-500'
    },
    {
      key: 'license_back',
      label: 'Driver License (Back)',
      icon: FileText,
      description: 'Clear photo of the back of your driver license',
      required: true,
      color: 'bg-blue-500'
    },
    {
      key: 'vehicle_registration',
      label: 'Vehicle Registration',
      icon: Car,
      description: 'Current vehicle registration document',
      required: true,
      color: 'bg-purple-500'
    },
    {
      key: 'vehicle_insurance',
      label: 'Vehicle Insurance',
      icon: Shield,
      description: 'Valid vehicle insurance policy',
      required: true,
      color: 'bg-green-500'
    },
    {
      key: 'selfie_with_id',
      label: 'Selfie with ID',
      icon: Camera,
      description: 'Take a selfie holding your driver license next to your face',
      required: true,
      color: 'bg-orange-500'
    },
    {
      key: 'profile_photo',
      label: 'Profile Photo',
      icon: Camera,
      description: 'Professional profile photo',
      required: false,
      color: 'bg-pink-500'
    }
  ];

  const getDocumentStatus = (docType) => {
    const doc = documents.find(d => d.document_type === docType);
    if (!doc) return { status: 'none', doc: null };
    return { status: doc.status, doc };
  };

  const calculateProgress = () => {
    const requiredDocs = documentTypes.filter(dt => dt.required);
    const approvedDocs = requiredDocs.filter(dt => {
      const { status } = getDocumentStatus(dt.key);
      return status === 'approved';
    });
    return Math.round((approvedDocs.length / requiredDocs.length) * 100);
  };

  const allRequiredApproved = () => {
    return documentTypes
      .filter(dt => dt.required)
      .every(dt => getDocumentStatus(dt.key).status === 'approved');
  };

  const progress = calculateProgress();

  return (
    <div className="space-y-6">
      {/* Progress Bar */}
      <Card>
        <CardContent className="pt-6">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-semibold">Verification Progress</span>
              <span className="text-[#15B46A] font-bold">{progress}%</span>
            </div>
            <Progress value={progress} className="h-3" />
            <p className="text-xs text-gray-600">
              Upload all required documents to complete verification
            </p>
          </div>
        </CardContent>
      </Card>

      {/* All Approved Alert */}
      <AnimatePresence>
        {allRequiredApproved() && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Alert className="bg-green-50 border-green-200">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <AlertDescription className="text-green-900">
                <strong>All documents approved!</strong> Your account is now under background check review.
              </AlertDescription>
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Document Upload Cards */}
      <div className="grid md:grid-cols-2 gap-4">
        {documentTypes.map((docType) => {
          const Icon = docType.icon;
          const { status, doc } = getDocumentStatus(docType.key);
          const isUploading = uploadingType === docType.key;

          return (
            <motion.div
              key={docType.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
            >
              <Card className={`h-full ${
                status === 'approved' ? 'border-green-500 bg-green-50' :
                status === 'rejected' ? 'border-red-500 bg-red-50' :
                status === 'pending' ? 'border-yellow-500 bg-yellow-50' :
                'border-gray-200'
              }`}>
                <CardHeader>
                  <CardTitle className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className={`w-12 h-12 ${docType.color} rounded-xl flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {docType.label}
                          {docType.required && <span className="text-red-500 ml-1">*</span>}
                        </h3>
                        <p className="text-xs text-gray-600 font-normal mt-1">
                          {docType.description}
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div>
                      {status === 'approved' && (
                        <div className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="w-5 h-5" />
                        </div>
                      )}
                      {status === 'rejected' && (
                        <div className="flex items-center gap-1 text-red-600">
                          <XCircle className="w-5 h-5" />
                        </div>
                      )}
                      {status === 'pending' && (
                        <div className="flex items-center gap-1 text-yellow-600">
                          <Clock className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {/* Rejection Reason */}
                  {status === 'rejected' && doc?.rejection_reason && (
                    <Alert className="bg-red-100 border-red-300">
                      <AlertCircle className="w-4 h-4 text-red-600" />
                      <AlertDescription className="text-sm text-red-900">
                        <strong>Rejected:</strong> {doc.rejection_reason}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {/* Upload Button */}
                    <label className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileSelect(e, docType.key)}
                        disabled={isUploading}
                      />
                      <Button
                        type="button"
                        className={`w-full ${
                          status === 'none' || status === 'rejected'
                            ? 'bg-[#15B46A] hover:bg-[#0F9456]'
                            : 'bg-gray-600 hover:bg-gray-700'
                        }`}
                        disabled={isUploading}
                        asChild
                      >
                        <span>
                          {isUploading ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4 mr-2" />
                              {status === 'none' ? 'Upload' : 'Replace'}
                            </>
                          )}
                        </span>
                      </Button>
                    </label>

                    {/* View Button */}
                    {doc?.file_url && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() => window.open(doc.file_url, '_blank')}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  {/* Status Message */}
                  <p className="text-xs text-center text-gray-600">
                    {status === 'approved' && '✅ Approved - Document verified'}
                    {status === 'pending' && '⏳ Under Review - Please wait'}
                    {status === 'rejected' && '❌ Rejected - Please re-upload'}
                    {status === 'none' && '📤 Not uploaded yet'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Tips Section */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-blue-900 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Document Upload Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-blue-900">
            <li>• Use good lighting - avoid shadows and glare</li>
            <li>• Ensure all text is clearly readable</li>
            <li>• Take photos straight-on, not at an angle</li>
            <li>• For selfie: hold ID next to your face, look at camera</li>
            <li>• Documents must be current and not expired</li>
            <li>• File size should be under 10MB</li>
            <li>• Accepted formats: JPG, PNG, PDF</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}