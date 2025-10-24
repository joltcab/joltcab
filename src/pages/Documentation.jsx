import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { 
  FileText, Rocket, Key, TestTube, Wrench, Shield, 
  Book, MessageCircle, ExternalLink 
} from "lucide-react";

// Import documentation components
import MainReadme from "../components/docs/README_MAIN";
import DeploymentGuide from "../components/docs/DeploymentGuide";

export default function Documentation() {
  const [activeTab, setActiveTab] = useState("readme");

  const docs = [
    {
      id: "readme",
      title: "Overview",
      icon: Book,
      component: MainReadme,
      description: "Complete project overview and quick start guide"
    },
    {
      id: "deployment",
      title: "Deployment",
      icon: Rocket,
      component: DeploymentGuide,
      description: "Step-by-step deployment and configuration guide"
    },
    {
      id: "env",
      title: "Environment",
      icon: Key,
      component: () => <EnvironmentGuide />,
      description: "Environment variables and API keys setup"
    },
    {
      id: "testing",
      title: "Testing",
      icon: TestTube,
      component: () => <TestingGuide />,
      description: "Testing suite and quality assurance"
    },
    {
      id: "maintenance",
      title: "Maintenance",
      icon: Wrench,
      component: () => <MaintenanceGuide />,
      description: "Daily operations and troubleshooting"
    },
    {
      id: "security",
      title: "Security",
      icon: Shield,
      component: () => <SecurityGuide />,
      description: "Security best practices and compliance"
    }
  ];

  const ActiveComponent = docs.find(d => d.id === activeTab)?.component || MainReadme;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">📚 Documentation</h1>
          <p className="text-gray-600">Complete guides for deploying and managing JoltCab</p>
        </div>

        {/* Navigation Grid */}
        <div className="grid md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {docs.map((doc) => {
            const Icon = doc.icon;
            return (
              <button
                key={doc.id}
                onClick={() => setActiveTab(doc.id)}
                className={`
                  p-4 rounded-xl border-2 transition-all text-left
                  ${activeTab === doc.id 
                    ? 'border-[#15B46A] bg-green-50 shadow-lg' 
                    : 'border-gray-200 bg-white hover:border-[#15B46A] hover:shadow-md'
                  }
                `}
              >
                <Icon className={`w-6 h-6 mb-2 ${activeTab === doc.id ? 'text-[#15B46A]' : 'text-gray-600'}`} />
                <h3 className="font-semibold text-sm">{doc.title}</h3>
                <p className="text-xs text-gray-600 mt-1">{doc.description}</p>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <Card>
          <CardContent className="p-8">
            <ActiveComponent />
          </CardContent>
        </Card>

        {/* Quick Links */}
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          <a 
            href="https://docs.base44.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-white rounded-lg border hover:shadow-md transition-shadow"
          >
            <ExternalLink className="w-5 h-5 text-blue-600" />
            <div>
              <p className="font-semibold">Base44 Docs</p>
              <p className="text-sm text-gray-600">Platform documentation</p>
            </div>
          </a>

          <a 
            href="https://dashboard.stripe.com" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-3 p-4 bg-white rounded-lg border hover:shadow-md transition-shadow"
          >
            <ExternalLink className="w-5 h-5 text-purple-600" />
            <div>
              <p className="font-semibold">Stripe Dashboard</p>
              <p className="text-sm text-gray-600">Payment management</p>
            </div>
          </a>

          <a 
            href="/pages/TestingSuite" 
            className="flex items-center gap-3 p-4 bg-white rounded-lg border hover:shadow-md transition-shadow"
          >
            <TestTube className="w-5 h-5 text-green-600" />
            <div>
              <p className="font-semibold">Testing Suite</p>
              <p className="text-sm text-gray-600">Run automated tests</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}

// Placeholder components for other docs
function EnvironmentGuide() {
  return (
    <div className="prose prose-slate max-w-none">
      <h1>🔑 Environment Variables Guide</h1>
      <p>Detailed guide for all required and optional environment variables...</p>
      <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 my-4">
        <p className="font-semibold text-yellow-900">⚠️ Never commit API keys to version control!</p>
      </div>
      {/* Add full env guide content */}
    </div>
  );
}

function TestingGuide() {
  return (
    <div className="prose prose-slate max-w-none">
      <h1>🧪 Testing Guide</h1>
      <p>How to use the testing suite and ensure quality...</p>
      {/* Add testing guide content */}
    </div>
  );
}

function MaintenanceGuide() {
  return (
    <div className="prose prose-slate max-w-none">
      <h1>🔧 Maintenance Guide</h1>
      <p>Daily, weekly, and monthly maintenance tasks...</p>
      {/* Add maintenance guide content */}
    </div>
  );
}

function SecurityGuide() {
  return (
    <div className="prose prose-slate max-w-none">
      <h1>🔐 Security Guide</h1>
      <p>Security best practices and compliance...</p>
      {/* Add security guide content */}
    </div>
  );
}