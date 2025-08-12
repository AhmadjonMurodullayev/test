"use client"

import { useState, useEffect } from "react"
import type { User } from "@/types"
import { apiService } from "@/services/api"
import { SendNotificationForm } from "@/components/send-notification-form"
import { UserList } from "@/components/user-list"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/contexts/auth-context"
import { LogOut, RefreshCw, Users, Send, Wifi, WifiOff, AlertCircle, TestTube, Key, Home } from "lucide-react"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

// Define the test results interface
interface TestResult {
  status: number
  ok: boolean
  headers: Record<string, string>
  error?: string
}

interface TestResults {
  timestamp: string
  backendUrl: string
  tests: {
    usersEndpoint: TestResult
    formDataEndpoint: TestResult
    jsonEndpoint: TestResult
    altFormDataEndpoint: TestResult
    altJsonEndpoint: TestResult
    altFieldsEndpoint: TestResult
  }
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [backendStatus, setBackendStatus] = useState<'checking' | 'connected' | 'disconnected'>('checking')
  const [isTestingBackend, setIsTestingBackend] = useState(false)
  const [testResults, setTestResults] = useState<TestResults | null>(null)
  const [authToken, setAuthToken] = useState<string>('')
  const { logout, role } = useAuth()
  const router = useRouter()

  // Redirect if not admin
  useEffect(() => {
    if (role !== "admin") {
      router.push("/")
      return
    }
  }, [role, router])

