"use client"

import type React from "react"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Users, Store, Star, Plus, Edit, Trash2 } from "lucide-react"
import type { User, Store as StoreType, Rating } from "@/lib/auth-context"

export function AdminDashboard() {
  const {
    users,
    stores,
    ratings,
    addUser,
    updateUser,
    deleteUser,
    addStore,
    updateStore,
    deleteStore,
    addRating,
    updateRating,
    deleteRating,
  } = useAuth()
  const [activeTab, setActiveTab] = useState("overview")
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [editingStore, setEditingStore] = useState<StoreType | null>(null)
  const [editingRating, setEditingRating] = useState<Rating | null>(null)
  const [showUserDialog, setShowUserDialog] = useState(false)
  const [showStoreDialog, setShowStoreDialog] = useState(false)
  const [showRatingDialog, setShowRatingDialog] = useState(false)
  const [error, setError] = useState("")

  // Form states
  const [userForm, setUserForm] = useState({
    email: "",
    firstName: "",
    lastName: "",
    role: "normal_user" as "admin" | "normal_user" | "store_owner",
  })

  const [storeForm, setStoreForm] = useState({
    name: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    website: "",
    ownerId: 0,
  })

  const [ratingForm, setRatingForm] = useState({
    userId: 0,
    storeId: 0,
    rating: 5,
    comment: "",
  })

  const resetForms = () => {
    setUserForm({ email: "", firstName: "", lastName: "", role: "normal_user" })
    setStoreForm({ name: "", description: "", address: "", phone: "", email: "", website: "", ownerId: 0 })
    setRatingForm({ userId: 0, storeId: 0, rating: 5, comment: "" })
    setEditingUser(null)
    setEditingStore(null)
    setEditingRating(null)
    setError("")
  }

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!userForm.email || !userForm.firstName || !userForm.lastName) {
      setError("Please fill in all required fields")
      return
    }

    if (editingUser) {
      updateUser(editingUser.id, userForm)
    } else {
      addUser(userForm)
    }

    setShowUserDialog(false)
    resetForms()
  }

  const handleStoreSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!storeForm.name || !storeForm.address || !storeForm.ownerId) {
      setError("Please fill in all required fields")
      return
    }

    if (editingStore) {
      updateStore(editingStore.id, storeForm)
    } else {
      addStore(storeForm)
    }

    setShowStoreDialog(false)
    resetForms()
  }

  const handleRatingSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!ratingForm.userId || !ratingForm.storeId) {
      setError("Please select both user and store")
      return
    }

    if (editingRating) {
      updateRating(editingRating.id, ratingForm)
    } else {
      addRating(ratingForm)
    }

    setShowRatingDialog(false)
    resetForms()
  }

  const openUserDialog = (user?: User) => {
    if (user) {
      setEditingUser(user)
      setUserForm({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      })
    } else {
      resetForms()
    }
    setShowUserDialog(true)
  }

  const openStoreDialog = (store?: StoreType) => {
    if (store) {
      setEditingStore(store)
      setStoreForm({
        name: store.name,
        description: store.description,
        address: store.address,
        phone: store.phone,
        email: store.email,
        website: store.website,
        ownerId: store.ownerId,
      })
    } else {
      resetForms()
    }
    setShowStoreDialog(true)
  }

  const openRatingDialog = (rating?: Rating) => {
    if (rating) {
      setEditingRating(rating)
      setRatingForm({
        userId: rating.userId,
        storeId: rating.storeId,
        rating: rating.rating,
        comment: rating.comment,
      })
    } else {
      resetForms()
    }
    setShowRatingDialog(true)
  }

  const getRoleBadge = (role: string) => {
    const variants = {
      admin: "destructive",
      store_owner: "default",
      normal_user: "secondary",
    } as const

    const labels = {
      admin: "Admin",
      store_owner: "Owner",
      normal_user: "User",
    }

    return (
      <Badge variant={variants[role as keyof typeof variants] || "secondary"}>
        {labels[role as keyof typeof labels] || role}
      </Badge>
    )
  }

  const getStoreOwnerName = (ownerId: number) => {
    const owner = users.find((u) => u.id === ownerId)
    return owner ? `${owner.firstName} ${owner.lastName}` : "Unknown"
  }

  const getUserName = (userId: number) => {
    const user = users.find((u) => u.id === userId)
    return user ? `${user.firstName} ${user.lastName}` : "Unknown"
  }

  const getStoreName = (storeId: number) => {
    const store = stores.find((s) => s.id === storeId)
    return store ? store.name : "Unknown"
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">({rating})</span>
      </div>
    )
  }

  const storeOwners = users.filter((u) => u.role === "store_owner")

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-blue-300">
      <Header />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-4xl font-extrabold text-gray-800 mb-2">Admin Dashboard</h2>
          <p className="text-gray-00 mb-6">Manage Users Stores and Ratings Easily</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 gap-x-4 rounded-lg ">
            <TabsTrigger
              value="overview"
              className="bg-gradient-to-r bg-white text-gray-800 hover:from-blue-200 hover:via-blue-300 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all"
            >
              Overview
            </TabsTrigger>

            <TabsTrigger
              value="users"
              className="bg-gradient-to-r bg-white text-gray-800 hover:from-blue-200 hover:via-blue-300 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all"
            >
              Users
            </TabsTrigger>

            <TabsTrigger
              value="stores"
              className="bg-gradient-to-r bg-white text-gray-800 hover:from-blue-200 hover:via-blue-300 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all"
            >
              Stores
            </TabsTrigger>

            <TabsTrigger
              value="ratings"
              className="bg-gradient-to-r bg-white text-gray-800 hover:from-blue-200 hover:via-blue-300 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all"
            >
              Ratings
            </TabsTrigger>
          </TabsList>


          <TabsContent value="overview" className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Users */}
              <Card className="bg-gradient-to-r bg-white text-gray-800 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-5 w-5 text-gray-800" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{users.length}</div>
                  <p className="text-sm text-gray-800 mt-1">
                    {users.filter((u) => u.role === "admin").length} admins,{" "}
                    {users.filter((u) => u.role === "store_owner").length} owners,{" "}
                    {users.filter((u) => u.role === "normal_user").length} customers
                  </p>
                </CardContent>
              </Card>

              {/* Total Stores */}
              <Card className="bg-gradient-to-r bg-white text-gray-800 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Stores</CardTitle>
                  <Store className="h-5 w-5 text-gray-800" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stores.length}</div>
                  <p className="text-sm text-gray-800 mt-1">
                    Average rating:{" "}
                    {stores.length > 0
                      ? (stores.reduce((sum, s) => sum + (s.averageRating || 0), 0) / stores.length).toFixed(1)
                      : "0"}{" "}
                    stars
                  </p>
                </CardContent>
              </Card>

              {/* Total Ratings */}
              <Card className="bg-gradient-to-r bg-white text-gray-800 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Ratings</CardTitle>
                  <Star className="h-5 w-5 text-gray-800" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{ratings.length}</div>
                  <p className="text-sm text-gray-800 mt-1">
                    Average:{" "}
                    {ratings.length > 0
                      ? (ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length).toFixed(1)
                      : "0"}{" "}
                    stars
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Users & Top Rated Stores */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Users */}
              <Card className="bg-gradient-to-r bg-white text-gray-800 shadow-lg">
                <CardHeader>
                  <CardTitle>Recent Users</CardTitle>
                  <CardDescription>Latest registered users</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {users.slice(-5).reverse().map((user) => (
                      <div key={user.id} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{user.firstName} {user.lastName}</p>
                          <p className="text-sm text-gray-800">{user.email}</p>
                        </div>
                        {getRoleBadge(user.role)}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Top Rated Stores */}
              <Card className="bg-gradient-to-r bg-white text-gray-800 shadow-lg">
                <CardHeader>
                  <CardTitle>Top Rated Stores</CardTitle>
                  <CardDescription>Stores With Highest Ratings</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stores
                      .filter((s) => s.averageRating && s.averageRating > 0)
                      .sort((a, b) => (b.averageRating || 0) - (a.averageRating || 0))
                      .slice(0, 5)
                      .map((store) => (
                        <div key={store.id} className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{store.name}</p>
                            <p className="text-sm text-gray-800">{store.totalRatings} reviews</p>
                          </div>
                          {renderStars(store.averageRating || 0)}
                        </div>
                      ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>


          <TabsContent value="users" className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center bg-gradient-to-r bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800">User Management</h3>
              <Dialog open={showUserDialog} onOpenChange={setShowUserDialog}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2 bg-gradient-to-r bg-gray-800 text-white hover:scale-105 transition-transform">
                    <Plus className="h-4 w-4" /> Add User
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-gradient-to-br from-blue-50 to-teal-50 rounded-lg shadow-lg p-6">
                  <DialogHeader className="mb-4">
                    <DialogTitle className="text-2xl font-bold text-gray-800">
                      {editingUser ? "Edit User" : "Add New User"}
                    </DialogTitle>
                    <DialogDescription className="text-gray-800">
                      {editingUser ? "Update user information" : "Create a new user account"}
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUserSubmit} className="space-y-4">
                    {/* Name Fields */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName" className="text-gray-800">First Name</Label>
                        <Input
                          id="firstName"
                          value={userForm.firstName}
                          onChange={(e) => setUserForm((prev) => ({ ...prev, firstName: e.target.value }))}
                          required
                          className="bg-gray-200"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="lastName" className="text-gray-800">Last Name</Label>
                        <Input
                          id="lastName"
                          value={userForm.lastName}
                          onChange={(e) => setUserForm((prev) => ({ ...prev, lastName: e.target.value }))}
                          required
                          className="border-gray-200"
                        />
                      </div>
                    </div>

                    {/* Email Field */}
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-gray-800">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={userForm.email}
                        onChange={(e) => setUserForm((prev) => ({ ...prev, email: e.target.value }))}
                        required
                        className="border-gray-200"
                      />
                    </div>

                    {/* Role Field */}
                    <div className="space-y-2">
                      <Label htmlFor="role" className="text-gray-800">Role</Label>
                      <Select
                        value={userForm.role}
                        onValueChange={(value: "admin" | "normal_user" | "store_owner") =>
                          setUserForm((prev) => ({ ...prev, role: value }))
                        }
                      >
                        <SelectTrigger className="border-gray-200">
                          <SelectValue placeholder="Select Role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="normal_user">Normal User</SelectItem>
                          <SelectItem value="store_owner">Store Owner</SelectItem>
                          <SelectItem value="admin">Administrator</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Error */}
                    {error && (
                      <Alert variant="destructive" className="bg-red-100 border-red-300 text-grrn-700">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    {/* Actions */}
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        className="border-gray-400 text-gray-700 hover:bg-gray-100"
                        onClick={() => setShowUserDialog(false)}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        className="bg-gradient-to-r bg-gray-800 text-white"
                      >
                        {editingUser ? "Update" : "Create"} User
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Table */}
            <Card className="shadow-lg border border-gray-200">
              <Table>
                <TableHeader className="bg-gradient-to-r bg-white">
                <TableRow className="hover:bg-blue-200 transition-colors">
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((user) => (
                    <TableRow key={user.id} className="bg-gradient-to-r bg-white *:">
                      <TableCell className="font-medium">{user.firstName} {user.lastName}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{getRoleBadge(user.role)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-blue-200 text-blue-300 hover:bg-blue-200"
                            onClick={() => openUserDialog(user)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-300 text-red-400 hover:bg-red-200"
                            onClick={() => deleteUser(user.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          {/* ==================== Stores Tab ==================== */}
          <TabsContent value="stores" className="space-y-6">
            <div className="flex justify-between items-center bg-gradient-to-r bg-white p-4 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800">Store Management</h3>
              <Dialog open={showStoreDialog} onOpenChange={setShowStoreDialog}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2 bg-gradient-to-r bg-gray-800 text-white hover:scale-105 transition-transform">
                    <Plus className="h-4 w-4" /> Add Store
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>{editingStore ? "Edit Store" : "Add New Store"}</DialogTitle>
                    <DialogDescription>
                      {editingStore ? "Update store information" : "Create a new store"}
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleStoreSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="storeName">Store Name</Label>
                        <Input
                          id="storeName"
                          value={storeForm.name}
                          onChange={(e) => setStoreForm((prev) => ({ ...prev, name: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="owner">Owner</Label>
                        <Select
                          value={storeForm.ownerId.toString()}
                          onValueChange={(value) =>
                            setStoreForm((prev) => ({ ...prev, ownerId: Number.parseInt(value) }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select owner" />
                          </SelectTrigger>
                          <SelectContent>
                            {storeOwners.map((owner) => (
                              <SelectItem key={owner.id} value={owner.id.toString()}>
                                {owner.firstName} {owner.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={storeForm.description}
                        onChange={(e) => setStoreForm((prev) => ({ ...prev, description: e.target.value }))}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={storeForm.address}
                        onChange={(e) => setStoreForm((prev) => ({ ...prev, address: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={storeForm.phone}
                          onChange={(e) => setStoreForm((prev) => ({ ...prev, phone: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="storeEmail">Email</Label>
                        <Input
                          id="storeEmail"
                          type="email"
                          value={storeForm.email}
                          onChange={(e) => setStoreForm((prev) => ({ ...prev, email: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={storeForm.website}
                        onChange={(e) => setStoreForm((prev) => ({ ...prev, website: e.target.value }))}
                      />
                    </div>

                    {error && (
                      <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setShowStoreDialog(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">{editingStore ? "Update" : "Create"} Store</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card className="shadow-lg border border-gray-200">
              <Table>
                <TableHeader className="bg-gradient-to-r bg-white">
                  <TableRow>
                    <TableHead>Store Name</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stores.map((store) => (
                    <TableRow key={store.id} className="hover:bg-blue-200 transition-colors">
                      <TableCell className="font-medium">{store.name}</TableCell>
                      <TableCell>{getStoreOwnerName(store.ownerId)}</TableCell>
                      <TableCell>{store.address}</TableCell>
                      <TableCell>{store.averageRating ? renderStars(store.averageRating) : "No ratings"}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-purple-400 text-purple-600 hover:bg-purple-100"
                            onClick={() => openStoreDialog(store)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-400 text-red-600 hover:bg-red-100"
                            onClick={() => deleteStore(store.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>

          <TabsContent value="ratings" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-800">Rating Management</h3>
              <Dialog open={showRatingDialog} onOpenChange={setShowRatingDialog}>
                <DialogTrigger asChild>
                  <Button onClick={() => openRatingDialog()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Rating
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingRating ? "Edit Rating" : "Add New Rating"}</DialogTitle>
                    <DialogDescription>
                      {editingRating ? "Update rating information" : "Create a new rating"}
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleRatingSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="user">User</Label>
                        <Select
                          value={ratingForm.userId.toString()}
                          onValueChange={(value) =>
                            setRatingForm((prev) => ({ ...prev, userId: Number.parseInt(value) }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select user" />
                          </SelectTrigger>
                          <SelectContent>
                            {users
                              .filter((u) => u.role === "normal_user")
                              .map((user) => (
                                <SelectItem key={user.id} value={user.id.toString()}>
                                  {user.firstName} {user.lastName}
                                </SelectItem>
                              ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="store">Store</Label>
                        <Select
                          value={ratingForm.storeId.toString()}
                          onValueChange={(value) =>
                            setRatingForm((prev) => ({ ...prev, storeId: Number.parseInt(value) }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select store" />
                          </SelectTrigger>
                          <SelectContent>
                            {stores.map((store) => (
                              <SelectItem key={store.id} value={store.id.toString()}>
                                {store.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="rating">Rating</Label>
                      <Select
                        value={ratingForm.rating.toString()}
                        onValueChange={(value) =>
                          setRatingForm((prev) => ({ ...prev, rating: Number.parseInt(value) }))
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <SelectItem key={rating} value={rating.toString()}>
                              {rating} Star{rating !== 1 ? "s" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="comment">Comment</Label>
                      <Textarea
                        id="comment"
                        value={ratingForm.comment}
                        onChange={(e) => setRatingForm((prev) => ({ ...prev, comment: e.target.value }))}
                        placeholder="Optional comment about the rating"
                      />
                    </div>
                    {error && (
                      <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}
                    <div className="flex justify-end gap-2">
                      <Button type="button" variant="outline" onClick={() => setShowRatingDialog(false)}>
                        Cancel
                      </Button>
                      <Button type="submit">{editingRating ? "Update" : "Create"} Rating</Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <Card>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Store</TableHead>
                    <TableHead>Rating</TableHead>
                    <TableHead>Comment</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {ratings.map((rating) => (
                    <TableRow key={rating.id}>
                      <TableCell>{getUserName(rating.userId)}</TableCell>
                      <TableCell>{getStoreName(rating.storeId)}</TableCell>
                      <TableCell>{renderStars(rating.rating)}</TableCell>
                      <TableCell className="max-w-xs truncate">{rating.comment || "No comment"}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => openRatingDialog(rating)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteRating(rating.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
