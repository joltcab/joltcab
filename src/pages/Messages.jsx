import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { User, Send, ArrowLeft, Search } from "lucide-react";
import { format } from "date-fns";
import { createPageUrl } from "@/utils";

export default function Messages() {
  const [user, setUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [messageText, setMessageText] = useState("");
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

  // Fetch conversations
  const { data: conversations = [] } = useQuery({
    queryKey: ["conversations"],
    queryFn: async () => {
      const sent = await base44.entities.Message.filter({ sender_email: user.email }, "-created_date", 100);
      const received = await base44.entities.Message.filter({ receiver_email: user.email }, "-created_date", 100);
      
      const allMessages = [...sent, ...received];
      const uniqueUsers = new Set();
      allMessages.forEach(msg => {
        const otherUser = msg.sender_email === user.email ? msg.receiver_email : msg.sender_email;
        uniqueUsers.add(otherUser);
      });

      const conversationsData = await Promise.all(
        Array.from(uniqueUsers).map(async (email) => {
          const users = await base44.asServiceRole.entities.User.filter({ email });
          const userMessages = allMessages.filter(
            m => m.sender_email === email || m.receiver_email === email
          );
          const lastMessage = userMessages[0];
          const unreadCount = userMessages.filter(
            m => m.receiver_email === user.email && !m.is_read
          ).length;

          return {
            user: users[0],
            lastMessage,
            unreadCount,
          };
        })
      );

      return conversationsData.sort((a, b) => 
        new Date(b.lastMessage.created_date) - new Date(a.lastMessage.created_date)
      );
    },
    enabled: !!user,
    refetchInterval: 3000,
  });

  // Fetch messages with selected user
  const { data: messages = [] } = useQuery({
    queryKey: ["messages", selectedUser?.email],
    queryFn: async () => {
      const sent = await base44.entities.Message.filter({
        sender_email: user.email,
        receiver_email: selectedUser.email,
      }, "-created_date", 50);
      
      const received = await base44.entities.Message.filter({
        sender_email: selectedUser.email,
        receiver_email: user.email,
      }, "-created_date", 50);

      // Mark received as read
      received.forEach(async (msg) => {
        if (!msg.is_read) {
          await base44.entities.Message.update(msg.id, { is_read: true });
        }
      });

      return [...sent, ...received].sort(
        (a, b) => new Date(a.created_date) - new Date(b.created_date)
      );
    },
    enabled: !!selectedUser,
    refetchInterval: 2000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content) => {
      await base44.entities.Message.create({
        sender_email: user.email,
        receiver_email: selectedUser.email,
        content,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["messages"]);
      queryClient.invalidateQueries(["conversations"]);
      setMessageText("");
    },
  });

  const handleSend = () => {
    if (messageText.trim()) {
      sendMessageMutation.mutate(messageText);
    }
  };

  const filteredConversations = conversations.filter(conv =>
    conv.user?.full_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen bg-muted/50 flex flex-col">
      {/* Header */}
      <div className="bg-card border-b p-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => window.location.href = createPageUrl("SocialFeed")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-2xl font-bold text-brand">Messages</h1>
        </div>
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto flex overflow-hidden">
        {/* Conversations List */}
        <div className="w-80 bg-card border-r flex flex-col">
          <div className="p-4 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredConversations.map((conv) => (
              <div
                key={conv.user.id}
                className={`p-4 border-b cursor-pointer hover:bg-muted/50 ${
                  selectedUser?.email === conv.user.email ? "bg-blue-50" : ""
                }`}
                onClick={() => setSelectedUser(conv.user)}
              >
                <div className="flex items-center gap-3">
                  {conv.user.profile_image ? (
                    <img src={conv.user.profile_image} className="w-12 h-12 rounded-full object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
                      {conv.user.full_name?.[0]}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-foreground truncate">{conv.user.full_name}</p>
                      {conv.unreadCount > 0 && (
                        <span className="bg-brand text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{conv.lastMessage.content}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        {selectedUser ? (
          <div className="flex-1 flex flex-col bg-card">
            {/* Chat Header */}
            <div className="p-4 border-b flex items-center gap-3">
              {selectedUser.profile_image ? (
                <img src={selectedUser.profile_image} className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-brand flex items-center justify-center text-white font-semibold">
                  {selectedUser.full_name?.[0]}
                </div>
              )}
              <div>
                <p className="font-semibold text-foreground">{selectedUser.full_name}</p>
                <p className="text-sm text-muted-foreground capitalize">{selectedUser.role}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isSent = msg.sender_email === user.email;
                return (
                  <div key={msg.id} className={`flex ${isSent ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-xs px-4 py-2 rounded-2xl ${
                      isSent ? "bg-brand text-white" : "bg-muted text-foreground"
                    }`}>
                      <p>{msg.content}</p>
                      <p className={`text-xs mt-1 ${isSent ? "text-white/70" : "text-muted-foreground"}`}>
                        {format(new Date(msg.created_date), "HH:mm")}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex gap-2">
                <Input
                  placeholder="Type a message..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  onKeyPress={(e) => e.key === "Enter" && handleSend()}
                />
                <Button onClick={handleSend} disabled={!messageText.trim()}>
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-card">
            <p className="text-muted-foreground">Select a conversation to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
}