"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Notification } from "@/types";
import { formatDistanceToNow, isValid } from "date-fns";
import { Bell, Check, Clock, User, MessageSquare, Sparkles } from "lucide-react";

interface NotificationListProps {
  notifications: Notification[];
  onMarkAsRead?: (id: number) => void;
}

export function NotificationList({ notifications, onMarkAsRead }: NotificationListProps) {
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-4">
      {notifications.length === 0 ? (
        <div className="text-center py-16 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-2xl border-2 border-dashed border-emerald-200">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
            <Bell className="h-10 w-10 text-emerald-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">No notifications yet</h3>
          <p className="text-gray-600 mb-4">You&apos;ll see new notifications here in real-time</p>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 rounded-full">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <span className="text-sm text-emerald-700 font-medium">Real-time updates</span>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Header with count */}
          <div className="flex items-center justify-between bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-xl border border-emerald-200">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <Bell className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Notifications</h3>
                <p className="text-sm text-gray-600">Stay updated with your messages</p>
              </div>
            </div>
            {unreadCount > 0 && (
              <Badge variant="default" className="bg-emerald-600 text-white font-bold px-3 py-1">
                {unreadCount} new
              </Badge>
            )}
          </div>

          {/* Notification items */}
          {notifications.map((notification) => {
            const notificationDate = new Date(notification.createdAt);
            const displayTime = isValid(notificationDate)
              ? formatDistanceToNow(notificationDate, { addSuffix: true })
              : "Invalid date";

            return (
              <div
                key={notification.id}
                className={`group relative p-6 rounded-2xl border-2 transition-all duration-300 hover:shadow-lg hover:scale-[1.02] ${
                  notification.isRead 
                    ? "bg-white border-gray-200 hover:border-gray-300" 
                    : "bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200 hover:border-emerald-300 shadow-md"
                }`}
              >
                {/* Unread indicator */}
                {!notification.isRead && (
                  <div className="absolute top-4 right-4 w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
                )}
                
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`p-2 rounded-lg ${
                        notification.isRead 
                          ? "bg-gray-100 text-gray-600" 
                          : "bg-emerald-100 text-emerald-600"
                      }`}>
                        <MessageSquare className="h-4 w-4" />
                      </div>
                      
                      <div className="flex-1">
                        <h4 className={`font-bold text-lg mb-1 ${
                          notification.isRead ? "text-gray-800" : "text-emerald-900"
                        }`}>
                          {notification.title}
                        </h4>
                        
                        {!notification.isRead && (
                          <Badge variant="default" className="bg-emerald-600 text-white text-xs font-medium">
                            New Message
                          </Badge>
                        )}
                      </div>
                    </div>
                    
                    <p className={`text-base leading-relaxed mb-4 ${
                      notification.isRead ? "text-gray-700" : "text-emerald-800"
                    }`}>
                      {notification.body}
                    </p>
                    
                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <div className="p-1 bg-gray-100 rounded">
                          <Clock className="h-3 w-3" />
                        </div>
                        <span className="font-medium">{displayTime}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="p-1 bg-gray-100 rounded">
                          <User className="h-3 w-3" />
                        </div>
                        <span className="font-medium">ID: {notification.userId}</span>
                      </div>
                    </div>
                  </div>
                  
                  {!notification.isRead && onMarkAsRead && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onMarkAsRead(notification.id)}
                      className="ml-4 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-100 transition-all duration-200 opacity-0 group-hover:opacity-100"
                    >
                      <Check className="h-4 w-4" />
                      <span className="ml-1 text-xs">Mark Read</span>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
