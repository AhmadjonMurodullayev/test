"use client"

import type React from "react"

import { useState, useEffect, useRef, useCallback } from "react"
import type { Notification } from "@/types"
import { NotificationList } from "@/components/notification-list"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/contexts/auth-context"
import { WebSocketService } from "@/services/websocket"
import { requestNotificationPermission, onMessageListener } from "@/services/firebase-config"
import { LogOut, Bell, Wifi, WifiOff, CheckCircle, AlertCircle, RefreshCw, User, Home } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function UserPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isConnected, setIsConnected] = useState(false)
  const [isMounted, setIsMounted] = useState(false)
  const [pushEnabled, setPushEnabled] = useState(false)
  const [isEnablingPush, setIsEnablingPush] = useState(false)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [pullStartY, setPullStartY] = useState(0)
  const [pullDistance, setPullDistance] = useState(0)
  const [isPulling, setIsPulling] = useState(false)

  const { userId, logout } = useAuth()
  const router = useRouter()
  const wsRef = useRef<WebSocketService | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  // Redirect if no userId or if userId is "admin"
  useEffect(() => {
    if (userId === "admin" || !userId) {
      router.push("/")
      return
    }
  }, [userId, router])

  useEffect(() => {
    setIsMounted(true)
  }, [])

  const connectWebSocket = useCallback(() => {
    if (!userId || userId === "admin") return

    if (wsRef.current) {
      wsRef.current.disconnect()
    }

    setNotifications([])

    wsRef.current = new WebSocketService(userId, (message) => {
      const newNotification: Notification = {
        id: message.id,
        userId: message.userId,
        title: message.title,
        body: message.body,
        createdAt: message.createdAt,
        isRead: false,
      }

      setNotifications((prev) => {
        const filteredPrev = prev.filter((n) => n.id !== newNotification.id)
        return [newNotification, ...filteredPrev]
      })

      if (typeof window !== "undefined" && Notification.permission === "granted") {
        new Notification(message.title, {
          body: message.body,
          icon: "/favicon.ico",
        })
      }

      toast.message(newNotification.title, { description: newNotification.body })
    })

    wsRef.current.connect()
    setIsConnected(true)
  }, [userId])

  useEffect(() => {
    if (!isMounted || !userId || userId === "admin") return

    connectWebSocket()

    if (typeof window !== "undefined") {
      onMessageListener()
        .then((payload: unknown) => {
          if (payload) {
            console.log("Foreground message received:", payload)
            toast.message("New Notification", {
              description: "You have a new message",
            })
          }
        })
        .catch((error) => {
          console.error("Error setting up message listener:", error)
        })
    }

    if (typeof window !== "undefined" && Notification.permission === "granted") {
      setPushEnabled(true)
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.disconnect()
        setIsConnected(false)
      }
    }
  }, [userId, isMounted, connectWebSocket])

  const handleMarkAsRead = (notificationId: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)))
  }

  const handleEnablePushNotifications = async () => {
    if (!userId || userId === "admin" || typeof window === "undefined") return

    setIsEnablingPush(true)

    try {
      const token = await requestNotificationPermission(userId)
      if (token) {
        setPushEnabled(true)
        toast.success("Push notifications enabled successfully!")
      }
    } catch (error) {
      console.error("Push notification error:", error)

      let errorMessage = "Failed to enable push notifications"
      if (error instanceof Error) {
        if (error.message.includes("permission denied")) {
          errorMessage = "Please allow notifications in your browser settings"
        } else if (error.message.includes("not supported")) {
          errorMessage = "Your browser doesn&apos;t support push notifications"
        } else {
          errorMessage = error.message
        }
      }

      toast.error(errorMessage)
    } finally {
      setIsEnablingPush(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (scrollRef.current && scrollRef.current.scrollTop === 0) {
      setPullStartY(e.touches[0].clientY)
      setIsPulling(true)
    }
  }

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isPulling) return

    const currentY = e.touches[0].clientY
    const distance = currentY - pullStartY
    if (distance > 0) {
      setPullDistance(distance)
    } else {
      setIsPulling(false)
      setPullDistance(0)
    }
  }

  const handleTouchEnd = async () => {
    if (!isPulling) return

    setIsPulling(false)
    const refreshThreshold = 80

    if (pullDistance > refreshThreshold && !isRefreshing) {
      setIsRefreshing(true)
      setPullDistance(0)
      
      if (wsRef.current) {
        wsRef.current.pullAllNotifications()
      }

      await new Promise((resolve) => setTimeout(resolve, 1000))
      setIsRefreshing(false)
      toast.success("Notifications refreshed!")
    } else {
      setPullDistance(0)
    }
  }

  // Show loading if not mounted or if userId is invalid
  if (!isMounted || userId === "admin" || !userId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex flex-col">
      {/* Enhanced Header with better styling */}
      <header className="bg-white/90 backdrop-blur-md shadow-xl border-b border-emerald-200 relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/10 via-teal-400/10 to-cyan-400/10"></div>
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500"></div>
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="flex justify-between items-center py-8">
            <div className="space-y-3">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                User Dashboard
              </h1>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 px-3 py-2 bg-emerald-100/80 backdrop-blur-sm rounded-full border border-emerald-200">
                  <User className="h-4 w-4 text-emerald-700" />
                  <p className="text-sm font-medium text-emerald-800">ID: {userId}</p>
                </div>
                <div className="flex items-center gap-1 px-3 py-2 bg-teal-100/80 backdrop-blur-sm rounded-full border border-teal-200">
                  {isConnected ? (
                    <>
                      <Wifi className="h-4 w-4 text-teal-600" />
                      <span className="text-sm text-teal-700 font-medium">Connected</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-4 w-4 text-red-500" />
                      <span className="text-sm text-red-600 font-medium">Disconnected</span>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-1 px-3 py-2 bg-cyan-100/80 backdrop-blur-sm rounded-full border border-cyan-200">
                  {pushEnabled ? (
                    <>
                      <CheckCircle className="h-4 w-4 text-cyan-600" />
                      <span className="text-sm text-cyan-700 font-medium">Push Enabled</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                      <span className="text-sm text-orange-600 font-medium">Push Disabled</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {!pushEnabled && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleEnablePushNotifications} 
                  disabled={isEnablingPush}
                  className="border-orange-300 hover:border-orange-500 hover:bg-orange-50 text-orange-700 hover:text-orange-800 transition-all duration-200"
                >
                  {isEnablingPush ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
                      Enabling...
                    </>
                  ) : (
                    <>
                      <Bell className="h-4 w-4 mr-2" />
                      Enable Push
                    </>
                  )}
                </Button>
              )}
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => router.push("/")}
                className="border-gray-300 hover:border-blue-500 hover:bg-blue-50 text-blue-700 hover:text-blue-800 transition-all duration-200"
              >
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="border-gray-300 hover:border-red-500 hover:bg-red-50 text-red-700 hover:text-red-800 transition-all duration-200"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Main Content */}
      <main
        ref={scrollRef}
        className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Pull to refresh indicator */}
        {pullDistance > 0 && (
          <div
            className="flex justify-center items-center text-gray-500 mb-6"
            style={{ height: pullDistance, transition: isRefreshing ? "height 0.3s ease-out" : "none" }}
          >
            {isRefreshing ? (
              <div className="flex items-center gap-2">
                <RefreshCw className="h-6 w-6 animate-spin text-emerald-600" />
                <span className="text-sm font-medium">Refreshing...</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <RefreshCw className="h-5 w-5 text-emerald-500" />
                <span className="text-sm font-medium">Pull to refresh</span>
              </div>
            )}
          </div>
        )}

        {/* Enhanced Push Notification Alert */}
        {!pushEnabled && (
          <Alert className="mb-8 border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 shadow-lg">
            <Bell className="h-5 w-5 text-orange-600" />
            <AlertDescription className="text-orange-800 font-medium">
              Enable push notifications to receive alerts even when the app is closed. 
              <span className="block mt-1 text-sm font-normal">
                You&apos;ll get instant updates for important messages and notifications.
              </span>
            </AlertDescription>
          </Alert>
        )}

        {/* Enhanced Notification List */}
        <div className="space-y-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-emerald-100 rounded-lg">
              <Bell className="h-6 w-6 text-emerald-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Your Notifications</h2>
              <p className="text-gray-600">Stay updated with real-time messages</p>
            </div>
          </div>
          
          <NotificationList notifications={notifications} onMarkAsRead={handleMarkAsRead} />
          
          {notifications.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
                <Bell className="h-8 w-8 text-emerald-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications yet</h3>
              <p className="text-gray-500">You&apos;ll see your notifications here when they arrive</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
