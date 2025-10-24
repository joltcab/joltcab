import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, Car, Briefcase, Hotel, Radio, Shield, 
  Check, X, Loader2, Copy, Eye, EyeOff 
} from "lucide-react";
import { motion } from "framer-motion";

export default function TestingSuite() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showPasswords, setShowPasswords] = useState(false);

  const createTestUsers = async () => {
    setLoading(true);
    setResult(null);

    try {
      const { data } = await base44.functions.invoke('createTestUsers');
      setResult(data);
    } catch (error) {
      setResult({
        success: false,
        error: error.message
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const userTypeIcons = {
    'Passenger': Users,
    'Driver': Car,
    'Corporate': Briefcase,
    'Hotel': Hotel,
    'Dispatcher': Radio,
    'Admin': Shield
  };

  const userTypeColors = {
    'Passenger': 'from-blue-500 to-blue-600',
    'Driver': 'from-green-500 to-green-600',
    'Corporate': 'from-purple-500 to-purple-600',
    'Hotel': 'from-orange-500 to-orange-600',
    'Dispatcher': 'from-red-500 to-red-600',
    'Admin': 'from-gray-700 to-gray-900'
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold text-gray-900 mb-2">🧪 Testing Suite</h1>
        <p className="text-gray-600 mb-8">Create test users for all roles to verify the system</p>

        {/* Instructions */}
        <Alert className="mb-8 bg-blue-50 border-blue-200">
          <AlertDescription>
            <strong>📋 Instructions:</strong>
            <ol className="list-decimal list-inside mt-2 space-y-1">
              <li>Click "Create Test Users" to generate accounts for all roles</li>
              <li>Copy the credentials below</li>
              <li>Use Base44's login system to sign in with each account</li>
              <li>Verify that each dashboard loads correctly</li>
            </ol>
          </AlertDescription>
        </Alert>

        {/* Create Button */}
        <Card className="mb-8">
          <CardContent className="p-8 text-center">
            <Button
              size="lg"
              onClick={createTestUsers}
              disabled={loading}
              className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] hover:from-[#0F9456] hover:to-[#15B46A] text-white px-12 py-6 text-lg"
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                  Creating Test Users...
                </>
              ) : (
                <>
                  <Users className="w-6 h-6 mr-3" />
                  Create Test Users
                </>
              )}
            </Button>
            <p className="text-sm text-gray-500 mt-4">
              This will create 6 test accounts (one for each role)
            </p>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {result.success ? (
              <>
                <Alert className="mb-6 bg-green-50 border-green-200">
                  <Check className="w-5 h-5 text-green-600" />
                  <AlertDescription className="ml-2">
                    <strong>✅ Success!</strong> Test users created successfully.
                  </AlertDescription>
                </Alert>

                {/* Password Visibility Toggle */}
                <div className="flex justify-end mb-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowPasswords(!showPasswords)}
                  >
                    {showPasswords ? (
                      <>
                        <EyeOff className="w-4 h-4 mr-2" />
                        Hide Passwords
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 mr-2" />
                        Show Passwords
                      </>
                    )}
                  </Button>
                </div>

                {/* User Cards */}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {result.users.map((user, index) => {
                    const Icon = userTypeIcons[user.role];
                    const colorClass = userTypeColors[user.role];
                    const isSuccess = user.status === 'created';

                    return (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <Card className={`${isSuccess ? 'border-green-200' : 'border-red-200'}`}>
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${colorClass} flex items-center justify-center shadow-lg`}>
                                <Icon className="w-6 h-6 text-white" />
                              </div>
                              {isSuccess ? (
                                <Check className="w-6 h-6 text-green-600" />
                              ) : (
                                <X className="w-6 h-6 text-red-600" />
                              )}
                            </div>
                            <CardTitle className="mt-4">{user.role}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            {isSuccess ? (
                              <div className="space-y-3">
                                <div>
                                  <label className="text-xs font-semibold text-gray-600 block mb-1">
                                    📧 Email
                                  </label>
                                  <div className="flex items-center gap-2">
                                    <code className="flex-1 text-sm bg-gray-100 px-3 py-2 rounded">
                                      {user.email}
                                    </code>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => copyToClipboard(user.email)}
                                    >
                                      <Copy className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>

                                <div>
                                  <label className="text-xs font-semibold text-gray-600 block mb-1">
                                    🔑 Password
                                  </label>
                                  <div className="flex items-center gap-2">
                                    <code className="flex-1 text-sm bg-gray-100 px-3 py-2 rounded">
                                      {showPasswords ? user.password : '••••••••'}
                                    </code>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => copyToClipboard(user.password)}
                                    >
                                      <Copy className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </div>

                                <Button
                                  size="sm"
                                  className={`w-full bg-gradient-to-r ${colorClass} text-white mt-4`}
                                  onClick={() => {
                                    // Copy credentials to clipboard
                                    copyToClipboard(`Email: ${user.email}\nPassword: ${user.password}`);
                                  }}
                                >
                                  Copy Credentials
                                </Button>
                              </div>
                            ) : (
                              <Alert variant="destructive">
                                <AlertDescription>
                                  {user.status}
                                </AlertDescription>
                              </Alert>
                            )}
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Login Instructions */}
                <Card className="mt-8 bg-gradient-to-r from-gray-50 to-gray-100">
                  <CardHeader>
                    <CardTitle>🚀 Next Steps</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="list-decimal list-inside space-y-2">
                      <li><strong>Copy</strong> the credentials for the role you want to test</li>
                      <li><strong>Click "Sign In"</strong> on the homepage</li>
                      <li><strong>Enter</strong> the email and password</li>
                      <li><strong>Verify</strong> that the dashboard loads correctly</li>
                      <li><strong>Test</strong> the features available for that role</li>
                    </ol>

                    <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <strong>⚠️ Note:</strong> These are test accounts with temporary passwords. 
                        Change passwords after first login in production.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Alert variant="destructive">
                <X className="w-5 h-5" />
                <AlertDescription className="ml-2">
                  <strong>Error:</strong> {result.error}
                </AlertDescription>
              </Alert>
            )}
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}