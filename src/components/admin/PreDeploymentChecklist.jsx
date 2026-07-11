import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, AlertCircle, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

export default function PreDeploymentChecklist() {
  const [checks, setChecks] = useState([
    {
      category: "Environment Configuration",
      items: [
        { name: "DATABASE_URL configured", status: "checking", required: true },
        { name: "JWT_SECRET configured", status: "checking", required: true },
        { name: "REDIS_URL configured", status: "checking", required: true },
        { name: "STRIPE_SECRET_KEY configured", status: "checking", required: true },
        { name: "GOOGLE_MAPS_API_KEY configured", status: "checking", required: true },
        { name: "OPENAI_API_KEY configured", status: "checking", required: false },
      ],
    },
    {
      category: "Database",
      items: [
        { name: "Database connection successful", status: "checking", required: true },
        { name: "Migrations up to date", status: "checking", required: true },
        { name: "Database indexes created", status: "checking", required: true },
        { name: "Sample data seeded", status: "checking", required: false },
      ],
    },
    {
      category: "External Services",
      items: [
        { name: "Stripe API accessible", status: "checking", required: true },
        { name: "Google Maps API accessible", status: "checking", required: true },
        { name: "SendGrid configured", status: "checking", required: false },
        { name: "Twilio configured", status: "checking", required: false },
        { name: "OpenAI API accessible", status: "checking", required: false },
      ],
    },
    {
      category: "Security",
      items: [
        { name: "SSL/TLS configured", status: "checking", required: true },
        { name: "CORS properly configured", status: "checking", required: true },
        { name: "Rate limiting enabled", status: "checking", required: true },
        { name: "API documentation secured", status: "checking", required: false },
      ],
    },
    {
      category: "Performance",
      items: [
        { name: "Redis cache working", status: "checking", required: true },
        { name: "Database connection pooling", status: "checking", required: true },
        { name: "CDN configured", status: "checking", required: false },
      ],
    },
  ]);

  useEffect(() => {
    runChecks();
  }, []);

  const runChecks = async () => {
    // Simulate checking each item
    const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));
    
    for (let categoryIndex = 0; categoryIndex < checks.length; categoryIndex++) {
      const category = checks[categoryIndex];
      
      for (let itemIndex = 0; itemIndex < category.items.length; itemIndex++) {
        await delay(500);
        
        setChecks(prev => {
          const newChecks = [...prev];
          // Simulate random success/failure (in real app, do actual checks)
          const passed = Math.random() > 0.1; // 90% success rate
          newChecks[categoryIndex].items[itemIndex].status = passed ? "passed" : "failed";
          return newChecks;
        });
      }
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "passed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "failed":
        return <XCircle className="w-5 h-5 text-red-500" />;
      case "checking":
        return (
          <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        );
      default:
        return <AlertCircle className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const allPassed = checks.every(category =>
    category.items.filter(item => item.required).every(item => item.status === "passed")
  );

  const totalChecks = checks.reduce((sum, cat) => sum + cat.items.length, 0);
  const passedChecks = checks.reduce(
    (sum, cat) => sum + cat.items.filter(item => item.status === "passed").length,
    0
  );
  const progress = (passedChecks / totalChecks) * 100;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pre-Deployment Checklist</CardTitle>
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              {passedChecks} of {totalChecks} checks passed
            </span>
            <span className="text-sm font-semibold text-foreground">
              {progress.toFixed(0)}%
            </span>
          </div>
          <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className="h-full bg-gradient-to-r from-green-500 to-green-600"
            />
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {checks.map((category, catIndex) => (
            <div key={catIndex} className="space-y-3">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                {category.category}
                <span className="text-xs text-muted-foreground">
                  ({category.items.filter(i => i.status === "passed").length}/{category.items.length})
                </span>
              </h3>
              
              <div className="space-y-2">
                {category.items.map((item, itemIndex) => (
                  <motion.div
                    key={itemIndex}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (catIndex * 0.1) + (itemIndex * 0.05) }}
                    className="flex items-center justify-between p-3 rounded-lg border border-border"
                  >
                    <div className="flex items-center gap-3">
                      {getStatusIcon(item.status)}
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {item.name}
                          {!item.required && (
                            <span className="ml-2 text-xs text-muted-foreground">(Optional)</span>
                          )}
                        </p>
                        {item.status === "failed" && item.required && (
                          <p className="text-xs text-red-600 dark:text-red-400 mt-1">
                            ⚠️ Required for deployment
                          </p>
                        )}
                      </div>
                    </div>
                    {item.status === "failed" && (
                      <Button size="sm" variant="outline">
                        Fix
                      </Button>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 p-6 rounded-xl border-2 border-dashed" 
             style={{
               borderColor: allPassed ? '#10b981' : '#f59e0b',
               backgroundColor: allPassed ? '#f0fdf4' : '#fffbeb'
             }}>
          {allPassed ? (
            <>
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
                <div>
                  <h4 className="text-lg font-bold text-green-900">
                    🎉 Ready for Deployment!
                  </h4>
                  <p className="text-sm text-green-700">
                    All required checks have passed successfully
                  </p>
                </div>
              </div>
              
              <div className="flex gap-3">
                <Button className="bg-green-600 hover:bg-green-700">
                  Deploy to Production
                </Button>
                <Button variant="outline">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  View Deployment Guide
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-8 h-8 text-yellow-600" />
                <div>
                  <h4 className="text-lg font-bold text-yellow-900">
                    Action Required
                  </h4>
                  <p className="text-sm text-yellow-700">
                    Some required checks need attention before deployment
                  </p>
                </div>
              </div>
              
              <Button variant="outline" onClick={runChecks}>
                Re-run Checks
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}