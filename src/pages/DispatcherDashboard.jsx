import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Radio, MapPin, DollarSign, Calendar, TrendingUp, Clock,
  Users, Car, CheckCircle, Loader2, Plus, CreditCard
} from "lucide-react";
import { motion } from "framer-motion";
import CreateTripDialog from "../components/dispatcher/CreateTripDialog";
import BankDetailsDialog from "../components/dispatcher/BankDetailsDialog";
import DispatcherRidesList from "../components/dispatcher/DispatcherRidesList";
import DispatcherMap from "../components/dispatcher/DispatcherMap";
import { createPageUrl } from "@/utils";

export default function DispatcherDashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCreateTrip, setShowCreateTrip] = useState(false);
  const [showBankDetails, setShowBankDetails] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      
      if (userData.role !== 'dispatcher') {
        window.location.href = createPageUrl('Home');
        return;
      }

      // Load dispatcher profile
      const profiles = await base44.entities.DispatcherProfile.filter({
        user_email: userData.email
      });
      
      if (profiles[0]) {
        setProfile(profiles[0]);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    } finally {
      setLoading(false);
    }
  };

  // Get dispatcher's rides
  const { data: rides = [], refetch: refetchRides } = useQuery({
    queryKey: ['dispatcherRides', user?.email],
    queryFn: async () => {
      const allRides = await base44.entities.Ride.filter({});
      // Filter rides dispatched by this dispatcher (we'll add dispatcher_email field)
      return allRides.filter(r => r.dispatcher_email === user?.email);
    },
    enabled: !!user,
  });

  // Get scheduled rides
  const { data: scheduledRides = [] } = useQuery({
    queryKey: ['scheduledRides', user?.email],
    queryFn: async () => {
      const scheduled = await base44.entities.ScheduledRide.filter({});
      // Filter by dispatcher
      const dispatcherScheduled = scheduled.filter(s => {
        // Find the related ride
        const ride = rides.find(r => r.id === s.ride_id);
        return ride && ride.dispatcher_email === user?.email;
      });
      return dispatcherScheduled;
    },
    enabled: !!user && rides.length > 0,
  });

  // Calculate stats
  const activeRides = rides.filter(r => ['accepted', 'in_progress'].includes(r.status));
  const completedToday = rides.filter(r => {
    if (r.status !== 'completed') return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const rideDate = new Date(r.created_date);
    return rideDate >= today;
  });

  const totalEarnings = rides
    .filter(r => r.status === 'completed')
    .reduce((sum, r) => {
      const commission = (r.agreed_price || 0) * ((profile?.commission_rate || 5) / 100);
      return sum + commission;
    }, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-12 h-12 text-[#15B46A] animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Dispatcher Dashboard</h1>
            <p className="text-white/90">
              {profile?.dispatcher_name || 'Dispatcher'}
            </p>
          </div>
          <Radio className="w-16 h-16 opacity-20" />
        </div>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-4">
        <Button
          onClick={() => setShowCreateTrip(true)}
          className="h-20 bg-[#15B46A] hover:bg-[#0F9456] text-white text-lg"
        >
          <Plus className="w-6 h-6 mr-2" />
          Create New Trip
        </Button>
        <Button
          onClick={() => setShowBankDetails(true)}
          variant="outline"
          className="h-20 text-lg border-2 border-[#15B46A] text-[#15B46A] hover:bg-[#15B46A] hover:text-white"
        >
          <CreditCard className="w-6 h-6 mr-2" />
          {profile?.bank_account_number ? 'Update' : 'Add'} Bank Details
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-6">
        <Card className="bg-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Active Rides</p>
                <h3 className="text-3xl font-bold text-gray-900">{activeRides.length}</h3>
              </div>
              <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center">
                <Car className="w-7 h-7 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Today's Dispatches</p>
                <h3 className="text-3xl font-bold text-gray-900">{completedToday.length}</h3>
              </div>
              <div className="w-14 h-14 bg-green-100 rounded-2xl flex items-center justify-between">
                <CheckCircle className="w-7 h-7 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Total Earnings</p>
                <h3 className="text-3xl font-bold text-gray-900">${totalEarnings.toFixed(2)}</h3>
              </div>
              <div className="w-14 h-14 bg-yellow-100 rounded-2xl flex items-center justify-center">
                <DollarSign className="w-7 h-7 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white shadow-lg">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">Scheduled Rides</p>
                <h3 className="text-3xl font-bold text-gray-900">{scheduledRides.length}</h3>
              </div>
              <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center">
                <Calendar className="w-7 h-7 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="current" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 lg:w-1/2">
          <TabsTrigger value="current">Current Rides</TabsTrigger>
          <TabsTrigger value="scheduled">Scheduled</TabsTrigger>
          <TabsTrigger value="map">Live Map</TabsTrigger>
        </TabsList>

        <TabsContent value="current">
          <DispatcherRidesList 
            rides={rides.filter(r => r.status !== 'completed' && r.status !== 'cancelled')}
            onRefresh={refetchRides}
          />
        </TabsContent>

        <TabsContent value="scheduled">
          <DispatcherRidesList 
            rides={scheduledRides}
            isScheduled={true}
            onRefresh={refetchRides}
          />
        </TabsContent>

        <TabsContent value="map">
          <DispatcherMap rides={activeRides} />
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <CreateTripDialog
        open={showCreateTrip}
        onClose={() => setShowCreateTrip(false)}
        dispatcherEmail={user?.email}
        onSuccess={() => {
          setShowCreateTrip(false);
          refetchRides();
        }}
      />

      <BankDetailsDialog
        open={showBankDetails}
        onClose={() => setShowBankDetails(false)}
        profile={profile}
        onSuccess={loadUser}
      />
    </div>
  );
}