import React from "react";

export default function MainReadme() {
  return (
    <div className="prose prose-slate max-w-none">
      <div className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white p-8 rounded-lg mb-8">
        <h1 className="text-4xl font-bold text-white mb-2">🚕 JoltCab</h1>
        <p className="text-xl text-white/90">Revolutionary Ride-Hailing Platform</p>
        <p className="text-white/80 mt-2">Built on Base44 • Production Ready • Scalable</p>
      </div>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <p className="font-semibold text-blue-900">📖 Complete Documentation System</p>
        <p className="text-blue-800 text-sm">Navigate to <code>Dashboard → Documentation</code> to access all guides.</p>
      </div>

      <h2>🎯 What is JoltCab?</h2>
      <p>
        JoltCab is a complete ride-hailing platform where passengers can negotiate their own fares with drivers. 
        Built on the Base44 platform, it provides a full-stack solution with:
      </p>

      <ul>
        <li><strong>5 User Roles:</strong> Passengers, Drivers, Corporate, Hotels, Dispatchers</li>
        <li><strong>Real-Time Tracking:</strong> Live GPS tracking with route optimization</li>
        <li><strong>Smart Pricing:</strong> AI-powered fare calculation with surge pricing</li>
        <li><strong>Payments:</strong> Stripe integration + Digital Wallet</li>
        <li><strong>Multi-Language:</strong> English, Spanish, Arabic (RTL support)</li>
        <li><strong>Admin Panel:</strong> Complete management dashboard</li>
        <li><strong>CMS:</strong> Built-in blog, events, and custom pages</li>
      </ul>

      <h2>✨ Key Features</h2>

      <div className="grid md:grid-cols-2 gap-4 my-6">
        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-lg font-bold mb-2">👥 For Passengers</h3>
          <ul className="text-sm space-y-1">
            <li>✅ Instant ride booking</li>
            <li>✅ Price negotiation</li>
            <li>✅ Real-time tracking</li>
            <li>✅ Multiple payment methods</li>
            <li>✅ Rating & reviews</li>
            <li>✅ Ride history</li>
          </ul>
        </div>

        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-lg font-bold mb-2">🚗 For Drivers</h3>
          <ul className="text-sm space-y-1">
            <li>✅ AI document verification</li>
            <li>✅ Flexible schedule</li>
            <li>✅ 85% commission rate</li>
            <li>✅ Weekly payouts</li>
            <li>✅ Live navigation</li>
            <li>✅ Earnings dashboard</li>
          </ul>
        </div>

        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-lg font-bold mb-2">🏢 For Business</h3>
          <ul className="text-sm space-y-1">
            <li>✅ Corporate accounts</li>
            <li>✅ Hotel integrations</li>
            <li>✅ Dispatcher network</li>
            <li>✅ Bulk booking</li>
            <li>✅ Custom reporting</li>
            <li>✅ API access</li>
          </ul>
        </div>

        <div className="bg-white p-4 rounded-lg border shadow-sm">
          <h3 className="text-lg font-bold mb-2">⚙️ Admin Features</h3>
          <ul className="text-sm space-y-1">
            <li>✅ User management</li>
            <li>✅ Live map view</li>
            <li>✅ Financial reports</li>
            <li>✅ Promo codes</li>
            <li>✅ Dynamic pricing</li>
            <li>✅ Multi-city support</li>
          </ul>
        </div>
      </div>

      <h2>🏗️ Architecture</h2>

      <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
{`JoltCab Platform
├── Frontend (React + Base44)
│   ├── Pages (User, Driver, Admin, etc.)
│   ├── Components (Reusable UI)
│   └── i18n (Multi-language support)
│
├── Backend (Base44 Functions - Deno)
│   ├── Authentication
│   ├── Ride Management
│   ├── Payment Processing
│   ├── Notifications
│   ├── AI Services
│   └── Integrations
│
├── Database (Base44 Entities + RLS)
│   ├── Users & Profiles
│   ├── Rides & Locations
│   ├── Payments & Wallets
│   ├── Reviews & Ratings
│   └── System Config
│
└── Integrations
    ├── Stripe (Payments)
    ├── Twilio (SMS)
    ├── Google Maps (Navigation)
    ├── OpenAI (AI Features)
    └── Firebase (Push Notifications)`}
      </pre>

      <h2>📊 System Requirements</h2>

      <table className="min-w-full border">
        <thead className="bg-gray-100">
          <tr>
            <th className="border p-2 text-left">Component</th>
            <th className="border p-2 text-left">Requirement</th>
            <th className="border p-2 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border p-2">Base44 Account</td>
            <td className="border p-2">Active subscription</td>
            <td className="border p-2">✅ Ready</td>
          </tr>
          <tr>
            <td className="border p-2">Stripe Account</td>
            <td className="border p-2">Live API keys</td>
            <td className="border p-2">⚠️ Setup needed</td>
          </tr>
          <tr>
            <td className="border p-2">Google Maps API</td>
            <td className="border p-2">API key with billing</td>
            <td className="border p-2">⚠️ Setup needed</td>
          </tr>
          <tr>
            <td className="border p-2">Twilio (Optional)</td>
            <td className="border p-2">Account SID + Auth Token</td>
            <td className="border p-2">🔵 Optional</td>
          </tr>
          <tr>
            <td className="border p-2">Domain Name</td>
            <td className="border p-2">Custom domain</td>
            <td className="border p-2">🔵 Optional</td>
          </tr>
        </tbody>
      </table>

      <h2>🚀 Quick Start</h2>

      <div className="bg-green-50 border-l-4 border-green-500 p-4 my-4">
        <p className="font-semibold text-green-900">✅ Your app is already deployed on Base44!</p>
        <p className="text-green-800 text-sm">Follow the configuration steps below to go live.</p>
      </div>

      <h3>Step 1: Configure Environment Variables</h3>
      <pre className="bg-gray-900 text-green-400 p-4 rounded-lg">
{`# Go to Base44 Dashboard → Settings → Environment Variables

# Required
STRIPE_SECRET_KEY=sk_live_...
GOOGLE_MAPS_API_KEY=AIza...
OPENAI_API_KEY=sk-...

# Optional
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1...`}
      </pre>

      <h3>Step 2: Seed System Configuration</h3>
      <pre className="bg-gray-900 text-green-400 p-4 rounded-lg">
{`# From Admin Panel → Settings → System Setup
# Or call functions directly:

POST /functions/seedSystemConfig
POST /functions/seedEmailTemplates
POST /functions/seedSMSTemplates

# This creates all necessary system settings`}
      </pre>

      <h3>Step 3: Create Test Data (Development Only)</h3>
      <pre className="bg-gray-900 text-green-400 p-4 rounded-lg">
{`POST /functions/seedCompleteTestData
{
  "environment": "development"
}

# Creates:
# - 20 passengers
# - 15 drivers
# - 100+ test trips
# - Sample data for all features`}
      </pre>

      <h3>Step 4: Configure Your First City</h3>
      <ol>
        <li>Go to <strong>Admin Panel → Cities</strong></li>
        <li>Create your first city (e.g., Atlanta)</li>
        <li>Set city boundaries or radius</li>
        <li>Configure pricing for each service type</li>
      </ol>

      <h3>Step 5: Approve First Driver</h3>
      <ol>
        <li>Driver registers via <code>/pages/DriverRegister</code></li>
        <li>Uploads documents</li>
        <li>Admin reviews in <strong>Admin Panel → Drivers → Pending</strong></li>
        <li>Approve or reject</li>
      </ol>

      <h3>Step 6: Test Complete Flow</h3>
      <ol>
        <li>Passenger books ride</li>
        <li>Driver receives notification</li>
        <li>Driver accepts</li>
        <li>Real-time tracking works</li>
        <li>Trip completes</li>
        <li>Payment processes</li>
        <li>Both parties can rate</li>
      </ol>

      <h2>📱 User Flows</h2>

      <h3>Passenger Flow</h3>
      <pre className="bg-blue-50 p-4 rounded-lg border">
{`1. Register → Email verification
2. Set pickup & dropoff
3. Choose service type
4. See estimated fare
5. Make offer
6. Wait for driver acceptance
7. Track driver in real-time
8. Complete trip
9. Rate driver
10. Pay via card/wallet`}
      </pre>

      <h3>Driver Flow</h3>
      <pre className="bg-green-50 p-4 rounded-lg border">
{`1. Register → Upload documents
2. AI verification + Background check
3. Admin approval
4. Go online
5. Receive ride requests
6. Accept/Reject/Counter-offer
7. Navigate to pickup
8. Start trip
9. Navigate to dropoff
10. Complete & get paid
11. Rate passenger`}
      </pre>

      <h2>🔐 Security</h2>

      <ul>
        <li><strong>Row-Level Security (RLS):</strong> All entities protected</li>
        <li><strong>Role-Based Access:</strong> 5 distinct user roles</li>
        <li><strong>API Authentication:</strong> Base44 handles auth tokens</li>
        <li><strong>Encrypted Secrets:</strong> All API keys encrypted</li>
        <li><strong>HTTPS Only:</strong> SSL by default</li>
        <li><strong>Input Validation:</strong> All user inputs validated</li>
      </ul>

      <h2>📈 Scalability</h2>

      <p>Built on Base44, JoltCab automatically scales:</p>

      <ul>
        <li><strong>Database:</strong> PostgreSQL with automatic backups</li>
        <li><strong>Functions:</strong> Serverless Deno Deploy (scales to zero)</li>
        <li><strong>File Storage:</strong> Supabase Storage (CDN-backed)</li>
        <li><strong>Real-time:</strong> WebSocket connections auto-scale</li>
      </ul>

      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 my-6">
        <p className="font-semibold text-yellow-900">💡 Performance Tips</p>
        <ul className="text-yellow-800 text-sm mt-2">
          <li>Enable caching for static content</li>
          <li>Use CDN for images and assets</li>
          <li>Monitor function execution time</li>
          <li>Optimize database queries with indexes</li>
          <li>Use pagination for large lists</li>
        </ul>
      </div>

      <h2>🛠️ Maintenance</h2>

      <h3>Daily Tasks</h3>
      <ul>
        <li>Monitor active rides</li>
        <li>Review driver applications</li>
        <li>Check error logs</li>
        <li>Respond to support tickets</li>
      </ul>

      <h3>Weekly Tasks</h3>
      <ul>
        <li>Process driver payouts</li>
        <li>Review analytics</li>
        <li>Update promo codes</li>
        <li>Check system health</li>
      </ul>

      <h3>Monthly Tasks</h3>
      <ul>
        <li>Generate financial reports</li>
        <li>Review and optimize pricing</li>
        <li>Update content (blog/events)</li>
        <li>Plan feature improvements</li>
      </ul>

      <h2>🐛 Troubleshooting</h2>

      <h3>Common Issues</h3>

      <div className="space-y-4 my-4">
        <details className="bg-gray-50 p-4 rounded-lg">
          <summary className="font-semibold cursor-pointer">❌ Rides not being created</summary>
          <div className="mt-2 text-sm">
            <p><strong>Check:</strong></p>
            <ul>
              <li>User is authenticated</li>
              <li>Pickup/dropoff locations are valid</li>
              <li>Service type exists and is active</li>
              <li>City configuration is correct</li>
            </ul>
          </div>
        </details>

        <details className="bg-gray-50 p-4 rounded-lg">
          <summary className="font-semibold cursor-pointer">❌ Payments failing</summary>
          <div className="mt-2 text-sm">
            <p><strong>Check:</strong></p>
            <ul>
              <li>Stripe API keys are correct (live vs test)</li>
              <li>Stripe webhook is configured</li>
              <li>Card details are valid</li>
              <li>Wallet has sufficient balance</li>
            </ul>
          </div>
        </details>

        <details className="bg-gray-50 p-4 rounded-lg">
          <summary className="font-semibold cursor-pointer">❌ Notifications not sending</summary>
          <div className="mt-2 text-sm">
            <p><strong>Check:</strong></p>
            <ul>
              <li>Email settings are configured</li>
              <li>SMTP credentials are correct</li>
              <li>User has notifications enabled</li>
              <li>Email templates exist</li>
            </ul>
          </div>
        </details>

        <details className="bg-gray-50 p-4 rounded-lg">
          <summary className="font-semibold cursor-pointer">❌ Map not loading</summary>
          <div className="mt-2 text-sm">
            <p><strong>Check:</strong></p>
            <ul>
              <li>Google Maps API key is valid</li>
              <li>Billing is enabled on Google Cloud</li>
              <li>API key has correct permissions</li>
              <li>Check browser console for errors</li>
            </ul>
          </div>
        </details>
      </div>

      <h2>📞 Support</h2>

      <div className="grid md:grid-cols-2 gap-4 my-6">
        <div className="bg-white p-4 rounded-lg border">
          <h3 className="font-bold mb-2">📖 Documentation</h3>
          <p className="text-sm">Admin Panel → Documentation</p>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <h3 className="font-bold mb-2">🐛 Report Issues</h3>
          <p className="text-sm">Admin Panel → Support</p>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <h3 className="font-bold mb-2">💬 Base44 Support</h3>
          <p className="text-sm">support@base44.com</p>
        </div>

        <div className="bg-white p-4 rounded-lg border">
          <h3 className="font-bold mb-2">📚 Base44 Docs</h3>
          <p className="text-sm">docs.base44.com</p>
        </div>
      </div>

      <h2>📄 License</h2>
      <p>
        This project is built on Base44 platform. Check your Base44 subscription terms for licensing details.
      </p>

      <div className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] text-white p-6 rounded-lg mt-8">
        <h3 className="text-2xl font-bold text-white mb-2">🎉 Ready to Launch!</h3>
        <p className="text-white/90">
          Your JoltCab platform is production-ready. Follow the deployment checklist 
          in the admin panel to go live.
        </p>
      </div>
    </div>
  );
}