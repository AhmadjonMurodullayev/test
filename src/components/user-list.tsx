"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { User } from "@/types"
import { Users, CheckCircle, XCircle, Mail, UserIcon, Smartphone, Globe, Activity } from "lucide-react"

interface UserListProps {
  users: User[]
}

export function UserList({ users }: UserListProps) {
  const pushEnabledCount = users.filter(user => user.fcmToken).length
  const totalUsers = users?.length || 0

  return (
    <div className="space-y-4">
      {/* Stats Header */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-xl border border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-blue-700">Total Users</p>
              <p className="text-2xl font-bold text-blue-900">{totalUsers}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-xl border border-green-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Smartphone className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-green-700">Push Enabled</p>
              <p className="text-2xl font-bold text-green-900">{pushEnabledCount}</p>
            </div>
          </div>
        </div>
      </div>

      {/* User List */}
      <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0">
        <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-xl">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-white/20 rounded-lg">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span>User Management</span>
              <div className="text-sm font-normal text-blue-100 mt-1">
                {totalUsers} users • {pushEnabledCount} with push notifications
              </div>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
            {!users || users.length === 0 ? (
              <div className="text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                  <Users className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 text-lg font-medium">No users found</p>
                <p className="text-gray-400 text-sm mt-2">Users will appear here when they register</p>
              </div>
            ) : (
              users.map((user) => (
                <div 
                  key={user.id} 
                  className="group relative p-4 rounded-xl border-2 transition-all duration-200 hover:shadow-md hover:scale-[1.01] bg-gradient-to-r from-gray-50 to-white hover:from-blue-50 hover:to-indigo-50 border-gray-200 hover:border-blue-200"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                          <UserIcon className="h-4 w-4 text-blue-600" />
                        </div>
                        
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-800 group-hover:text-blue-900 transition-colors">
                            {user.username || "Unknown User"}
                          </h4>
                          
                          <div className="flex items-center gap-4 mt-2">
                            <div className="flex items-center gap-2">
                              <div className="p-1 bg-gray-100 rounded">
                                <Mail className="h-3 w-3 text-gray-500" />
                              </div>
                              <span className="text-sm text-gray-600">{user.email}</span>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <div className="p-1 bg-gray-100 rounded">
                                <Globe className="h-3 w-3 text-gray-500" />
                              </div>
                              <span className="text-sm text-gray-600">ID: {user.id}</span>
                            </div>
                          </div>
                          
                          {user.secretName && (
                            <div className="flex items-center gap-2 mt-2">
                              <div className="p-1 bg-amber-100 rounded">
                                <Activity className="h-3 w-3 text-amber-600" />
                              </div>
                              <span className="text-xs text-amber-700 font-medium">
                                Secret: {user.secretName}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {user.fcmToken ? (
                        <Badge variant="default" className="bg-green-600 text-white flex items-center gap-1 px-3 py-1">
                          <CheckCircle className="h-3 w-3" />
                          <span className="text-xs font-medium">Push Enabled</span>
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-gray-100 text-gray-600 flex items-center gap-1 px-3 py-1">
                          <XCircle className="h-3 w-3" />
                          <span className="text-xs font-medium">No Push</span>
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
