import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useTranslation } from "@/components/i18n/useTranslation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MapPin,
  Clock,
  DollarSign,
  Star,
  Plus,
  MessageCircle,
  TrendingUp,
  Calendar,
  Car,
} from "lucide-react";
import { motion } from "framer-motion";
import AIChat from "../components/AIChat";
import RideBookingDialog from "../components/booking/RideBookingDialog";

export default function UserDashboard() {
  const { t } = useTranslation();
  const [user, setUser] = useState(null);
  const [showBookingDialog, setShowBookingDialog] = useState(false);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      console.error("Error loading user");
    }
  };

  const { data: rides = [] } = useQuery({
    queryKey: ["userRides"],
    queryFn: () => base44.entities.Ride.filter({ passenger_email: user?.email }, "-created_date", 5),
    enabled: !!user,
  });

  const { data: wallet } = useQuery({
    queryKey: ["wallet"],
    queryFn: () => base44.entities.Wallet.filter({ user_email: user?.email }),
    enabled: !!user,
  });

  const stats = [
    {
      icon: Car,
      label: t('title.total_trips'),
      value: rides.length,
      color: "bg-blue-500",
    },
    {
      icon: DollarSign,
      label: t('title.wallet'),
      value: `$${wallet?.[0]?.balance || 0}`,
      color: "bg-green-500",
    },
    {
      icon: Star,
      label: "Your Rating",
      value: "4.9",
      color: "bg-yellow-500",
    },
    {
      icon: TrendingUp,
      label: "This Month",
      value: rides.filter(r => new Date(r.created_date).getMonth() === new Date().getMonth()).length,
      color: "bg-purple-500",
    },
  ];

  return (
    <>
      <div className="space-y-8">
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-[#15B46A] to-[#0F9456] rounded-3xl p-8 text-white shadow-xl"
        >
          <h1 className="text-3xl font-bold mb-2">
            {t('message.welcome')}, {user?.full_name?.split(' ')[0]}! 👋
          </h1>
          <p className="text-white/90">Ready for your next ride?</p>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4">
          <Button
            size="lg"
            className="h-24 bg-[#15B46A] hover:bg-[#0F9456] text-white text-lg rounded-2xl shadow-lg"
            onClick={() => setShowBookingDialog(true)}
          >
            <Car className="w-6 h-6 mr-3" />
            {t('button.ride_now')}
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="h-24 border-2 border-[#15B46A] text-[#15B46A] hover:bg-[#15B46A] hover:text-white text-lg rounded-2xl"
            onClick={() => window.open("https://wa.me/14707484747?text=Hello%20JoltCab,%20I%20need%20a%20ride", "_blank")}
          >
            <MessageCircle className="w-6 h-6 mr-3" />
            WhatsApp Booking
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</p>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        {/* Recent Rides */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-[#15B46A]" />
              {t('menu.recent_rides')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {rides.length === 0 ? (
              <div className="text-center py-12">
                <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">No rides yet</p>
                <Button className="bg-[#15B46A] hover:bg-[#0F9456]">
                  {t('button.ride_now')}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {rides.map((ride) => (
                  <div
                    key={ride.id}
                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-200 hover:border-[#15B46A] hover:shadow-md transition-all"
                  >
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      ride.status === 'completed' ? 'bg-green-100' :
                      ride.status === 'in_progress' ? 'bg-blue-100' :
                      'bg-gray-100'
                    }`}>
                      <MapPin className={`w-6 h-6 ${
                        ride.status === 'completed' ? 'text-green-600' :
                        ride.status === 'in_progress' ? 'text-blue-600' :
                        'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">{ride.pickup_location}</p>
                      <p className="text-sm text-gray-500">to {ride.dropoff_location}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-[#15B46A]">${ride.agreed_price}</p>
                      <p className="text-xs text-gray-500 capitalize">{t(`status.${ride.status}`)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Booking Dialog */}
      {showBookingDialog && user && (
        <RideBookingDialog
          isOpen={showBookingDialog}
          onClose={() => setShowBookingDialog(false)}
          user={user}
        />
      )}

      {/* AI Chat Component */}
      <AIChat role="user" />
    </>
  );
}