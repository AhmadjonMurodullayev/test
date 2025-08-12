"use client"

import type { User, CreateNotificationRequest } from "@/types"

// Get authentication token from localStorage or context
const getAuthToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem('authToken') || localStorage.getItem('accessToken') || null
  }
  return null
}

// Get default headers including authentication
const getDefaultHeaders = (): Record<string, string> => {
  const token = getAuthToken()
  const headers: Record<string, string> = {
    'Accept': 'application/json',
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }
  
  return headers
}

export const apiService = {
  async getAllUsers(): Promise<User[]> {
    try {
      const token = getAuthToken()
      const endpoint = token 
        ? `/user/getAllUsers?auth=${encodeURIComponent(token)}`
        : '/user/getAllUsers'
      
      // Use CORS proxy to avoid CORS issues
      const response = await fetch(`/api/cors-proxy?endpoint=${endpoint}`, {
        method: 'GET',
        headers: getDefaultHeaders(),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()
      // Handle both direct array and wrapped response
      if (Array.isArray(data)) {
        return data
      } else if (data.meta && Array.isArray(data.meta.list)) {
        return data.meta.list
      }
      return []
    } catch (error) {
      console.error("Error fetching users:", error)
      throw new Error("Failed to fetch users")
    }
  },

  async createNotification(data: CreateNotificationRequest): Promise<void> {
    // Try multiple endpoints and data formats through CORS proxy
    const attempts = [
      // Attempt 1: Standard JSON format to /notifications/create with auth
      {
        endpoint: '/notifications/create',
        method: 'POST',
        data: data,
        description: 'Standard JSON to /notifications/create with auth',
        headers: getDefaultHeaders()
      },
      // Attempt 2: Standard JSON format to /notification/create with auth
      {
        endpoint: '/notification/create',
        method: 'POST',
        data: data,
        description: 'Standard JSON to /notification/create with auth',
        headers: getDefaultHeaders()
      },
      // Attempt 3: Alternative field names to /notifications/create with auth
      {
        endpoint: '/notifications/create',
        method: 'POST',
        data: {
          notificationTitle: data.title,
          notificationBody: data.body,
          targetUserId: data.userId
        },
        description: 'Alternative field names to /notifications/create with auth',
        headers: getDefaultHeaders()
      },
      // Attempt 4: Alternative field names to /notification/create with auth
      {
        endpoint: '/notification/create',
        method: 'POST',
        data: {
          notificationTitle: data.title,
          notificationBody: data.body,
          targetUserId: data.userId
        },
        description: 'Alternative field names to /notification/create with auth',
        headers: getDefaultHeaders()
      },
      // Attempt 5: Try with userId as number and auth
      {
        endpoint: '/notifications/create',
        method: 'POST',
        data: {
          title: data.title,
          body: data.body,
          userId: parseInt(data.userId) || data.userId
        },
        description: 'JSON with numeric userId to /notifications/create with auth',
        headers: getDefaultHeaders()
      },
      // Attempt 6: Try without auth (fallback)
      {
        endpoint: '/notifications/create',
        method: 'POST',
        data: data,
        description: 'Standard JSON to /notifications/create without auth (fallback)',
        headers: { 'Accept': 'application/json' }
      }
    ]

    let lastError: Error | null = null

    for (const attempt of attempts) {
      try {
        console.log(`🔄 Attempting notification send: ${attempt.description}`)
        console.log(`📤 Data being sent:`, attempt.data)
        console.log(`📤 Headers being sent:`, attempt.headers)
        
        const response = await fetch('/api/cors-proxy', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            endpoint: attempt.endpoint,
            method: attempt.method,
            data: attempt.data,
            headers: attempt.headers
          }),
        })

        if (!response.ok) {
          let errorText = ''
          try {
            const errorData = await response.json()
            errorText = errorData.error || errorData.details || `HTTP ${response.status}`
          } catch {
            errorText = `HTTP ${response.status}`
          }
          
          throw new Error(errorText)
        }
        
        console.log(`✅ Notification sent successfully via: ${attempt.description}`)
        return
      } catch (error) {
        console.error(`❌ Attempt failed (${attempt.description}):`, error)
        lastError = error instanceof Error ? error : new Error(String(error))
        
        // If it's a 403 error, try the next attempt
        if (error instanceof Error && error.message.includes('403')) {
          continue
        }
        
        // For other errors, throw immediately
        throw error
      }
    }

    // If all attempts failed, throw the last error
    if (lastError) {
      throw new Error(`All notification endpoints failed. Last error: ${lastError.message}`)
    }
  },

  async saveFCMToken(token: string, userId: string): Promise<void> {
    try {
      // Use CORS proxy for FCM token saving
      const response = await fetch('/api/cors-proxy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          endpoint: '/notification/setFirebaseToken',
          method: 'POST',
          data: { token, userId },
          headers: getDefaultHeaders()
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || `Failed to save FCM token: ${response.status}`)
      }
    } catch (error) {
      console.error("Error saving FCM token:", error)
      throw new Error("Failed to save FCM token")
    }
  },

  // Helper method to set authentication token
  setAuthToken(token: string): void {
    if (typeof window !== "undefined") {
      localStorage.setItem('authToken', token)
    }
  },

  // Helper method to clear authentication token
  clearAuthToken(): void {
    if (typeof window !== "undefined") {
      localStorage.removeItem('authToken')
      localStorage.removeItem('accessToken')
    }
  },

  // Helper method to check if user is authenticated
  isAuthenticated(): boolean {
    return !!getAuthToken()
  }
}
