import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Smartphone, Apple, Code, Zap, Map, CreditCard, 
  Bell, Navigation, Users, Car, Package, CheckCircle 
} from "lucide-react";

export default function MobileAppsGuide() {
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
            <p className="text-sm text-white/80">Shared Codebase</p>
          </div>
        </div>
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="setup">Setup</TabsTrigger>
          <TabsTrigger value="structure">Structure</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="deployment">Deploy</TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Users className="w-5 h-5 text-brand" />
                    Passenger App
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>✓ Book rides instantly</li>
                    <li>✓ Real-time tracking</li>
                    <li>✓ Multiple payment methods</li>
                    <li>✓ Ride history & receipts</li>
                    <li>✓ Driver rating system</li>
                    <li>✓ Promo codes</li>
                  </ul>
                </div>

                <div className="border rounded-lg p-4">
                  <h3 className="font-bold mb-2 flex items-center gap-2">
                    <Car className="w-5 h-5 text-brand" />
                    Driver App
                  </h3>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>✓ Accept ride requests</li>
                    <li>✓ Navigation to pickup</li>
                    <li>✓ Earnings tracking</li>
                    <li>✓ Online/Offline toggle</li>
                    <li>✓ Trip history</li>
                    <li>✓ Payout management</li>
                  </ul>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-bold text-blue-900 mb-2">Tech Stack</h4>
                <div className="grid md:grid-cols-3 gap-2 text-sm">
                  <Badge>React Native 0.73+</Badge>
                  <Badge>React Navigation 6</Badge>
                  <Badge>TypeScript</Badge>
                  <Badge>React Query</Badge>
                  <Badge>Axios</Badge>
                  <Badge>React Native Maps</Badge>
                  <Badge>Stripe SDK</Badge>
                  <Badge>Push Notifications</Badge>
                  <Badge>Geolocation</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* SETUP */}
        <TabsContent value="setup" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Environment Setup</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Prerequisites */}
              <div>
                <h3 className="font-bold mb-3">1. Prerequisites</h3>
                <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-2">
                  <p># Install Node.js 18+</p>
                  <p>node --version</p>
                  <p className="text-muted-foreground"># v18.0.0 or higher</p>
                  <br/>
                  <p># Install Watchman (macOS)</p>
                  <p>brew install watchman</p>
                  <br/>
                  <p># Install React Native CLI</p>
                  <p>npm install -g react-native-cli</p>
                </div>
              </div>

              {/* iOS Setup */}
              <div>
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Apple className="w-5 h-5" />
                  2. iOS Setup (macOS only)
                </h3>
                <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-2">
                  <p># Install Xcode from App Store</p>
                  <p># Install Xcode Command Line Tools</p>
                  <p>xcode-select --install</p>
                  <br/>
                  <p># Install CocoaPods</p>
                  <p>sudo gem install cocoapods</p>
                  <br/>
                  <p># Verify installation</p>
                  <p>pod --version</p>
                </div>
              </div>

              {/* Android Setup */}
              <div>
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Smartphone className="w-5 h-5" />
                  3. Android Setup
                </h3>
                <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-2">
                  <p># Download Android Studio</p>
                  <p># https://developer.android.com/studio</p>
                  <br/>
                  <p># Install Android SDK, Platform Tools, Build Tools</p>
                  <p># SDK Platforms: Android 13 (API 33)</p>
                  <br/>
                  <p># Set environment variables in ~/.bash_profile or ~/.zshrc</p>
                  <p>export ANDROID_HOME=$HOME/Library/Android/sdk</p>
                  <p>export PATH=$PATH:$ANDROID_HOME/emulator</p>
                  <p>export PATH=$PATH:$ANDROID_HOME/platform-tools</p>
                </div>
              </div>

              {/* Create Project */}
              <div>
                <h3 className="font-bold mb-3">4. Create React Native Project</h3>
                <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-2">
                  <p># Create new project</p>
                  <p>npx react-native@latest init JoltCabMobile --template react-native-template-typescript</p>
                  <br/>
                  <p># Navigate to project</p>
                  <p>cd JoltCabMobile</p>
                  <br/>
                  <p># Install dependencies</p>
                  <p>npm install</p>
                </div>
              </div>

              {/* Install Packages */}
              <div>
                <h3 className="font-bold mb-3">5. Install Required Packages</h3>
                <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-1">
                  <p>npm install @react-navigation/native</p>
                  <p>npm install @react-navigation/stack</p>
                  <p>npm install @react-navigation/bottom-tabs</p>
                  <p>npm install react-native-screens react-native-safe-area-context</p>
                  <p>npm install react-native-gesture-handler react-native-reanimated</p>
                  <p>npm install @tanstack/react-query</p>
                  <p>npm install axios</p>
                  <p>npm install react-native-maps</p>
                  <p>npm install @react-native-community/geolocation</p>
                  <p>npm install @stripe/stripe-react-native</p>
                  <p>npm install @notifee/react-native</p>
                  <p>npm install @react-native-firebase/app</p>
                  <p>npm install @react-native-firebase/messaging</p>
                  <p>npm install react-native-vector-icons</p>
                  <p>npm install react-native-dotenv</p>
                </div>
              </div>

              {/* iOS Pods */}
              <div>
                <h3 className="font-bold mb-3">6. Install iOS Pods</h3>
                <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-2">
                  <p>cd ios</p>
                  <p>pod install</p>
                  <p>cd ..</p>
                </div>
              </div>

              {/* Run */}
              <div>
                <h3 className="font-bold mb-3">7. Run the App</h3>
                <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm space-y-2">
                  <p># iOS</p>
                  <p>npm run ios</p>
                  <p># or</p>
                  <p>npx react-native run-ios</p>
                  <br/>
                  <p># Android</p>
                  <p>npm run android</p>
                  <p># or</p>
                  <p>npx react-native run-android</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* STRUCTURE */}
        <TabsContent value="structure" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Project Structure</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 rounded-lg p-4 font-mono text-sm">
                <pre className="whitespace-pre">{`JoltCabMobile/
├── src/
│   ├── api/
│   │   ├── base44Client.ts        # Base44 SDK
│   │   ├── auth.ts                # Auth methods
│   │   └── rides.ts               # Ride APIs
│   │
│   ├── screens/
│   │   ├── auth/
│   │   │   ├── LoginScreen.tsx
│   │   │   ├── RegisterScreen.tsx
│   │   │   └── VerificationScreen.tsx
│   │   │
│   │   ├── passenger/
│   │   │   ├── HomeScreen.tsx
│   │   │   ├── BookRideScreen.tsx
│   │   │   ├── TrackRideScreen.tsx
│   │   │   ├── RideHistoryScreen.tsx
│   │   │   ├── WalletScreen.tsx
│   │   │   └── ProfileScreen.tsx
│   │   │
│   │   └── driver/
│   │       ├── DriverHomeScreen.tsx
│   │       ├── ActiveRideScreen.tsx
│   │       ├── EarningsScreen.tsx
│   │       ├── VehiclesScreen.tsx
│   │       └── DriverProfileScreen.tsx
│   │
│   ├── components/
│   │   ├── MapView.tsx
│   │   ├── RideCard.tsx
│   │   ├── DriverInfo.tsx
│   │   ├── PaymentSelector.tsx
│   │   └── Button.tsx
│   │
│   ├── navigation/
│   │   ├── AppNavigator.tsx
│   │   ├── PassengerNavigator.tsx
│   │   └── DriverNavigator.tsx
│   │
│   ├── hooks/
│   │   ├── useLocation.ts
│   │   ├── useRide.ts
│   │   ├── useAuth.ts
│   │   └── useNotifications.ts
│   │
│   ├── services/
│   │   ├── LocationService.ts
│   │   ├── NotificationService.ts
│   │   ├── PaymentService.ts
│   │   └── SocketService.ts
│   │
│   ├── store/
│   │   ├── authStore.ts
│   │   ├── rideStore.ts
│   │   └── locationStore.ts
│   │
│   ├── utils/
│   │   ├── constants.ts
│   │   ├── helpers.ts
│   │   └── validation.ts
│   │
│   └── types/
│       ├── auth.ts
│       ├── ride.ts
│       └── user.ts
│
├── android/                       # Android native code
├── ios/                           # iOS native code
├── .env                           # Environment variables
├── app.json
├── package.json
└── tsconfig.json`}</pre>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* FEATURES */}
        <TabsContent value="features" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Maps & Location */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Map className="w-5 h-5 text-brand" />
                  Maps & Location
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold mb-1">Real-time GPS Tracking</p>
                  <p className="text-muted-foreground">Track driver location during ride</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Route Calculation</p>
                  <p className="text-muted-foreground">Google Maps / Mapbox integration</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Address Autocomplete</p>
                  <p className="text-muted-foreground">Google Places API</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">ETA Calculations</p>
                  <p className="text-muted-foreground">Real-time arrival estimates</p>
                </div>
              </CardContent>
            </Card>

            {/* Payments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-brand" />
                  Payments
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold mb-1">Stripe Integration</p>
                  <p className="text-muted-foreground">Card payments, Apple Pay, Google Pay</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Wallet System</p>
                  <p className="text-muted-foreground">Top-up and use balance</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Cash Option</p>
                  <p className="text-muted-foreground">Pay driver directly</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Receipts</p>
                  <p className="text-muted-foreground">Email and in-app receipts</p>
                </div>
              </CardContent>
            </Card>

            {/* Notifications */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-brand" />
                  Push Notifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold mb-1">Ride Updates</p>
                  <p className="text-muted-foreground">Driver accepted, arrived, completed</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Payment Alerts</p>
                  <p className="text-muted-foreground">Successful payments, refunds</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Promo Notifications</p>
                  <p className="text-muted-foreground">Special offers and discounts</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Driver Alerts</p>
                  <p className="text-muted-foreground">New ride requests nearby</p>
                </div>
              </CardContent>
            </Card>

            {/* Real-time */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-brand" />
                  Real-time Features
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="font-semibold mb-1">WebSocket Connection</p>
                  <p className="text-muted-foreground">Live ride status updates</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Driver Location</p>
                  <p className="text-muted-foreground">Update location every 5 seconds</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">In-app Chat</p>
                  <p className="text-muted-foreground">Passenger-Driver messaging</p>
                </div>
                <div>
                  <p className="font-semibold mb-1">Ride Matching</p>
                  <p className="text-muted-foreground">AI-powered driver assignment</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* DEPLOYMENT */}
        <TabsContent value="deployment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Deployment Guide</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* iOS Deployment */}
              <div>
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Apple className="w-5 h-5" />
                  iOS App Store Deployment
                </h3>
                <div className="space-y-3">
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">1. Apple Developer Account</p>
                    <p className="text-sm text-muted-foreground">$99/year - https://developer.apple.com</p>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">2. Create App ID & Certificates</p>
                    <p className="text-sm text-muted-foreground">Bundle ID: com.joltcab.passenger</p>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">3. Configure Xcode</p>
                    <p className="text-sm text-muted-foreground">Signing & Capabilities, Push Notifications</p>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">4. Build Archive</p>
                    <div className="bg-muted/50 rounded p-2 font-mono text-xs mt-2">
                      xcodebuild archive -workspace ios/JoltCabMobile.xcworkspace -scheme JoltCabMobile -archivePath build/JoltCabMobile.xcarchive
                    </div>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">5. Upload to App Store Connect</p>
                    <p className="text-sm text-muted-foreground">Use Xcode Organizer or Transporter app</p>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">6. TestFlight</p>
                    <p className="text-sm text-muted-foreground">Internal/External testing before release</p>
                  </div>
                </div>
              </div>

              {/* Android Deployment */}
              <div>
                <h3 className="font-bold mb-3 flex items-center gap-2">
                  <Smartphone className="w-5 h-5" />
                  Android Play Store Deployment
                </h3>
                <div className="space-y-3">
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">1. Google Play Console Account</p>
                    <p className="text-sm text-muted-foreground">$25 one-time fee</p>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">2. Generate Release Key</p>
                    <div className="bg-muted/50 rounded p-2 font-mono text-xs mt-2">
                      keytool -genkeypair -v -storetype PKCS12 -keystore joltcab.keystore -alias joltcab -keyalg RSA -keysize 2048 -validity 10000
                    </div>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">3. Configure gradle.properties</p>
                    <div className="bg-muted/50 rounded p-2 font-mono text-xs mt-2">
                      MYAPP_RELEASE_STORE_FILE=joltcab.keystore<br/>
                      MYAPP_RELEASE_KEY_ALIAS=joltcab<br/>
                      MYAPP_RELEASE_STORE_PASSWORD=***<br/>
                      MYAPP_RELEASE_KEY_PASSWORD=***
                    </div>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">4. Build Release APK/AAB</p>
                    <div className="bg-muted/50 rounded p-2 font-mono text-xs mt-2">
                      cd android<br/>
                      ./gradlew bundleRelease
                    </div>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">5. Upload to Play Console</p>
                    <p className="text-sm text-muted-foreground">Internal testing → Closed testing → Production</p>
                  </div>
                  <div className="border-l-4 border-brand pl-4">
                    <p className="font-semibold">6. Complete Store Listing</p>
                    <p className="text-sm text-muted-foreground">Screenshots, descriptions, privacy policy</p>
                  </div>
                </div>
              </div>

              {/* Important Notes */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-bold text-yellow-900 mb-2">⚠️ Important Notes</h4>
                <ul className="space-y-2 text-sm text-yellow-800">
                  <li>• Update app version in package.json, Info.plist, and build.gradle</li>
                  <li>• Test thoroughly on real devices before release</li>
                  <li>• Prepare App Store/Play Store assets (screenshots, descriptions)</li>
                  <li>• Configure Firebase for push notifications</li>
                  <li>• Set up proper error tracking (Sentry, Bugsnag)</li>
                  <li>• Review platform guidelines for ride-hailing apps</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}