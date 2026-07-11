import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { User, UserPlus } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function UserSuggestions({ currentUser }) {
  const queryClient = useQueryClient();

  // Fetch users to follow
  const { data: suggestions = [] } = useQuery({
    queryKey: ["suggestions"],
    queryFn: async () => {
      const allUsers = await base44.asServiceRole.entities.User.list("-created_date", 20);
      const following = await base44.entities.Follow.filter({ follower_email: currentUser.email });
      const followingEmails = following.map(f => f.following_email);
      
      return allUsers.filter(
        u => u.email !== currentUser.email && !followingEmails.includes(u.email)
      ).slice(0, 5);
    },
    enabled: !!currentUser,
  });

  const followMutation = useMutation({
    mutationFn: async (userEmail) => {
      await base44.entities.Follow.create({
        follower_email: currentUser.email,
        following_email: userEmail,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["suggestions"]);
      queryClient.invalidateQueries(["posts"]);
    },
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Suggested for you</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {suggestions.map((user) => (
          <div key={user.id} className="flex items-center justify-between">
            <div
              className="flex items-center gap-2 cursor-pointer flex-1"
              onClick={() => window.location.href = createPageUrl(`UserProfile?email=${user.email}`)}
            >
              {user.profile_image ? (
                <img src={user.profile_image} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
                  {user.full_name?.[0] || <User className="w-5 h-5" />}
                </div>
              )}
              <div>
                <p className="font-medium text-sm text-foreground">{user.full_name}</p>
                <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => followMutation.mutate(user.email)}
            >
              <UserPlus className="w-4 h-4" />
            </Button>
          </div>
        ))}

        {suggestions.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-4">No suggestions available</p>
        )}
      </CardContent>
    </Card>
  );
}