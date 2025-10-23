import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  CheckCircle, Server, Database, Cloud, Code, Shield,
  Rocket, Settings, Map, CreditCard, MessageSquare, Mail,
  Bell, Terminal, Book
} from "lucide-react";

export default function DeploymentGuide() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-12 px-4">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center">
          <Badge className="mb-4 bg-[#15B46A] text-white">Deployment Guide</Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            JoltCab Production Deployment
          </h1>
          <p className="text-xl text-gray-600">
            Complete guide to deploy your ride-hailing platform
          </p>
        </div>

        {/* Tech Stack */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5" />
              Technology Stack
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold text-lg mb-3">Frontend</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>✅ React Native (Mobile Apps)</li>
                  <li>✅ React.js (Web Dashboard)</li>
                  <li>✅ Kotlin (Android Native)</li>
                  <li>✅ Swift (iOS Native)</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-3">Backend</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>✅ Node.js + NestJS</li>
                  <li>✅ PostgreSQL (with PostGIS)</li>
                  <li>✅ Redis (Caching)</li>
                  <li>✅ RESTful APIs</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-lg mb-3">Services</h4>
                <ul className="space-y-2 text-sm text-gray-700">
                  <li>✅ Firebase (Real-time)</li>
                  <li>✅ Mapbox (Primary Maps)</li>
                  <li>✅ Stripe (Payments)</li>
                  <li>✅ Twilio (SMS)</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prerequisites */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Prerequisites
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Server className="h-4 w-4" />
              <AlertDescription>
                <strong>Server Requirements:</strong> Ubuntu 20.04+, 4GB RAM minimum, 50GB SSD
              </AlertDescription>
            </Alert>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Required Accounts</h4>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>☐ AWS/Google Cloud account</li>
                  <li>☐ Mapbox account</li>
                  <li>☐ Stripe account</li>
                  <li>☐ Firebase project</li>
                  <li>☐ Twilio account</li>
                  <li>☐ SendGrid account</li>
                  <li>☐ Domain name</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">Required Software</h4>
                <ul className="space-y-1 text-sm text-gray-700">
                  <li>☐ Node.js 18+</li>
                  <li>☐ PostgreSQL 14+</li>
                  <li>☐ Redis 6+</li>
                  <li>☐ Nginx</li>
                  <li>☐ PM2</li>
                  <li>☐ SSL Certificate</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Step-by-Step Guide */}
        <div className="space-y-6">
          {/* Step 1 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#15B46A] text-white rounded-full flex items-center justify-center font-bold">
                  1
                </div>
                Setup Cloud Infrastructure
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Cloud className="w-4 h-4" />
                  AWS/Google Cloud Setup
                </h4>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                  <pre>{`# Launch EC2 instance or Google Compute Engine
# Ubuntu 20.04 LTS, t3.medium or equivalent
# Configure security groups (ports 80, 443, 22)`}</pre>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Database className="w-4 h-4" />
                  Database Setup (PostgreSQL)
                </h4>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                  <pre>{`# Install PostgreSQL
sudo apt update
sudo apt install postgresql postgresql-contrib postgis

# Create database
sudo -u postgres psql
CREATE DATABASE joltcab;
CREATE USER joltcab_user WITH PASSWORD 'your_strong_password';
GRANT ALL PRIVILEGES ON DATABASE joltcab TO joltcab_user;

# Enable PostGIS extension
\\c joltcab
CREATE EXTENSION postgis;`}</pre>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Redis Setup</h4>
                <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                  <pre>{`# Install Redis
sudo apt install redis-server
sudo systemctl enable redis-server
sudo systemctl start redis-server`}</pre>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Step 2 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#15B46A] text-white rounded-full flex items-center justify-center font-bold">
                  2
                </div>
                Configure Third-Party Services
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Map className="w-4 h-4" />
                  Mapbox Setup (Primary)
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Sign up at <a href="https://account.mapbox.com" className="text-[#15B46A] hover:underline" target="_blank">mapbox.com</a></li>
                  <li>Create a new access token</li>
                  <li>Enable all scopes for your token</li>
                  <li>Add your domain to the URL restrictions</li>
                  <li>Save token in Admin Panel → Integration Settings</li>
                </ol>
                <Alert className="mt-3">
                  <AlertDescription>
                    💡 <strong>Cost Savings:</strong> Mapbox is ~60% cheaper than Google Maps and offers better customization
                  </AlertDescription>
                </Alert>
              </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Stripe Setup (Payments)
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Create account at <a href="https://dashboard.stripe.com/register" className="text-[#15B46A] hover:underline" target="_blank">stripe.com</a></li>
                  <li>Complete business verification</li>
                  <li>Get Publishable and Secret keys</li>
                  <li>Setup webhooks for your domain</li>
                  <li>Configure in Admin Panel</li>
                </ol>
              </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Bell className="w-4 h-4" />
                  Firebase Setup (Real-time + Push)
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Create project at <a href="https://console.firebase.google.com" className="text-[#15B46A] hover:underline" target="_blank">firebase.google.com</a></li>
                  <li>Enable Realtime Database</li>
                  <li>Enable Cloud Messaging</li>
                  <li>Download google-services.json (Android) and GoogleService-Info.plist (iOS)</li>
                  <li>Get API key, Project ID, and Sender ID</li>
                </ol>
              </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4" />
                  Twilio Setup (SMS)
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Sign up at <a href="https://www.twilio.com/try-twilio" className="text-[#15B46A] hover:underline" target="_blank">twilio.com</a></li>
                  <li>Verify your phone number</li>
                  <li>Buy a phone number</li>
                  <li>Get Account SID and Auth Token</li>
                  <li>Configure in Admin Panel</li>
                </ol>
              </div>

              <div>
                <h4 className="font-semibold mb-2 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  SendGrid Setup (Email)
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Create account at <a href="https://signup.sendgrid.com" className="text-[#15B46A] hover:underline" target="_blank">sendgrid.com</a></li>
                  <li>Verify your domain</li>
                  <li>Create API key with "Full Access"</li>
                  <li>Setup sender authentication</li>
                  <li>Configure in Admin Panel</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          {/* Step 3 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#15B46A] text-white rounded-full flex items-center justify-center font-bold">
                  3
                </div>
                Deploy Backend Application
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                <pre>{`# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Clone repository
git clone https://github.com/yourusername/joltcab-backend.git
cd joltcab-backend

# Install dependencies
npm install

# Setup environment variables
cp .env.example .env
nano .env  # Edit with your configuration

# Run migrations
npm run migration:run

# Install PM2
sudo npm install -g pm2

# Start application
pm2 start dist/main.js --name joltcab-api
pm2 startup
pm2 save

# Setup Nginx
sudo apt install nginx
sudo nano /etc/nginx/sites-available/joltcab

# Nginx configuration:
server {
    listen 80;
    server_name api.joltcab.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable site
sudo ln -s /etc/nginx/sites-available/joltcab /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Setup SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d api.joltcab.com`}</pre>
              </div>
            </CardContent>
          </Card>

          {/* Step 4 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#15B46A] text-white rounded-full flex items-center justify-center font-bold">
                  4
                </div>
                Deploy Mobile Apps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold mb-2">Android Deployment</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Open Android Studio</li>
                  <li>Build → Generate Signed Bundle / APK</li>
                  <li>Create keystore if needed</li>
                  <li>Upload to Google Play Console</li>
                  <li>Complete store listing</li>
                  <li>Submit for review</li>
                </ol>
              </div>

              <div>
                <h4 className="font-semibold mb-2">iOS Deployment</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Open Xcode</li>
                  <li>Product → Archive</li>
                  <li>Distribute App → App Store Connect</li>
                  <li>Complete App Store Connect listing</li>
                  <li>Submit for TestFlight</li>
                  <li>Submit for App Store review</li>
                </ol>
              </div>
            </CardContent>
          </Card>

          {/* Step 5 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="w-8 h-8 bg-[#15B46A] text-white rounded-full flex items-center justify-center font-bold">
                  5
                </div>
                Post-Deployment Configuration
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Alert>
                  <Settings className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Important:</strong> Complete these configurations in Admin Panel before going live
                  </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h5 className="font-semibold">✅ Required Setup</h5>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>☐ Configure all API keys in Integration Settings</li>
                      <li>☐ Add countries and cities</li>
                      <li>☐ Create service types (JoltCab X, XL, etc.)</li>
                      <li>☐ Configure pricing for each city</li>
                      <li>☐ Setup zone pricing if needed</li>
                      <li>☐ Create promo codes</li>
                      <li>☐ Test all integrations</li>
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h5 className="font-semibold">🔒 Security Checklist</h5>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>☐ Enable firewall (UFW)</li>
                      <li>☐ Setup SSL certificates</li>
                      <li>☐ Configure rate limiting</li>
                      <li>☐ Enable CORS properly</li>
                      <li>☐ Setup backup system</li>
                      <li>☐ Configure monitoring (PM2/CloudWatch)</li>
                      <li>☐ Test disaster recovery</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cost Estimate */}
          <Card className="border-2 border-[#15B46A]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Estimated Monthly Costs
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-semibold mb-3">Infrastructure</h5>
                  <ul className="space-y-2 text-sm">
                    <li className="flex justify-between">
                      <span>Server (t3.medium)</span>
                      <span className="font-semibold">$40/mo</span>
                    </li>
                    <li className="flex justify-between">
                      <span>PostgreSQL (RDS)</span>
                      <span className="font-semibold">$50/mo</span>
                    </li>
                    <li className="flex justify-between">
                      <span>Redis (ElastiCache)</span>
                      <span className="font-semibold">$20/mo</span>
                    </li>
                    <li className="flex justify-between">
                      <span>S3 Storage</span>
                      <span className="font-semibold">$10/mo</span>
                    </li>
                  </div>

                  <div>
                    <h5 className="font-semibold mb-3">Services</h5>
                    <ul className="space-y-2 text-sm">
                      <li className="flex justify-between">
                        <span>Mapbox (10k MAU)</span>
                        <span className="font-semibold">$30/mo</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Firebase</span>
                        <span className="font-semibold">$25/mo</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Twilio SMS</span>
                        <span className="font-semibold">$20/mo</span>
                      </li>
                      <li className="flex justify-between">
                        <span>SendGrid</span>
                        <span className="font-semibold">$15/mo</span>
                      </li>
                      <li className="flex justify-between">
                        <span>Stripe (2.9% + 30¢)</span>
                        <span className="font-semibold">Per transaction</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="bg-[#15B46A]/5 rounded-lg p-6">
                  <h5 className="font-semibold text-2xl text-[#15B46A] mb-2">~$210/month</h5>
                  <p className="text-sm text-gray-700 mb-4">
                    Estimated starting cost for small scale deployment (up to 10,000 active users)
                  </p>
                  <Alert>
                    <AlertDescription className="text-xs">
                      <strong>Note:</strong> Costs will scale with usage. Mapbox and Firebase have generous free tiers.
                    </AlertDescription>
                  </Alert>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Support */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Book className="w-5 h-5" />
                Need Help?
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-sm">
                <p>If you need assistance with deployment:</p>
                <ul className="space-y-2 text-gray-700">
                  <li>📧 Email: <a href="mailto:support@joltcab.com" className="text-[#15B46A] hover:underline">support@joltcab.com</a></li>
                  <li>💬 WhatsApp: <a href="https://wa.me/14707484747" className="text-[#15B46A] hover:underline">+1 (470) 748-4747</a></li>
                  <li>📚 Documentation: <a href="#" className="text-[#15B46A] hover:underline">docs.joltcab.com</a></li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Success Message */}
        <div className="text-center py-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#15B46A] rounded-full mb-4">
            <Rocket className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">Ready to Launch! 🚀</h3>
          <p className="text-gray-600">
            Follow these steps carefully and you'll have JoltCab running in production
          </p>
        </div>
      </div>
    </div>
  );
}