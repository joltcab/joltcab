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
                </ul>

                <h5 className="font-semibold mb-3 mt-6">Services</h5>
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