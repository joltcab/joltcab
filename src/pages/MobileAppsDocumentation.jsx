import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Smartphone, Apple, Code, Download, FileCode, 
  Package, Map, CreditCard, Bell
} from "lucide-react";

export default function MobileAppsDocumentation() {
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-brand to-brand-dark rounded-3xl p-8 text-white">
        <div className="flex items-center gap-4 mb-4">
          <Smartphone className="w-12 h-12" />
          <div>
            <h1 className="text-3xl font-bold">JoltCab Mobile Apps</h1>
            <p className="text-white/90 text-lg">React Native - iOS & Android</p>
          </div>
        </div>
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <Apple className="w-8 h-8 mb-2" />
            <p className="font-semibold">iOS App</p>
            <p className="text-sm text-white/80">iPhone & iPad</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <Smartphone className="w-8 h-8 mb-2" />
            <p className="font-semibold">Android App</p>
            <p className="text-sm text-white/80">All Devices</p>
          </div>
          <div className="bg-white/10 rounded-xl p-4 backdrop-blur">
            <Code className="w-8 h-8 mb-2" />
            <p className="font-semibold">React Native</p>
            <p className="text-sm text-white/80">Shared Code</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="setup" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="setup">Setup</TabsTrigger>
          <TabsTrigger value="structure">Structure</TabsTrigger>
          <TabsTrigger value="code">Code Samples</TabsTrigger>
          <TabsTrigger value="deploy">Deploy</TabsTrigger>
        </TabsList>

        {/* SETUP TAB */}
        <TabsContent value="setup" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Installation Steps
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-bold mb-2">1. Create React Native Project</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm">
{`npx react-native@latest init JoltCabMobile
cd JoltCabMobile`}
                </pre>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="mt-2"
                  onClick={() => copyToClipboard(`npx react-native@latest init JoltCabMobile\ncd JoltCabMobile`)}
                >
                  <FileCode className="w-4 h-4 mr-2" />
                  Copy
                </Button>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-bold mb-2">2. Install Dependencies</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm">
{`npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install react-native-gesture-handler react-native-reanimated
npm install @tanstack/react-query axios
npm install react-native-maps @react-native-community/geolocation
npm install @stripe/stripe-react-native
npm install @notifee/react-native
npm install react-native-vector-icons zustand date-fns`}
                </pre>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="mt-2"
                  onClick={() => copyToClipboard(`npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated @tanstack/react-query axios react-native-maps @react-native-community/geolocation @stripe/stripe-react-native @notifee/react-native react-native-vector-icons zustand date-fns`)}
                >
                  <FileCode className="w-4 h-4 mr-2" />
                  Copy
                </Button>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-bold mb-2">3. iOS Setup</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm">
{`cd ios
pod install
cd ..`}
                </pre>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-bold mb-2">4. Create .env File</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm">
{`API_URL=https://your-base44-app.com/api
GOOGLE_MAPS_API_KEY=your_google_maps_key
STRIPE_PUBLISHABLE_KEY=your_stripe_key`}
                </pre>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <h3 className="font-bold mb-2">5. Run the App</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm">
{`# iOS
npm run ios

# Android
npm run android`}
                </pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* STRUCTURE TAB */}
        <TabsContent value="structure" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Project Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm">
{`JoltCabMobile/
├── src/
│   ├── api/
│   │   ├── base44Client.js
│   │   └── endpoints.js
│   │
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.js
│   │   │   ├── RegisterScreen.js
│   │   │   └── VerificationScreen.js
│   │   │
│   │   ├── passenger/
│   │   │   ├── HomeScreen.js
│   │   │   ├── BookRideScreen.js
│   │   │   ├── TrackRideScreen.js
│   │   │   ├── RideHistoryScreen.js
│   │   │   ├── WalletScreen.js
│   │   │   └── ProfileScreen.js
│   │   │
│   │   └── driver/
│   │       ├── DriverHomeScreen.js
│   │       ├── ActiveRideScreen.js
│   │       ├── EarningsScreen.js
│   │       ├── VehiclesScreen.js
│   │       └── DriverProfileScreen.js
│   │
│   ├── components/
│   │   ├── MapView.js
│   │   ├── RideCard.js
│   │   ├── DriverInfo.js
│   │   └── PaymentSelector.js
│   │
│   ├── navigation/
│   │   ├── AppNavigator.js
│   │   ├── PassengerNavigator.js
│   │   └── DriverNavigator.js
│   │
│   ├── services/
│   │   ├── LocationService.js
│   │   ├── NotificationService.js
│   │   └── PaymentService.js
│   │
│   └── store/
│       ├── authStore.js
│       ├── rideStore.js
│       └── locationStore.js
│
├── android/
├── ios/
├── .env
└── package.json`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        {/* CODE SAMPLES TAB */}
        <TabsContent value="code" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                Base44 API Client
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm max-h-96">
{`// src/api/base44Client.js
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'YOUR_BASE44_APP_URL/api';

class Base44Client {
  constructor() {
    this.token = null;
    this.axios = axios.create({
      baseURL: API_URL,
      timeout: 30000,
    });

    this.axios.interceptors.request.use(
      async (config) => {
        const token = await this.getToken();
        if (token) {
          config.headers.Authorization = \`Bearer \${token}\`;
        }
        return config;
      }
    );
  }

  async getToken() {
    if (!this.token) {
      this.token = await AsyncStorage.getItem('auth_token');
    }
    return this.token;
  }

  async setToken(token) {
    this.token = token;
    await AsyncStorage.setItem('auth_token', token);
  }

  auth = {
    login: async (email, password) => {
      const response = await this.axios.post('/auth/login', { email, password });
      await this.setToken(response.data.token);
      return response.data.user;
    },

    me: async () => {
      const response = await this.axios.get('/auth/me');
      return response.data;
    },
  };

  entities = {
    Ride: {
      create: async (data) => {
        const response = await this.axios.post('/entities/ride', data);
        return response.data;
      },

      list: async () => {
        const response = await this.axios.get('/entities/ride');
        return response.data;
      },

      filter: async (filters) => {
        const response = await this.axios.post('/entities/ride/filter', filters);
        return response.data;
      },
    },
  };

  functions = {
    invoke: async (functionName, data) => {
      const response = await this.axios.post(\`/functions/\${functionName}\`, data);
      return response.data;
    },
  };
}

export const base44 = new Base44Client();`}
              </pre>
              <Button 
                size="sm" 
                variant="outline" 
                className="mt-2"
                onClick={() => copyToClipboard(document.querySelector('pre').textContent)}
              >
                <Download className="w-4 h-4 mr-2" />
                Copy Code
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Map className="w-5 h-5" />
                Passenger Home Screen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-green-400 p-4 rounded overflow-x-auto text-sm max-h-96">
{`// src/screens/passenger/HomeScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { base44 } from '../../api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function HomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);

  const { data: nearbyDrivers = [] } = useQuery({
    queryKey: ['nearbyDrivers', location],
    queryFn: async () => {
      if (!location) return [];
      const result = await base44.functions.invoke('findNearbyDrivers', {
        pickup_lat: location.latitude,
        pickup_lng: location.longitude,
        max_distance_km: 10,
      });
      return result.drivers || [];
    },
    enabled: !!location,
    refetchInterval: 10000,
  });

  useEffect(() => {
    Geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      }
    );
  }, []);

  return (
    <View style={styles.container}>
      {location && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={location}
          showsUserLocation
        >
          {nearbyDrivers.map((driver, index) => (
            <Marker
              key={index}
              coordinate={{
                latitude: driver.current_lat,
                longitude: driver.current_lng,
              }}
              title={driver.driver_name}
            />
          ))}
        </MapView>
      )}

      <View style={styles.bottomSheet}>
        <Text style={styles.title}>Where are you going?</Text>
        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => navigation.navigate('BookRide', { currentLocation: location })}
        >
          <Text style={styles.bookButtonText}>Book a Ride</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { ...StyleSheet.absoluteFillObject },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16 },
  bookButton: {
    backgroundColor: '#15B46A',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  bookButtonText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});`}
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        {/* DEPLOY TAB */}
        <TabsContent value="deploy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>📱 iOS Deployment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-bold">1. Open Xcode</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded text-sm">
{`open ios/JoltCabMobile.xcworkspace`}
                </pre>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold">2. Archive for Release</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Select "Generic iOS Device"</li>
                  <li>Product → Archive</li>
                  <li>Wait for build to complete</li>
                  <li>Distribute to App Store Connect</li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> You need an Apple Developer account ($99/year)
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🤖 Android Deployment</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <h3 className="font-bold">1. Generate Release APK</h3>
                <pre className="bg-gray-900 text-green-400 p-4 rounded text-sm">
{`cd android
./gradlew bundleRelease`}
                </pre>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold">2. Find your APK</h3>
                <p className="text-sm text-muted-foreground">
                  Location: <code className="bg-muted px-2 py-1 rounded">android/app/build/outputs/bundle/release/app-release.aab</code>
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="font-bold">3. Upload to Google Play</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Go to Google Play Console</li>
                  <li>Create new app</li>
                  <li>Upload the .aab file</li>
                  <li>Fill in store listing details</li>
                  <li>Submit for review</li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>Note:</strong> Google Play Console requires a one-time $25 fee
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}