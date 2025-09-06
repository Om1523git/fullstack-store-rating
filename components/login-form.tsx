"use client"

import React, { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Eye, EyeOff, Store, Users, Shield } from "lucide-react"
import { FormField, ValidatedInput } from "@/components/ui/form-field"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export function LoginForm() {
  const { login, register, loading } = useAuth()

  // Shared state
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  // Login state
  const [loginData, setLoginData] = useState({ email: "", password: "" })

  // Register state
  const [registerData, setRegisterData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    firstName: "",
    lastName: "",
    role: "normal_user" as "normal_user" | "store_owner",
  })

  // Handle login
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setFieldErrors({})

    const result = await login(loginData.email, loginData.password)
    if (!result.success) setError(result.error || "Login failed")
  }

  // Handle register
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setFieldErrors({})

    const errors: Record<string, string> = {}

    if (!registerData.firstName.trim()) errors.firstName = "First name is required"
    if (!registerData.lastName.trim()) errors.lastName = "Last name is required"
    if (!registerData.email.trim()) errors.email = "Email is required"
    if (!registerData.password) errors.password = "Password is required"
    if (registerData.password !== registerData.confirmPassword)
      errors.confirmPassword = "Passwords do not match"

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors)
      return
    }

    const result = await register({
      email: registerData.email,
      password: registerData.password,
      firstName: registerData.firstName,
      lastName: registerData.lastName,
      role: registerData.role,
    })

    if (!result.success) setError(result.error || "Registration failed")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-blue-300 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo + Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-500 p-3 rounded-full shadow-lg">
              <Store className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Store Rating System</h1>
          <p className="text-gray-600">Discover and rate amazing stores</p>
        </div>

        {/* Auth Card */}
        <Card className="shadow-xl border-0 rounded-2xl">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 rounded-t-2xl">
              <TabsTrigger value="login" disabled={loading}>
                Sign In
              </TabsTrigger>
              <TabsTrigger value="register" disabled={loading}>
                Sign Up
              </TabsTrigger>
            </TabsList>

            {/* LOGIN TAB */}
            <TabsContent value="login">
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl text-center">Welcome back</CardTitle>
                <CardDescription className="text-center">
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <FormField label="Email" required error={fieldErrors.email}>
                    <ValidatedInput
                      type="email"
                      placeholder="Enter your email"
                      value={loginData.email}
                      onChange={(e) => setLoginData((prev) => ({ ...prev, email: e.target.value }))}
                      disabled={loading}
                      required
                    />
                  </FormField>

                  <FormField label="Password" required error={fieldErrors.password}>
                    <div className="relative">
                      <ValidatedInput
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        value={loginData.password}
                        onChange={(e) => setLoginData((prev) => ({ ...prev, password: e.target.value }))}
                        disabled={loading}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormField>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Signing in...
                      </>
                    ) : (
                      "Sign In"
                    )}
                  </Button>
                </form>

                {/* Demo Accounts */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg border">
                  <p className="text-sm font-medium text-gray-800 mb-2">Demo Accounts:</p>
                  <div className="space-y-1 text-xs text-gray-800">
                    <div className="flex items-center gap-2">
                      <Shield className="h-3 w-3" />
                      <span>Admin: admin@example.com</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-3 w-3" />
                      <span>User: user1@example.com</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Store className="h-3 w-3" />
                      <span>Owner: owner1@example.com</span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Password: any text</p>
                  </div>
                </div>
              </CardContent>
            </TabsContent>

            {/* REGISTER TAB */}
            <TabsContent value="register">
              <CardHeader className="space-y-1">
                <CardTitle className="text-2xl text-center">Create account</CardTitle>
                <CardDescription className="text-center">
                  Join our community of store reviewers
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="First Name" required error={fieldErrors.firstName}>
                      <ValidatedInput
                        placeholder="John"
                        value={registerData.firstName}
                        onChange={(e) =>
                          setRegisterData((prev) => ({ ...prev, firstName: e.target.value }))
                        }
                        disabled={loading}
                        required
                      />
                    </FormField>
                    <FormField label="Last Name" required error={fieldErrors.lastName}>
                      <ValidatedInput
                        placeholder="Doe"
                        value={registerData.lastName}
                        onChange={(e) =>
                          setRegisterData((prev) => ({ ...prev, lastName: e.target.value }))
                        }
                        disabled={loading}
                        required
                      />
                    </FormField>
                  </div>

                  <FormField label="Email" required error={fieldErrors.email}>
                    <ValidatedInput
                      type="email"
                      placeholder="john@example.com"
                      value={registerData.email}
                      onChange={(e) =>
                        setRegisterData((prev) => ({ ...prev, email: e.target.value }))
                      }
                      disabled={loading}
                      required
                    />
                  </FormField>

                  <FormField label="Account Type" required>
                    <Select
                      value={registerData.role}
                      onValueChange={(value: "normal_user" | "store_owner") =>
                        setRegisterData((prev) => ({ ...prev, role: value }))
                      }
                      disabled={loading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select account type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal_user">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>Customer - Rate and review stores</span>
                          </div>
                        </SelectItem>
                        <SelectItem value="store_owner">
                          <div className="flex items-center gap-2">
                            <Store className="h-4 w-4" />
                            <span>Store Owner - Manage your stores</span>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormField>

                  <FormField label="Password" required error={fieldErrors.password}>
                    <div className="relative">
                      <ValidatedInput
                        type={showPassword ? "text" : "password"}
                        placeholder="Create a password"
                        value={registerData.password}
                        onChange={(e) =>
                          setRegisterData((prev) => ({ ...prev, password: e.target.value }))
                        }
                        disabled={loading}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </FormField>

                  <FormField label="Confirm Password" required error={fieldErrors.confirmPassword}>
                    <ValidatedInput
                      type="password"
                      placeholder="Confirm your password"
                      value={registerData.confirmPassword}
                      onChange={(e) =>
                        setRegisterData((prev) => ({
                          ...prev,
                          confirmPassword: e.target.value,
                        }))
                      }
                      disabled={loading}
                      required
                    />
                  </FormField>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Creating account...
                      </>
                    ) : (
                      "Create Account"
                    )}
                  </Button>
                </form>
              </CardContent>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  )
}
