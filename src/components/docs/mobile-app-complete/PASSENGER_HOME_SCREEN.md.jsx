# 🏠 Passenger Home Screen

## src/screens/passenger/HomeScreen.js

```javascript
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { base44 } from '../../api/base44Client';
import { useQuery } from '@tanstack/react-query';

export default function HomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get nearby drivers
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
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  useEffect(() => {
    getCurrentLocation();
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
        setLoading(false);
      },
      (error) => {
        console.error(error);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 1000 }
    );
  };

  const handleBookRide = () => {
    navigation.navigate('BookRide', { currentLocation: location });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#15B46A" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {location && (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          region={location}
          showsUserLocation
          showsMyLocationButton
        >
          {/* Nearby Drivers */}
          {nearbyDrivers.map((driver, index) => (
            <Marker
              key={index}
              coordinate={{
                latitude: driver.current_lat,
                longitude: driver.current_lng,
              }}
              title={driver.driver_name}
              description={`${driver.eta_minutes} min away`}
              image={require('../../assets/car-marker.png')}
            />
          ))}
        </MapView>
      )}

      {/* Bottom Sheet */}
      <View style={styles.bottomSheet}>
        <Text style={styles.title}>Where are you going?</Text>
        
        {/* Available Drivers */}
        <View style={styles.infoRow}>
          <Text style={styles.infoText}>
            🚗 {nearbyDrivers.length} drivers nearby
          </Text>
        </View>

        {/* Book Ride Button */}
        <TouchableOpacity
          style={styles.bookButton}
          onPress={handleBookRide}
          activeOpacity={0.8}
        >
          <Text style={styles.bookButtonText}>Book a Ride</Text>
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('RideHistory')}
          >
            <Text style={styles.quickActionText}>📋 History</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Wallet')}
          >
            <Text style={styles.quickActionText}>💳 Wallet</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.quickActionText}>👤 Profile</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 16,
  },
  infoRow: {
    marginBottom: 16,
  },
  infoText: {
    fontSize: 16,
    color: '#6B7280',
  },
  bookButton: {
    backgroundColor: '#15B46A',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#15B46A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  quickActionButton: {
    padding: 12,
  },
  quickActionText: {
    fontSize: 14,
    color: '#6B7280',
  },
});
``