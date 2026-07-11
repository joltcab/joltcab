import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Play, Clock, CheckCircle2, XCircle, AlertCircle, Calendar,
  FileText, Loader2, Settings, Bell, RefreshCcw, Upload,
  Eye, Download, Zap
} from "lucide-react";
import { motion } from "framer-motion";

export default function DocumentVerificationSystem() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [cronSecret, setCronSecret] = useState('');
  const [testResults, setTestResults] = useState(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      if (userData.role !== 'admin') {
        window.location.href = '/';
        return;
      }
      setUser(userData);
    } catch (error) {
      window.location.href = '/';
    } finally {
      setLoading(false);
    }
  };

  // Get all documents with expiry dates
  const { data: documents = [], refetch: refetchDocuments } = useQuery({
    queryKey: ['allDocuments'],
    queryFn: async () => {
      const docs = await base44.entities.Document.list('-created_date', 100);
      return docs.filter(d => d.expiry_date);
    },
    enabled: !!user,
  });

  // Get documents expiring soon
  const expiringDocs = documents.filter(doc => {
    if (!doc.expiry_date) return false;
    const daysUntil = Math.ceil((new Date(doc.expiry_date) - new Date()) / (1000 * 60 * 60 * 24));
    return daysUntil > 0 && daysUntil <= 30;
  });

  const expiredDocs = documents.filter(doc => {
    if (!doc.expiry_date) return false;
    const daysUntil = Math.ceil((new Date(doc.expiry_date) - new Date()) / (1000 * 60 * 60 * 24));
    return daysUntil < 0;
  });

  // Test AI Verification
  const testAIMutation = useMutation({
    mutationFn: async (documentId) => {
      const { data } = await base44.functions.invoke('verifyDocumentAI', {
        document_id: documentId
      });
      return data;
    },
    onSuccess: (data) => {
      setTestResults(data);
      refetchDocuments();
    },
  });

  // Run Cron Job Manually
  const runCronMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(
        `${window.location.origin}/functions/cronDocumentExpiry`,
        {
          method: 'POST',
          headers: {
            'X-Cron-Secret': cronSecret || 'change-this-secret',
            'Content-Type': 'application/json'
          }
        }
      );
      return await response.json();
    },
    onSuccess: (data) => {
      setTestResults(data);
      refetchDocuments();
    },
  });

  const getDaysUntilExpiry = (expiryDate) => {
    if (!expiryDate) return null;
    return Math.ceil((new Date(expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
  };

  const getExpiryBadge = (daysUntil) => {
    if (daysUntil === null) return null;
    
    if (daysUntil < 0) {
      return <Badge className="bg-red-500">Expired {Math.abs(daysUntil)} days ago</Badge>;
    } else if (daysUntil <= 7) {
      return <Badge className="bg-orange-500">Expires in {daysUntil} days ⚠️</Badge>;
    } else if (daysUntil <= 15) {
      return <Badge className="bg-yellow-500 text-yellow-900">Expires in {daysUntil} days</Badge>;
    } else if (daysUntil <= 30) {
      return <Badge className="bg-blue-500">Expires in {daysUntil} days</Badge>;
    }
    return <Badge variant="outline">Expires in {daysUntil} days</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-brand animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-brand to-brand-dark rounded-3xl p-8 text-white shadow-xl"
        >
          <h1 className="text-3xl font-bold mb-2">Document Verification System</h1>
          <p className="text-white/90">AI-powered document verification and expiry monitoring</p>
        </motion.div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Documents</p>
                  <p className="text-3xl font-bold text-foreground">{documents.length}</p>
                </div>
                <FileText className="w-12 h-12 text-blue-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Expiring Soon</p>
                  <p className="text-3xl font-bold text-yellow-600">{expiringDocs.length}</p>
                </div>
                <Clock className="w-12 h-12 text-yellow-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Expired</p>
                  <p className="text-3xl font-bold text-red-600 dark:text-red-400">{expiredDocs.length}</p>
                </div>
                <AlertCircle className="w-12 h-12 text-red-500 opacity-20" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Valid</p>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                    {documents.length - expiredDocs.length}
                  </p>
                </div>
                <CheckCircle2 className="w-12 h-12 text-green-500 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Test AI Verification */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-brand" />
                Test AI Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Select a document to test AI verification. The system will extract all information and validate the document.
              </p>

              <div className="space-y-2">
                <label className="text-sm font-medium">Select Document</label>
                <select
                  className="w-full p-2 border rounded-lg"
                  value={selectedDoc || ''}
                  onChange={(e) => setSelectedDoc(e.target.value)}
                >
                  <option value="">Choose a document...</option>
                  {documents.map(doc => (
                    <option key={doc.id} value={doc.id}>
                      {doc.user_email} - {doc.document_type.replace(/_/g, ' ')} 
                      {doc.expiry_date && ` (expires ${new Date(doc.expiry_date).toLocaleDateString()})`}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                className="w-full bg-brand hover:bg-brand-dark"
                onClick={() => selectedDoc && testAIMutation.mutate(selectedDoc)}
                disabled={!selectedDoc || testAIMutation.isPending}
              >
                {testAIMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying with AI...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Run AI Verification
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Test Cron Job */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-brand" />
                Test Expiry Monitoring
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Run the expiry monitoring cron job manually to test notifications for expiring documents.
              </p>

              <div className="space-y-2">
                <label className="text-sm font-medium">Cron Secret (Optional)</label>
                <Input
                  type="password"
                  placeholder="change-this-secret"
                  value={cronSecret}
                  onChange={(e) => setCronSecret(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty to use default secret
                </p>
              </div>

              <Button
                className="w-full bg-blue-600 hover:bg-blue-700"
                onClick={() => runCronMutation.mutate()}
                disabled={runCronMutation.isPending}
              >
                {runCronMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Running Cron Job...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Run Expiry Monitor
                  </>
                )}
              </Button>

              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-900 font-medium mb-2">
                  📅 Cron Job Schedule:
                </p>
                <code className="text-xs text-blue-800 block mb-2">
                  0 9 * * * (Daily at 9:00 AM)
                </code>
                <p className="text-xs text-blue-700">
                  Set this up in your server or use a service like cron-job.org
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Test Results */}
        {testResults && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="w-5 h-5 text-brand" />
                  Test Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-gray-900 text-green-400 p-6 rounded-lg font-mono text-sm overflow-auto max-h-96">
                  <pre>{JSON.stringify(testResults, null, 2)}</pre>
                </div>
                
                <div className="mt-4 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      navigator.clipboard.writeText(JSON.stringify(testResults, null, 2));
                      alert('Copied to clipboard!');
                    }}
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Copy Results
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setTestResults(null)}
                  >
                    <XCircle className="w-4 h-4 mr-2" />
                    Clear
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Documents List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-brand" />
                Documents with Expiry Dates
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetchDocuments()}
              >
                <RefreshCcw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {documents.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p className="text-muted-foreground">No documents with expiry dates found</p>
              </div>
            ) : (
              <div className="space-y-3">
                {documents.map(doc => {
                  const daysUntil = getDaysUntilExpiry(doc.expiry_date);
                  return (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-4 bg-muted/50 rounded-lg hover:bg-muted transition-colors"
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <p className="font-semibold text-foreground">
                            {doc.document_type.replace(/_/g, ' ').toUpperCase()}
                          </p>
                          {getExpiryBadge(daysUntil)}
                          <Badge variant={doc.status === 'approved' ? 'default' : 'secondary'}>
                            {doc.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{doc.user_email}</p>
                        <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                          {doc.document_number && (
                            <span>ID: {doc.document_number}</span>
                          )}
                          {doc.expiry_date && (
                            <span>Expires: {new Date(doc.expiry_date).toLocaleDateString()}</span>
                          )}
                          {doc.expiry_notification_sent && (
                            <span className="text-blue-600 dark:text-blue-400">📧 Notified</span>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedDoc(doc.id);
                            testAIMutation.mutate(doc.id);
                          }}
                        >
                          <Zap className="w-4 h-4" />
                        </Button>
                        {doc.file_url && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(doc.file_url, '_blank')}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Setup Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5 text-brand" />
              Setup Instructions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <h3 className="font-semibold text-foreground">1. Configure Cron Job</h3>
              <p className="text-sm text-muted-foreground">
                Set up a daily cron job to monitor document expiry:
              </p>
              <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs">
                <p># Add to your crontab or use cron-job.org</p>
                <p>0 9 * * * curl -X POST \</p>
                <p className="ml-4">{window.location.origin}/functions/cronDocumentExpiry \</p>
                <p className="ml-4">-H "X-Cron-Secret: your-secret-here"</p>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-foreground">2. Set Cron Secret</h3>
              <p className="text-sm text-muted-foreground">
                Set the CRON_SECRET environment variable in your deployment settings
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="font-semibold text-foreground">3. Notification Flow</h3>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>15 days before expiry: First warning (Email + SMS + Push)</li>
                <li>7 days before: Urgent reminders every 24 hours</li>
                <li>After expiry: Reminders every 3 days + account suspension</li>
              </ul>
            </div>

            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-900 font-medium mb-2">
                ✅ AI Verification Features:
              </p>
              <ul className="text-xs text-green-800 space-y-1 list-disc list-inside">
                <li>Automatic extraction of expiry dates, ID numbers, names</li>
                <li>Document authenticity validation</li>
                <li>Quality assessment</li>
                <li>Instant approval or rejection</li>
                <li>Complete data extraction for all document types</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}