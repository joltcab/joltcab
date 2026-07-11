import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code } from "lucide-react";

export default function MobileCodeSamples() {
  const base44ClientCode = `// src/api/base44Client.ts
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://your-app.base44.com/api';

export class Base44Client {
  private token: string | null = null;

  async getToken(): Promise<string | null> {
    if (!this.token) {
      this.token = await AsyncStorage.getItem('auth_token');
    }
    return this.token;
  }

  async setToken(token: string) {
    this.token = token;
    await AsyncStorage.setItem('auth_token', token);
  }

  async clearToken() {
    this.token = null;
    await AsyncStorage.removeItem('auth_token');
  }

  // Auth
  auth = {
    login: async (email: string, password: string) => {
      const response = await axios.post(\`\${API_URL}/auth/login\`, {
        email,
        password,
      });
      await this.setToken(response.data.token);
      return response.data.user;
    },

    me: async () => {
      const token = await this.getToken();
      const response = await axios.get(\`\${API_URL}/auth/me\`, {
        headers: { Authorization: \`Bearer \${token}\` },
      });
      return response.data;
    },

    logout: async () => {
      await this.clearToken();
    },
  };

  // Entities
  entities = {
    Ride: {
      create: async (data: any) => {
        const token = await this.getToken();
        const response = await axios.post(\`\${API_URL}/entities/ride\`, data, {
          headers: { Authorization: \`Bearer \${token}\` },
        });
        return response.data;
      },

      list: async () => {
        const token = await this.getToken();
        const response = await axios.get(\`\${API_URL}/entities/ride\`, {
          headers: { Authorization: \`Bearer \${token}\` },
        });
        return response.data;
      },

      update: async (id: string, data: any) => {
        const token = await this.getToken();
        const response = await axios.patch(\`\${API_URL}/entities/ride/\${id}\`, data, {
          headers: { Authorization: \`Bearer \${token}\` },
        });
        return response.data;
      },
    },
  };

  // Functions
  functions = {
    invoke: async (functionName: string, data: any) => {
      const token = await this.getToken();
      const response = await axios.post(
        \`\${API_URL}/functions/\${functionName}\`,
        data,
        { headers: { Authorization: \`Bearer \${token}\` } }
      );
      return response.data;
    },
  };
}

export const base44 = new Base44Client();`;

  const homeScreenCode = `// src/screens/passenger/HomeScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { base44 } from '../../api/base44Client';

export default function HomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [nearbyDrivers, setNearbyDrivers] = useState([]);

  useEffect(() => {
    getCurrentLocation();
    fetchNearbyDrivers();
  }, []);

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        });
      },
      (error) => console.log(error),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
    );
  };

  const fetchNearbyDrivers = async () => {
    try {
      const result = await base44.functions.invoke('findNearbyDrivers', {
        pickup_lat: location?.latitude,
        pickup_lng: location?.longitude,
        max_distance_km: 10,
      });
      setNearbyDrivers(result.drivers || []);
    } catch (error) {
      console.error('Error fetching drivers:', error);
    }
  };

  const handleBookRide = () => {
    navigation.navigate('BookRide');
  };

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
              description={\`\${driver.eta_minutes} min away\`}
            />
          ))}
        </MapView>
      )}

      <View style={styles.bottomSheet}>
        <Text style={styles.title}>Where to?</Text>
        <TouchableOpacity style={styles.bookButton} onPress={handleBookRide}>
          <Text style={styles.bookButtonText}>Book a Ride</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  bookButton: {
    backgroundColor: '#15B46A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});`;

  const driverHomeScreenCode = `// src/screens/driver/DriverHomeScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { base44 } from '../../api/base44Client';

export default function DriverHomeScreen({ navigation }) {
  const [isOnline, setIsOnline] = useState(false);
  const [location, setLocation] = useState(null);
  const [activeRide, setActiveRide] = useState(null);

  useEffect(() => {
    startLocationTracking();
  }, []);

  const startLocationTracking = () => {
    Geolocation.watchPosition(
      async (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        };
        setLocation(newLocation);

        // Update driver location on server
        if (isOnline) {
          await base44.functions.invoke('updateDriverLocation', {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            heading: position.coords.heading,
            speed: position.coords.speed,
          });
        }
      },
      (error) => console.log(error),
      { 
        enableHighAccuracy: true, 
        distanceFilter: 10,
        interval: 5000,
      }
    );
  };

  const toggleOnline = async () => {
    try {
      const newStatus = !isOnline;
      await base44.entities.DriverProfile.update(driverProfile.id, {
        is_online: newStatus,
      });
      setIsOnline(newStatus);
      Alert.alert(
        newStatus ? 'You are online!' : 'You are offline',
        newStatus 
          ? 'You will start receiving ride requests' 
          : 'You will not receive ride requests'
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to update status');
    }
  };

  return (
    <View style={styles.container}>
      {location && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={location}
          showsUserLocation
        />
      )}

      <View style={styles.topBar}>
        <TouchableOpacity
          style={[
            styles.onlineToggle,
            { backgroundColor: isOnline ? '#15B46A' : '#6B7280' },
          ]}
          onPress={toggleOnline}
        >
          <Text style={styles.onlineText}>
            {isOnline ? 'ONLINE' : 'OFFLINE'}
          </Text>
        </TouchableOpacity>
      </View>

      {activeRide && (
        <View style={styles.rideCard}>
          <Text style={styles.rideTitle}>Active Ride</Text>
          <Text style={styles.rideDestination}>
            {activeRide.dropoff_location}
          </Text>
          <TouchableOpacity
            style={styles.navigateButton}
            onPress={() => navigation.navigate('ActiveRide', { ride: activeRide })}
          >
            <Text style={styles.navigateButtonText}>Navigate</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  topBar: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
  },
  onlineToggle: {
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  onlineText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  rideCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  rideTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  rideDestination: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 16,
  },
  navigateButton: {
    backgroundColor: '#15B46A',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  navigateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});`;

  const navigationCode = `// src/navigation/AppNavigator.tsx
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Passenger Screens
import HomeScreen from '../screens/passenger/HomeScreen';
import BookRideScreen from '../screens/passenger/BookRideScreen';
import TrackRideScreen from '../screens/passenger/TrackRideScreen';
import RideHistoryScreen from '../screens/passenger/RideHistoryScreen';
import WalletScreen from '../screens/passenger/WalletScreen';
import ProfileScreen from '../screens/passenger/ProfileScreen';

// Driver Screens
import DriverHomeScreen from '../screens/driver/DriverHomeScreen';
import ActiveRideScreen from '../screens/driver/ActiveRideScreen';
import EarningsScreen from '../screens/driver/EarningsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function PassengerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'History') iconName = 'time';
          else if (route.name === 'Wallet') iconName = 'wallet';
          else if (route.name === 'Profile') iconName = 'person';
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#15B46A',
        tabBarInactiveTintColor: '#6B7280',
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={RideHistoryScreen} />
      <Tab.Screen name="Wallet" component={WalletScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

function DriverTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'car';
          else if (route.name === 'Earnings') iconName = 'cash';
          else if (route.name === 'Profile') iconName = 'person';
          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#15B46A',
        tabBarInactiveTintColor: '#6B7280',
      })}
    >
      <Tab.Screen name="Home" component={DriverHomeScreen} />
      <Tab.Screen name="Earnings" component={EarningsScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const [user, setUser] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return null; // Show splash screen
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : user.role === 'driver' ? (
          <>
            <Stack.Screen name="DriverTabs" component={DriverTabs} />
            <Stack.Screen name="ActiveRide" component={ActiveRideScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="PassengerTabs" component={PassengerTabs} />
            <Stack.Screen name="BookRide" component={BookRideScreen} />
            <Stack.Screen name="TrackRide" component={TrackRideScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}`;

  const notificationServiceCode = `// src/services/NotificationService.ts
import messaging from '@react-native-firebase/messaging';
import notifee, { AndroidImportance } from '@notifee/react-native';
import { base44 } from '../api/base44Client';

class NotificationService {
  async initialize() {
    // Request permissions
    const authStatus = await messaging().requestPermission();
    const enabled =
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL;

    if (enabled) {
      console.log('Authorization status:', authStatus);
      await this.registerDevice();
    }

    // Handle foreground messages
    messaging().onMessage(async (remoteMessage) => {
      await this.displayNotification(remoteMessage);
    });

    // Handle background messages
    messaging().setBackgroundMessageHandler(async (remoteMessage) => {
      console.log('Message handled in the background!', remoteMessage);
    });
  }

  async registerDevice() {
    try {
      const fcmToken = await messaging().getToken();
      console.log('FCM Token:', fcmToken);
      
      // Save token to server
      await base44.functions.invoke('registerDeviceToken', {
        token: fcmToken,
        platform: Platform.OS,
      });
    } catch (error) {
      console.error('Error registering device:', error);
    }
  }

  async displayNotification(message: any) {
    const channelId = await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });

    await notifee.displayNotification({
      title: message.notification.title,
      body: message.notification.body,
      android: {
        channelId,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
        },
      },
      ios: {
        sound: 'default',
      },
    });
  }
}

export default new NotificationService();`;

  const stripePaymentCode = `// src/screens/passenger/PaymentScreen.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { CardField, useStripe } from '@stripe/stripe-react-native';
import { base44 } from '../../api/base44Client';

export default function PaymentScreen({ route, navigation }) {
  const { amount, rideId } = route.params;
  const [loading, setLoading] = useState(false);
  const { confirmPayment } = useStripe();

  const handlePayment = async () => {
    try {
      setLoading(true);

      // Create payment intent
      const { payment_intent } = await base44.functions.invoke('stripePaymentIntent', {
        amount,
        ride_id: rideId,
      });

      // Confirm payment
      const { error, paymentIntent } = await confirmPayment(
        payment_intent.client_secret,
        {
          paymentMethodType: 'Card',
        }
      );

      if (error) {
        Alert.alert('Payment Failed', error.message);
      } else if (paymentIntent) {
        Alert.alert('Success', 'Payment completed successfully!');
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment</Text>
      <Text style={styles.amount}>\${amount.toFixed(2)}</Text>

      <CardField
        postalCodeEnabled={false}
        placeholders={{
          number: '4242 4242 4242 4242',
        }}
        cardStyle={styles.card}
        style={styles.cardContainer}
      />

      <TouchableOpacity
        style={[styles.payButton, loading && styles.payButtonDisabled]}
        onPress={handlePayment}
        disabled={loading}
      >
        <Text style={styles.payButtonText}>
          {loading ? 'Processing...' : \`Pay \$\${amount.toFixed(2)}\`}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  amount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#15B46A',
    marginBottom: 30,
  },
  cardContainer: {
    height: 50,
    marginVertical: 30,
  },
  card: {
    backgroundColor: '#FFFFFF',
  },
  payButton: {
    backgroundColor: '#15B46A',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  payButtonDisabled: {
    opacity: 0.5,
  },
  payButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});`;

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-6">
        <Code className="w-8 h-8 text-brand" />
        <div>
          <h1 className="text-2xl font-bold">Mobile App Code Samples</h1>
          <p className="text-muted-foreground">Copy-paste ready code for your React Native app</p>
        </div>
      </div>

      <Tabs defaultValue="api" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="api">API Client</TabsTrigger>
          <TabsTrigger value="screens">Screens</TabsTrigger>
          <TabsTrigger value="navigation">Navigation</TabsTrigger>
          <TabsTrigger value="notifications">Push</TabsTrigger>
          <TabsTrigger value="payments">Payments</TabsTrigger>
        </TabsList>

        <TabsContent value="api">
          <Card>
            <CardHeader>
              <CardTitle>Base44 API Client</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{base44ClientCode}</code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="screens">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Passenger Home Screen</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                  <code>{homeScreenCode}</code>
                </pre>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Driver Home Screen</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                  <code>{driverHomeScreenCode}</code>
                </pre>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="navigation">
          <Card>
            <CardHeader>
              <CardTitle>React Navigation Setup</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{navigationCode}</code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications">
          <Card>
            <CardHeader>
              <CardTitle>Push Notifications Service</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{notificationServiceCode}</code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>Stripe Payment Integration</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{stripePaymentCode}</code>
              </pre>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}