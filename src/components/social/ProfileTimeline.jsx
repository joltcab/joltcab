import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Heart,
  MessageCircle,
  Share2,
  Send,
  User,
  Car,
  Award,
  MapPin,
  Clock,
  Star,
  TrendingUp,
  Shield,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import { createPageUrl } from "@/utils";

export default function ProfileTimeline({ profileUser, currentUser }) {
  const [activeTab, setActiveTab] = useState("posts");
  const [commentText, setCommentText] = useState("");
  const [activeCommentPost, setActiveCommentPost] = useState(null);
  const queryClient = useQueryClient();

  const isOwnProfile = currentUser?.email === profileUser?.email;

  // Fetch posts
  const { data: posts = [], isLoading: loadingPosts } = useQuery({
    queryKey: ["profilePosts", profileUser?.email],
    queryFn: () =>
      base44.entities.Post.filter(
        { user_email: profileUser.email, visibility: "public" },
        "-created_date",
        50
      ),
    enabled: !!profileUser?.email,
    refetchInterval: 10000,
  });

  // Fetch rides
  const { data: rides = [], isLoading: loadingRides } = useQuery({
    queryKey: ["profileRides", profileUser?.email],
    queryFn: async () => {
      const asPassenger = await base44.asServiceRole.entities.Ride.filter(
        { passenger_email: profileUser.email },
        "-created_date",
        30
      );
      const asDriver = await base44.asServiceRole.entities.Ride.filter(
        { driver_email: profileUser.email },
        "-created_date",
        30
      );
      const all = [...asPassenger, ...asDriver];
      // dedupe by id
      const seen = new Set();
      return all.filter((r) => {
        if (seen.has(r.id)) return false;
        seen.add(r.id);
        return true;
      });
    },
    enabled: !!profileUser?.email,
  });

  // Fetch badges
  const { data: badges = [] } = useQuery({
    queryKey: ["profileBadges", profileUser?.email],
    queryFn: () =>
      base44.entities.Badge.filter(
        { user_email: profileUser.email, is_displayed: true },
        "-created_date",
        20
      ),
    enabled: !!profileUser?.email,
  });

  // Fetch likes for posts
  const { data: userLikes = [] } = useQuery({
    queryKey: ["userLikes", currentUser?.email],
    queryFn: async () => {
      const likes = await base44.entities.Like.filter({
        user_email: currentUser.email,
        target_type: "post",
      });
      return likes.map((l) => l.target_id);
    },
    enabled: !!currentUser?.email,
  });

  const likeMutation = useMutation({
    mutationFn: async ({ post, isLiked }) => {
      if (isLiked) {
        await base44.entities.Like.delete(
          (
            await base44.entities.Like.filter({
              user_email: currentUser.email,
              target_type: "post",
              target_id: post.id,
            })
          )[0].id
        );
        await base44.entities.Post.update(post.id, {
          likes_count: Math.max(0, (post.likes_count || 0) - 1),
        });
      } else {
        await base44.entities.Like.create({
          user_email: currentUser.email,
          target_type: "post",
          target_id: post.id,
        });
        await base44.entities.Post.update(post.id, {
          likes_count: (post.likes_count || 0) + 1,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["profilePosts", profileUser?.email]);
      queryClient.invalidateQueries(["userLikes", currentUser?.email]);
    },
  });

  const commentMutation = useMutation({
    mutationFn: async ({ post, content }) => {
      await base44.entities.Comment.create({
        post_id: post.id,
        user_email: currentUser.email,
        content,
      });
      await base44.entities.Post.update(post.id, {
        comments_count: (post.comments_count || 0) + 1,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["profilePosts", profileUser?.email]);
      queryClient.invalidateQueries(["postComments", activeCommentPost]);
      setCommentText("");
    },
  });

  const badgeConfig = {
    first_ride: { icon: Car, label: "First Ride", color: "bg-blue-100 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400" },
    frequent_rider: { icon: TrendingUp, label: "Frequent Rider", color: "bg-purple-100 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400" },
    top_driver: { icon: Award, label: "Top Driver", color: "bg-yellow-100 text-yellow-600" },
    verified: { icon: Shield, label: "Verified", color: "bg-green-100 dark:bg-green-500/15 text-green-600 dark:text-green-400" },
    "5_star": { icon: Star, label: "5 Star Rated", color: "bg-yellow-100 text-yellow-600" },
    "100_rides": { icon: Car, label: "100 Rides", color: "bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400" },
    "500_rides": { icon: Car, label: "500 Rides", color: "bg-red-100 dark:bg-red-500/15 text-red-600 dark:text-red-400" },
    early_adopter: { icon: Award, label: "Early Adopter", color: "bg-pink-100 text-pink-600" },
    referrer: { icon: User, label: "Top Referrer", color: "bg-teal-100 text-teal-600" },
  };

  const rideStatusConfig = {
    completed: { color: "bg-green-100 dark:bg-green-500/15 text-green-700", label: "Completed" },
    in_progress: { color: "bg-blue-100 dark:bg-blue-500/15 text-blue-700", label: "In Progress" },
    accepted: { color: "bg-purple-100 dark:bg-purple-500/15 text-purple-700", label: "Accepted" },
    cancelled: { color: "bg-red-100 dark:bg-red-500/15 text-red-700", label: "Cancelled" },
    requested: { color: "bg-muted text-muted-foreground", label: "Requested" },
  };

  return (
    <div className="space-y-6">
      {/* Badges Section */}
      {badges.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Award className="w-5 h-5 text-brand" />
              Badges & Achievements
            </h3>
            <div className="flex flex-wrap gap-3">
              {badges.map((badge) => {
                const config = badgeConfig[badge.badge_type] || badgeConfig.first_ride;
                const Icon = config.icon;
                return (
                  <div
                    key={badge.id}
                    className={`flex items-center gap-2 px-3 py-2 rounded-full ${config.color}`}
                    title={config.label}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{config.label}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="w-full">
          <TabsTrigger value="posts" className="flex-1">
            <MessageCircle className="w-4 h-4 mr-2" />
            Posts
          </TabsTrigger>
          <TabsTrigger value="trips" className="flex-1">
            <Car className="w-4 h-4 mr-2" />
            Trip History
          </TabsTrigger>
          <TabsTrigger value="about" className="flex-1">
            <User className="w-4 h-4 mr-2" />
            About
          </TabsTrigger>
        </TabsList>

        {/* Posts Tab - Facebook Wall Style */}
        <TabsContent value="posts" className="space-y-4 mt-4">
          {loadingPosts ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <Card className="p-12 text-center">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-muted-foreground">
                {isOwnProfile ? "You haven't posted anything yet." : "No public posts yet."}
              </p>
              {isOwnProfile && (
                <Button
                  className="mt-4 bg-brand hover:bg-brand-dark"
                  onClick={() => (window.location.href = createPageUrl("SocialFeed"))}
                >
                  Share something
                </Button>
              )}
            </Card>
          ) : (
            posts.map((post) => {
              const isLiked = userLikes.includes(post.id);
              return (
                <WallPost
                  key={post.id}
                  post={post}
                  profileUser={profileUser}
                  currentUser={currentUser}
                  isLiked={isLiked}
                  onLike={() => likeMutation.mutate({ post, isLiked })}
                  activeCommentPost={activeCommentPost}
                  setActiveCommentPost={setActiveCommentPost}
                  commentText={commentText}
                  setCommentText={setCommentText}
                  onComment={() =>
                    commentMutation.mutate({ post, content: commentText })
                  }
                />
              );
            })
          )}
        </TabsContent>

        {/* Trips Tab */}
        <TabsContent value="trips" className="space-y-4 mt-4">
          {loadingRides ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-4 border-brand border-t-transparent rounded-full animate-spin" />
            </div>
          ) : rides.length === 0 ? (
            <Card className="p-12 text-center">
              <Car className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-muted-foreground">No trips yet.</p>
            </Card>
          ) : (
            rides.map((ride) => {
              const status = rideStatusConfig[ride.status] || rideStatusConfig.requested;
              return (
                <Card key={ride.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand bg-opacity-10 flex items-center justify-center flex-shrink-0">
                        <Car className="w-5 h-5 text-brand" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xs px-2 py-1 rounded-full font-medium ${status.color}`}>
                            {status.label}
                          </span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {ride.created_date
                              ? formatDistanceToNow(new Date(ride.created_date), { addSuffix: true })
                              : ""}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-start gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{ride.pickup_location || "N/A"}</span>
                          </div>
                          <div className="flex items-start gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                            <span className="text-muted-foreground">{ride.dropoff_location || "N/A"}</span>
                          </div>
                        </div>
                        {(ride.distance_km || ride.agreed_price) && (
                          <div className="flex items-center gap-4 mt-3 pt-3 border-t text-sm">
                            {ride.distance_km && (
                              <span className="text-muted-foreground">
                                📏 {ride.distance_km.toFixed(1)} km
                              </span>
                            )}
                            {ride.agreed_price && (
                              <span className="font-semibold text-brand">
                                💰 ${ride.agreed_price.toFixed(2)}
                              </span>
                            )}
                            {ride.duration_minutes && (
                              <span className="text-muted-foreground">
                                ⏱️ {ride.duration_minutes} min
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </TabsContent>

        {/* About Tab */}
        <TabsContent value="about" className="mt-4">
          <Card>
            <CardContent className="p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-foreground mb-2">Details</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <User className="w-4 h-4" />
                    <span>{profileUser.full_name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>
                      Joined{" "}
                      {profileUser.created_date
                        ? format(new Date(profileUser.created_date), "MMMM yyyy")
                        : "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function WallPost({
  post,
  profileUser,
  currentUser,
  isLiked,
  onLike,
  activeCommentPost,
  setActiveCommentPost,
  commentText,
  setCommentText,
  onComment,
}) {
  const { data: comments = [] } = useQuery({
    queryKey: ["postComments", activeCommentPost === post.id ? post.id : null],
    queryFn: () =>
      base44.entities.Comment.filter({ post_id: post.id }, "-created_date", 10),
    enabled: activeCommentPost === post.id,
  });

  return (
    <Card>
      <CardContent className="p-4">
        {/* Header */}
        <div className="flex items-center gap-3 mb-3">
          {profileUser.profile_image ? (
            <img
              src={profileUser.profile_image}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
              {profileUser.full_name?.[0]}
            </div>
          )}
          <div>
            <p className="font-semibold text-foreground">{profileUser.full_name}</p>
            <p className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(post.created_date), { addSuffix: true })}
            </p>
          </div>
        </div>

        {/* Content */}
        <p className="text-gray-800 mb-3 whitespace-pre-wrap">{post.content}</p>

        {post.image_url && (
          <img src={post.image_url} className="rounded-lg w-full mb-3" />
        )}

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3 pb-3 border-b">
          <span className="flex items-center gap-1">
            <Heart className={`w-4 h-4 ${isLiked ? "fill-red-500 text-red-500" : ""}`} />
            {post.likes_count || 0}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle className="w-4 h-4" />
            {post.comments_count || 0} comments
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mb-3">
          <Button
            variant="ghost"
            size="sm"
            className={`flex-1 ${isLiked ? "text-red-500" : ""}`}
            onClick={onLike}
          >
            <Heart className={`w-4 h-4 mr-2 ${isLiked ? "fill-red-500" : ""}`} />
            Like
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={() =>
              setActiveCommentPost(activeCommentPost === post.id ? null : post.id)
            }
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Comment
          </Button>
          <Button variant="ghost" size="sm" className="flex-1">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>

        {/* Comments */}
        {activeCommentPost === post.id && (
          <div className="space-y-3 pt-3 border-t">
            {comments.map((comment) => (
              <CommentBubble key={comment.id} comment={comment} />
            ))}
            <div className="flex gap-2">
              <Input
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && commentText.trim() && onComment()}
              />
              <Button size="icon" onClick={onComment} disabled={!commentText.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CommentBubble({ comment }) {
  const { data: author } = useQuery({
    queryKey: ["commentAuthor", comment.user_email],
    queryFn: async () => {
      const users = await base44.asServiceRole.entities.User.filter({
        email: comment.user_email,
      });
      return users[0];
    },
  });

  return (
    <div className="flex gap-2">
      {author?.profile_image ? (
        <img src={author.profile_image} className="w-8 h-8 rounded-full object-cover" />
      ) : (
        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      )}
      <div className="flex-1 bg-muted rounded-lg p-2">
        <p className="font-semibold text-sm">{author?.full_name}</p>
        <p className="text-sm text-muted-foreground">{comment.content}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {formatDistanceToNow(new Date(comment.created_date), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}