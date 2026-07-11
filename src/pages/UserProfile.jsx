import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  Car,
  Building,
  Hotel,
  Radio,
  ArrowLeft,
  MessageCircle,
  Award,
  TrendingUp,
  Clock,
  Shield,
  UserPlus,
  UserCheck,
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";
import ProfileTimeline from "@/components/social/ProfileTimeline";

export default function UserProfile() {
  const [currentUser, setCurrentUser] = useState(null);
  const [profileEmail, setProfileEmail] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    loadCurrentUser();
    getProfileEmail();
  }, []);

  // Check if current user follows this profile
  const { data: followData } = useQuery({
    queryKey: ["followStatus", currentUser?.email, profileEmail],
    queryFn: async () => {
      const follows = await base44.entities.Follow.filter({
        follower_email: currentUser.email,
        following_email: profileEmail,
      });
      return follows[0] || null;
    },
    enabled: !!currentUser?.email && !!profileEmail,
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (followData) {
        await base44.entities.Follow.delete(followData.id);
      } else {
        await base44.entities.Follow.create({
          follower_email: currentUser.email,
          following_email: profileEmail,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["followStatus", currentUser?.email, profileEmail]);
    },
  });

  const loadCurrentUser = async () => {
    try {
      const user = await base44.auth.me();
      setCurrentUser(user);
    } catch (error) {
      console.log("Not logged in");
    }
  };

  const getProfileEmail = () => {
    const params = new URLSearchParams(window.location.search);
    const email = params.get("email");
    setProfileEmail(email);
  };

  // Fetch user data
  const { data: user } = useQuery({
    queryKey: ["user", profileEmail],
    queryFn: async () => {
      const users = await base44.asServiceRole.entities.User.filter({ email: profileEmail });
      return users[0];
    },
    enabled: !!profileEmail,
  });

  // Fetch role-specific profile
  const { data: roleProfile } = useQuery({
    queryKey: ["roleProfile", profileEmail, user?.role],
    queryFn: async () => {
      if (!user?.role) return null;

      const profileMap = {
        driver: "DriverProfile",
        corporate: "CorporateProfile",
        hotel: "HotelProfile",
        dispatcher: "DispatcherProfile",
        partner: "PartnerProfile",
      };

      const entityName = profileMap[user.role];
      if (!entityName) return null;

      const profiles = await base44.asServiceRole.entities[entityName].filter({ user_email: profileEmail });
      return profiles[0];
    },
    enabled: !!user?.role && !!profileEmail,
  });

  // Fetch rides/trips stats
  const { data: ridesStats } = useQuery({
    queryKey: ["ridesStats", profileEmail, user?.role],
    queryFn: async () => {
      if (user?.role === "driver") {
        const rides = await base44.asServiceRole.entities.Ride.filter({ driver_email: profileEmail });
        return {
          total: rides.length,
          completed: rides.filter((r) => r.status === "completed").length,
          rating: roleProfile?.rating || 5,
        };
      } else if (user?.role === "user" || user?.role === "passenger") {
        const rides = await base44.asServiceRole.entities.Ride.filter({ passenger_email: profileEmail });
        return {
          total: rides.length,
          completed: rides.filter((r) => r.status === "completed").length,
        };
      }
      return null;
    },
    enabled: !!user?.role && !!profileEmail && !!roleProfile,
  });

  const getRoleIcon = (role) => {
    const icons = {
      user: User,
      passenger: User,
      driver: Car,
      corporate: Building,
      hotel: Hotel,
      dispatcher: Radio,
      partner: Award,
      admin: Shield,
    };
    return icons[role] || User;
  };

  const getRoleBadgeColor = (role) => {
    const colors = {
      user: "bg-blue-100 dark:bg-blue-500/15 text-blue-800",
      passenger: "bg-blue-100 dark:bg-blue-500/15 text-blue-800",
      driver: "bg-green-100 dark:bg-green-500/15 text-green-800",
      corporate: "bg-purple-100 dark:bg-purple-500/15 text-purple-800",
      hotel: "bg-pink-100 text-pink-800",
      dispatcher: "bg-yellow-100 text-yellow-800",
      partner: "bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800",
      admin: "bg-red-100 dark:bg-red-500/15 text-red-800",
    };
    return colors[role] || "bg-muted text-gray-800";
  };

  if (!profileEmail) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-12 text-center">
            <User className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-muted-foreground">No user email provided</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-6">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const RoleIcon = getRoleIcon(user.role);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => window.history.back()}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Cover Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <div className="h-64 bg-gradient-to-r from-brand to-brand-dark rounded-3xl" />
          
          {/* Profile Image */}
          <div className="absolute -bottom-20 left-8">
            <div className="relative">
              <div className="w-40 h-40 rounded-full border-8 border-white bg-card overflow-hidden shadow-xl">
                {user.profile_image ? (
                  <img
                    src={user.profile_image}
                    alt={user.full_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-brand to-brand-dark flex items-center justify-center">
                    <User className="w-20 h-20 text-white" />
                  </div>
                )}
              </div>
              <div className={`absolute -bottom-2 -right-2 w-16 h-16 ${getRoleBadgeColor(user.role)} rounded-full flex items-center justify-center border-4 border-white shadow-lg`}>
                <RoleIcon className="w-8 h-8" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Profile Info */}
        <div className="pt-24 px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-4xl font-bold text-foreground mb-2">{user.full_name}</h1>
              <Badge className={`${getRoleBadgeColor(user.role)} text-sm px-3 py-1 capitalize`}>
                {user.role}
              </Badge>
            </div>

            {currentUser && currentUser.email !== user.email && (
              <div className="flex gap-2">
                <Button
                  variant={followData ? "outline" : "default"}
                  className={followData ? "" : "bg-brand hover:bg-brand-dark"}
                  onClick={() => followMutation.mutate()}
                  disabled={followMutation.isPending}
                >
                  {followData ? (
                    <>
                      <UserCheck className="w-4 h-4 mr-2" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" />
                      Follow
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() =>
                    (window.location.href = createPageUrl("Messages"))
                  }
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message
                </Button>
              </div>
            )}
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-6 text-center">
                <Calendar className="w-8 h-8 text-brand mx-auto mb-2" />
                <p className="text-2xl font-bold text-foreground">
                  {user.created_date ? format(new Date(user.created_date), "MMM yyyy") : "N/A"}
                </p>
                <p className="text-sm text-muted-foreground">Member Since</p>
              </CardContent>
            </Card>

            {ridesStats && (
              <>
                <Card>
                  <CardContent className="p-6 text-center">
                    <Car className="w-8 h-8 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{ridesStats.total}</p>
                    <p className="text-sm text-muted-foreground">Total Trips</p>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6 text-center">
                    <Award className="w-8 h-8 text-green-600 dark:text-green-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-foreground">{ridesStats.completed}</p>
                    <p className="text-sm text-muted-foreground">Completed</p>
                  </CardContent>
                </Card>
              </>
            )}

            {ridesStats?.rating && (
              <Card>
                <CardContent className="p-6 text-center">
                  <Star className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-foreground">{ridesStats.rating.toFixed(1)}</p>
                  <p className="text-sm text-muted-foreground">Rating</p>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* About Card */}
            <Card>
              <CardContent className="p-6">
                <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-brand" />
                  About
                </h3>
                <div className="space-y-3">
                  {user.email && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Mail className="w-5 h-5" />
                      <span>{user.email}</span>
                    </div>
                  )}

                  {user.phone && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Phone className="w-5 h-5" />
                      <span>{user.phone}</span>
                    </div>
                  )}

                  {user.city && (
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <MapPin className="w-5 h-5" />
                      <span>
                        {user.city}
                        {user.country && `, ${user.country}`}
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Role-Specific Info */}
            {roleProfile && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <RoleIcon className="w-5 h-5 text-brand" />
                    {user.role === "driver" && "Driver Info"}
                    {user.role === "corporate" && "Company Info"}
                    {user.role === "hotel" && "Hotel Info"}
                    {user.role === "dispatcher" && "Dispatcher Info"}
                    {user.role === "partner" && "Partner Info"}
                  </h3>
                  <div className="space-y-3">
                    {user.role === "driver" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Vehicle:</span>
                          <span className="font-medium">
                            {roleProfile.vehicle_make} {roleProfile.vehicle_model}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Service Type:</span>
                          <span className="font-medium">{roleProfile.service_type_name || "N/A"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Trips:</span>
                          <span className="font-medium">{roleProfile.total_trips || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <Badge className={roleProfile.is_online ? "bg-green-100 dark:bg-green-500/15 text-green-800" : "bg-muted text-gray-800"}>
                            {roleProfile.is_online ? "Online" : "Offline"}
                          </Badge>
                        </div>
                      </>
                    )}

                    {user.role === "corporate" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Company:</span>
                          <span className="font-medium">{roleProfile.company_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Contact:</span>
                          <span className="font-medium">{roleProfile.contact_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Employees:</span>
                          <span className="font-medium">{roleProfile.employee_count || "N/A"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <Badge className={roleProfile.status === "active" ? "bg-green-100 dark:bg-green-500/15 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {roleProfile.status}
                          </Badge>
                        </div>
                      </>
                    )}

                    {user.role === "hotel" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Hotel:</span>
                          <span className="font-medium">{roleProfile.hotel_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Contact:</span>
                          <span className="font-medium">{roleProfile.contact_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Rating:</span>
                          <span className="font-medium flex items-center gap-1">
                            {roleProfile.star_rating}
                            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <Badge className={roleProfile.status === "active" ? "bg-green-100 dark:bg-green-500/15 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {roleProfile.status}
                          </Badge>
                        </div>
                      </>
                    )}

                    {user.role === "dispatcher" && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Name:</span>
                          <span className="font-medium">{roleProfile.dispatcher_name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Dispatched:</span>
                          <span className="font-medium">{roleProfile.total_dispatched || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <Badge className={roleProfile.status === "active" ? "bg-green-100 dark:bg-green-500/15 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {roleProfile.status}
                          </Badge>
                        </div>
                      </>
                    )}
                  </div>
                  </CardContent>
                  </Card>
                  )}
                  </div>
                  </div>

                  {/* Timeline / Wall - Facebook Style */}
                  <div className="px-8">
                  <ProfileTimeline profileUser={user} currentUser={currentUser} />
                  </div>
                  </div>
                  </div>
                  );
                  }