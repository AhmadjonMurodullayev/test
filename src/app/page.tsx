"use client"

import { useEffect } from "react"
import { useAuth } from "@/contexts/auth-context"
import { RoleSelection } from "@/components/role-selection"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const { role, userId } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (role) {
      if (role === "admin") {
        router.push("/admin")
      } else if (role === "user" && userId && userId !== "admin") {
        router.push("/user")
      }
    }
  }, [role, userId, router])

  // If user has role and userId, they will be redirected
  // Show role selection for new users
  if (role && userId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    )
  }

  return <RoleSelection />
}
