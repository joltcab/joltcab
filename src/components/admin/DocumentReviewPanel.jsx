import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  FileText, CheckCircle, XCircle, Clock, Eye, Sparkles,
  Loader2, Search, Filter, User, Car, Shield, Camera
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function DocumentReviewPanel() {
  const queryClient = useQueryClient();
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const { data: documents = [] } = useQuery({
    queryKey: ['allDocuments'],
    queryFn: () => base44.entities.Document.list('-created_date', 200),
  });

  const approveMutation = useMutation({
    mutationFn: ({ docId }) => base44.entities.Document.update(docId, { 
      status: 'approved',
      rejection_reason: null 
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['allDocuments']);
      setSelectedDoc(null);
      alert('Document approved successfully');
    }
  });

  const rejectMutation = useMutation({
    mutationFn: ({ docId, reason }) => base44.entities.Document.update(docId, { 
      status: 'rejected',
      rejection_reason: reason 
    }),
    onSuccess: () => {
      queryClient.invalidateQueries(['allDocuments']);
      setSelectedDoc(null);
      setRejectionReason('');
      alert('Document rejected');
    }
  });

  const aiVerifyMutation = useMutation({
    mutationFn: async (docId) => {
      const response = await base44.functions.invoke('verifyDocumentAI', {
        document_id: docId
      });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['allDocuments']);
      alert(`AI Verification Complete: ${data.recommendation} (${(data.confidence * 100).toFixed(1)}% confidence)`);
    },
    onError: (error) => {
      alert('AI verification failed: ' + error.message);
    }
  });

  const handleApprove = (docId) => {
    if (confirm('Approve this document?')) {
      approveMutation.mutate({ docId });
    }
  };

  const handleReject = (docId) => {
    if (!rejectionReason.trim()) {
      alert('Please enter a rejection reason');
      return;
    }
    if (confirm('Reject this document?')) {
      rejectMutation.mutate({ docId, reason: rejectionReason });
    }
  };

  const handleAIVerify = (docId) => {
    if (confirm('Run AI verification on this document?')) {
      aiVerifyMutation.mutate(docId);
    }
  };

  const pendingDocs = documents.filter(d => d.status === 'pending');
  const approvedDocs = documents.filter(d => d.status === 'approved');
  const rejectedDocs = documents.filter(d => d.status === 'rejected');

  const filteredDocs = (docs) => {
    if (!searchTerm) return docs;
    return docs.filter(d => 
      d.user_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.document_type.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const getDocIcon = (docType) => {
    if (docType.includes('license')) return FileText;
    if (docType.includes('vehicle')) return Car;
    if (docType.includes('insurance')) return Shield;
    if (docType.includes('selfie') || docType.includes('photo')) return Camera;
    return FileText;
  };

  const DocumentCard = ({ doc }) => {
    const Icon = getDocIcon(doc.document_type);
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.02 }}
      >
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setSelectedDoc(doc)}>
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Icon className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-gray-900 truncate">{doc.user_email}</p>
                    <p className="text-sm text-gray-600 capitalize">
                      {doc.document_type.replace(/_/g, ' ')}
                    </p>
                  </div>
                  <Badge className={
                    doc.status === 'approved' ? 'bg-green-100 text-green-800' :
                    doc.status === 'rejected' ? 'bg-red-100 text-red-800' :
                    'bg-yellow-100 text-yellow-800'
                  }>
                    {doc.status}
                  </Badge>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(doc.created_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-3xl font-bold text-orange-600">{pendingDocs.length}</p>
              </div>
              <Clock className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Approved</p>
                <p className="text-3xl font-bold text-green-600">{approvedDocs.length}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Rejected</p>
                <p className="text-3xl font-bold text-red-600">{rejectedDocs.length}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <Input
          placeholder="Search by email or document type..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">
            Pending ({pendingDocs.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({approvedDocs.length})
          </TabsTrigger>
          <TabsTrigger value="rejected">
            Rejected ({rejectedDocs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {filteredDocs(pendingDocs).map(doc => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
          {filteredDocs(pendingDocs).length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No pending documents
            </div>
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4 mt-6">
          {filteredDocs(approvedDocs).map(doc => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </TabsContent>

        <TabsContent value="rejected" className="space-y-4 mt-6">
          {filteredDocs(rejectedDocs).map(doc => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </TabsContent>
      </Tabs>

      {/* Document Detail Modal */}
      {selectedDoc && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedDoc(null)}
        >
          <motion.div
            initial={{ scale: 0.9, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 space-y-6">
              {/* Header */}
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Document Review</h2>
                  <p className="text-gray-600">{selectedDoc.user_email}</p>
                </div>
                <Badge className={
                  selectedDoc.status === 'approved' ? 'bg-green-100 text-green-800' :
                  selectedDoc.status === 'rejected' ? 'bg-red-100 text-red-800' :
                  'bg-yellow-100 text-yellow-800'
                }>
                  {selectedDoc.status}
                </Badge>
              </div>

              {/* Document Image */}
              <div className="bg-gray-100 rounded-xl p-4">
                <img
                  src={selectedDoc.file_url}
                  alt={selectedDoc.document_type}
                  className="w-full h-auto max-h-96 object-contain rounded-lg"
                />
              </div>

              {/* AI Verification Data */}
              {selectedDoc.ai_verification_data && (
                <Card className="bg-blue-50 border-blue-200">
                  <CardHeader>
                    <CardTitle className="text-blue-900 flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      AI Verification Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <pre className="text-xs bg-white p-4 rounded-lg overflow-auto max-h-40">
                      {JSON.stringify(JSON.parse(selectedDoc.ai_verification_data), null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              )}

              {/* Actions */}
              <div className="space-y-4">
                {selectedDoc.status === 'pending' && (
                  <>
                    {/* AI Verify Button */}
                    <Button
                      onClick={() => handleAIVerify(selectedDoc.id)}
                      className="w-full bg-purple-600 hover:bg-purple-700 h-12"
                      disabled={aiVerifyMutation.isPending}
                    >
                      {aiVerifyMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Running AI Verification...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5 mr-2" />
                          Run AI Verification
                        </>
                      )}
                    </Button>

                    {/* Manual Approve/Reject */}
                    <div className="grid grid-cols-2 gap-4">
                      <Button
                        onClick={() => handleApprove(selectedDoc.id)}
                        className="bg-green-600 hover:bg-green-700 h-12"
                        disabled={approveMutation.isPending}
                      >
                        <CheckCircle className="w-5 h-5 mr-2" />
                        Approve
                      </Button>

                      <Button
                        onClick={() => handleReject(selectedDoc.id)}
                        className="bg-red-600 hover:bg-red-700 h-12"
                        disabled={rejectMutation.isPending}
                      >
                        <XCircle className="w-5 h-5 mr-2" />
                        Reject
                      </Button>
                    </div>

                    {/* Rejection Reason */}
                    <Textarea
                      placeholder="Enter rejection reason (required for rejection)..."
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={3}
                    />
                  </>
                )}

                {/* Rejection Reason Display */}
                {selectedDoc.rejection_reason && (
                  <Card className="bg-red-50 border-red-200">
                    <CardContent className="p-4">
                      <p className="text-sm font-semibold text-red-900 mb-1">Rejection Reason:</p>
                      <p className="text-sm text-red-800">{selectedDoc.rejection_reason}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Close Button */}
                <Button
                  variant="outline"
                  onClick={() => setSelectedDoc(null)}
                  className="w-full"
                >
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}