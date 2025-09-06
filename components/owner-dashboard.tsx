"use client"

import type React from "react"
import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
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
import { Separator } from "@/components/ui/separator"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Star,
  Plus,
  Edit,
  Trash2,
  Store,
  MessageSquare,
  MapPin,
  Phone,
  Mail,
  Globe,
  BarChart3,
} from "lucide-react"
import type { Store as StoreType } from "@/lib/auth-context"

export function OwnerDashboard() {
  const { user, stores, ratings, users, addStore, updateStore, deleteStore } =
    useAuth()
  const [activeTab, setActiveTab] = useState("overview")
  const [editingStore, setEditingStore] = useState<StoreType | null>(null)
  const [showStoreDialog, setShowStoreDialog] = useState(false)
  const [error, setError] = useState("")

  // Owned stores + ratings
  const myStores = stores.filter((store) => store.ownerId === user?.id)
  const myStoreRatings = ratings.filter((rating) =>
    myStores.some((store) => store.id === rating.storeId)
  )

  // Store form
  const [storeForm, setStoreForm] = useState({
    name: "",
    description: "",
    address: "",
    phone: "",
    email: "",
    website: "",
  })

  const resetForm = () => {
    setStoreForm({
      name: "",
      description: "",
      address: "",
      phone: "",
      email: "",
      website: "",
    })
    setEditingStore(null)
    setError("")
  }

  const handleStoreSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!storeForm.name || !storeForm.address) {
      setError("Please fill in all required fields")
      return
    }

    if (!user) return

    if (editingStore) {
      updateStore(editingStore.id, storeForm)
    } else {
      addStore({
        ...storeForm,
        ownerId: user.id,
      })
    }

    setShowStoreDialog(false)
    resetForm()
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
      })
    } else {
      resetForm()
    }
    setShowStoreDialog(true)
  }

  const handleDeleteStore = (storeId: number) => {
    if (
      window.confirm(
        "Are you sure you want to delete this store? This action cannot be undone."
      )
    ) {
      deleteStore(storeId)
    }
  }

  // Helpers
  const renderStars = (rating: number) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= rating
              ? "fill-yellow-400 text-yellow-400"
              : "text-gray-300"
          }`}
        />
      ))}
      <span className="ml-1 text-sm text-gray-600">
        ({rating.toFixed(1)})
      </span>
    </div>
  )

  const getStoreRatings = (storeId: number) =>
    ratings.filter((r) => r.storeId === storeId)

  const getUserName = (userId: number) => {
    const u = users.find((usr) => usr.id === userId)
    return u ? `${u.firstName} ${u.lastName}` : "Unknown User"
  }

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })

  // Stats
  const totalStores = myStores.length
  const totalRatings = myStoreRatings.length
  const averageRating =
    totalRatings > 0
      ? myStoreRatings.reduce((sum, r) => sum + r.rating, 0) / totalRatings
      : 0

  const recentRatings = [...myStoreRatings]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
    .slice(0, 5)

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-blue-300 to-blue-400">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-700 mb-2">
            Store Owner Dashboard
          </h2>
          <p className="text-gray-700">
            Manage your Stores and Track Customer Feedback
          </p>
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger
              value="overview"
              className="bg-white text-gray-800 hover:bg-blue-100 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="stores"
              className="bg-white text-gray-800 hover:bg-blue-100 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all"
            >
              My Stores
            </TabsTrigger>
            <TabsTrigger
              value="reviews"
              className="bg-white text-gray-800 hover:bg-blue-100 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all"
            >
              Reviews
            </TabsTrigger>
          </TabsList>

          {/* ------------------ Overview Tab ------------------ */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white text-gray-800 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Total Stores</CardTitle>
                  <Store className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalStores}</div>
                  <p className="text-xs text-muted-foreground">
                    {totalStores === 1 ? "Store" : "Stores"} under your
                    management
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white text-gray-800 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Total Reviews</CardTitle>
                  <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalRatings}</div>
                  <p className="text-xs text-muted-foreground">
                    Customer Reviews across all stores
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-white text-gray-800 shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Average Rating</CardTitle>
                  <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {averageRating.toFixed(1)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Overall customer satisfaction
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Store Performance + Recent Reviews */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Store Performance
                  </CardTitle>
                  <CardDescription>
                    Rating breakdown by store
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {myStores.length > 0 ? (
                    <div className="space-y-4">
                      {myStores.map((store) => {
                        const storeRatings = getStoreRatings(store.id)
                        const avg =
                          storeRatings.length > 0
                            ? storeRatings.reduce(
                                (s, r) => s + r.rating,
                                0
                              ) / storeRatings.length
                            : 0
                        return (
                          <div
                            key={store.id}
                            className="flex items-center justify-between"
                          >
                            <div>
                              <p className="font-medium">{store.name}</p>
                              <p className="text-sm text-gray-600">
                                {storeRatings.length} Reviews
                              </p>
                            </div>
                            <div>
                              {storeRatings.length > 0 ? (
                                renderStars(avg)
                              ) : (
                                <span className="text-sm text-gray-500">
                                  No Ratings
                                </span>
                              )}
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <Store className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p>No Stores Yet. Add Your First One.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-white shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    Recent Reviews
                  </CardTitle>
                  <CardDescription>
                    Latest customer feedback
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {recentRatings.length > 0 ? (
                    <div className="space-y-4">
                      {recentRatings.map((rating) => {
                        const store = myStores.find(
                          (s) => s.id === rating.storeId
                        )
                        return (
                          <div
                            key={rating.id}
                            className="border-l-4 border-blue-500 pl-4"
                          >
                            <div className="flex items-center justify-between mb-1">
                              {renderStars(rating.rating)}
                              <span className="text-xs text-gray-500">
                                {formatDate(rating.createdAt)}
                              </span>
                            </div>
                            <p className="text-sm font-medium">
                              {store?.name}
                            </p>
                            <p className="text-xs text-gray-600">
                              by {getUserName(rating.userId)}
                            </p>
                            {rating.comment && (
                              <p className="text-sm mt-1 text-gray-700 line-clamp-2">
                                {rating.comment}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p>No Reviews Yet.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* ------------------ Stores Tab ------------------ */}
          <TabsContent value="stores" className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold">
                My Stores ({myStores.length})
              </h3>
              <Dialog open={showStoreDialog} onOpenChange={setShowStoreDialog}>
                <DialogTrigger asChild>
                  <Button onClick={() => openStoreDialog()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Store
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>
                      {editingStore ? "Edit Store" : "Add New Store"}
                    </DialogTitle>
                    <DialogDescription>
                      {editingStore
                        ? "Update your store information"
                        : "Create a new store listing"}
                    </DialogDescription>
                  </DialogHeader>

                  <form
                    onSubmit={handleStoreSubmit}
                    className="space-y-4"
                  >
                    <div className="space-y-2">
                      <Label htmlFor="storeName">Store Name *</Label>
                      <Input
                        id="storeName"
                        value={storeForm.name}
                        onChange={(e) =>
                          setStoreForm((prev) => ({
                            ...prev,
                            name: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        rows={3}
                        value={storeForm.description}
                        onChange={(e) =>
                          setStoreForm((prev) => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">Address *</Label>
                      <Input
                        id="address"
                        value={storeForm.address}
                        onChange={(e) =>
                          setStoreForm((prev) => ({
                            ...prev,
                            address: e.target.value,
                          }))
                        }
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={storeForm.phone}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              phone: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={storeForm.email}
                          onChange={(e) =>
                            setStoreForm((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        value={storeForm.website}
                        onChange={(e) =>
                          setStoreForm((prev) => ({
                            ...prev,
                            website: e.target.value,
                          }))
                        }
                      />
                    </div>

                    {error && (
                      <Alert variant="destructive">
                        <AlertDescription>{error}</AlertDescription>
                      </Alert>
                    )}

                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowStoreDialog(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">
                        {editingStore ? "Update" : "Create"} Store
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {myStores.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {myStores.map((store) => {
                  const storeRatings = getStoreRatings(store.id)
                  const avg =
                    storeRatings.length > 0
                      ? storeRatings.reduce((s, r) => s + r.rating, 0) /
                        storeRatings.length
                      : 0
                  return (
                    <Card key={store.id}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle>{store.name}</CardTitle>
                            <CardDescription>
                              {store.description}
                            </CardDescription>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openStoreDialog(store)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600"
                              onClick={() => handleDeleteStore(store.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> {store.address}
                          </div>
                          {store.phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4" /> {store.phone}
                            </div>
                          )}
                          {store.email && (
                            <div className="flex items-center gap-2">
                              <Mail className="h-4 w-4" /> {store.email}
                            </div>
                          )}
                          {store.website && (
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4" />
                              <a
                                href={store.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 hover:underline"
                              >
                                Visit Website
                              </a>
                            </div>
                          )}
                        </div>
                        <Separator />
                        <div className="flex justify-between items-center">
                          {storeRatings.length > 0 ? (
                            <div>
                              {renderStars(avg)}
                              <p className="text-xs text-gray-500">
                                {storeRatings.length} review
                                {storeRatings.length !== 1 ? "s" : ""}
                              </p>
                            </div>
                          ) : (
                            <p className="text-sm text-gray-500">
                              No ratings yet
                            </p>
                          )}
                          <Badge variant="secondary">
                            {storeRatings.length} reviews
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-12">
                  <Store className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No stores yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Create your first store to start receiving reviews.
                  </p>
                  <Button onClick={() => openStoreDialog()}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Store
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ------------------ Reviews Tab ------------------ */}
          <TabsContent value="reviews" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>
                  All Reviews ({myStoreRatings.length})
                </CardTitle>
                <CardDescription>
                  Customer feedback across all your stores
                </CardDescription>
              </CardHeader>
              <CardContent>
                {myStoreRatings.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Store</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Rating</TableHead>
                        <TableHead>Review</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {myStoreRatings
                        .sort(
                          (a, b) =>
                            new Date(b.createdAt).getTime() -
                            new Date(a.createdAt).getTime()
                        )
                        .map((rating) => {
                          const store = myStores.find(
                            (s) => s.id === rating.storeId
                          )
                          return (
                            <TableRow key={rating.id}>
                              <TableCell className="font-medium">
                                {store?.name}
                              </TableCell>
                              <TableCell>
                                {getUserName(rating.userId)}
                              </TableCell>
                              <TableCell>
                                {renderStars(rating.rating)}
                              </TableCell>
                              <TableCell className="max-w-xs">
                                {rating.comment ? (
                                  <span className="line-clamp-2">
                                    {rating.comment}
                                  </span>
                                ) : (
                                  <span className="text-gray-500 italic">
                                    No comment
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="text-sm text-gray-600">
                                {formatDate(rating.createdAt)}
                              </TableCell>
                            </TableRow>
                          )
                        })}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      No reviews yet
                    </h3>
                    <p className="text-gray-600">
                      Customer reviews will appear here once they start
                      rating your stores.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
