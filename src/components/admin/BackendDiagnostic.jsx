import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Loader2,
  RefreshCw,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function BackendDiagnostic() {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [expandedTests, setExpandedTests] = useState([]);

  const runDiagnostic = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await base44.functions.invoke('diagnosticBackend');
      
      if (data.error) {
        setError(data.error);
        return;
      }
      
      setResults(data);
      
      // Auto-expand failed tests
      const failedTests = data.tests
        .map((t, i) => ({ test: t, index: i }))
        .filter(({ test }) => test.status === 'fail')
        .map(({ index }) => index);
      setExpandedTests(failedTests);
      
    } catch (error) {
      console.error('Diagnostic error:', error);
      setError(error.message || 'Unknown error occurred');
    } finally {
      setLoading(false);
    }
  };

  const toggleTest = (index) => {
    setExpandedTests(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pass': return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-500/15';
      case 'fail': return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-500/15';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      default: return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pass': return <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />;
      case 'fail': return <XCircle className="w-5 h-5 text-red-600 dark:text-red-400" />;
      case 'warning': return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Backend Diagnostic</h2>
          <p className="text-muted-foreground">Comprehensive backend health check</p>
        </div>
        <Button
          onClick={runDiagnostic}
          disabled={loading}
          className="bg-brand hover:bg-brand-dark"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Running Diagnostic...
            </>
          ) : (
            <>
              <Search className="w-4 h-4 mr-2" />
              Run Diagnostic
            </>
          )}
        </Button>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="border-red-500 bg-red-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-2">Diagnostic Failed</h3>
                <p className="text-red-700 text-sm whitespace-pre-wrap">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results */}
      {results && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Summary Card */}
          <Card className={`border-2 ${
            results.overall_status === 'pass' ? 'border-green-500 bg-green-50' :
            results.overall_status === 'fail' ? 'border-red-500 bg-red-50' :
            'border-yellow-500 bg-yellow-50'
          }`}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    {getStatusIcon(results.overall_status)}
                    <h3 className="text-2xl font-bold text-foreground">
                      Overall Status: {results.overall_status.toUpperCase()}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Tested at {new Date(results.timestamp).toLocaleString()}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-6">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">{results.summary.passed}</p>
                    <p className="text-sm text-muted-foreground">Passed</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-yellow-600">{results.summary.warnings}</p>
                    <p className="text-sm text-muted-foreground">Warnings</p>
                  </div>
                  <div className="text-center">
                    <p className="text-3xl font-bold text-red-600 dark:text-red-400">{results.summary.failed}</p>
                    <p className="text-sm text-muted-foreground">Failed</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Test Results */}
          <div className="space-y-4">
            {results.tests.map((test, index) => (
              <Card key={index} className="overflow-hidden">
                <div
                  className="p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                  onClick={() => toggleTest(index)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {expandedTests.includes(index) ? (
                        <ChevronDown className="w-5 h-5 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-5 h-5 text-muted-foreground" />
                      )}
                      {getStatusIcon(test.status)}
                      <h3 className="font-semibold text-foreground">{test.name}</h3>
                    </div>
                    <Badge className={getStatusColor(test.status)}>
                      {test.status.toUpperCase()}
                    </Badge>
                  </div>
                </div>

                <AnimatePresence>
                  {expandedTests.includes(index) && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="border-t bg-muted/50 p-4">
                        <div className="space-y-2">
                          {test.details.map((detail, detailIndex) => (
                            <div
                              key={detailIndex}
                              className="flex items-start gap-3 p-3 bg-card rounded-lg"
                            >
                              {getStatusIcon(detail.status)}
                              <div className="flex-1">
                                <p className="font-medium text-foreground">
                                  {detail.entity || detail.function || detail.config || detail.role || detail.admin || detail.template || detail.variable || detail.item || detail.api}
                                </p>
                                <p className="text-sm text-muted-foreground mt-1">
                                  {detail.message}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ))}
          </div>

          {/* Recommendations */}
          {(results.summary.failed > 0 || results.summary.warnings > 0) && (
            <Card className="border-2 border-blue-500 bg-blue-50">
              <CardHeader>
                <CardTitle className="text-blue-900">Recommended Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-blue-800">
                  {results.summary.failed > 0 && (
                    <>
                      <li>• Review and fix all <strong>FAILED</strong> tests immediately</li>
                      <li>• Check API keys in Admin Panel → Integration Settings</li>
                      <li>• Verify all required services are configured</li>
                    </>
                  )}
                  {results.summary.warnings > 0 && (
                    <>
                      <li>• Initialize missing configurations using seed functions</li>
                      <li>• Run <code>seedRoles</code> to set up RBAC system</li>
                      <li>• Run <code>seedSystemConfig</code> for base configurations</li>
                      <li>• Run <code>seedEmailTemplates</code> and <code>seedSMSTemplates</code></li>
                    </>
                  )}
                </ul>
              </CardContent>
            </Card>
          )}
        </motion.div>
      )}

      {/* Initial State */}
      {!results && !loading && !error && (
        <Card className="p-12 text-center">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-foreground mb-2">
            Backend Diagnostic Tool
          </h3>
          <p className="text-muted-foreground mb-6">
            Run a comprehensive check of your backend infrastructure
          </p>
          <Button
            onClick={runDiagnostic}
            size="lg"
            className="bg-brand hover:bg-brand-dark"
          >
            <Search className="w-5 h-5 mr-2" />
            Start Diagnostic
          </Button>
        </Card>
      )}
    </div>
  );
}