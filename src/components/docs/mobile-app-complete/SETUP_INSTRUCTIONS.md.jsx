# 🚀 Setup Instructions

## 1. Prerequisites

### macOS (for iOS development)
```bash
# Install Xcode from App Store
# Install Xcode Command Line Tools
xcode-select --install

# Install CocoaPods
sudo gem install cocoapods

# Install Watchman
brew install watchman

# Install Node.js 18+
brew install node
```

### Windows/Linux (for Android development)
```bash
# Install Android Studio
# Download from: https://developer.android.com/studio

# Install Node.js 18+
# Download from: https://nodejs.org/
```

## 2. Create React Native Project

```bash
# Create new project with TypeScript template
npx react-native@latest init JoltCabMobile --template react-native-template-typescript

cd JoltCabMobile
```

## 3. Install Dependencies

```bash
# Install navigation
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install react-native-gesture-handler react-native-reanimated

# Install data fetching
npm install @tanstack/react-query axios

# Install maps
npm install react-native-maps
npm install @react-native-community/geolocation

# Install payment
npm install @stripe/stripe-react-native

# Install notifications
npm install @notifee/react-native
npm install @react-native-firebase/app @react-native-firebase/messaging

# Install other utilities
npm install react-native-vector-icons react-native-dotenv zustand date-fns
npm install @react-native-async-storage/async-storage
```

## 4. iOS Setup

```bash
cd ios
pod install
cd ..
```

## 5. Android Setup

### android/build.gradle
```gradle
buildscript {
    ext {
        buildToolsVersion = "33.0.0"
        minSdkVersion = 21
        compileSdkVersion = 33
        targetSdkVersion = 33
    }
    // ...
}
```

### android/app/src/main/AndroidManifest.xml
```xml
<manifest>
    <!-- Add permissions -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
    
    <application>
        <!-- Google Maps API Key -->
        <meta-data
            android:name="com.google.android.geo.API_KEY"
            android:value="YOUR_GOOGLE_MAPS_API_KEY"/>
    </application>
</manifest>
```

## 6. Create .env File

```env
API_URL=https://your-base44-app.com/api
GOOGLE_MAPS_API_KEY=your_google_maps_key
STRIPE_PUBLISHABLE_KEY=your_stripe_key
```

## 7. Configure Google Maps

### iOS - ios/Podfile
```ruby
# Add this line
pod 'GoogleMaps'
pod 'Google-Maps-iOS-Utils'
```

### iOS - ios/JoltCabMobile/AppDelegate.mm
```objective-c
#import <GoogleMaps/GoogleMaps.h>

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [GMSServices provideAPIKey:@"YOUR_GOOGLE_MAPS_API_KEY"];
  // ...
}
```

## 8. Run the App

```bash
# iOS
npm run ios
# or
npx react-native run-ios

# Android
npm run android
# or
npx react-native run-android
```

## 9. Common Issues

### iOS Pod Install Fails
```bash
cd ios
pod deintegrate
pod install
cd ..
```

### Android Build Fails
```bash
cd android
./gradlew clean
cd ..
npm run android
```

### Metro Bundler Cache Issues
```bash
npm start -- --reset-cache
```

## 10. Production Build

### iOS
```bash
# Open Xcode
open ios/JoltCabMobile.xcworkspace

# Select "Generic iOS Device"
# Product → Archive
# Upload to App Store Connect
```

### Android
```bash
cd android
./gradlew bundleRelease
# APK will be in: android/app/build/outputs/bundle/release/
``