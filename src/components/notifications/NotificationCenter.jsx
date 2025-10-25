import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bell, 
  BellRing,
  Car, 
  MapPin, 
  DollarSign, 
  MessageSquare, 
  Star, 
  AlertCircle, 
  Info,
  Tag,
  CheckCircle,
  XCircle,
  Clock,
  User,
  Briefcase,
  Hotel,
  Radio,
  Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { createPageUrl } from "@/utils";
import { Link } from "react-router-dom";

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch notifications
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: notifications = [], isLoading } = useQuery({
    queryKey: ['notifications', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      const result = await base44.entities.Notification.filter({
        user_email: user.email
      });
      // Sort by date, newest first
      return result.sort((a, b) => 
        new Date(b.created_date) - new Date(a.created_date)
      );
    },
    enabled: !!user?.email,
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Count unread
  const unreadCount = notifications.filter(n => !n.is_read).length;

  // Mark as read mutation
  const markAsReadMutation = useMutation({
    mutationFn: (notificationId) => 
      base44.entities.Notification.update(notificationId, { is_read: true }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  // Mark all as read
  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      const unread = notifications.filter(n => !n.is_read);
      await Promise.all(
        unread.map(n => base44.entities.Notification.update(n.id, { is_read: true }))
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  // Delete notification
  const deleteMutation = useMutation({
    mutationFn: (notificationId) => 
      base44.entities.Notification.delete(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  });

  // Get icon based on notification type
  const getNotificationIcon = (type) => {
    const iconClass = "w-5 h-5";
    switch (type) {
      case 'ride_request':
        return <Car className={`${iconClass} text-blue-500`} />;
      case 'ride_accepted':
        return <CheckCircle className={`${iconClass} text-green-500`} />;
      case 'ride_started':
        return <MapPin className={`${iconClass} text-purple-500`} />;
      case 'ride_completed':
        return <CheckCircle className={`${iconClass} text-green-600`} />;
      case 'ride_cancelled':
        return <XCircle className={`${iconClass} text-red-500`} />;
      case 'payment':
        return <DollarSign className={`${iconClass} text-green-500`} />;
      case 'message':
        return <MessageSquare className={`${iconClass} text-blue-500`} />;
      case 'rating':
        return <Star className={`${iconClass} text-yellow-500`} />;
      case 'alert':
        return <AlertCircle className={`${iconClass} text-red-500`} />;
      case 'promo':
        return <Tag className={`${iconClass} text-pink-500`} />;
      case 'info':
      default:
        return <Info className={`${iconClass} text-gray-500`} />;
    }
  };

  // Get user role icon
  const getUserRoleIcon = (role) => {
    const iconClass = "w-4 h-4";
    switch (role) {
      case 'driver':
        return <Car className={`${iconClass} text-blue-500`} />;
      case 'corporate':
        return <Briefcase className={`${iconClass} text-purple-500`} />;
      case 'hotel':
        return <Hotel className={`${iconClass} text-pink-500`} />;
      case 'dispatcher':
        return <Radio className={`${iconClass} text-orange-500`} />;
      case 'admin':
        return <Users className={`${iconClass} text-red-500`} />;
      case 'user':
      default:
        return <User className={`${iconClass} text-gray-500`} />;
    }
  };

  // Format time ago
  const formatTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
    return new Date(date).toLocaleDateString();
  };

  const handleNotificationClick = (notification) => {
    // Mark as read
    if (!notification.is_read) {
      markAsReadMutation.mutate(notification.id);
    }
    
    // Navigate if action_url exists
    if (notification.action_url) {
      setOpen(false);
      window.location.href = notification.action_url;
    }
  };

  if (!user) return null;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative hover:bg-gray-100 dark:hover:bg-gray-700"
        >
          {unreadCount > 0 ? (
            <BellRing className="w-5 h-5 text-[#15B46A] animate-pulse" />
          ) : (
            <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          )}
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 px-1.5 py-0 text-xs bg-red-500 hover:bg-red-600 min-w-[20px] h-5"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent 
        align="end" 
        className="w-96 p-0 dark:bg-gray-800"
        sideOffset={8}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-[#15B46A]" />
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <Badge className="bg-[#15B46A] hover:bg-[#0F9456]">
                {unreadCount}
              </Badge>
            )}
          </div>
          
          {notifications.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={unreadCount === 0 || markAllAsReadMutation.isPending}
              className="text-xs"
            >
              Mark all read
            </Button>
          )}
        </div>

        {/* User Role Badge */}
        <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 border-b dark:border-gray-700">
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
            {getUserRoleIcon(user.role)}
            <span className="capitalize">{user.role} notifications</span>
          </div>
        </div>

        {/* Notifications List */}
        <ScrollArea className="h-[400px]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-[#15B46A] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
              <Bell className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
              <p className="text-sm text-gray-500 dark:text-gray-400">
                No notifications yet
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                We'll notify you when something happens
              </p>
            </div>
          ) : (
            <div className="divide-y dark:divide-gray-700">
              <AnimatePresence>
                {notifications.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                    className={`p-4 hover:bg-gray-50 dark:hover:bg-gray-900 cursor-pointer transition-colors relative ${
                      !notification.is_read ? 'bg-blue-50 dark:bg-blue-900/10' : ''
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    {/* Unread indicator */}
                    {!notification.is_read && (
                      <div className="absolute left-2 top-1/2 -translate-y-1/2 w-2 h-2 bg-[#15B46A] rounded-full" />
                    )}

                    <div className="flex gap-3 ml-2">
                      {/* Icon */}
                      <div className="flex-shrink-0 mt-0.5">
                        {getNotificationIcon(notification.type)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className={`text-sm font-semibold ${
                            !notification.is_read 
                              ? 'text-gray-900 dark:text-white' 
                              : 'text-gray-700 dark:text-gray-300'
                          }`}>
                            {notification.title}
                          </p>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="w-6 h-6 -mt-1"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteMutation.mutate(notification.id);
                            }}
                          >
                            <XCircle className="w-4 h-4 text-gray-400 hover:text-red-500" />
                          </Button>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                          {notification.message}
                        </p>

                        <div className="flex items-center gap-2 mt-2">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {formatTimeAgo(notification.created_date)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        {notifications.length > 0 && (
          <div className="p-3 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <Link to={createPageUrl('NotificationSettings')}>
              <Button 
                variant="ghost" 
                className="w-full text-sm text-[#15B46A] hover:text-[#0F9456] hover:bg-green-50 dark:hover:bg-green-900/20"
                onClick={() => setOpen(false)}
              >
                View All Notifications & Settings →
              </Button>
            </Link>
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}