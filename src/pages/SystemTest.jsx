import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { 
  CheckCircle, XCircle, Loader2, MessageCircle, 
  DollarSign, MapPin, Car, Zap, Brain 
} from "lucide-react";

export default function SystemTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState({});
  const [selectedTest, setSelectedTest] = useState(null);

  // Test Parameters
  const [pickup, setPickup] = useState("33.7490,-84.3880");
  const [dropoff, setDropoff] = useState("33.7550,-84.3900");
  const [phone, setPhone] = useState("+14707484747");
  const [message, setMessage] = useState("Desde: Aeropuerto Atlanta\nHasta: Downtown\nMi oferta: $25");
  const [amount, setAmount] = useState("50");

  const tests = [
    {
      id: "calculateFare",
      name: "Calculate Fare",
      icon: DollarSign,
      description: "Test fare calculation with surge pricing",
      color: "bg-green-100 text-green-600"
    },
    {
      id: "findDrivers",
      name: "Find Nearby Drivers",
      icon: Car,
      description: "Test driver matching algorithm",
      color: "bg-blue-100 text-blue-600"
    },
    {
      id: "estimateTrip",
      name: "Estimate Trip",
      icon: MapPin,
      description: "Test full trip estimation",
      color: "bg-purple-100 text-purple-600"
    },
    {
      id: "whatsappBooking",
      name: "WhatsApp Booking",
      icon: MessageCircle,
      description: "Test WhatsApp ride booking",
      color: "bg-emerald-100 text-emerald-600"
    },
    {
      id: "aiChatbot",
      name: "AI Chatbot",
      icon: Brain,
      description: "Test AI support responses",
      color: "bg-indigo-100 text-indigo-600"
    },
    {
      id: "stripePayment",
      name: "Stripe Payment",
      icon: DollarSign,
      description: "Test payment intent creation",
      color: "bg-yellow-100 text-yellow-600"
    },
    {
      id: "dynamicPricing",
      name: "AI Dynamic Pricing",
      icon: Zap,
      description: "Test AI-powered surge pricing",
      color: "bg-orange-100 text-orange-600"
    }
  ];

  const runTest = async (testId) => {
    setTesting(true);
    setSelectedTest(testId);

    try {
      let response;
      const [lat1, lng1] = pickup.split(',').map(Number);
      const [lat2, lng2] = dropoff.split(',').map(Number);

      switch(testId) {
        case "calculateFare":
          response = await base44.functions.invoke('calculateFare', {
            service_type_id: 'demo',
            city_id: 'demo',
            distance_km: 5,
            duration_minutes: 15
          });
          break;

        case "findDrivers":
          response = await base44.functions.invoke('findNearbyDrivers', {
            pickup_lat: lat1,
            pickup_lng: lng1,
            max_distance_km: 10,
            limit: 10
          });
          break;

        case "estimateTrip":
          response = await base44.functions.invoke('estimateTrip', {
            pickup_lat: lat1,
            pickup_lng: lng1,
            dropoff_lat: lat2,
            dropoff_lng: lng2,
            city_id: 'demo'
          });
          break;

        case "whatsappBooking":
          response = await base44.functions.invoke('whatsappBooking', {
            user_email: 'test@joltcab.com',
            phone: phone,
            message: message
          });
          break;

        case "aiChatbot":
          response = await base44.functions.invoke('aiSupportChatbot', {
            message: "How do I book a ride?",
            conversation_history: []
          });
          break;

        case "stripePayment":
          response = await base44.functions.invoke('stripePaymentIntent', {
            amount: parseFloat(amount),
            currency: 'usd',
            description: 'Test Payment'
          });
          break;

        case "dynamicPricing":
          response = await base44.functions.invoke('aiDynamicPricing', {
            pickup_lat: lat1,
            pickup_lng: lng1,
            service_type_id: 'demo',
            city_id: 'demo',
            base_fare: 10
          });
          break;

        default:
          throw new Error('Unknown test');
      }

      setResults(prev => ({
        ...prev,
        [testId]: {
          status: 'success',
          data: response.data,
          timestamp: new Date().toISOString()
        }
      }));

    } catch (error) {
      setResults(prev => ({
        ...prev,
        [testId]: {
          status: 'error',
          error: error.message,
          timestamp: new Date().toISOString()
        }
      }));
    } finally {
      setTesting(false);
      setSelectedTest(null);
    }
  };

  const runAllTests = async () => {
    for (const test of tests) {
      await runTest(test.id);
      // Wait 1 second between tests
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">System Test Dashboard</h1>
          <p className="text-gray-600">Test all backend functions and integrations</p>
        </div>

        {/* Test Parameters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Test Parameters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Pickup (lat,lng)</label>
                <Input 
                  value={pickup} 
                  onChange={(e) => setPickup(e.target.value)}
                  placeholder="33.7490,-84.3880"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Dropoff (lat,lng)</label>
                <Input 
                  value={dropoff} 
                  onChange={(e) => setDropoff(e.target.value)}
                  placeholder="33.7550,-84.3900"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Phone (WhatsApp)</label>
                <Input 
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+14707484747"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Amount ($)</label>
                <Input 
                  value={amount} 
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="50"
                  type="number"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">WhatsApp Message</label>
              <Textarea 
                value={message} 
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Desde: Aeropuerto\nHasta: Downtown"
                rows={3}
              />
            </div>
            <Button 
              onClick={runAllTests} 
              disabled={testing}
              className="w-full bg-gradient-to-r from-green-600 to-blue-600"
            >
              {testing ? (
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              ) : (
                <Zap className="w-5 h-5 mr-2" />
              )}
              Run All Tests
            </Button>
          </CardContent>
        </Card>

        {/* Test Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tests.map(test => {
            const Icon = test.icon;
            const result = results[test.id];
            const isRunning = testing && selectedTest === test.id;

            return (
              <Card key={test.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-lg ${test.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    {result && (
                      <Badge variant={result.status === 'success' ? 'default' : 'destructive'}>
                        {result.status === 'success' ? (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        ) : (
                          <XCircle className="w-3 h-3 mr-1" />
                        )}
                        {result.status}
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="mt-4">{test.name}</CardTitle>
                  <p className="text-sm text-gray-600">{test.description}</p>
                </CardHeader>
                <CardContent>
                  <Button 
                    onClick={() => runTest(test.id)}
                    disabled={testing}
                    variant={result?.status === 'success' ? 'outline' : 'default'}
                    className="w-full"
                  >
                    {isRunning ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Testing...
                      </>
                    ) : result ? (
                      'Test Again'
                    ) : (
                      'Run Test'
                    )}
                  </Button>

                  {result && (
                    <Alert className={`mt-4 ${result.status === 'success' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                      <AlertDescription className="text-xs">
                        {result.status === 'success' ? (
                          <pre className="whitespace-pre-wrap overflow-auto max-h-40">
                            {JSON.stringify(result.data, null, 2)}
                          </pre>
                        ) : (
                          <p className="text-red-600">{result.error}</p>
                        )}
                        <p className="text-gray-500 mt-2">
                          {new Date(result.timestamp).toLocaleString()}
                        </p>
                      </AlertDescription>
                    </Alert>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}