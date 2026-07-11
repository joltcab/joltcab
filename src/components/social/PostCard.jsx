import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Heart, MessageCircle, Share2, Send, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { createPageUrl } from "@/utils";

export default function PostCard({ post, currentUser }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const queryClient = useQueryClient();

  // Fetch post author
  const { data: author } = useQuery({
    queryKey: ["user", post.user_email],
    queryFn: async () => {
      const users = await base44.asServiceRole.entities.User.filter({ email: post.user_email });
      return users[0];
    },
  });

  // Check if user liked
  const { data: userLike } = useQuery({
    queryKey: ["like", post.id, currentUser.email],
    queryFn: async () => {
      const likes = await base44.entities.Like.filter({
        user_email: currentUser.email,
        target_type: "post",
        target_id: post.id,
      });
      return likes[0];
    },
  });

  // Fetch comments
  const { data: comments = [] } = useQuery({
    queryKey: ["comments", post.id],
    queryFn: () => base44.entities.Comment.filter({ post_id: post.id }, "-created_date", 20),
    enabled: showComments,
  });

  // Like mutation
  const likeMutation = useMutation({
    mutationFn: async () => {
      if (userLike) {
        await base44.entities.Like.delete(userLike.id);
        await base44.entities.Post.update(post.id, {
          likes_count: Math.max(0, post.likes_count - 1),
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
      queryClient.invalidateQueries(["posts"]);
      queryClient.invalidateQueries(["like", post.id]);
    },
  });

  // Comment mutation
  const commentMutation = useMutation({
    mutationFn: async (content) => {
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
      queryClient.invalidateQueries(["posts"]);
      queryClient.invalidateQueries(["comments", post.id]);
      setCommentText("");
    },
  });

  const handleComment = () => {
    if (commentText.trim()) {
      commentMutation.mutate(commentText);
    }
  };

  return (
    <Card>
      <CardContent className="p-4">
        {/* Post Header */}
        <div className="flex items-center justify-between mb-3">
          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => window.location.href = createPageUrl(`UserProfile?email=${post.user_email}`)}
          >
            {author?.profile_image ? (
              <img src={author.profile_image} className="w-10 h-10 rounded-full object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
                {author?.full_name?.[0] || <User className="w-5 h-5" />}
              </div>
            )}
            <div>
              <p className="font-semibold text-foreground">{author?.full_name}</p>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(post.created_date), { addSuffix: true })}
              </p>
            </div>
          </div>
        </div>

        {/* Post Content */}
        <p className="text-gray-800 mb-3 whitespace-pre-wrap">{post.content}</p>

        {/* Post Image */}
        {post.image_url && (
          <img src={post.image_url} className="rounded-lg w-full mb-3" />
        )}

        {/* Post Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3 pb-3 border-b">
          <span>{post.likes_count || 0} likes</span>
          <span>{post.comments_count || 0} comments</span>
          <span>{post.shares_count || 0} shares</span>
        </div>

        {/* Post Actions */}
        <div className="flex items-center gap-2 mb-3">
          <Button
            variant="ghost"
            size="sm"
            className={`flex-1 ${userLike ? "text-red-500" : ""}`}
            onClick={() => likeMutation.mutate()}
          >
            <Heart className={`w-4 h-4 mr-2 ${userLike ? "fill-red-500" : ""}`} />
            Like
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            Comment
          </Button>
          <Button variant="ghost" size="sm" className="flex-1">
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
        </div>

        {/* Comments Section */}
        {showComments && (
          <div className="space-y-3 pt-3 border-t">
            {comments.map((comment) => (
              <CommentItem key={comment.id} comment={comment} />
            ))}

            {/* Add Comment */}
            <div className="flex gap-2">
              <Input
                placeholder="Write a comment..."
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleComment()}
              />
              <Button size="icon" onClick={handleComment} disabled={!commentText.trim()}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CommentItem({ comment }) {
  const { data: author } = useQuery({
    queryKey: ["user", comment.user_email],
    queryFn: async () => {
      const users = await base44.asServiceRole.entities.User.filter({ email: comment.user_email });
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