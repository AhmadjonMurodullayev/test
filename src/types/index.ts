export interface User {
  id: number
  phone: string | null
  email: string
  username: string
  secretName: string
  fcmToken?: string
}

export interface Notification {
  id: number
  title: string
  body: string
  userId: number
  createdAt: string
  isRead: boolean
}

export interface CreateNotificationRequest {
  title: string
  body: string
  userId: string
}

export type UserRole = "admin" | "user"

export interface WebSocketMessage {
  status: string
  data: Omit<Notification, "isRead">[]
}

export interface ApiResponse<T> {
  status: string
  meta: {
    elements: number
    list: T[]
    pages: number
  }
}

// For direct user arrays (when not wrapped in ApiResponse)
export type UserList = User[]