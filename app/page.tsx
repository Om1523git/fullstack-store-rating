"use client"

import { useAuth } from "@/lib/auth-context"
import { LoginForm } from "@/components/login-form"
import { AdminDashboard } from "@/components/admin-dashboard"
import { UserDashboard } from "@/components/user-dashboard"
import { OwnerDashboard } from "@/components/owner-dashboard"

export default function HomePage() {
  const { user } = useAuth()

  if (!user) {
    return <LoginForm />
  }

  switch (user.role) {
    case "admin":
      return <AdminDashboard />
    case "normal_user":
      return <UserDashboard />
    case "store_owner":
      return <OwnerDashboard />
    default:
      return <LoginForm />
  }
}
