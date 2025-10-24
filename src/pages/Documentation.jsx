import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import {
  FileText, Book, Zap, Globe, Users, Car, DollarSign,
  MessageCircle, Bell, Lock, Database, Cloud, Code,
  CheckCircle, AlertCircle, Info, ExternalLink
} from "lucide-react";
import { motion } from "framer-motion";

export default function Documentation() {
  const [selectedSection, setSelectedSection] = useState("overview");

  const sections = [
    { id: "overview", label: "Overview", icon: Book },
    { id: "architecture", label: "Architecture", icon: Database },
    { id: "entities", label: "Entities", icon: Database },
    { id: "functions", label: "Backend Functions", icon: Code },
    { id: "pages", label: "Pages & Components", icon: FileText },
    { id: "integrations", label: "Integrations", icon: Zap },
    { id: "deployment", label: "Deployment", icon: Cloud },
    { id: "api", label: "API Reference", icon: Code },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">JoltCab Documentation</h1>
          <p className="text-gray-600 mt-1">Complete guide to the JoltCab platform</p>
        </div>
        <Badge className="bg-[#15B46A] text-white">
          v1.0.0
        </Badge>
      </div>

      {/* Tabs */}
      <Tabs value={selectedSection} onValueChange={setSelectedSection}>
        <TabsList className="grid grid-cols-4 lg:grid-cols-8 gap-2">
          {sections.map(section => {
            const Icon = section.icon;
            return (
              <TabsTrigger key={section.id} value={section.id} className="flex items-center gap-2">
                <Icon className="w-4 h-4" />
                <span className="hidden lg:inline">{section.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* Overview */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Book className="w-6 h-6 text-[#15B46A]" />
                Platform Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <h2>Welcome to JoltCab</h2>
              <p>
                JoltCab is a modern ride-hailing platform built on <strong>Base44</strong>, 
                offering a complete solution for passengers, drivers, businesses, and dispatchers.
              </p>

              <h3>Key Features</h3>
              <ul>
                <li>🚖 <strong>Multiple User Types:</strong> Passengers, Drivers, Corporate, Hotels, Dispatchers, Partners</li>
                <li>💰 <strong>Flexible Pricing:</strong> Dynamic pricing, surge hours, zone pricing, car rentals</li>
                <li>🗺️ <strong>Advanced Maps:</strong> Real-time tracking, route optimization, zone management</li>
                <li>💳 <strong>Payments:</strong> Stripe integration, wallet system, commission management</li>
                <li>📱 <strong>Notifications:</strong> Email, SMS, push notifications</li>
                <li>🌍 <strong>Multi-country:</strong> Support for multiple countries, currencies, timezones</li>
                <li>🔐 <strong>Security:</strong> Role-based access control, document verification</li>
              </ul>

              <h3>Technology Stack</h3>
              <div className="grid grid-cols-2 gap-4 not-prose">
                <Card>
                  <CardContent className="pt-6">
                    <h4 className="font-semibold mb-2">Frontend</h4>
                    <ul className="text-sm space-y-1 text-gray-600">
                      <li>• React 18</li>
                      <li>• TanStack Query</li>
                      <li>• Tailwind CSS</li>
                      <li>• shadcn/ui</li>
                      <li>• Framer Motion</li>
                    </ul>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <h4 className="font-semibold mb-2">Backend</h4>
                    <ul className="text-sm space-y-1 text-gray-600">
                      <li>• Base44 (Serverless)</li>
                      <li>• Deno Deploy</li>
                      <li>• PostgreSQL</li>
                      <li>• Supabase</li>
                      <li>• Row Level Security</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900">Getting Started</p>
                    <p className="text-sm text-blue-800 mt-1">
                      Navigate through the tabs above to learn about each aspect of the platform.
                      Start with "Architecture" to understand the system structure.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Architecture */}
        <TabsContent value="architecture" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-6 h-6 text-[#15B46A]" />
                System Architecture
              </CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <h2>Architecture Overview</h2>
              
              <h3>1. Frontend Layer</h3>
              <ul>
                <li><strong>Pages:</strong> User-facing pages organized by role (User, Driver, Corporate, etc.)</li>
                <li><strong>Components:</strong> Reusable UI components (maps, forms, dialogs)</li>
                <li><strong>Layout:</strong> Responsive navigation and sidebar</li>
                <li><strong>State Management:</strong> TanStack Query for server state</li>
              </ul>

              <h3>2. Backend Layer (Serverless)</h3>
              <ul>
                <li><strong>Functions:</strong> Deno Deploy serverless functions</li>
                <li><strong>Base44 SDK:</strong> Pre-initialized client for entities and integrations</li>
                <li><strong>Row Level Security:</strong> Database-level access control</li>
              </ul>

              <h3>3. Data Layer</h3>
              <ul>
                <li><strong>PostgreSQL:</strong> Primary database via Supabase</li>
                <li><strong>Entities:</strong> JSON Schema-defined data models</li>
                <li><strong>Real-time:</strong> Supabase subscriptions for live updates</li>
              </ul>

              <h3>4. Integration Layer</h3>
              <ul>
                <li><strong>Stripe:</strong> Payment processing</li>
                <li><strong>Google Maps:</strong> Geocoding, routing, distance matrix</li>
                <li><strong>Twilio:</strong> SMS notifications</li>
                <li><strong>SendGrid/SMTP:</strong> Email notifications</li>
              </ul>

              <div className="bg-gray-100 p-6 rounded-lg mt-6">
                <pre className="text-xs overflow-x-auto">
{`┌─────────────────────────────────────────────┐
│           Frontend (React + Vite)           │
├─────────────────────────────────────────────┤
│  Pages  │  Components  │  Layout  │  i18n  │
└────────────────┬────────────────────────────┘
                 │
                 │ Base44 SDK
                 │
┌────────────────▼────────────────────────────┐
│         Backend (Deno Deploy)               │
├─────────────────────────────────────────────┤
│  Functions  │  Integrations  │  Auth       │
└────────────────┬────────────────────────────┘
                 │
                 │ SQL / RLS
                 │
┌────────────────▼────────────────────────────┐
│         Database (PostgreSQL)               │
├─────────────────────────────────────────────┤
│  Entities  │  Relations  │  Indexes        │
└─────────────────────────────────────────────┘`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Entities */}
        <TabsContent value="entities" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="w-6 h-6 text-[#15B46A]" />
                Entity Reference
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4">
                {/* User Management */}
                <Card className="border-l-4 border-l-blue-500">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      User Management
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><code className="bg-gray-100 px-2 py-1 rounded">User</code> - Base user entity (auto-created by Base44)</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">DriverProfile</code> - Driver-specific data</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">CorporateProfile</code> - Corporate account data</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">HotelProfile</code> - Hotel account data</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">DispatcherProfile</code> - Dispatcher data</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">PartnerProfile</code> - Fleet partner data</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">VerificationData</code> - User verification (email, phone, security questions)</div>
                  </CardContent>
                </Card>

                {/* Operations */}
                <Card className="border-l-4 border-l-green-500">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Car className="w-5 h-5" />
                      Operations
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Ride</code> - Trip requests and bookings</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">TripLocation</code> - Real-time driver tracking</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">ScheduledRide</code> - Future ride bookings</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">RideCancellation</code> - Cancellation tracking</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Review</code> - Ratings and reviews</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Vehicle</code> - Driver vehicles</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">VehicleDocument</code> - Vehicle documents (registration, insurance)</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Document</code> - User documents (license, ID)</div>
                  </CardContent>
                </Card>

                {/* Configuration */}
                <Card className="border-l-4 border-l-purple-500">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Globe className="w-5 h-5" />
                      Location & Pricing
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Country</code> - Countries with currency/timezone</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">City</code> - Cities with boundaries</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Zone</code> - Service zones (airport, downtown)</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">ServiceType</code> - Ride types (X, XL, Premium)</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">PriceConfiguration</code> - Pricing rules per city/service</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">ZonePrice</code> - Fixed zone-to-zone prices</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">CarRentalPackage</code> - Hourly/daily rental packages</div>
                  </CardContent>
                </Card>

                {/* Payments */}
                <Card className="border-l-4 border-l-yellow-500">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <DollarSign className="w-5 h-5" />
                      Payments & Finance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Wallet</code> - User wallet balances</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Transaction</code> - Payment transactions</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">PaymentMethod</code> - Saved payment methods</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">DriverEarning</code> - Driver earnings per trip</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">PromoCode</code> - Discount codes</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">PromoCodeUsage</code> - Promo code redemptions</div>
                  </CardContent>
                </Card>

                {/* Content */}
                <Card className="border-l-4 border-l-orange-500">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      Content & Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><code className="bg-gray-100 px-2 py-1 rounded">BlogPost</code> - Blog articles</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Event</code> - Events/promotions</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">CustomPage</code> - Custom pages (About, Terms, etc.)</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Category</code> - Content categories</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Tag</code> - Content tags</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Comment</code> - Blog comments</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">SupportTicket</code> - Support requests</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">ChatMessage</code> - AI chat messages</div>
                  </CardContent>
                </Card>

                {/* System */}
                <Card className="border-l-4 border-l-gray-500">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Bell className="w-5 h-5" />
                      System & Config
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div><code className="bg-gray-100 px-2 py-1 rounded">SystemConfiguration</code> - App-wide settings</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">Notification</code> - User notifications</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">NotificationSettings</code> - User notification preferences</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">EmailSettings</code> - SMTP configuration</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">EmailTemplate</code> - Email templates</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">SMSTemplate</code> - SMS templates</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">AppearanceSettings</code> - Theme/branding</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">AdminUser</code> - Admin users</div>
                    <div><code className="bg-gray-100 px-2 py-1 rounded">AdminImpersonation</code> - Admin user access</div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-green-50 border-l-4 border-green-500 p-4">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-green-900">All entities have built-in fields</p>
                    <p className="text-sm text-green-800 mt-1">
                      Every entity automatically includes: <code>id</code>, <code>created_date</code>, <code>updated_date</code>, <code>created_by</code>
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Functions */}
        <TabsContent value="functions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-6 h-6 text-[#15B46A]" />
                Backend Functions
              </CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <p>
                All backend logic runs as serverless Deno Deploy functions. 
                Functions are called from the frontend using <code>base44.functions.invoke()</code>.
              </p>

              <h3>Key Functions</h3>
              
              <h4>🚗 Trip Management</h4>
              <ul className="space-y-2">
                <li><code>calculateFare</code> - Complete fare calculation with surge, zones, promo codes</li>
                <li><code>calculateAdvancedFare</code> - Advanced pricing with traffic-aware routing</li>
                <li><code>calculateRoute</code> - Google Maps route calculation</li>
                <li><code>findNearbyDrivers</code> - Find available drivers near pickup</li>
                <li><code>assignDriver</code> - Auto-assign driver to ride</li>
                <li><code>trackDriverLocation</code> - Update driver location</li>
                <li><code>cancelRide</code> - Handle ride cancellations</li>
                <li><code>rateRide</code> - Submit ratings after trip</li>
              </ul>

              <h4>💰 Payments</h4>
              <ul className="space-y-2">
                <li><code>stripePaymentIntent</code> - Create Stripe payment</li>
                <li><code>stripeWebhook</code> - Handle Stripe webhooks</li>
                <li><code>stripeRefund</code> - Process refunds</li>
                <li><code>processPayment</code> - Generic payment processor</li>
                <li><code>walletTransfer</code> - Wallet-to-wallet transfers</li>
                <li><code>payoutDriver</code> - Pay driver earnings</li>
                <li><code>calculateEarnings</code> - Calculate driver earnings</li>
                <li><code>calculateDetailedEarnings</code> - Detailed earning breakdown</li>
              </ul>

              <h4>📍 Location & Maps</h4>
              <ul className="space-y-2">
                <li><code>geocodeAddress</code> - Address to coordinates</li>
                <li><code>detectZone</code> - Detect if location is in a zone</li>
                <li><code>calculateETA</code> - Estimated time of arrival</li>
              </ul>

              <h4>🔔 Notifications</h4>
              <ul className="space-y-2">
                <li><code>sendNotification</code> - Generic notification sender</li>
                <li><code>sendEmail</code> - Send email via SMTP</li>
                <li><code>sendSMS</code> - Send SMS via Twilio</li>
                <li><code>pushNotification</code> - Send push notification</li>
                <li><code>sendMassNotification</code> - Bulk notifications</li>
                <li><code>notifyAdmin</code> - Alert admins</li>
              </ul>

              <h4>🤖 AI Functions</h4>
              <ul className="space-y-2">
                <li><code>aiDynamicPricing</code> - AI-powered surge pricing</li>
                <li><code>aiDriverMatching</code> - Smart driver assignment</li>
                <li><code>aiSupportChatbot</code> - Customer support bot</li>
              </ul>

              <h4>📄 Document Verification</h4>
              <ul className="space-y-2">
                <li><code>uploadDocument</code> - Upload driver documents</li>
                <li><code>verifyDocumentAI</code> - AI document verification</li>
                <li><code>verifySelfieID</code> - Selfie verification</li>
                <li><code>backgroundCheck</code> - Background check integration</li>
              </ul>

              <h4>🔄 Scheduled Tasks (Cron)</h4>
              <ul className="space-y-2">
                <li><code>cronScheduledRides</code> - Process scheduled rides</li>
                <li><code>cronCleanupOldData</code> - Clean old data</li>
                <li><code>cronDailyReports</code> - Generate daily reports</li>
                <li><code>cronDocumentExpiry</code> - Check document expiry</li>
              </ul>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 not-prose">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900">Function Structure</p>
                    <p className="text-sm text-blue-800 mt-1">
                      All functions use <code>Deno.serve(async (req) =&gt; ...)</code> wrapper and 
                      return <code>Response.json()</code> objects.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pages */}
        <TabsContent value="pages" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-6 h-6 text-[#15B46A]" />
                Pages & Components
              </CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <h2>Page Structure</h2>
              
              <h3>👤 Passenger Pages</h3>
              <ul>
                <li><code>UserDashboard</code> - Main dashboard with booking</li>
                <li><code>RideHistory</code> - Past and upcoming rides</li>
                <li><code>RideDetail</code> - Single ride details</li>
                <li><code>TrackRide</code> - Live ride tracking</li>
                <li><code>Wallet</code> - Wallet and transactions</li>
                <li><code>PaymentMethods</code> - Manage payment methods</li>
                <li><code>Profile</code> - User profile settings</li>
              </ul>

              <h3>🚗 Driver Pages</h3>
              <ul>
                <li><code>DriverDashboard</code> - Driver main dashboard</li>
                <li><code>DriverEarnings</code> - Earnings and analytics</li>
                <li><code>DriverPayments</code> - Payment history and payouts</li>
                <li><code>VehicleManagement</code> - Manage vehicles</li>
                <li><code>VehicleDocuments</code> - Upload vehicle documents</li>
              </ul>

              <h3>🏢 Business Pages</h3>
              <ul>
                <li><code>CorporateDashboard</code> - Corporate dashboard</li>
                <li><code>HotelDashboard</code> - Hotel dashboard</li>
                <li><code>DispatcherDashboard</code> - Dispatcher dashboard</li>
                <li><code>PartnerDashboard</code> - Fleet partner dashboard</li>
                <li><code>PartnerProviders</code> - Manage drivers</li>
                <li><code>PartnerVehicles</code> - Fleet vehicles</li>
                <li><code>PartnerEarnings</code> - Fleet earnings</li>
              </ul>

              <h3>🔧 Admin Pages</h3>
              <ul>
                <li><code>AdminPanel</code> - Admin main dashboard</li>
                <li><code>ProviderManagement</code> - Manage drivers</li>
                <li><code>TripManagement</code> - Manage all trips</li>
                <li><code>AdminCountries</code> - Country configuration</li>
                <li><code>AdminCities</code> - City configuration</li>
                <li><code>AdminServiceTypes</code> - Service types</li>
                <li><code>AdminPricingConfiguration</code> - Pricing rules</li>
                <li><code>AdminZoneManagement</code> - Zone management</li>
                <li><code>AdminZonePricing</code> - Zone-to-zone prices</li>
                <li><code>AdminCarRentalPackages</code> - Rental packages</li>
                <li><code>AdminSettings</code> - System settings</li>
              </ul>

              <h3>🎨 Reusable Components</h3>
              <ul>
                <li><code>RideBookingDialog</code> - Ride booking form</li>
                <li><code>LiveTrackingMap</code> - Real-time map</li>
                <li><code>RatingDialog</code> - Rating form</li>
                <li><code>DocumentUploader</code> - Document upload</li>
                <li><code>NotificationCenter</code> - Notification bell</li>
                <li><code>AIChat</code> - Support chatbot</li>
                <li><code>MapWrapper</code> - Google/Mapbox wrapper</li>
              </ul>

              <div className="bg-purple-50 border-l-4 border-purple-500 p-4 not-prose">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-purple-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-purple-900">Component Best Practices</p>
                    <p className="text-sm text-purple-800 mt-1">
                      All components use shadcn/ui, Tailwind CSS, and Framer Motion for animations.
                      Keep components small (&lt;200 lines) and focused on a single responsibility.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integrations */}
        <TabsContent value="integrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-6 h-6 text-[#15B46A]" />
                External Integrations
              </CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <h2>Available Integrations</h2>

              <h3>💳 Stripe (Payments)</h3>
              <p><strong>Environment Variable:</strong> <code>STRIPE_SECRET_KEY</code></p>
              <ul>
                <li>Payment processing</li>
                <li>Refunds</li>
                <li>Webhooks</li>
                <li>Customer management</li>
              </ul>
              <p className="text-sm text-gray-600">
                Get your keys at: <a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener">Stripe Dashboard</a>
              </p>

              <h3>🗺️ Google Maps API</h3>
              <p><strong>Environment Variables:</strong></p>
              <ul>
                <li><code>GOOGLE_MAPS_API_KEY</code> - Main API key</li>
                <li><code>GOOGLE_MAPS_ROAD_API_KEY</code> - Roads API (optional)</li>
              </ul>
              <p><strong>Required APIs:</strong></p>
              <ul>
                <li>Maps JavaScript API</li>
                <li>Geocoding API</li>
                <li>Directions API</li>
                <li>Distance Matrix API</li>
                <li>Places API</li>
              </ul>

              <h3>📱 Twilio (SMS)</h3>
              <p><strong>Environment Variables:</strong></p>
              <ul>
                <li><code>TWILIO_ACCOUNT_SID</code></li>
                <li><code>TWILIO_AUTH_TOKEN</code></li>
                <li><code>TWILIO_PHONE_NUMBER</code></li>
              </ul>

              <h3>📧 Email (SMTP)</h3>
              <p><strong>Database Configuration:</strong> Stored in <code>EmailSettings</code> entity</p>
              <ul>
                <li>SMTP Host</li>
                <li>SMTP Port</li>
                <li>SMTP User</li>
                <li>SMTP Password (encrypted)</li>
              </ul>

              <h3>🤖 Base44 AI Integration</h3>
              <p>Built-in, no additional setup required:</p>
              <ul>
                <li><code>InvokeLLM</code> - LLM queries with internet context</li>
                <li><code>GenerateImage</code> - AI image generation</li>
                <li><code>ExtractDataFromUploadedFile</code> - Document data extraction</li>
              </ul>

              <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 not-prose">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-yellow-900">API Keys Security</p>
                    <p className="text-sm text-yellow-800 mt-1">
                      Never commit API keys to git. Always use environment variables or the dashboard settings.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Deployment */}
        <TabsContent value="deployment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="w-6 h-6 text-[#15B46A]" />
                Deployment Guide
              </CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <h2>Deployment Checklist</h2>

              <div className="not-prose space-y-4">
                <Card className="bg-green-50 border-green-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-green-900">1. Setup Base44 App</h4>
                        <p className="text-sm text-green-800 mt-1">
                          • Create app at base44.com<br />
                          • Configure domain (optional)<br />
                          • Set environment variables
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-blue-50 border-blue-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-blue-900">2. Configure Integrations</h4>
                        <p className="text-sm text-blue-800 mt-1">
                          • Add Stripe API key<br />
                          • Add Google Maps API key<br />
                          • Add Twilio credentials (optional)<br />
                          • Configure SMTP (optional)
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-purple-50 border-purple-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-purple-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-purple-900">3. Initialize Database</h4>
                        <p className="text-sm text-purple-800 mt-1">
                          • Run seed functions:<br />
                          &nbsp;&nbsp;- <code>seedSystemConfig</code><br />
                          &nbsp;&nbsp;- <code>seedEmailTemplates</code><br />
                          &nbsp;&nbsp;- <code>seedSMSTemplates</code><br />
                          • Create first admin user
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-orange-50 border-orange-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-orange-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-orange-900">4. Configure Locations</h4>
                        <p className="text-sm text-orange-800 mt-1">
                          • Create countries<br />
                          • Create cities with boundaries<br />
                          • Define service zones<br />
                          • Set up service types<br />
                          • Configure pricing
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-pink-50 border-pink-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-pink-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-pink-900">5. Test Everything</h4>
                        <p className="text-sm text-pink-800 mt-1">
                          • Use SystemTest page<br />
                          • Test passenger booking flow<br />
                          • Test driver registration<br />
                          • Test payment processing<br />
                          • Test notifications
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-50 border-gray-200">
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-gray-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-gray-900">6. Go Live! 🚀</h4>
                        <p className="text-sm text-gray-800 mt-1">
                          • Invite first drivers<br />
                          • Launch marketing campaign<br />
                          • Monitor system health<br />
                          • Collect user feedback
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 not-prose mt-6">
                <div className="flex items-start gap-3">
                  <Info className="w-5 h-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-blue-900">Need Help?</p>
                    <p className="text-sm text-blue-800 mt-1">
                      Check out the SystemTest page for automated testing and validation.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Reference */}
        <TabsContent value="api" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-6 h-6 text-[#15B46A]" />
                API Reference
              </CardTitle>
            </CardHeader>
            <CardContent className="prose max-w-none">
              <h2>Base44 SDK Usage</h2>

              <h3>Authentication</h3>
              <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
{`import { base44 } from '@/api/base44Client';

// Get current user
const user = await base44.auth.me();

// Check if authenticated
const isAuth = await base44.auth.isAuthenticated();

// Update current user
await base44.auth.updateMe({ city: 'New York' });

// Logout
base44.auth.logout();

// Redirect to login
base44.auth.redirectToLogin('/dashboard');`}
              </pre>

              <h3>Entities (CRUD)</h3>
              <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
{`// List all
const rides = await base44.entities.Ride.list();

// List with sorting/limit
const recentRides = await base44.entities.Ride.list('-created_date', 10);

// Filter
const activeRides = await base44.entities.Ride.filter({
  status: 'in_progress',
  driver_email: user.email
});

// Get by ID
const ride = await base44.entities.Ride.get(rideId);

// Create
const newRide = await base44.entities.Ride.create({
  passenger_email: user.email,
  pickup_location: 'JFK Airport',
  dropoff_location: 'Times Square',
  status: 'requested'
});

// Update
await base44.entities.Ride.update(rideId, {
  status: 'completed'
});

// Delete
await base44.entities.Ride.delete(rideId);

// Bulk create
await base44.entities.Ride.bulkCreate([
  { passenger_email: 'user1@example.com', ... },
  { passenger_email: 'user2@example.com', ... }
]);`}
              </pre>

              <h3>Functions</h3>
              <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
{`// Invoke backend function
const { data } = await base44.functions.invoke('calculateFare', {
  service_type_id: 'service-123',
  city_id: 'city-456',
  distance_km: 10,
  duration_minutes: 20
});

console.log(data.fare.total);`}
              </pre>

              <h3>Integrations</h3>
              <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
{`// Use built-in integrations
const { data } = await base44.integrations.Core.InvokeLLM({
  prompt: "Suggest a good route from A to B",
  add_context_from_internet: true,
  response_json_schema: {
    type: "object",
    properties: {
      route: { type: "string" },
      estimated_time: { type: "number" }
    }
  }
});`}
              </pre>

              <h3>React Query Integration</h3>
              <pre className="bg-gray-100 p-4 rounded-lg overflow-x-auto">
{`import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Fetch data
const { data: rides, isLoading } = useQuery({
  queryKey: ['rides'],
  queryFn: () => base44.entities.Ride.list()
});

// Mutation
const queryClient = useQueryClient();

const createRideMutation = useMutation({
  mutationFn: (rideData) => base44.entities.Ride.create(rideData),
  onSuccess: () => {
    queryClient.invalidateQueries(['rides']);
  }
});

// Use mutation
createRideMutation.mutate({ ... });`}
              </pre>

              <div className="bg-green-50 border-l-4 border-green-500 p-4 not-prose">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-green-900">TypeScript Support</p>
                    <p className="text-sm text-green-800 mt-1">
                      The Base44 SDK is fully typed. Your IDE will provide autocomplete for all entity methods.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}