  const checkBackendStatus = async () => {
    try {
      setBackendStatus('checking')
      const fetchedUsers = await apiService.getAllUsers()
      setUsers(fetchedUsers)
      setBackendStatus('connected')
      toast.success(`Loaded ${fetchedUsers.length} users`)
    } catch {
      setBackendStatus('disconnected')
      toast.error("Failed to fetch users - backend may be unavailable")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchUsers = async () => {
    setIsLoading(true)
    await checkBackendStatus()
  }

  const testBackendConnectivity = async () => {
    setIsTestingBackend(true)
    try {
      const response = await fetch('/api/test-backend')
      const results = await response.json()
      setTestResults(results)
      
      if (response.ok) {
        toast.success("Backend test completed - check console for details")
        console.log("🧪 Backend test results:", results)
      } else {
        toast.error("Backend test failed")
      }
    } catch {
      toast.error("Failed to run backend test")
    } finally {
      setIsTestingBackend(false)
    }
  }

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  useEffect(() => {
    if (role === "admin") {
      checkBackendStatus()
    }
  }, [role])

  const getStatusColor = () => {
    switch (backendStatus) {
      case 'connected':
        return 'text-green-600'
      case 'disconnected':
        return 'text-red-600'
      case 'checking':
        return 'text-yellow-600'
      default:
        return 'text-gray-600'
    }
  }

  const getStatusIcon = () => {
    switch (backendStatus) {
      case 'connected':
        return <Wifi className="h-4 w-4 text-green-600" />
      case 'disconnected':
        return <WifiOff className="h-4 w-4 text-red-600" />
      case 'checking':
        return <div className="h-4 w-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin" />
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />
    }
  }

  const getStatusText = () => {
    switch (backendStatus) {
      case 'connected':
        return 'Backend Connected'
      case 'disconnected':
        return 'Backend Disconnected'
      case 'checking':
        return 'Checking Connection...'
      default:
        return 'Unknown Status'
    }
  }

  // Show loading if not admin
  if (role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-lg">Loading admin dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-1">Manage users and send notifications</p>
            </div>
            <div className="flex items-center gap-3">
              {/* Backend Status Indicator */}
              <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-gray-200 shadow-sm">
                {getStatusIcon()}
                <span className={`text-sm font-medium ${getStatusColor()}`}>
                  {getStatusText()}
                </span>
              </div>
              
              {/* Authentication Token Input */}
              <div className="flex items-center gap-2">
                <Label htmlFor="authToken" className="text-sm font-medium text-gray-700 whitespace-nowrap">
                  <Key className="h-4 w-4 inline mr-1" />
                  Auth Token:
                </Label>
                <Input
                  id="authToken"
                  type="password"
                  value={authToken}
                  onChange={(e) => {
                    const token = e.target.value
                    setAuthToken(token)
                    if (token) {
                      apiService.setAuthToken(token)
                      toast.success("Authentication token set")
                    } else {
                      apiService.clearAuthToken()
                      toast.info("Authentication token cleared")
                    }
                  }}
                  placeholder="Enter Bearer token"
                  className="w-48 h-8 text-sm"
                />
              </div>
              
              {/* Test Backend Button */}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={testBackendConnectivity}
                disabled={isTestingBackend}
                className="border-gray-300 hover:border-yellow-500 hover:bg-yellow-50"
              >
                {isTestingBackend ? (
                  <>
                    <div className="h-4 w-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin mr-2" />
                    Testing...
                  </>
                ) : (
                  <>
                    <TestTube className="h-4 w-4 mr-2" />
                    Test Backend
                  </>
                )}
              </Button>
              
              {/* Test Notification Button */}
              <Button 
                variant="outline" 
                size="sm" 
                onClick={async () => {
                  try {
                    const response = await fetch('/api/test-notification', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        title: 'Test Notification',
                        body: 'This is a test notification from admin dashboard',
                        userId: '1',
                        authToken: authToken || undefined
                      })
                    })
                    const result = await response.json()
                    if (result.success) {
                      toast.success(result.message)
                    } else {
                      toast.error(result.message)
                      console.log('Test notification errors:', result.errors)
                      console.log('Test notification suggestions:', result.suggestions)
                    }
                  } catch {
                    toast.error('Failed to test notification')
                  }
                }}
                className="border-gray-300 hover:border-green-500 hover:bg-green-50"
              >
                <Send className="h-4 w-4 mr-2" />
                Test Notification
              </Button>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fetchUsers} 
                disabled={isLoading}
                className="border-gray-300 hover:border-blue-500 hover:bg-blue-50"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => router.push("/")}
                className="border-gray-300 hover:border-blue-500 hover:bg-blue-50"
              >
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
              
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleLogout}
                className="border-gray-300 hover:border-red-500 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Connection Warning */}
        {backendStatus === 'disconnected' && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div>
                <h3 className="font-medium text-red-800">Backend Connection Issue</h3>
                <p className="text-sm text-red-600 mt-1">
                  Unable to connect to the backend server. Some features may not work properly.
                  Try refreshing the page, testing the backend connection, or check your network connection.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Test Results Display */}
        {testResults && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 mb-3">
              <TestTube className="h-5 w-5 text-blue-600" />
              <h3 className="font-medium text-blue-800">Backend Test Results</h3>
            </div>
            <div className="text-sm text-blue-700 space-y-2">
              <p><strong>Users Endpoint:</strong> {testResults.tests.usersEndpoint.status} {testResults.tests.usersEndpoint.ok ? '✅' : '❌'}</p>
              <p><strong>FormData Endpoint:</strong> {testResults.tests.formDataEndpoint.status} {testResults.tests.formDataEndpoint.ok ? '✅' : '❌'}</p>
              <p><strong>JSON Endpoint:</strong> {testResults.tests.jsonEndpoint.status} {testResults.tests.jsonEndpoint.ok ? '✅' : '❌'}</p>
              <p><strong>Alternative FormData:</strong> {testResults.tests.altFormDataEndpoint.status} {testResults.tests.altFormDataEndpoint.ok ? '✅' : '❌'}</p>
              <p><strong>Alternative JSON:</strong> {testResults.tests.altJsonEndpoint.status} {testResults.tests.altJsonEndpoint.ok ? '✅' : '❌'}</p>
              <p><strong>Alternative Fields:</strong> {testResults.tests.altFieldsEndpoint.status} {testResults.tests.altFieldsEndpoint.ok ? '✅' : '❌'}</p>
              
              {/* Show error details for failed endpoints */}
              {testResults.tests.formDataEndpoint.error && (
                <div className="mt-3 p-2 bg-blue-100 rounded text-xs">
                  <strong>FormData Error:</strong> {testResults.tests.formDataEndpoint.error}
                </div>
              )}
              {testResults.tests.jsonEndpoint.error && (
                <div className="mt-2 p-2 bg-blue-100 rounded text-xs">
                  <strong>JSON Error:</strong> {testResults.tests.jsonEndpoint.error}
                </div>
              )}
              {testResults.tests.altFieldsEndpoint.error && (
                <div className="mt-2 p-2 bg-blue-100 rounded text-xs">
                  <strong>Alternative Fields Error:</strong> {testResults.tests.altFieldsEndpoint.error}
                </div>
              )}
            </div>
            <p className="text-xs text-blue-600 mt-3">
              Check the browser console for detailed test results and error messages.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
          {/* Users Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-800">User Management</h2>
            </div>
            <UserList users={users} />
          </div>
          
          {/* Notifications Section */}
          <div className="space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Send className="h-6 w-6 text-purple-600" />
              <h2 className="text-xl font-semibold text-gray-800">Send Notifications</h2>
            </div>
            <SendNotificationForm users={users} />
          </div>
        </div>
        
        {/* Stats Section */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{users.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Send className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Push Enabled</p>
                <p className="text-2xl font-bold text-gray-900">
                  {users.filter(u => u.fcmToken).length}
                </p>
              </div>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-gray-200">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${
                backendStatus === 'connected' ? 'bg-green-100' : 
                backendStatus === 'disconnected' ? 'bg-red-100' : 'bg-yellow-100'
              }`}>
                {getStatusIcon()}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Backend Status</p>
                <p className={`text-2xl font-bold ${
                  backendStatus === 'connected' ? 'text-green-600' : 
                  backendStatus === 'disconnected' ? 'text-red-600' : 'text-yellow-600'
                }`}>
                  {backendStatus === 'connected' ? 'Online' : 
                   backendStatus === 'disconnected' ? 'Offline' : 'Checking...'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
