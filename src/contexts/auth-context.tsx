"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { UserRole } from "@/types"

interface AuthContextType {
  role: UserRole | null
  userId: string | null
  setRole: (role: UserRole) => void
  setUserId: (userId: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<UserRole | null>(null)
  const [userId, setUserIdState] = useState<string | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load from localStorage on mount
  useEffect(() => {
    const savedRole = localStorage.getItem("userRole") as UserRole | null
    const savedUserId = localStorage.getItem("userId")

    if (savedRole && savedUserId) {
      setRoleState(savedRole)
      setUserIdState(savedUserId)
    }
    setIsLoaded(true)
  }, [])

  const setRole = (newRole: UserRole) => {
    setRoleState(newRole)
    localStorage.setItem("userRole", newRole)
  }

  const setUserId = (newUserId: string) => {
    setUserIdState(newUserId)
    localStorage.setItem("userId", newUserId)
  }

  const logout = () => {
    setRoleState(null)
    setUserIdState(null)
    localStorage.removeItem("userRole")
    localStorage.removeItem("userId")
  }

  // Don't render children until we've loaded from localStorage
  if (!isLoaded) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return <AuthContext.Provider value={{ role, userId, setRole, setUserId, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
