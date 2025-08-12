"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { UserRole } from "@/types"
import { useAuth } from "@/contexts/auth-context"
import { Shield, User, ArrowRight, Sparkles } from "lucide-react"

export function RoleSelection() {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null)
  const [userId, setUserIdInput] = useState("")
  const { setRole, setUserId } = useAuth()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedRole) {
      setRole(selectedRole)
      // Only set userId for user role, not for admin
      if (selectedRole === "user" && userId) {
        setUserId(userId)
      } else if (selectedRole === "admin") {
        // For admin, we don't need userId, so we can set a placeholder or empty string
        setUserId("admin")
      }
    }
  }

  const isFormValid = () => {
    if (selectedRole === "user") {
      return selectedRole && userId.trim() !== ""
    }
    return selectedRole !== null
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full mb-4">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome!</h1>
          <p className="text-gray-600">Choose your role to get started</p>
        </div>
        
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader className="text-center pb-6">
            <CardTitle className="text-xl font-semibold text-gray-800">Select Your Role</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label className="text-sm font-medium text-gray-700 mb-3 block">Choose Role</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant={selectedRole === "admin" ? "default" : "outline"}
                    onClick={() => setSelectedRole("admin")}
                    className={`h-16 flex flex-col items-center gap-2 transition-all duration-200 ${
                      selectedRole === "admin" 
                        ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg scale-105" 
                        : "hover:scale-105 hover:shadow-md"
                    }`}
                  >
                    <Shield className="h-6 w-6" />
                    <span className="font-medium">Admin</span>
                  </Button>
                  <Button
                    type="button"
                    variant={selectedRole === "user" ? "default" : "outline"}
                    onClick={() => setSelectedRole("user")}
                    className={`h-16 flex flex-col items-center gap-2 transition-all duration-200 ${
                      selectedRole === "user" 
                        ? "bg-gradient-to-r from-green-600 to-blue-600 text-white shadow-lg scale-105" 
                        : "hover:scale-105 hover:shadow-md"
                    }`}
                  >
                    <User className="h-6 w-6" />
                    <span className="font-medium">User</span>
                  </Button>
                </div>
              </div>

              {/* Only show userId input for user role */}
              {selectedRole === "user" && (
                <div>
                  <Label htmlFor="userId" className="text-sm font-medium text-gray-700">User ID</Label>
                  <Input
                    id="userId"
                    value={userId}
                    onChange={(e) => setUserIdInput(e.target.value)}
                    placeholder="Enter your user ID"
                    required
                    className="mt-2 border-gray-300 focus:border-blue-500 focus:ring-blue-500 h-12 text-center text-lg font-medium"
                  />
                </div>
              )}

              {/* Show info for admin role */}
              {selectedRole === "admin" && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-700 text-center">
                    Admin access granted. No user ID required.
                  </p>
                </div>
              )}

              <Button 
                type="submit" 
                className="w-full h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none" 
                disabled={!isFormValid()}
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="text-center mt-6">
          <p className="text-sm text-gray-500">
            Real-time notification system with WebSocket support
          </p>
        </div>
      </div>
    </div>
  )
}
