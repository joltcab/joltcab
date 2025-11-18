import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Image, Send, Globe, Users, Lock } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function CreatePost({ user }) {
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [visibility, setVisibility] = useState("public");
  const queryClient = useQueryClient();

  const createPostMutation = useMutation({
    mutationFn: async (postData) => {
      return await base44.entities.Post.create(postData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["posts"]);
      setContent("");
      setImageFile(null);
      setImagePreview("");
      setVisibility("public");
    },
  });

  const handleImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async () => {
    if (!content.trim()) return;

    let imageUrl = "";
    if (imageFile) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: imageFile });
      imageUrl = file_url;
    }

    createPostMutation.mutate({
      user_email: user.email,
      content: content.trim(),
      image_url: imageUrl,
      visibility,
    });
  };

  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex gap-3">
          {user.profile_image ? (
            <img src={user.profile_image} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#15B46A] flex items-center justify-center text-white font-semibold">
              {user.full_name?.[0]}
            </div>
          )}

          <div className="flex-1 space-y-3">
            <Textarea
              placeholder={`What's on your mind, ${user.full_name?.split(' ')[0]}?`}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="min-h-20 resize-none"
            />

            {imagePreview && (
              <div className="relative">
                <img src={imagePreview} className="rounded-lg max-h-64 w-full object-cover" />
                <Button
                  size="sm"
                  variant="destructive"
                  className="absolute top-2 right-2"
                  onClick={() => {
                    setImageFile(null);
                    setImagePreview("");
                  }}
                >
                  Remove
                </Button>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                  <Button variant="ghost" size="sm" className="cursor-pointer" asChild>
                    <span>
                      <Image className="w-4 h-4 mr-2" />
                      Photo
                    </span>
                  </Button>
                </label>

                <Select value={visibility} onValueChange={setVisibility}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">
                      <div className="flex items-center gap-2">
                        <Globe className="w-4 h-4" />
                        Public
                      </div>
                    </SelectItem>
                    <SelectItem value="friends">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Friends
                      </div>
                    </SelectItem>
                    <SelectItem value="private">
                      <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        Private
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={!content.trim() || createPostMutation.isPending}
                className="bg-[#15B46A] hover:bg-[#0F9456]"
              >
                {createPostMutation.isPending ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Post
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}