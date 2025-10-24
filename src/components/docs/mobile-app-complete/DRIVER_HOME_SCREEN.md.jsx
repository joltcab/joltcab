# 🚗 Driver Home Screen

## src/screens/driver/DriverHomeScreen.js

```javascript
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { base44 } from '../../api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function DriverHomeScreen({ navigation }) {
  const [location, setLocation] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const queryClient = useQueryClient();

  // Get driver profile
  const { data: driverProfile } = useQuery({
    queryKey: ['driverProfile'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const profiles = await base44.entities.DriverProfile.filter({
        user_email: user.email,
      });
      return profiles[0];
    },
  });

  // Get active ride
  const { data: activeRide } = useQuery({
    queryKey: ['activeRide'],
    queryFn: async () => {
      const user = await base44.auth.me();
      const rides = await base44.entities.Ride.filter({
        driver_email: user.email,
        status: 'in_progress',
      });
      return rides[0];
    },
    refetchInterval: 5000,
  });

  // Update online status
  const toggleOnlineMutation = useMutation({
    mutationFn: async (isOnline) => {
      await base44.entities.DriverProfile.update(driverProfile.id, {
        is_online: isOnline,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['driverProfile']);
    },
  });

  useEffect(() => {
    startLocationTracking();
    return () => {
      if (watchId) {
        Geolocation.clearWatch(watchId);
      }
    };
  }, []);

  const startLocationTracking = () => {
    const id = Geolocation.watchPosition(
      async (position) => {
        const newLocation = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.0922,
          longitudeDelta: 0.0421,
        };
        setLocation(newLocation);

        // Update driver location on server if online
        if (driverProfile?.is_online) {
          try {
            await base44.functions.invoke('updateDriverLocation', {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              heading: position.coords.heading || 0,
              speed: position.coords.speed || 0,
            });
          } catch (error) {
            console.error('Failed to update location:', error);
          }
        }
      },
      (error) => console.error(error),
      {
        enableHighAccuracy: true,
        distanceFilter: 10,
        interval: 5000,
      }
    );
    setWatchId(id);
  };

  const handleToggleOnline = () => {
    const newStatus = !driverProfile?.is_online;
    toggleOnlineMutation.mutate(newStatus);
    
    Alert.alert(
      newStatus ? '🟢 You are Online!' : '⚫ You are Offline',
      newStatus
        ? 'You will start receiving ride requests'
        : 'You will not receive ride requests'
    );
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

      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.onlineToggleContainer}>
          <Text style={styles.onlineLabel}>
            {driverProfile?.is_online ? '🟢 ONLINE' : '⚫ OFFLINE'}
          </Text>
          <Switch
            value={driverProfile?.is_online || false}
            onValueChange={handleToggleOnline}
            trackColor={{ false: '#D1D5DB', true: '#15B46A' }}
            thumbColor="white"
          />
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{driverProfile?.total_trips || 0}</Text>
            <Text style={styles.statLabel}>Trips</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>
              ⭐ {driverProfile?.rating?.toFixed(1) || '5.0'}
            </Text>
            <Text style={styles.statLabel}>Rating</Text>
          </View>
        </View>
      </View>

      {/* Active Ride Card */}
      {activeRide && (
        <View style={styles.rideCard}>
          <Text style={styles.rideTitle}>Active Ride</Text>
          <Text style={styles.rideDestination}>
            📍 {activeRide.dropoff_location}
          </Text>
          <TouchableOpacity
            style={styles.navigateButton}
            onPress={() => navigation.navigate('ActiveRide', { ride: activeRide })}
          >
            <Text style={styles.navigateButtonText}>View Details →</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Quick Actions */}
      {!activeRide && (
        <View style={styles.quickActionsCard}>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Earnings')}
          >
            <Text style={styles.quickActionText}>💰 Earnings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('RideHistory')}
          >
            <Text style={styles.quickActionText}>📋 History</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.quickActionButton}
            onPress={() => navigation.navigate('Profile')}
          >
            <Text style={styles.quickActionText}>⚙️ Settings</Text>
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
  onlineToggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    marginBottom: 12,
  },
  onlineLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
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
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  navigateButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  quickActionsCard: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-around',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  quickActionButton: {
    padding: 12,
  },
  quickActionText: {
    fontSize: 16,
  },
});
``