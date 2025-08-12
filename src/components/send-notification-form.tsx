"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { User, CreateNotificationRequest } from "@/types"
import { apiService } from "@/services/api"
import { Send, Loader2, AlertCircle, CheckCircle, Info, Bell, Users, MessageSquare } from "lucide-react"
import { toast } from "sonner"

interface SendNotificationFormProps {
  users: User[]
}

export function SendNotificationForm({ users }: SendNotificationFormProps) {
  const [formData, setFormData] = useState<CreateNotificationRequest>({
    title: "",
    body: "",
    userId: "",
  })
  const [isLoading, setIsLoading] = useState(false)
  const [lastStatus, setLastStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [lastError, setLastError] = useState<string>('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.title || !formData.body || !formData.userId) {
      toast.error("Please fill in all fields")
      return
    }

    setIsLoading(true)
    setLastStatus('idle')
    setLastError('')
    
    try {
      const dataToSend = {
        ...formData,
        userId: formData.userId,
      }
      
      console.log('📤 Sending notification with data:', dataToSend)
      
      await apiService.createNotification(dataToSend)
      
      setLastStatus('success')
      toast.success("Notification sent successfully!")
      setFormData({ title: "", body: "", userId: "" })
      
      // Reset success status after 3 seconds
      setTimeout(() => setLastStatus('idle'), 3000)
      
    } catch (error) {
      setLastStatus('error')
      console.error("Notification error:", error)
      
      let errorMessage = "Failed to send notification"
      let detailedError = ""
      
      if (error instanceof Error) {
        detailedError = error.message
        
        if (error.message.includes("403")) {
          errorMessage = "Access Forbidden (403) - Backend rejected the request"
        } else if (error.message.includes("CORS")) {
          errorMessage = "CORS issue detected - using proxy to send notification"
        } else if (error.message.includes("network")) {
          errorMessage = "Network error - please check your connection"
        } else if (error.message.includes("backend")) {
          errorMessage = "Backend service unavailable - please try again later"
        } else if (error.message.includes("All notification endpoints failed")) {
          errorMessage = "All notification endpoints failed - backend may be down"
        } else {
          errorMessage = error.message
        }
      }
      
      setLastError(detailedError)
      toast.error(errorMessage)
      
      // Reset error status after 8 seconds
      setTimeout(() => setLastStatus('idle'), 8000)
    } finally {
      setIsLoading(false)
    }
  }

  const selectedUser = users.find(user => user.id.toString() === formData.userId)
  const pushEnabledUsers = users.filter(user => user.fcmToken).length

  return (
    <div className="space-y-4">
      {/* Stats Header */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-4 rounded-xl border border-purple-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-purple-700">Available Users</p>
              <p className="text-2xl font-bold text-purple-900">{users.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-pink-50 to-rose-50 p-4 rounded-xl border border-pink-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-pink-100 rounded-lg">
              <Bell className="h-5 w-5 text-pink-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-pink-700">Push Ready</p>
              <p className="text-2xl font-bold text-pink-900">{pushEnabledUsers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Card */}
      <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0 overflow-hidden">
        <CardHeader className={`transition-all duration-500 ${
          lastStatus === 'success' 
            ? 'bg-gradient-to-r from-green-600 via-emerald-600 to-green-700 text-white' 
            : lastStatus === 'error'
            ? 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white'
            : 'bg-gradient-to-r from-purple-600 via-pink-600 to-purple-700 text-white'
        }`}>
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              {lastStatus === 'success' ? (
                <CheckCircle className="h-5 w-5" />
              ) : lastStatus === 'error' ? (
                <AlertCircle className="h-5 w-5" />
              ) : (
                <Send className="h-5 w-5" />
              )}
            </div>
            <div>
              <span className="text-xl">
                {lastStatus === 'success' 
                  ? 'Notification Sent!' 
                  : lastStatus === 'error' 
                  ? 'Sending Failed' 
                  : 'Send Notification'
                }
              </span>
              {lastStatus === 'success' && (
                <p className="text-sm text-green-100 mt-1 font-normal">
                  Your notification has been delivered successfully
                </p>
              )}
              {lastStatus === 'error' && (
                <p className="text-sm text-red-100 mt-1 font-normal">
                  There was an issue sending your notification
                </p>
              )}
            </div>
          </CardTitle>
          
          {lastError && (
            <div className="mt-3 p-3 bg-white/10 rounded-lg border border-white/20">
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-white/90">
                  <span className="font-medium">Error Details:</span>
                  <p className="mt-1 break-words">{lastError}</p>
                </div>
              </div>
            </div>
          )}
        </CardHeader>
        
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User Selection */}
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <Users className="h-4 w-4 text-purple-600" />
                Select User
              </Label>
              <Select
                value={formData.userId}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, userId: value }))
                }
              >
                <SelectTrigger className="mt-2 border-gray-300 focus:border-purple-500 focus:ring-purple-500 h-12 text-left">
                  <SelectValue placeholder="Choose a user to notify" />
                </SelectTrigger>
                <SelectContent>
                  {users && users.length > 0 ? (
                    users.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        <div className="flex items-center gap-3 py-1">
                          <div className={`p-2 rounded-lg ${
                            user.fcmToken ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
                          }`}>
                            <Bell className="h-3 w-3" />
                          </div>
                          <div className="flex-1">
                            <span className="font-medium">{user.username || "Unknown User"}</span>
                            <div className="text-sm text-gray-500">
                              ID: {user.id} • {user.fcmToken ? 'Push Ready' : 'No Push'}
                            </div>
                          </div>
                        </div>
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-users" disabled>
                      <div className="flex items-center gap-2 py-2">
                        <AlertCircle className="h-4 w-4 text-gray-400" />
                        <span>No users available</span>
                      </div>
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              
              {selectedUser && (
                <div className="mt-2 p-3 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="flex items-center gap-2 text-sm text-purple-700">
                    <MessageSquare className="h-4 w-4" />
                    <span>
                      <strong>{selectedUser.username || "User"}</strong> will receive this notification
                      {selectedUser.fcmToken ? (
                        <span className="text-green-600 ml-1">• Push notifications enabled</span>
                      ) : (
                        <span className="text-orange-600 ml-1">• Push notifications not available</span>
                      )}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Title Input */}
            <div className="space-y-2">
              <Label htmlFor="title" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-purple-600" />
                Notification Title
              </Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Enter a clear, concise title"
                className="mt-2 border-gray-300 focus:border-purple-500 focus:ring-purple-500 h-12 text-lg"
                maxLength={100}
              />
              <div className="text-xs text-gray-500 text-right">
                {formData.title.length}/100 characters
              </div>
            </div>

            {/* Message Input */}
            <div className="space-y-2">
              <Label htmlFor="body" className="text-sm font-medium text-gray-700 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-purple-600" />
                Message Content
              </Label>
              <Textarea
                id="body"
                value={formData.body}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, body: e.target.value }))
                }
                placeholder="Enter your notification message here..."
                rows={4}
                className="mt-2 border-gray-300 focus:border-purple-500 focus:ring-purple-500 resize-none text-base"
                maxLength={500}
              />
              <div className="text-xs text-gray-500 text-right">
                {formData.body.length}/500 characters
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isLoading || !users || users.length === 0 || !formData.title.trim() || !formData.body.trim() || !formData.userId}
              className={`w-full h-14 font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-lg ${
                lastStatus === 'success'
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white shadow-lg'
                  : lastStatus === 'error'
                  ? 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-lg'
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                  Sending Notification...
                </>
              ) : lastStatus === 'success' ? (
                <>
                  <CheckCircle className="mr-3 h-5 w-5" />
                  Notification Sent Successfully!
                </>
              ) : lastStatus === 'error' ? (
                <>
                  <AlertCircle className="mr-3 h-5 w-5" />
                  Try Sending Again
                </>
              ) : (
                <>
                  <Send className="mr-3 h-5 w-5" />
                  Send Notification
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
