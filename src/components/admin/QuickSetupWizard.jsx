import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { base44 } from "@/api/base44Client";
import { 
  CheckCircle, 
  Circle, 
  Loader2, 
  Rocket,
  MapPin,
  CreditCard,
  MessageSquare,
  Mail,
  Settings,
  AlertCircle
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function QuickSetupWizard() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [config, setConfig] = useState({
    // Google Maps
    google_maps_api_key: '',
    
    // Stripe
    stripe_secret_key: '',
    stripe_publishable_key: '',
    
    // Twilio
    twilio_account_sid: '',
    twilio_auth_token: '',
    twilio_phone_number: '',
    
    // Email (SMTP)
    smtp_host: '',
    smtp_port: '587',
    smtp_user: '',
    smtp_password: '',
    sender_email: '',
    sender_name: 'JoltCab',
  });

  const steps = [
    {
      id: 0,
      title: 'System Configuration',
      description: 'Initialize system defaults',
      icon: Settings,
      action: async () => {
        // Run seed functions
        await base44.functions.invoke('seedSystemConfig', {});
        await base44.functions.invoke('seedSMSTemplates', {});
      }
    },
    {
      id: 1,
      title: 'Google Maps',
      description: 'Navigation and routing',
      icon: MapPin,
      fields: [
        { key: 'google_maps_api_key', label: 'Google Maps API Key', type: 'password', required: true }
      ],
      action: async (data) => {
        // Save to SystemConfiguration
        await base44.entities.SystemConfiguration.create({
          config_key: 'google_maps_api_key',
          config_value: data.google_maps_api_key,
          config_category: 'maps',
          is_public: false
        });
      }
    },
    {
      id: 2,
      title: 'Stripe Payments',
      description: 'Process card payments',
      icon: CreditCard,
      fields: [
        { key: 'stripe_secret_key', label: 'Stripe Secret Key', type: 'password', required: true },
        { key: 'stripe_publishable_key', label: 'Stripe Publishable Key', type: 'text', required: true }
      ],
      action: async (data) => {
        await base44.entities.SystemConfiguration.create({
          config_key: 'stripe_secret_key',
          config_value: data.stripe_secret_key,
          config_category: 'payment',
          is_encrypted: true
        });
        await base44.entities.SystemConfiguration.create({
          config_key: 'stripe_publishable_key',
          config_value: data.stripe_publishable_key,
          config_category: 'payment',
          is_public: true
        });
      }
    },
    {
      id: 3,
      title: 'Twilio SMS',
      description: 'Send SMS notifications',
      icon: MessageSquare,
      fields: [
        { key: 'twilio_account_sid', label: 'Twilio Account SID', type: 'password', required: true },
        { key: 'twilio_auth_token', label: 'Twilio Auth Token', type: 'password', required: true },
        { key: 'twilio_phone_number', label: 'Twilio Phone Number', type: 'text', required: true, placeholder: '+1234567890' }
      ],
      action: async (data) => {
        await base44.entities.SystemConfiguration.create({
          config_key: 'twilio_account_sid',
          config_value: data.twilio_account_sid,
          config_category: 'sms',
          is_encrypted: true
        });
        await base44.entities.SystemConfiguration.create({
          config_key: 'twilio_auth_token',
          config_value: data.twilio_auth_token,
          config_category: 'sms',
          is_encrypted: true
        });
        await base44.entities.SystemConfiguration.create({
          config_key: 'twilio_phone_number',
          config_value: data.twilio_phone_number,
          config_category: 'sms'
        });
      }
    },
    {
      id: 4,
      title: 'Email Settings',
      description: 'Configure SMTP for emails',
      icon: Mail,
      fields: [
        { key: 'smtp_host', label: 'SMTP Host', type: 'text', required: true, placeholder: 'smtp.gmail.com' },
        { key: 'smtp_port', label: 'SMTP Port', type: 'number', required: true },
        { key: 'smtp_user', label: 'SMTP Username/Email', type: 'email', required: true },
        { key: 'smtp_password', label: 'SMTP Password', type: 'password', required: true },
        { key: 'sender_email', label: 'From Email', type: 'email', required: true },
        { key: 'sender_name', label: 'From Name', type: 'text', required: true }
      ],
      action: async (data) => {
        // Check if EmailSettings exists
        const existing = await base44.entities.EmailSettings.filter({ config_key: 'smtp' });
        
        const emailConfig = {
          config_key: 'smtp',
          smtp_host: data.smtp_host,
          smtp_port: parseInt(data.smtp_port),
          smtp_user: data.smtp_user,
          smtp_password_encrypted: data.smtp_password,
          sender_email: data.sender_email,
          sender_name: data.sender_name,
          use_ssl: data.smtp_port === '465',
          is_active: true
        };

        if (existing.length > 0) {
          await base44.entities.EmailSettings.update(existing[0].id, emailConfig);
        } else {
          await base44.entities.EmailSettings.create(emailConfig);
        }
      }
    }
  ];

  const currentStep = steps[step];

  const handleNext = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Execute step action
      if (currentStep.action) {
        await currentStep.action(config);
      }

      setSuccess(`✅ ${currentStep.title} configured successfully!`);
      
      // Move to next step after 1 second
      setTimeout(() => {
        if (step < steps.length - 1) {
          setStep(step + 1);
          setSuccess('');
        } else {
          setSuccess('🎉 Setup completed! Your app is ready to use.');
        }
        setLoading(false);
      }, 1000);

    } catch (err) {
      console.error('Setup error:', err);
      setError(err.message || 'Configuration failed. Please check your credentials.');
      setLoading(false);
    }
  };

  const handleSkip = () => {
    if (step < steps.length - 1) {
      setStep(step + 1);
    }
  };

  const isStepValid = () => {
    if (!currentStep.fields) return true;
    
    return currentStep.fields
      .filter(f => f.required)
      .every(f => config[f.key] && config[f.key].trim() !== '');
  };

  const StepIcon = currentStep.icon;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4 mb-4">
            <Rocket className="w-8 h-8 text-brand" />
            <div>
              <CardTitle className="text-2xl">Quick Setup Wizard</CardTitle>
              <CardDescription>
                Configure JoltCab in 5 easy steps
              </CardDescription>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-2 mt-6">
            {steps.map((s, idx) => (
              <React.Fragment key={s.id}>
                <div className={`
                  flex items-center justify-center w-8 h-8 rounded-full
                  ${idx < step ? 'bg-green-500 text-white' : 
                    idx === step ? 'bg-brand text-white' : 
                    'bg-muted text-muted-foreground'}
                `}>
                  {idx < step ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </div>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-1 ${idx < step ? 'bg-green-500' : 'bg-muted'}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-brand/10 rounded-lg flex items-center justify-center">
                <StepIcon className="w-6 h-6 text-brand" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-foreground">{currentStep.title}</h3>
                <p className="text-sm text-muted-foreground">{currentStep.description}</p>
              </div>
            </div>

            {/* Step Fields */}
            {currentStep.fields ? (
              <div className="space-y-4 mt-6">
                {currentStep.fields.map(field => (
                  <div key={field.key} className="space-y-2">
                    <Label>
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </Label>
                    <Input
                      type={field.type}
                      value={config[field.key]}
                      onChange={(e) => setConfig({...config, [field.key]: e.target.value})}
                      placeholder={field.placeholder}
                      required={field.required}
                    />
                  </div>
                ))}

                {/* Help Links */}
                {step === 1 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Get Google Maps API Key:</strong>
                      <ol className="ml-4 mt-2 text-sm space-y-1 list-decimal">
                        <li>Go to <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer" className="text-brand underline">Google Cloud Console</a></li>
                        <li>Enable: Maps JavaScript API, Directions API, Places API</li>
                        <li>Create credentials → API Key</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                )}

                {step === 2 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Get Stripe Keys:</strong>
                      <ol className="ml-4 mt-2 text-sm space-y-1 list-decimal">
                        <li>Go to <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer" className="text-brand underline">Stripe Dashboard</a></li>
                        <li>Copy your Secret key (sk_test_... or sk_live_...)</li>
                        <li>Copy your Publishable key (pk_test_... or pk_live_...)</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                )}

                {step === 3 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Get Twilio Credentials:</strong>
                      <ol className="ml-4 mt-2 text-sm space-y-1 list-decimal">
                        <li>Go to <a href="https://console.twilio.com/" target="_blank" rel="noopener noreferrer" className="text-brand underline">Twilio Console</a></li>
                        <li>Copy Account SID (starts with AC...)</li>
                        <li>Copy Auth Token</li>
                        <li>Get a phone number from Twilio</li>
                      </ol>
                    </AlertDescription>
                  </Alert>
                )}

                {step === 4 && (
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Gmail SMTP Settings:</strong>
                      <ul className="ml-4 mt-2 text-sm space-y-1 list-disc">
                        <li>Host: smtp.gmail.com</li>
                        <li>Port: 587 (TLS) or 465 (SSL)</li>
                        <li>Use an App Password (not your Gmail password)</li>
                        <li><a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="text-brand underline">Create App Password</a></li>
                      </ul>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ) : (
              <Alert className="bg-blue-50 border-blue-200">
                <Settings className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <AlertDescription className="text-blue-900">
                  This step will initialize default system configurations, email templates, and SMS templates.
                  Click "Next" to proceed.
                </AlertDescription>
              </Alert>
            )}
          </div>

          {/* Messages */}
          {error && (
            <Alert className="mb-4 bg-red-50 border-red-200">
              <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              <AlertDescription className="text-red-900">{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-4 bg-green-50 border-green-200">
              <CheckCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              <AlertDescription className="text-green-900">{success}</AlertDescription>
            </Alert>
          )}

          {/* Actions */}
          <div className="flex justify-between items-center">
            <Button
              variant="ghost"
              onClick={() => step > 0 && setStep(step - 1)}
              disabled={step === 0 || loading}
            >
              ← Back
            </Button>

            <div className="flex gap-2">
              {currentStep.fields && (
                <Button
                  variant="outline"
                  onClick={handleSkip}
                  disabled={loading || step === steps.length - 1}
                >
                  Skip for Now
                </Button>
              )}
              
              <Button
                onClick={handleNext}
                disabled={loading || !isStepValid()}
                className="bg-brand hover:bg-brand-dark"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Configuring...
                  </>
                ) : step === steps.length - 1 ? (
                  '🎉 Finish Setup'
                ) : (
                  'Next →'
                )}
              </Button>
            </div>
          </div>

          {/* Skip All */}
          {step === 0 && (
            <div className="mt-6 text-center">
              <Button
                variant="link"
                onClick={() => window.location.reload()}
                className="text-muted-foreground text-sm"
              >
                I'll configure this later
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}