import React from "react";

export default function DeploymentGuide() {
  return (
    <div className="prose prose-slate max-w-none">
      <h1>🚀 Deployment Guide</h1>

      <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-6">
        <p className="font-semibold text-blue-900">✅ Your app is already hosted on Base44!</p>
        <p className="text-blue-800 text-sm">
          This guide walks you through the final configuration steps to go live.
        </p>
      </div>

      <h2>📋 Pre-Deployment Checklist</h2>

      <div className="space-y-2 my-4">
        {[
          { task: "Create Stripe account and get live API keys", critical: true },
          { task: "Create Google Cloud account and enable Maps APIs", critical: true },
          { task: "Set up custom domain (optional)", critical: false },
          { task: "Configure email sending (SMTP or SendGrid)", critical: true },
          { task: "Create Twilio account for SMS (optional)", critical: false },
          { task: "Set up OpenAI API for AI features", critical: true },
          { task: "Create Firebase project for push notifications (optional)", critical: false },
          { task: "Prepare legal documents (Terms, Privacy Policy)", critical: true },
          { task: "Set up customer support system", critical: false },
          { task: "Plan marketing launch", critical: false }
        ].map((item, index) => (
          <div key={index} className="flex items-center gap-3 p-3 bg-card rounded-lg border">
            <input type="checkbox" className="w-5 h-5" />
            <span className={item.critical ? "font-semibold" : ""}>
              {item.task}
              {item.critical && <span className="text-red-600 dark:text-red-400 ml-2">*</span>}
            </span>
          </div>
        ))}
      </div>

      <h2>1️⃣ Set Environment Variables</h2>

      <div className="bg-gray-900 text-green-400 p-4 rounded-lg my-4 overflow-x-auto">
        <pre>{`# Access: Base44 Dashboard → Your App → Settings → Environment Variables

# ==========================================
# STRIPE PAYMENTS (REQUIRED)
# ==========================================
STRIPE_SECRET_KEY=sk_live_...
STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Get from: https://dashboard.stripe.com/apikeys
# ⚠️ Use LIVE keys for production, TEST keys for development

# ==========================================
# GOOGLE MAPS (REQUIRED)
# ==========================================
GOOGLE_MAPS_API_KEY=AIzaSy...

# Get from: https://console.cloud.google.com/apis/credentials
# Required APIs:
# - Maps JavaScript API
# - Places API
# - Directions API
# - Distance Matrix API
# - Geocoding API

# ⚠️ Enable billing and set API restrictions

# ==========================================
# OPENAI (REQUIRED for AI features)
# ==========================================
OPENAI_API_KEY=sk-...

# Get from: https://platform.openai.com/api-keys
# Used for:
# - Document verification
# - Dynamic pricing AI
# - Support chatbot

# ==========================================
# TWILIO SMS (OPTIONAL)
# ==========================================
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1...

# Get from: https://www.twilio.com/console
# Used for SMS notifications

# ==========================================
# EMAIL SENDING (REQUIRED)
# ==========================================

# Option 1: SMTP (Gmail, Office365, etc.)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SENDER_EMAIL=noreply@joltcab.net
SENDER_NAME=JoltCab

# Option 2: SendGrid
SENDGRID_API_KEY=SG...

# ==========================================
# FIREBASE (OPTIONAL - Push Notifications)
# ==========================================
FIREBASE_PROJECT_ID=joltcab-prod
FIREBASE_PRIVATE_KEY=...
FIREBASE_CLIENT_EMAIL=...

# Get from: Firebase Console → Project Settings → Service Accounts

# ==========================================
# BASE44 (AUTO-CONFIGURED)
# ==========================================
# These are automatically set by Base44:
# BASE44_APP_ID
# BASE44_SUPABASE_URL
# BASE44_SUPABASE_ANON_KEY`}</pre>
      </div>

      <h2>2️⃣ Configure Stripe Webhook</h2>

      <div className="bg-card p-4 rounded-lg border my-4">
        <h3 className="font-bold mb-2">Step 1: Get Webhook URL</h3>
        <p className="text-sm">Your webhook URL is:</p>
        <code className="bg-muted px-2 py-1 rounded text-sm">
          https://your-app.base44.app/functions/stripeWebhook
        </code>

        <h3 className="font-bold mt-4 mb-2">Step 2: Add in Stripe Dashboard</h3>
        <ol className="text-sm space-y-2">
          <li>1. Go to <a href="https://dashboard.stripe.com/webhooks" target="_blank" rel="noopener" className="text-blue-600 dark:text-blue-400">Stripe Webhooks</a></li>
          <li>2. Click "Add endpoint"</li>
          <li>3. Paste your webhook URL</li>
          <li>4. Select events to listen:
            <ul className="ml-4 mt-2">
              <li>✅ payment_intent.succeeded</li>
              <li>✅ payment_intent.payment_failed</li>
              <li>✅ charge.refunded</li>
              <li>✅ customer.subscription.updated</li>
            </ul>
          </li>
          <li>5. Copy the webhook secret</li>
          <li>6. Add as <code>STRIPE_WEBHOOK_SECRET</code> environment variable</li>
        </ol>
      </div>

      <h2>3️⃣ Seed System Configuration</h2>

      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 my-4">
        <p className="font-semibold text-yellow-900">⚠️ Run this once after environment variables are set</p>
      </div>

      <pre className="bg-gray-900 text-green-400 p-4 rounded-lg my-4">
{`# Method 1: Via Admin Panel
Admin Panel → Settings → System Setup → "Initialize System"

# Method 2: Via API calls
POST /functions/seedSystemConfig
POST /functions/seedEmailTemplates
POST /functions/seedSMSTemplates

# This creates:
# - Default system settings
# - Email templates
# - SMS templates
# - Notification preferences`}
      </pre>

      <h2>4️⃣ Create Your First Country & City</h2>

      <h3>A. Create Country</h3>
      <ol>
        <li>Go to <strong>Admin Panel → Countries → Add New</strong></li>
        <li>Fill in:
          <ul>
            <li>Name: "United States"</li>
            <li>Currency: "USD"</li>
            <li>Currency Sign: "$"</li>
            <li>Country Code: "+1"</li>
            <li>Business Status: ON</li>
          </ul>
        </li>
      </ol>

      <h3>B. Create City</h3>
      <ol>
        <li>Go to <strong>Admin Panel → Cities → Add New</strong></li>
        <li>Fill in:
          <ul>
            <li>Name: "Atlanta"</li>
            <li>Country: Select "United States"</li>
            <li>Latitude: 33.7490</li>
            <li>Longitude: -84.3880</li>
            <li>City Radius: 50 km</li>
            <li>Business Status: ON</li>
          </ul>
        </li>
      </ol>

      <h3>C. Configure Service Types</h3>
      <ol>
        <li>Go to <strong>Admin Panel → Service Types</strong></li>
        <li>Create service types:
          <ul>
            <li>JoltCab X (Economy)</li>
            <li>JoltCab XL (SUV)</li>
            <li>JoltCab Black (Premium)</li>
          </ul>
        </li>
      </ol>

      <h3>D. Configure Pricing</h3>
      <ol>
        <li>Go to <strong>Admin Panel → Manage City Service</strong></li>
        <li>For each Service Type + City combination, set:
          <ul>
            <li>Base Price: $6</li>
            <li>Price per km: $1.75</li>
            <li>Price per minute: $0.25</li>
            <li>Minimum Fare: $8</li>
            <li>Provider Profit: 85%</li>
          </ul>
        </li>
      </ol>

      <h2>5️⃣ Test the Complete Flow</h2>

      <div className="bg-green-50 border-l-4 border-green-500 p-4 my-4">
        <p className="font-semibold text-green-900">✅ Follow this exact sequence to verify everything works</p>
      </div>

      <h3>A. Register Test Driver</h3>
      <ol className="text-sm space-y-1">
        <li>1. Go to <code>/pages/DriverRegister</code></li>
        <li>2. Complete registration</li>
        <li>3. Upload documents</li>
        <li>4. Wait for AI verification</li>
        <li>5. Admin approves in Admin Panel → Drivers</li>
      </ol>

      <h3>B. Register Test Passenger</h3>
      <ol className="text-sm space-y-1">
        <li>1. Go to <code>/pages/PassengerAuth</code></li>
        <li>2. Sign up with email</li>
        <li>3. Verify email</li>
        <li>4. Add payment method (use Stripe test card: 4242 4242 4242 4242)</li>
      </ol>

      <h3>C. Book Test Ride</h3>
      <ol className="text-sm space-y-1">
        <li>1. Passenger clicks "Book Ride"</li>
        <li>2. Sets pickup and dropoff</li>
        <li>3. Chooses service type</li>
        <li>4. Makes price offer</li>
        <li>5. Driver receives notification</li>
        <li>6. Driver accepts</li>
        <li>7. Real-time tracking works</li>
        <li>8. Driver completes trip</li>
        <li>9. Payment processes</li>
        <li>10. Both rate each other</li>
      </ol>

      <div className="bg-blue-50 p-4 rounded-lg my-4">
        <p className="font-semibold text-blue-900">💡 Pro Tip</p>
        <p className="text-sm text-blue-800">
          Use two different browsers (or one incognito) to test driver and passenger simultaneously.
        </p>
      </div>

      <h2>6️⃣ Configure Custom Domain (Optional)</h2>

      <ol>
        <li>Purchase domain from registrar (Namecheap, GoDaddy, etc.)</li>
        <li>In Base44 Dashboard → Settings → Custom Domain</li>
        <li>Enter your domain: <code>joltcab.net</code></li>
        <li>Copy the provided DNS records</li>
        <li>Add DNS records in your registrar:
          <ul className="text-sm mt-2">
            <li>Type: CNAME</li>
            <li>Host: @ or www</li>
            <li>Value: [provided by Base44]</li>
          </ul>
        </li>
        <li>Wait 24-48 hours for DNS propagation</li>
        <li>Base44 automatically provisions SSL certificate</li>
      </ol>

      <h2>7️⃣ Launch Checklist</h2>

      <div className="space-y-2 my-4">
        {[
          "✅ All environment variables set",
          "✅ Stripe webhook configured",
          "✅ Country and city created",
          "✅ Service types configured",
          "✅ Pricing configured",
          "✅ Test ride completed successfully",
          "✅ Payments working",
          "✅ Notifications sending",
          "✅ Email templates customized",
          "✅ Terms & Privacy Policy pages created",
          "✅ Support contact information added",
          "✅ App appearance configured",
          "✅ Social media links added",
          "✅ First blog post published",
          "✅ Analytics tracking (Google Analytics) added"
        ].map((item, index) => (
          <div key={index} className="flex items-center gap-3 p-3 bg-card rounded-lg border">
            <input type="checkbox" className="w-5 h-5" />
            <span>{item}</span>
          </div>
        ))}
      </div>

      <h2>8️⃣ Post-Launch Monitoring</h2>

      <h3>Day 1-7</h3>
      <ul>
        <li>Monitor error logs hourly</li>
        <li>Watch for payment failures</li>
        <li>Track user registrations</li>
        <li>Review driver applications</li>
        <li>Respond to support tickets immediately</li>
      </ul>

      <h3>Week 2-4</h3>
      <ul>
        <li>Analyze user behavior</li>
        <li>Optimize pricing based on data</li>
        <li>Collect user feedback</li>
        <li>Plan feature improvements</li>
        <li>Marketing push</li>
      </ul>

      <h3>Month 2+</h3>
      <ul>
        <li>Expand to new cities</li>
        <li>Add new service types</li>
        <li>Implement advanced features</li>
        <li>Scale infrastructure</li>
      </ul>

      <h2>🆘 Emergency Contacts</h2>

      <div className="bg-red-50 border-l-4 border-red-500 p-4 my-4">
        <p className="font-semibold text-red-900">Critical Issues</p>
        <ul className="text-red-800 text-sm mt-2">
          <li><strong>Payment issues:</strong> Stripe Support (support@stripe.com)</li>
          <li><strong>Platform down:</strong> Base44 Support (support@base44.com)</li>
          <li><strong>Security breach:</strong> Immediately revoke API keys and contact Base44</li>
        </ul>
      </div>

      <h2>📈 Scaling Considerations</h2>

      <p>As you grow, consider:</p>

      <ul>
        <li><strong>10-100 rides/day:</strong> Current setup is perfect</li>
        <li><strong>100-1000 rides/day:</strong> Monitor database performance, consider caching</li>
        <li><strong>1000+ rides/day:</strong> Contact Base44 for enterprise plan</li>
      </ul>

      <div className="bg-gradient-to-r from-brand to-brand-dark text-white p-6 rounded-lg mt-8">
        <h3 className="text-2xl font-bold text-white mb-2">🎉 You're Ready to Launch!</h3>
        <p className="text-white/90">
          Follow this guide step-by-step and you'll have JoltCab live in less than a day.
        </p>
        <p className="text-white/90 mt-2">
          Good luck with your launch! 🚀
        </p>
      </div>
    </div>
  );
}