import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, CheckCircle, XCircle, Loader2, Eye, 
  AlertCircle, Shield, User, Car, Calendar 
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";

export default function DocumentReviewPanel() {
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: pendingDocuments = [], isLoading } = useQuery({
    queryKey: ['pendingDocuments'],
    queryFn: () => base44.entities.Document.filter({ status: 'pending' }),
    refetchInterval: 30000, // Refetch cada 30s
  });

  const { data: allDocuments = [] } = useQuery({
    queryKey: ['allDocuments'],
    queryFn: () => base44.entities.Document.list('-created_date', 100),
  });

  const updateDocumentMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Document.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pendingDocuments'] });
      queryClient.invalidateQueries({ queryKey: ['allDocuments'] });
    },
  });

  const handleApprove = async (document) => {
    setProcessing(true);
    try {
      await updateDocumentMutation.mutateAsync({
        id: document.id,
        data: { status: 'approved', rejection_reason: null }
      });

      // Enviar notificación al usuario
      await base44.functions.invoke('sendNotification', {
        user_email: document.user_email,
        type: 'info',
        title: '✅ Document Approved',
        message: `Your ${document.document_type.replace('_', ' ')} has been approved`,
      });

      toast({
        title: "Document Approved",
        description: "User has been notified",
      });

      setSelectedDocument(null);
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (document) => {
    if (!rejectionReason.trim()) {
      toast({
        title: "Rejection Reason Required",
        description: "Please provide a reason for rejection",
        variant: "destructive"
      });
      return;
    }

    setProcessing(true);
    try {
      await updateDocumentMutation.mutateAsync({
        id: document.id,
        data: { status: 'rejected', rejection_reason: rejectionReason }
      });

      // Enviar notificación al usuario
      await base44.functions.invoke('sendNotification', {
        user_email: document.user_email,
        type: 'alert',
        title: '❌ Document Rejected',
        message: `Your ${document.document_type.replace('_', ' ')} was rejected: ${rejectionReason}`,
      });

      toast({
        title: "Document Rejected",
        description: "User has been notified to re-upload",
      });

      setSelectedDocument(null);
      setRejectionReason('');
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const handleAutoVerify = async (document) => {
    if (document.document_type !== 'license_front' && document.document_type !== 'license_back') {
      toast({
        title: "Auto-verify Not Available",
        description: "AI verification only available for driver licenses",
        variant: "destructive"
      });
      return;
    }

    setProcessing(true);
    try {
      const { data } = await base44.functions.invoke('verifyDocumentAI', {
        document_id: document.id,
        file_url: document.file_url,
        document_type: document.document_type
      });

      if (data.success) {
        toast({
          title: "AI Verification Complete",
          description: `Status: ${data.verification.status}`,
        });

        queryClient.invalidateQueries({ queryKey: ['pendingDocuments'] });
        queryClient.invalidateQueries({ queryKey: ['allDocuments'] });
      }
    } catch (error) {
      toast({
        title: "AI Verification Failed",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setProcessing(false);
    }
  };

  const DocumentCard = ({ document }) => {
    const statusColors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800'
    };

    const typeIcons = {
      license_front: FileText,
      license_back: FileText,
      vehicle_registration: Car,
      vehicle_insurance: Shield,
      selfie_with_id: User
    };

    const Icon = typeIcons[document.document_type] || FileText;

    return (
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <div className="p-2 bg-gray-100 rounded-lg">
                <Icon className="w-5 h-5 text-gray-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-semibold text-sm">
                    {document.document_type.replace(/_/g, ' ').toUpperCase()}
                  </p>
                  <Badge className={statusColors[document.status]}>
                    {document.status}
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 mb-1">{document.user_email}</p>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Calendar className="w-3 h-3" />
                  {new Date(document.created_date).toLocaleDateString()}
                </div>
                {document.rejection_reason && (
                  <div className="mt-2 p-2 bg-red-50 rounded text-xs text-red-700">
                    <AlertCircle className="w-3 h-3 inline mr-1" />
                    {document.rejection_reason}
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedDocument(document)}
              >
                <Eye className="w-4 h-4 mr-1" />
                Review
              </Button>
              {(document.document_type === 'license_front' || document.document_type === 'license_back') && document.status === 'pending' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleAutoVerify(document)}
                  disabled={processing}
                >
                  {processing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-1" />
                      AI Verify
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  const groupedDocuments = pendingDocuments.reduce((acc, doc) => {
    if (!acc[doc.user_email]) {
      acc[doc.user_email] = [];
    }
    acc[doc.user_email].push(doc);
    return acc;
  }, {});

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Loader2 className="w-8 h-8 animate-spin text-[#15B46A]" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending Review</p>
                <p className="text-3xl font-bold text-yellow-600">{pendingDocuments.length}</p>
              </div>
              <AlertCircle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Drivers Pending</p>
                <p className="text-3xl font-bold text-orange-600">{Object.keys(groupedDocuments).length}</p>
              </div>
              <User className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Reviewed</p>
                <p className="text-3xl font-bold text-green-600">
                  {allDocuments.filter(d => d.status !== 'pending').length}
                </p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Document List */}
      <Tabs defaultValue="pending" className="w-full">
        <TabsList>
          <TabsTrigger value="pending">
            Pending ({pendingDocuments.length})
          </TabsTrigger>
          <TabsTrigger value="all">
            All Documents ({allDocuments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingDocuments.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">All Caught Up! 🎉</h3>
                <p className="text-gray-600">No pending documents to review</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              {Object.entries(groupedDocuments).map(([userEmail, docs]) => (
                <div key={userEmail}>
                  <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <User className="w-5 h-5" />
                    {userEmail}
                    <Badge variant="outline">{docs.length} documents</Badge>
                  </h3>
                  <div className="grid gap-3">
                    {docs.map(doc => (
                      <DocumentCard key={doc.id} document={doc} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4 mt-6">
          <div className="grid gap-3">
            {allDocuments.map(doc => (
              <DocumentCard key={doc.id} document={doc} />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={!!selectedDocument} onOpenChange={() => setSelectedDocument(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          {selectedDocument && (
            <>
              <DialogHeader>
                <DialogTitle>
                  Review {selectedDocument.document_type.replace(/_/g, ' ').toUpperCase()}
                </DialogTitle>
                <DialogDescription>
                  Uploaded by {selectedDocument.user_email} on{' '}
                  {new Date(selectedDocument.created_date).toLocaleString()}
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Document Preview */}
                <div className="border rounded-lg p-4 bg-gray-50">
                  {selectedDocument.file_url.endsWith('.pdf') ? (
                    <div className="text-center p-8">
                      <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600 mb-4">PDF Document</p>
                      <Button
                        variant="outline"
                        onClick={() => window.open(selectedDocument.file_url, '_blank')}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        Open PDF
                      </Button>
                    </div>
                  ) : (
                    <img
                      src={selectedDocument.file_url}
                      alt="Document"
                      className="w-full h-auto rounded-lg"
                    />
                  )}
                </div>

                {/* Rejection Reason */}
                {selectedDocument.status === 'pending' && (
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Rejection Reason (if rejecting)
                    </label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="E.g., Photo is blurry, document expired, wrong document type..."
                      rows={3}
                    />
                  </div>
                )}

                {/* Action Buttons */}
                {selectedDocument.status === 'pending' && (
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleApprove(selectedDocument)}
                      disabled={processing}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      {processing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Approve
                    </Button>
                    <Button
                      onClick={() => handleReject(selectedDocument)}
                      disabled={processing || !rejectionReason.trim()}
                      variant="destructive"
                      className="flex-1"
                    >
                      {processing ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <XCircle className="w-4 h-4 mr-2" />
                      )}
                      Reject
                    </Button>
                  </div>
                )}

                {selectedDocument.status !== 'pending' && (
                  <div className={`p-4 rounded-lg ${
                    selectedDocument.status === 'approved' 
                      ? 'bg-green-50 border border-green-200' 
                      : 'bg-red-50 border border-red-200'
                  }`}>
                    <p className={`font-semibold ${
                      selectedDocument.status === 'approved' ? 'text-green-900' : 'text-red-900'
                    }`}>
                      {selectedDocument.status === 'approved' ? '✅ Approved' : '❌ Rejected'}
                    </p>
                    {selectedDocument.rejection_reason && (
                      <p className="text-sm text-red-700 mt-1">
                        Reason: {selectedDocument.rejection_reason}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}