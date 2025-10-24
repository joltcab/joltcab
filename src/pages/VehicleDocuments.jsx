import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FileText, Plus, Edit, Download, Trash2, AlertCircle, Upload, Loader2, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";

export default function VehicleDocuments() {
  const [user, setUser] = useState(null);
  const [vehicleId, setVehicleId] = useState(null);
  const [showAddDocument, setShowAddDocument] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [documentForm, setDocumentForm] = useState({
    document_name: "",
    unique_code: "",
    expired_date: "",
    has_expiry_date: true,
    has_unique_code: true,
  });
  const [uploadingFile, setUploadingFile] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
    // Get vehicle_id from URL
    const urlParams = new URLSearchParams(window.location.search);
    const vid = urlParams.get("vehicle_id");
    setVehicleId(vid);
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  // Fetch vehicle
  const { data: vehicle } = useQuery({
    queryKey: ["vehicle", vehicleId],
    queryFn: async () => {
      const vehicles = await base44.entities.Vehicle.filter({ id: vehicleId });
      return vehicles[0];
    },
    enabled: !!vehicleId,
  });

  // Fetch documents
  const { data: documents = [], isLoading } = useQuery({
    queryKey: ["vehicleDocuments", vehicleId],
    queryFn: () => base44.entities.VehicleDocument.filter({ vehicle_id: vehicleId }),
    enabled: !!vehicleId,
  });

  const createDocumentMutation = useMutation({
    mutationFn: (data) =>
      base44.entities.VehicleDocument.create({
        ...data,
        vehicle_id: vehicleId,
        driver_email: user.email,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicleDocuments"] });
      setShowAddDocument(false);
      resetForm();
    },
  });

  const updateDocumentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.VehicleDocument.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicleDocuments"] });
      setEditingDocument(null);
      setShowAddDocument(false);
      resetForm();
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: (id) => base44.entities.VehicleDocument.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicleDocuments"] });
    },
  });

  const resetForm = () => {
    setDocumentForm({
      document_name: "",
      unique_code: "",
      expired_date: "",
      has_expiry_date: true,
      has_unique_code: true,
    });
  };

  const handleFileUpload = async (file) => {
    if (!file) return;

    setUploadingFile(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setDocumentForm({ ...documentForm, document_picture: file_url });
    } catch (error) {
      console.error("Error uploading file:", error);
      alert("Failed to upload file");
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Check if document is expired
    const isExpired = documentForm.has_expiry_date &&
      documentForm.expired_date &&
      new Date(documentForm.expired_date) < new Date();

    const data = { ...documentForm, is_expired: isExpired };

    if (editingDocument) {
      updateDocumentMutation.mutate({ id: editingDocument.id, data });
    } else {
      createDocumentMutation.mutate(data);
    }
  };

  const handleEdit = (doc) => {
    setDocumentForm(doc);
    setEditingDocument(doc);
    setShowAddDocument(true);
  };

  if (!user || !vehicleId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
      >
        <div className="flex items-center gap-4 mb-4">
          <Button
            variant="ghost"
            className="text-white hover:bg-white/20"
            onClick={() => (window.location.href = createPageUrl("VehicleManagement"))}
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Vehicles
          </Button>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Vehicle Documents</h1>
            <p className="text-white/90">{vehicle?.name || "Loading..."}</p>
          </div>
          <Button
            onClick={() => {
              resetForm();
              setEditingDocument(null);
              setShowAddDocument(true);
            }}
            className="bg-white text-[#15B46A] hover:bg-gray-100"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Document
          </Button>
        </div>
      </motion.div>

      {/* Documents Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
        </div>
      ) : documents.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No documents added</h3>
            <p className="text-gray-600 mb-6">
              Add vehicle documents like registration and insurance
            </p>
            <Button
              onClick={() => setShowAddDocument(true)}
              className="bg-[#15B46A] hover:bg-[#0F9456]"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Document
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {documents.map((doc) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
              >
                <Card className={doc.is_expired ? "border-2 border-red-500" : ""}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span className="flex items-center gap-2">
                        <FileText className="w-5 h-5" />
                        {doc.document_name}
                      </span>
                      {doc.is_expired && <AlertCircle className="w-5 h-5 text-red-500" />}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {doc.document_picture && (
                      <div className="relative h-40 bg-gray-100 rounded-lg overflow-hidden">
                        <img
                          src={doc.document_picture}
                          alt={doc.document_name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}

                    <div className="space-y-2 text-sm">
                      {doc.has_unique_code && doc.unique_code && (
                        <div>
                          <p className="text-gray-600">Code</p>
                          <p className="font-semibold">{doc.unique_code}</p>
                        </div>
                      )}
                      {doc.has_expiry_date && doc.expired_date && (
                        <div>
                          <p className="text-gray-600">Expires</p>
                          <p
                            className={`font-semibold ${
                              doc.is_expired ? "text-red-600" : ""
                            }`}
                          >
                            {doc.is_expired
                              ? "Expired"
                              : format(new Date(doc.expired_date), "dd MMM yyyy")}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {doc.document_picture && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(doc.document_picture, "_blank")}
                          className="flex-1"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(doc)}
                        className="flex-1"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          if (confirm("Delete this document?")) {
                            deleteDocumentMutation.mutate(doc.id);
                          }
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add/Edit Document Dialog */}
      <Dialog
        open={showAddDocument}
        onOpenChange={(open) => {
          setShowAddDocument(open);
          if (!open) {
            setEditingDocument(null);
            resetForm();
          }
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingDocument ? "Edit Document" : "Add New Document"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Document Name *</Label>
              <Input
                value={documentForm.document_name}
                onChange={(e) =>
                  setDocumentForm({ ...documentForm, document_name: e.target.value })
                }
                placeholder="Vehicle Registration"
                required
              />
            </div>

            <div>
              <Label>Upload Document</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                {documentForm.document_picture ? (
                  <div className="space-y-2">
                    <img
                      src={documentForm.document_picture}
                      alt="Preview"
                      className="max-h-40 mx-auto"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() =>
                        setDocumentForm({ ...documentForm, document_picture: "" })
                      }
                    >
                      Remove
                    </Button>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e.target.files[0])}
                      className="hidden"
                      id="file-upload"
                    />
                    <label htmlFor="file-upload">
                      <Button type="button" disabled={uploadingFile} asChild>
                        <span>
                          {uploadingFile ? (
                            <>
                              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                              Uploading...
                            </>
                          ) : (
                            "Choose File"
                          )}
                        </span>
                      </Button>
                    </label>
                  </div>
                )}
              </div>
            </div>

            {documentForm.has_unique_code && (
              <div>
                <Label>Unique Code / Number</Label>
                <Input
                  value={documentForm.unique_code}
                  onChange={(e) =>
                    setDocumentForm({ ...documentForm, unique_code: e.target.value })
                  }
                  placeholder="ABC123456"
                />
              </div>
            )}

            {documentForm.has_expiry_date && (
              <div>
                <Label>Expiry Date</Label>
                <Input
                  type="date"
                  value={documentForm.expired_date}
                  onChange={(e) =>
                    setDocumentForm({ ...documentForm, expired_date: e.target.value })
                  }
                />
              </div>
            )}

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAddDocument(false);
                  setEditingDocument(null);
                  resetForm();
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={
                  createDocumentMutation.isPending || updateDocumentMutation.isPending
                }
                className="flex-1 bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {createDocumentMutation.isPending || updateDocumentMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : editingDocument ? (
                  "Update Document"
                ) : (
                  "Add Document"
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}