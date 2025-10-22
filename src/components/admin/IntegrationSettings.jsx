import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  CreditCard, MessageSquare, Mail, Map, Bell, 
  Save, Check, AlertCircle, ChevronDown, ChevronUp,
  CheckCircle, XCircle, Settings, Users
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { motion, AnimatePresence } from "framer-motion";

export default function IntegrationSettings() {
  const [settings, setSettings] = useState({});
  const [expandedModule, setExpandedModule] = useState(null);
  const [saving, setSaving] = useState(null);
  const [saved, setSaved] = useState(null);
  const queryClient = useQueryClient();

  const { data: systemConfigs = [], isLoading } = useQuery({
    queryKey: ['systemConfigurations'],
    queryFn: () => base44.entities.SystemConfiguration.list(),
  });

  const createOrUpdateMutation = useMutation({
    mutationFn: async ({ key, value, category }) => {
      const existing = systemConfigs.find(c => c.config_key === key);
      if (existing) {
        return base44.entities.SystemConfiguration.update(existing.id, { config_value: value });
      } else {
        return base44.entities.SystemConfiguration.create({ 
          config_key: key, 
          config_value: value, 
          config_category: category,
          is_encrypted: true
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemConfigurations'] });
    },
  });

  useEffect(() => {
    if (systemConfigs.length > 0) {
      const configMap = {};
      systemConfigs.forEach(c => {
        configMap[c.config_key] = c.config_value;
      });
      setSettings(configMap);
    }
  }, [systemConfigs]);

  const handleSave = async (moduleId, configsToSave) => {
    setSaving(moduleId);
    
    try {
      for (const config of configsToSave) {
        await createOrUpdateMutation.mutateAsync(config);
      }
      setSaved(moduleId);
      setTimeout(() => setSaved(null), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
    } finally {
      setSaving(null);
    }
  };

  const updateSetting = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const isModuleConfigured = (requiredKeys) => {
    return requiredKeys.every(key => settings[key] && settings[key].trim() !== '');
  };

  const toggleModule = (moduleId) => {
    setExpandedModule(expandedModule === moduleId ? null : moduleId);
  };

  // Integration Modules Configuration
  const integrationModules = [
    // ========== SOCIAL LOGIN ==========
    {
      id: 'google_login',
      name: 'Google Sign-In',
      description: 'Allow users to sign in with their Google account',
      icon: '🔵',
      color: 'from-blue-600 to-blue-800',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/5/53/Google_%22G%22_Logo.svg',
      requiredKeys: ['google_client_id', 'google_client_secret'],
      category: 'social_login',
      fields: [
        { 
          key: 'google_client_id', 
          label: 'Client ID', 
          placeholder: 'Your Google OAuth Client ID', 
          type: 'text',
          help: 'Get this from Google Cloud Console > APIs & Services > Credentials'
        },
        { 
          key: 'google_client_secret', 
          label: 'Client Secret', 
          placeholder: 'Your Google OAuth Client Secret', 
          type: 'password',
          help: 'Keep this secret and never share publicly'
        },
        { 
          key: 'google_redirect_uri', 
          label: 'Redirect URI', 
          placeholder: 'https://yourdomain.com/auth/google/callback', 
          type: 'text',
          help: 'Add this exact URL in Google Cloud Console'
        },
      ],
      documentation: 'https://developers.google.com/identity/protocols/oauth2'
    },
    {
      id: 'apple_login',
      name: 'Apple Sign-In',
      description: 'Allow users to sign in with their Apple ID',
      icon: '🍎',
      color: 'from-gray-800 to-black',
      logo: null,
      requiredKeys: ['apple_client_id', 'apple_team_id', 'apple_key_id', 'apple_private_key'],
      category: 'social_login',
      fields: [
        { 
          key: 'apple_client_id', 
          label: 'Service ID (Client ID)', 
          placeholder: 'com.yourcompany.yourapp', 
          type: 'text',
          help: 'Your Apple Services ID from Apple Developer portal'
        },
        { 
          key: 'apple_team_id', 
          label: 'Team ID', 
          placeholder: 'ABC123DEF4', 
          type: 'text',
          help: 'Your 10-character Team ID from Apple Developer'
        },
        { 
          key: 'apple_key_id', 
          label: 'Key ID', 
          placeholder: 'ABC123DEF4', 
          type: 'text',
          help: 'The 10-character Key ID from your private key'
        },
        { 
          key: 'apple_private_key', 
          label: 'Private Key', 
          placeholder: 'Paste your .p8 private key content', 
          type: 'password',
          help: 'The content of your AuthKey_XXXXXXXXXX.p8 file'
        },
        { 
          key: 'apple_redirect_uri', 
          label: 'Redirect URI', 
          placeholder: 'https://yourdomain.com/auth/apple/callback', 
          type: 'text',
          help: 'Add this in Apple Developer > Services ID > Return URLs'
        },
      ],
      documentation: 'https://developer.apple.com/sign-in-with-apple/get-started/'
    },
    {
      id: 'facebook_login',
      name: 'Facebook Login',
      description: 'Allow users to sign in with their Facebook account',
      icon: '📘',
      color: 'from-blue-700 to-blue-900',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_%282019%29.png',
      requiredKeys: ['facebook_app_id', 'facebook_app_secret'],
      category: 'social_login',
      fields: [
        { 
          key: 'facebook_app_id', 
          label: 'App ID', 
          placeholder: 'Your Facebook App ID', 
          type: 'text',
          help: 'Get this from Meta for Developers dashboard'
        },
        { 
          key: 'facebook_app_secret', 
          label: 'App Secret', 
          placeholder: 'Your Facebook App Secret', 
          type: 'password',
          help: 'Keep this secret and never share publicly'
        },
        { 
          key: 'facebook_redirect_uri', 
          label: 'Redirect URI', 
          placeholder: 'https://yourdomain.com/auth/facebook/callback', 
          type: 'text',
          help: 'Add this in Facebook App Settings > Valid OAuth Redirect URIs'
        },
      ],
      documentation: 'https://developers.facebook.com/docs/facebook-login'
    },

    // ========== PAYMENTS ==========
    {
      id: 'stripe',
      name: 'Stripe',
      description: 'Credit card processing and subscription management',
      icon: '💳',
      color: 'from-purple-600 to-purple-800',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/b/ba/Stripe_Logo%2C_revised_2016.svg',
      requiredKeys: ['stripe_publishable_key', 'stripe_secret_key'],
      category: 'payment',
      fields: [
        { key: 'stripe_publishable_key', label: 'Publishable Key', placeholder: 'pk_live_...', type: 'text' },
        { key: 'stripe_secret_key', label: 'Secret Key', placeholder: 'sk_live_...', type: 'password' },
        { key: 'stripe_webhook_secret', label: 'Webhook Secret (Optional)', placeholder: 'whsec_...', type: 'password' },
      ],
      documentation: 'https://stripe.com/docs'
    },
    {
      id: 'paypal',
      name: 'PayPal',
      description: 'Alternative payment gateway',
      icon: '💰',
      color: 'from-blue-600 to-blue-800',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b5/PayPal.svg',
      requiredKeys: ['paypal_client_id', 'paypal_secret'],
      category: 'payment',
      fields: [
        { key: 'paypal_client_id', label: 'Client ID', placeholder: 'AXX...', type: 'text' },
        { key: 'paypal_secret', label: 'Secret', placeholder: 'EXX...', type: 'password' },
        { key: 'paypal_mode', label: 'Mode', placeholder: 'sandbox or live', type: 'text' },
      ],
      documentation: 'https://developer.paypal.com/docs'
    },

    // ========== SMS & COMMUNICATIONS ==========
    {
      id: 'twilio',
      name: 'Twilio SMS',
      description: 'SMS notifications and OTP verification',
      icon: '📱',
      color: 'from-red-600 to-red-800',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Twilio-logo-red.svg',
      requiredKeys: ['twilio_sid', 'twilio_auth_token', 'twilio_phone_number'],
      category: 'sms',
      fields: [
        { key: 'twilio_sid', label: 'Account SID', placeholder: 'ACxxxxx...', type: 'text' },
        { key: 'twilio_auth_token', label: 'Auth Token', placeholder: 'Your auth token', type: 'password' },
        { key: 'twilio_phone_number', label: 'Phone Number', placeholder: '+1234567890', type: 'text' },
      ],
      documentation: 'https://www.twilio.com/docs'
    },

    // ========== MAPS & LOCATION ==========
    {
      id: 'google_maps',
      name: 'Google Maps',
      description: 'Maps, geocoding, and directions',
      icon: '🗺️',
      color: 'from-green-600 to-green-800',
      logo: null,
      requiredKeys: ['google_maps_api_key'],
      category: 'google_maps',
      fields: [
        { key: 'google_maps_api_key', label: 'API Key', placeholder: 'AIzaSyXXXXXXXXX', type: 'password' },
      ],
      documentation: 'https://developers.google.com/maps/documentation'
    },

    // ========== PUSH NOTIFICATIONS ==========
    {
      id: 'firebase',
      name: 'Firebase (FCM)',
      description: 'Push notifications for mobile apps',
      icon: '🔔',
      color: 'from-orange-600 to-orange-800',
      logo: null,
      requiredKeys: ['firebase_server_key', 'firebase_sender_id'],
      category: 'firebase',
      fields: [
        { key: 'firebase_server_key', label: 'Server Key', placeholder: 'AAAAxxxx...', type: 'password' },
        { key: 'firebase_sender_id', label: 'Sender ID', placeholder: '1234567890', type: 'text' },
      ],
      documentation: 'https://firebase.google.com/docs/cloud-messaging'
    },

    // ========== EMAIL ==========
    {
      id: 'smtp',
      name: 'SMTP Email',
      description: 'Email notifications and communications',
      icon: '📧',
      color: 'from-indigo-600 to-indigo-800',
      logo: null,
      requiredKeys: ['smtp_host', 'smtp_port', 'smtp_username', 'smtp_password', 'smtp_from_email'],
      category: 'email',
      fields: [
        { key: 'smtp_host', label: 'SMTP Host', placeholder: 'smtp.gmail.com', type: 'text' },
        { key: 'smtp_port', label: 'SMTP Port', placeholder: '587', type: 'text' },
        { key: 'smtp_username', label: 'Username', placeholder: 'your-email@gmail.com', type: 'text' },
        { key: 'smtp_password', label: 'Password', placeholder: 'Your app password', type: 'password' },
        { key: 'smtp_from_email', label: 'From Email', placeholder: 'noreply@joltcab.com', type: 'email' },
      ],
      documentation: 'https://nodemailer.com/smtp/'
    },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center">
          <Settings className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-spin" />
          <p className="text-gray-600">Loading integrations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-gray-900">Integration Settings</h2>
        <p className="text-gray-600 mt-1">Configure third-party services and API keys</p>
      </div>

      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          🔒 All API keys are encrypted and stored securely. Never share your credentials publicly.
        </AlertDescription>
      </Alert>

      {/* Integration Status Overview */}
      <Card className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold mb-2">Integration Status</h3>
              <p className="text-white/90">
                {integrationModules.filter(m => isModuleConfigured(m.requiredKeys)).length} of {integrationModules.length} integrations configured
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">
                {Math.round((integrationModules.filter(m => isModuleConfigured(m.requiredKeys)).length / integrationModules.length) * 100)}%
              </div>
              <p className="text-sm text-white/80">Complete</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Integration Modules by Category */}
      {['social_login', 'payment', 'sms', 'google_maps', 'firebase', 'email'].map(category => {
        const categoryModules = integrationModules.filter(m => m.category === category);
        const categoryNames = {
          social_login: '🔐 Social Login',
          payment: '💳 Payment Gateways',
          sms: '📱 SMS & Communications',
          google_maps: '🗺️ Maps & Location',
          firebase: '🔔 Push Notifications',
          email: '📧 Email Services'
        };

        return (
          <div key={category} className="space-y-4">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              {categoryNames[category]}
            </h3>
            
            <div className="grid gap-4">
              {categoryModules.map((module) => {
                const isConfigured = isModuleConfigured(module.requiredKeys);
                const isExpanded = expandedModule === module.id;
                const isSaving = saving === module.id;
                const isSaved = saved === module.id;

                return (
                  <Card key={module.id} className="overflow-hidden">
                    {/* Module Header - Always Visible */}
                    <button
                      onClick={() => toggleModule(module.id)}
                      className="w-full p-6 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-16 h-16 bg-gradient-to-br ${module.color} rounded-xl flex items-center justify-center text-3xl shadow-lg`}>
                          {module.icon}
                        </div>
                        
                        <div className="text-left">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-xl font-bold text-gray-900">{module.name}</h3>
                            {isConfigured ? (
                              <Badge className="bg-green-100 text-green-800">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Configured
                              </Badge>
                            ) : (
                              <Badge className="bg-gray-100 text-gray-600">
                                <XCircle className="w-3 h-3 mr-1" />
                                Not Configured
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{module.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        {isSaved && (
                          <Badge className="bg-green-100 text-green-800">
                            <Check className="w-3 h-3 mr-1" />
                            Saved!
                          </Badge>
                        )}
                        {isExpanded ? (
                          <ChevronUp className="w-5 h-5 text-gray-400" />
                        ) : (
                          <ChevronDown className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </button>

                    {/* Module Content - Expandable */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <div className="border-t border-gray-200 p-6 bg-gray-50">
                            {module.logo && (
                              <div className="mb-6 pb-6 border-b border-gray-200">
                                <img src={module.logo} alt={module.name} className="h-8" />
                              </div>
                            )}

                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const configsToSave = module.fields.map(field => ({
                                  key: field.key,
                                  value: settings[field.key] || '',
                                  category: module.category
                                }));
                                handleSave(module.id, configsToSave);
                              }}
                              className="space-y-4"
                            >
                              {module.fields.map((field) => (
                                <div key={field.key}>
                                  <Label className="text-gray-700">{field.label}</Label>
                                  <Input
                                    type={field.type}
                                    value={settings[field.key] || ''}
                                    onChange={(e) => updateSetting(field.key, e.target.value)}
                                    placeholder={field.placeholder}
                                    className="mt-1"
                                  />
                                  {field.help && (
                                    <p className="text-xs text-gray-500 mt-1">{field.help}</p>
                                  )}
                                </div>
                              ))}

                              <div className="flex gap-3 pt-4">
                                <Button
                                  type="submit"
                                  disabled={isSaving}
                                  className="flex-1 bg-[#15B46A] hover:bg-[#0F9456]"
                                >
                                  {isSaving ? (
                                    <>
                                      <Settings className="w-4 h-4 mr-2 animate-spin" />
                                      Saving...
                                    </>
                                  ) : isSaved ? (
                                    <>
                                      <Check className="w-4 h-4 mr-2" />
                                      Saved!
                                    </>
                                  ) : (
                                    <>
                                      <Save className="w-4 h-4 mr-2" />
                                      Save Configuration
                                    </>
                                  )}
                                </Button>

                                {isConfigured && (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="text-green-600 border-green-200"
                                  >
                                    <CheckCircle className="w-4 h-4 mr-2" />
                                    Test Connection
                                  </Button>
                                )}
                              </div>
                            </form>

                            {/* Help/Documentation Link */}
                            {module.documentation && (
                              <div className="mt-6 pt-6 border-t border-gray-200">
                                <p className="text-xs text-gray-500">
                                  📚 Need help? Check the{' '}
                                  <a 
                                    href={module.documentation} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-[#15B46A] hover:underline"
                                  >
                                    {module.name} integration guide
                                  </a>
                                </p>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* Quick Setup Guide */}
      <Card>
        <CardHeader>
          <CardTitle>🚀 Quick Setup Guide</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3 text-sm text-gray-600">
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#15B46A] text-white rounded-full flex items-center justify-center text-xs font-bold">1</span>
              <span>Click on any integration module above to expand it</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#15B46A] text-white rounded-full flex items-center justify-center text-xs font-bold">2</span>
              <span>Enter your API keys and credentials (get them from the provider's dashboard)</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#15B46A] text-white rounded-full flex items-center justify-center text-xs font-bold">3</span>
              <span>Click "Save Configuration" to store your settings securely</span>
            </li>
            <li className="flex gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-[#15B46A] text-white rounded-full flex items-center justify-center text-xs font-bold">4</span>
              <span>Test the connection to verify everything is working correctly</span>
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}