import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Code, Key, Globe, Mail, MessageSquare, Bell } from 'lucide-react';

export default function Documentation() {
  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">JoltCab Documentation</h1>
        <p className="text-gray-600">Complete guide for system configuration and development</p>
      </div>

      <Tabs defaultValue="secrets" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="secrets">
            <Key className="w-4 h-4 mr-2" />
            Environment Secrets
          </TabsTrigger>
          <TabsTrigger value="i18n">
            <Globe className="w-4 h-4 mr-2" />
            Translations (i18n)
          </TabsTrigger>
          <TabsTrigger value="apis">
            <Code className="w-4 h-4 mr-2" />
            API Reference
          </TabsTrigger>
        </TabsList>

        {/* ENVIRONMENT SECRETS */}
        <TabsContent value="secrets" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email / SMTP Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Required Secrets:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=notifications@joltcab.com
SMTP_PASSWORD=your_app_specific_password
SMTP_FROM_NAME=JoltCab`}
                </pre>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">How to get Gmail App Password:</h4>
                <ol className="list-decimal list-inside space-y-1 text-blue-800">
                  <li>Go to myaccount.google.com/apppasswords</li>
                  <li>Select "Mail" and device type</li>
                  <li>Generate password</li>
                  <li>Use that password (not your regular Gmail password)</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5" />
                Twilio (SMS) Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Required Secrets:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+1234567890`}
                </pre>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-2">How to get Twilio credentials:</h4>
                <ol className="list-decimal list-inside space-y-1 text-blue-800">
                  <li>Sign up at twilio.com</li>
                  <li>Go to Console Dashboard</li>
                  <li>Copy Account SID and Auth Token</li>
                  <li>Buy a phone number for SMS</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stripe (Payments) Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Required Secrets:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`# Test Mode (Development)
STRIPE_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxx

# Live Mode (Production)
# STRIPE_SECRET_KEY=sk_live_xxxxxxxxxxxxxxxxxxxx
# STRIPE_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxxxxxxxxx
# STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxxxxxxxxx`}
                </pre>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Google Maps API Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Required Secrets:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`GOOGLE_MAPS_API_KEY=AIzaSyxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`}
                </pre>
              </div>
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-900 mb-2">⚠️ Enable these APIs:</h4>
                <ul className="list-disc list-inside space-y-1 text-yellow-800">
                  <li>Maps JavaScript API</li>
                  <li>Geocoding API</li>
                  <li>Directions API</li>
                  <li>Places API</li>
                  <li>Distance Matrix API</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* i18n DOCUMENTATION */}
        <TabsContent value="i18n" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Using Translations in Components</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Basic Usage:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`import { useTranslation } from '@/components/i18n/useTranslation';

function MyComponent() {
  const { t, language, changeLanguage } = useTranslation();
  
  return (
    <div>
      <h1>{t('app.name')}</h1>
      <Button>{t('button.login')}</Button>
      <p>{t('message.welcome')}</p>
    </div>
  );
}`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">With Variables:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`const { t } = useTranslation();

// Translation: "Welcome {{name}}!"
<p>{t('message.welcome', { name: user.name })}</p>
// Output: "Welcome John!"`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Change Language:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`const { language, changeLanguage } = useTranslation();

<select onChange={(e) => changeLanguage(e.target.value)} value={language}>
  <option value="en">English</option>
  <option value="es">Español</option>
</select>`}
                </pre>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Available Translation Keys</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded">
                  <h4 className="font-semibold mb-2">Buttons:</h4>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li>button.login</li>
                    <li>button.register</li>
                    <li>button.logout</li>
                    <li>button.save</li>
                    <li>button.cancel</li>
                  </ul>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <h4 className="font-semibold mb-2">Titles:</h4>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li>title.user</li>
                    <li>title.driver</li>
                    <li>title.trip</li>
                    <li>title.status</li>
                    <li>title.profile</li>
                  </ul>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <h4 className="font-semibold mb-2">Menu:</h4>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li>menu.dashboard</li>
                    <li>menu.requests</li>
                    <li>menu.providers</li>
                    <li>menu.users</li>
                    <li>menu.trips</li>
                  </ul>
                </div>
                <div className="bg-gray-50 p-4 rounded">
                  <h4 className="font-semibold mb-2">Messages:</h4>
                  <ul className="text-sm space-y-1 text-gray-700">
                    <li>success.login</li>
                    <li>error.invalid_credentials</li>
                    <li>error.trip_not_found</li>
                    <li>message.welcome</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API REFERENCE */}
        <TabsContent value="apis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Backend Functions API</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Error Handling:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`import { ErrorCodes, throwError } from '@/components/i18n/errors';

// Throw error
throwError(
  ErrorCodes.AUTH_EMAIL_NOT_REGISTERED,
  'Email not registered',
  404
);`}
                </pre>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Push Notifications:</h4>
                <pre className="bg-gray-900 text-white p-4 rounded overflow-x-auto text-sm">
{`import { PushEvents, getPushTemplate } from '@/components/i18n/pushNotifications';

const notification = getPushTemplate(
  PushEvents.TRIP_ACCEPTED,
  'es',
  {
    driver_name: 'Juan Pérez',
    eta: '5'
  }
);

// Send push notification
await sendPush(user.fcm_token, notification);`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}