import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Users, UserPlus, UserMinus, Search, ArrowLeft, MessageCircle, Star } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function Connections() {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
    } catch (error) {
      window.location.href = createPageUrl("UniversalLogin");
    }
  };

  // Fetch following
  const { data: following = [] } = useQuery({
    queryKey: ["following"],
    queryFn: async () => {
      const follows = await base44.entities.Follow.filter({ follower_email: user.email });
      const users = await Promise.all(
        follows.map(async (f) => {
          const userData = await base44.asServiceRole.entities.User.filter({ email: f.following_email });
          return { ...userData[0], followId: f.id, isFavorite: f.is_favorite };
        })
      );
      return users;
    },
    enabled: !!user,
  });

  // Fetch followers
  const { data: followers = [] } = useQuery({
    queryKey: ["followers"],
    queryFn: async () => {
      const follows = await base44.entities.Follow.filter({ following_email: user.email });
      const users = await Promise.all(
        follows.map(async (f) => {
          const userData = await base44.asServiceRole.entities.User.filter({ email: f.follower_email });
          return userData[0];
        })
      );
      return users;
    },
    enabled: !!user,
  });

  // Fetch all users for discovery
  const { data: allUsers = [] } = useQuery({
    queryKey: ["allUsers"],
    queryFn: async () => {
      const users = await base44.asServiceRole.entities.User.list("-created_date", 100);
      const followingEmails = following.map(f => f.email);
      return users.filter(u => u.email !== user.email && !followingEmails.includes(u.email));
    },
    enabled: !!user && following.length > 0,
  });

  const unfollowMutation = useMutation({
    mutationFn: async (followId) => {
      await base44.entities.Follow.delete(followId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["following"]);
      queryClient.invalidateQueries(["allUsers"]);
    },
  });

  const followMutation = useMutation({
    mutationFn: async (userEmail) => {
      await base44.entities.Follow.create({
        follower_email: user.email,
        following_email: userEmail,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["following"]);
      queryClient.invalidateQueries(["allUsers"]);
    },
  });

  const toggleFavoriteMutation = useMutation({
    mutationFn: async ({ followId, isFavorite }) => {
      await base44.entities.Follow.update(followId, { is_favorite: !isFavorite });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["following"]);
    },
  });

  const filteredFollowing = following.filter(u =>
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredFollowers = followers.filter(u =>
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredAllUsers = allUsers.filter(u =>
    u.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/50">
      {/* Header */}
      <div className="bg-card border-b sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => window.location.href = createPageUrl("SocialFeed")}
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <h1 className="text-2xl font-bold text-brand">Connections</h1>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search people..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <Tabs defaultValue="following">
          <TabsList className="w-full">
            <TabsTrigger value="following" className="flex-1">
              <Users className="w-4 h-4 mr-2" />
              Following ({following.length})
            </TabsTrigger>
            <TabsTrigger value="followers" className="flex-1">
              <User className="w-4 h-4 mr-2" />
              Followers ({followers.length})
            </TabsTrigger>
            <TabsTrigger value="discover" className="flex-1">
              <UserPlus className="w-4 h-4 mr-2" />
              Discover
            </TabsTrigger>
          </TabsList>

          {/* Following */}
          <TabsContent value="following" className="space-y-4 mt-6">
            {filteredFollowing.map((followedUser) => (
              <Card key={followedUser.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div
                    className="flex items-center gap-3 cursor-pointer flex-1"
                    onClick={() => window.location.href = createPageUrl(`UserProfile?email=${followedUser.email}`)}
                  >
                    {followedUser.profile_image ? (
                      <img src={followedUser.profile_image} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
                        {followedUser.full_name?.[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-foreground">{followedUser.full_name}</p>
                      <p className="text-sm text-muted-foreground capitalize">{followedUser.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleFavoriteMutation.mutate({
                        followId: followedUser.followId,
                        isFavorite: followedUser.isFavorite
                      })}
                    >
                      <Star className={`w-4 h-4 ${followedUser.isFavorite ? "fill-yellow-400 text-yellow-400" : ""}`} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => window.location.href = createPageUrl("Messages")}
                    >
                      <MessageCircle className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => unfollowMutation.mutate(followedUser.followId)}
                    >
                      <UserMinus className="w-4 h-4 mr-2" />
                      Unfollow
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Followers */}
          <TabsContent value="followers" className="space-y-4 mt-6">
            {filteredFollowers.map((follower) => (
              <Card key={follower.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div
                    className="flex items-center gap-3 cursor-pointer flex-1"
                    onClick={() => window.location.href = createPageUrl(`UserProfile?email=${follower.email}`)}
                  >
                    {follower.profile_image ? (
                      <img src={follower.profile_image} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
                        {follower.full_name?.[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-foreground">{follower.full_name}</p>
                      <p className="text-sm text-muted-foreground capitalize">{follower.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Discover */}
          <TabsContent value="discover" className="space-y-4 mt-6">
            {filteredAllUsers.map((discoveredUser) => (
              <Card key={discoveredUser.id}>
                <CardContent className="p-4 flex items-center justify-between">
                  <div
                    className="flex items-center gap-3 cursor-pointer flex-1"
                    onClick={() => window.location.href = createPageUrl(`UserProfile?email=${discoveredUser.email}`)}
                  >
                    {discoveredUser.profile_image ? (
                      <img src={discoveredUser.profile_image} className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
                        {discoveredUser.full_name?.[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-foreground">{discoveredUser.full_name}</p>
                      <p className="text-sm text-muted-foreground capitalize">{discoveredUser.role}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => followMutation.mutate(discoveredUser.email)}
                  >
                    <UserPlus className="w-4 h-4 mr-2" />
                    Follow
                  </Button>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}