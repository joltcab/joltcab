import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Server,
  Cloud,
  Database,
  Zap,
  CheckCircle,
  ExternalLink,
  Copy,
  Terminal,
} from "lucide-react";
import PreDeploymentChecklist from "../components/admin/PreDeploymentChecklist";

export default function DeploymentGuide() {
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  const deploymentOptions = [
    {
      name: "Vercel",
      icon: Zap,
      difficulty: "Easy",
      time: "5 minutes",
      cost: "Free - $20/mo",
      bestFor: "Quick deployment, automatic scaling",
      color: "bg-black",
    },
    {
      name: "Railway",
      icon: Server,
      difficulty: "Easy",
      time: "10 minutes",
      cost: "$5 - $50/mo",
      bestFor: "Full-stack apps, databases included",
      color: "bg-purple-600",
    },
    {
      name: "AWS",
      icon: Cloud,
      difficulty: "Advanced",
      time: "30 minutes",
      cost: "$50 - $500/mo",
      bestFor: "Enterprise, full control",
      color: "bg-orange-500",
    },
    {
      name: "DigitalOcean",
      icon: Server,
      difficulty: "Medium",
      time: "20 minutes",
      cost: "$10 - $100/mo",
      bestFor: "Balance between control and simplicity",
      color: "bg-blue-500",
    },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-3xl p-8 text-white shadow-xl">
        <h1 className="text-4xl font-bold mb-2">🚀 Deployment Guide</h1>
        <p className="text-blue-100 text-lg">
          Step-by-step guide to deploy JoltCab to production
        </p>
      </div>

      {/* Pre-Deployment Checklist */}
      <PreDeploymentChecklist />

      {/* Deployment Options */}
      <Card>
        <CardHeader>
          <CardTitle>Choose Your Deployment Platform</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6">
            {deploymentOptions.map((option, index) => {
              const Icon = option.icon;
              return (
                <div
                  key={index}
                  className="border-2 border-gray-200 rounded-xl p-6 hover:border-blue-500 hover:shadow-lg transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`w-12 h-12 ${option.color} rounded-xl flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <span className="text-xs px-3 py-1 bg-gray-100 rounded-full font-medium">
                      {option.difficulty}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{option.name}</h3>
                  <p className="text-sm text-gray-600 mb-4">{option.bestFor}</p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Setup Time:</span>
                      <span className="font-medium">{option.time}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Cost:</span>
                      <span className="font-medium">{option.cost}</span>
                    </div>
                  </div>
                  
                  <Button className="w-full mt-4" variant="outline">
                    Deploy to {option.name}
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Instructions */}
      <Tabs defaultValue="vercel" className="space-y-6">
        <TabsList className="bg-white p-1 rounded-xl shadow-md">
          <TabsTrigger value="vercel">Vercel (Recommended)</TabsTrigger>
          <TabsTrigger value="railway">Railway</TabsTrigger>
          <TabsTrigger value="aws">AWS</TabsTrigger>
          <TabsTrigger value="docker">Docker</TabsTrigger>
        </TabsList>

        <TabsContent value="vercel">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Deploy to Vercel
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                <p className="text-sm text-blue-900">
                  ✨ Vercel offers the easiest deployment with automatic CI/CD and scaling
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Step 1: Install Vercel CLI
                  </h4>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm relative">
                    <code>npm i -g vercel</code>
                    <button
                      onClick={() => copyToClipboard("npm i -g vercel")}
                      className="absolute top-2 right-2 p-2 hover:bg-gray-800 rounded"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Step 2: Login to Vercel
                  </h4>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm relative">
                    <code>vercel login</code>
                    <button
                      onClick={() => copyToClipboard("vercel login")}
                      className="absolute top-2 right-2 p-2 hover:bg-gray-800 rounded"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Step 3: Deploy
                  </h4>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm relative">
                    <code>vercel --prod</code>
                    <button
                      onClick={() => copyToClipboard("vercel --prod")}
                      className="absolute top-2 right-2 p-2 hover:bg-gray-800 rounded"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-500" />
                    Step 4: Configure Environment Variables
                  </h4>
                  <p className="text-sm text-gray-600 mb-2">
                    Go to Vercel Dashboard → Your Project → Settings → Environment Variables
                  </p>
                  <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm font-mono space-y-1">
                    <div>DATABASE_URL=postgresql://...</div>
                    <div>JWT_SECRET=your-secret-key</div>
                    <div>REDIS_URL=redis://...</div>
                    <div>STRIPE_SECRET_KEY=sk_live_...</div>
                    <div>GOOGLE_MAPS_API_KEY=AIza...</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3">
                <Button className="bg-black hover:bg-gray-800">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Deploy to Vercel
                </Button>
                <Button variant="outline">
                  View Full Vercel Guide
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="railway">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="w-5 h-5" />
                Deploy to Railway
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
                <p className="text-sm text-purple-900">
                  🚂 Railway includes PostgreSQL and Redis out of the box
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Step 1: Create New Project</h4>
                  <p className="text-sm text-gray-600">
                    Go to <a href="https://railway.app" className="text-purple-600 hover:underline">railway.app</a> and click "New Project"
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Step 2: Connect GitHub</h4>
                  <p className="text-sm text-gray-600">
                    Connect your GitHub repository to Railway
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Step 3: Add Database</h4>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm">
                    <code>railway add postgresql redis</code>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Step 4: Configure Environment</h4>
                  <p className="text-sm text-gray-600 mb-2">
                    Railway will automatically set DATABASE_URL and REDIS_URL
                  </p>
                </div>
              </div>

              <Button className="bg-purple-600 hover:bg-purple-700">
                <ExternalLink className="w-4 h-4 mr-2" />
                Deploy to Railway
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="aws">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="w-5 h-5" />
                Deploy to AWS
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 mb-6">
                <p className="text-sm text-orange-900">
                  ☁️ AWS offers maximum control and scalability for enterprise deployments
                </p>
              </div>

              <div className="space-y-4 text-sm text-gray-600">
                <p>Full AWS deployment guide available in the documentation:</p>
                <Button variant="outline">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View AWS Deployment Guide
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="docker">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Terminal className="w-5 h-5" />
                Deploy with Docker
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <p className="text-sm text-gray-900">
                  🐳 Deploy anywhere using Docker containers
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Quick Start</h4>
                  <div className="bg-gray-900 text-gray-100 p-4 rounded-lg font-mono text-sm space-y-2">
                    <div># Build and start all services</div>
                    <div>docker-compose up -d --build</div>
                    <div></div>
                    <div># Check logs</div>
                    <div>docker-compose logs -f</div>
                    <div></div>
                    <div># Stop services</div>
                    <div>docker-compose down</div>
                  </div>
                </div>
              </div>

              <Button variant="outline">
                <ExternalLink className="w-4 h-4 mr-2" />
                View Docker Documentation
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Post-Deployment */}
      <Card>
        <CardHeader>
          <CardTitle>Post-Deployment Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              "Verify all API endpoints are accessible",
              "Test user registration and login",
              "Create test trip and verify payment",
              "Check real-time WebSocket connections",
              "Test AI agent conversations",
              "Verify email and SMS notifications",
              "Set up monitoring and alerts",
              "Configure backups",
              "Update DNS records",
              "Test mobile app integration",
            ].map((item, index) => (
              <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                <input type="checkbox" className="w-5 h-5 rounded" />
                <span className="text-sm text-gray-700">{item}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}