import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Home, Users, MessageCircle, Bell, TrendingUp, User } from "lucide-react";
import { motion } from "framer-motion";
import CreatePost from "../components/social/CreatePost";
import PostCard from "../components/social/PostCard";
import UserSuggestions from "../components/social/UserSuggestions";
import { createPageUrl } from "@/utils";

export default function SocialFeed() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState("feed");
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

  // Fetch posts
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["posts", activeTab],
    queryFn: async () => {
      if (activeTab === "my-posts") {
        return await base44.entities.Post.filter({ user_email: user.email }, "-created_date", 50);
      } else if (activeTab === "following") {
        const following = await base44.entities.Follow.filter({ follower_email: user.email });
        const followingEmails = following.map(f => f.following_email);
        const allPosts = await base44.entities.Post.list("-created_date", 100);
        return allPosts.filter(p => followingEmails.includes(p.user_email));
      } else {
        return await base44.entities.Post.filter({ visibility: "public" }, "-created_date", 50);
      }
    },
    enabled: !!user,
    refetchInterval: 5000,
  });

  // Fetch unread messages count
  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["unreadMessages"],
    queryFn: async () => {
      const messages = await base44.entities.Message.filter({ 
        receiver_email: user.email, 
        is_read: false 
      });
      return messages.length;
    },
    enabled: !!user,
    refetchInterval: 3000,
  });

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
      <div className="bg-card border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-brand">JoltCab Social</h1>
            
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => window.location.href = createPageUrl("Messages")}
                className="relative"
              >
                <MessageCircle className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => window.location.href = createPageUrl("Notifications")}
              >
                <Bell className="w-5 h-5" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => window.location.href = createPageUrl("Profile")}
              >
                {user.profile_image ? (
                  <img src={user.profile_image} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <User className="w-5 h-5" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Sidebar */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="p-4">
              <div className="flex items-center gap-3 mb-4">
                {user.profile_image ? (
                  <img src={user.profile_image} className="w-12 h-12 rounded-full object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center">
                    <User className="w-6 h-6 text-white" />
                  </div>
                )}
                <div>
                  <p className="font-semibold text-foreground">{user.full_name}</p>
                  <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
                </div>
              </div>

              <Button
                variant="outline"
                className="w-full"
                onClick={() => window.location.href = createPageUrl(`UserProfile?email=${user.email}`)}
              >
                View Profile
              </Button>
            </Card>

            <Card className="p-4">
              <h3 className="font-semibold text-foreground mb-3">Quick Links</h3>
              <div className="space-y-2">
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => window.location.href = createPageUrl("Connections")}
                >
                  <Users className="w-4 h-4 mr-2" />
                  My Connections
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => window.location.href = createPageUrl("Messages")}
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Messages
                </Button>
                <Button
                  variant="ghost"
                  className="w-full justify-start"
                  onClick={() => window.location.href = createPageUrl("RideHistory")}
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  My Trips
                </Button>
              </div>
            </Card>
          </div>

          {/* Main Feed */}
          <div className="lg:col-span-6 space-y-6">
            <CreatePost user={user} />

            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="w-full">
                <TabsTrigger value="feed" className="flex-1">
                  <Home className="w-4 h-4 mr-2" />
                  Feed
                </TabsTrigger>
                <TabsTrigger value="following" className="flex-1">
                  <Users className="w-4 h-4 mr-2" />
                  Following
                </TabsTrigger>
                <TabsTrigger value="my-posts" className="flex-1">
                  <User className="w-4 h-4 mr-2" />
                  My Posts
                </TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab} className="space-y-4 mt-4">
                {isLoading ? (
                  <div className="flex justify-center py-12">
                    <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin" />
                  </div>
                ) : posts.length === 0 ? (
                  <Card className="p-12 text-center">
                    <p className="text-muted-foreground">No posts yet</p>
                  </Card>
                ) : (
                  posts.map((post, index) => (
                    <motion.div
                      key={post.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <PostCard post={post} currentUser={user} />
                    </motion.div>
                  ))
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Sidebar */}
          <div className="lg:col-span-3">
            <UserSuggestions currentUser={user} />
          </div>
        </div>
      </div>
    </div>
  );
}