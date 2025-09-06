"use client"

import type React from "react"
import { useState, useMemo } from "react"
import { useAuth } from "@/lib/auth-context"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import {
  Star,
  MapPin,
  Phone,
  Mail,
  Globe,
  Heart,
  MessageSquare,
  Calendar,
  StoreIcon,
  BarChart3,
} from "lucide-react"
import type { Store } from "@/lib/auth-context"
import { AdvancedSearch } from "@/components/advanced-search"
import { RatingAnalytics } from "@/components/rating-analytics"

// ✅ Strong typing for filters
type SortOption = "name" | "rating" | "reviews"

interface SearchFilters {
  query: string
  sortBy: SortOption
  minRating: number
  maxRating: number
  location: string
  hasReviews: boolean
}

export function UserDashboard() {
  const { user, stores, ratings, addRating, updateRating, deleteRating } = useAuth()

  const [activeTab, setActiveTab] = useState("browse")
  const [searchFilters, setSearchFilters] = useState<SearchFilters>({
    query: "",
    sortBy: "name",
    minRating: 1,
    maxRating: 5,
    location: "",
    hasReviews: false,
  })
  const [selectedStore, setSelectedStore] = useState<Store | null>(null)
  const [showRatingDialog, setShowRatingDialog] = useState(false)
  const [showAnalytics, setShowAnalytics] = useState<number | null>(null)
  const [ratingForm, setRatingForm] = useState({ rating: 5, comment: "" })
  const [error, setError] = useState("")

  // ✅ User's ratings
  const userRatings = ratings.filter((r) => r.userId === user?.id)

  // ✅ Filter + sort stores
  const filteredStores = useMemo(() => {
    const filtered = stores.filter((store) => {
      const matchesSearch =
        store.name.toLowerCase().includes(searchFilters.query.toLowerCase()) ||
        store.description.toLowerCase().includes(searchFilters.query.toLowerCase()) ||
        store.address.toLowerCase().includes(searchFilters.query.toLowerCase())

      const matchesLocation =
        !searchFilters.location || store.address.toLowerCase().includes(searchFilters.location.toLowerCase())

      const matchesRating =
        (store.averageRating || 0) >= searchFilters.minRating &&
        (store.averageRating || 0) <= searchFilters.maxRating

      const matchesHasReviews = !searchFilters.hasReviews || (store.totalRatings && store.totalRatings > 0)

      return matchesSearch && matchesLocation && matchesRating && matchesHasReviews
    })

    filtered.sort((a, b) => {
      switch (searchFilters.sortBy) {
        case "rating":
          return (b.averageRating || 0) - (a.averageRating || 0)
        case "reviews":
          return (b.totalRatings || 0) - (a.totalRatings || 0)
        case "name":
        default:
          return a.name.localeCompare(b.name)
      }
    })

    return filtered
  }, [stores, searchFilters])

  // ✅ Reset filters
  const resetFilters = () => {
    setSearchFilters({
      query: "",
      sortBy: "name",
      minRating: 1,
      maxRating: 5,
      location: "",
      hasReviews: false,
    })
  }

  // ✅ Star rendering
  const renderStars = (rating: number, interactive = false, onStarClick?: (rating: number) => void) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-5 w-5 ${
            star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          } ${interactive ? "cursor-pointer hover:text-yellow-400" : ""}`}
          onClick={() => interactive && onStarClick && onStarClick(star)}
        />
      ))}
      {!interactive && <span className="ml-2 text-sm text-gray-600">({rating.toFixed(1)})</span>}
    </div>
  )

  // ✅ Helpers
  const getStoreRatings = (storeId: number) => ratings.filter((r) => r.storeId === storeId)
  const getUserRatingForStore = (storeId: number) => userRatings.find((r) => r.storeId === storeId)

  // ✅ Rating logic
  const handleRateStore = (store: Store) => {
    const existingRating = getUserRatingForStore(store.id)
    setRatingForm(existingRating ? { rating: existingRating.rating, comment: existingRating.comment } : { rating: 5, comment: "" })
    setSelectedStore(store)
    setShowRatingDialog(true)
    setError("")
  }

  const handleSubmitRating = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedStore || !user) return

    const existingRating = getUserRatingForStore(selectedStore.id)
    if (existingRating) {
      updateRating(existingRating.id, { rating: ratingForm.rating, comment: ratingForm.comment })
    } else {
      addRating({ userId: user.id, storeId: selectedStore.id, rating: ratingForm.rating, comment: ratingForm.comment })
    }

    setShowRatingDialog(false)
    setSelectedStore(null)
    setRatingForm({ rating: 5, comment: "" })
  }

  const handleDeleteRating = (ratingId: number) => deleteRating(ratingId)

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-200 via-blue-300 to-purple-200">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome, {user?.firstName}!</h2>
          <p className="text-gray-600">Discover amazing stores and share your experiences</p>
        </div>

        {/* ✅ Tabs for Browse, My Ratings, Analytics */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="browse" className="bg-white text-gray-800 hover:bg-blue-100 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all">
              Browse Stores
            </TabsTrigger>
            <TabsTrigger value="my-ratings" className="bg-white text-gray-800 hover:bg-blue-100 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all">
              My Ratings
            </TabsTrigger>
            <TabsTrigger value="analytics" className="bg-white text-gray-800 hover:bg-blue-100 data-[state=active]:scale-105 data-[state=active]:shadow-lg transition-all">
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Browse Stores */}
          <TabsContent value="browse" className="space-y-6">
            <AdvancedSearch
              filters={searchFilters}
              onFiltersChange={setSearchFilters}
              onReset={resetFilters}
              resultCount={filteredStores.length}
            />

            {/* Stores Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStores.map((store) => {
                const userRating = getUserRatingForStore(store.id)
                const storeRatings = getStoreRatings(store.id)

                return (
                  <Card key={store.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg mb-1">{store.name}</CardTitle>
                          <CardDescription className="text-sm">{store.description}</CardDescription>
                        </div>
                        <div className="flex flex-col gap-1">
                          {userRating && (
                            <Badge variant="secondary" className="ml-2">
                              <Heart className="h-3 w-3 mr-1" />
                              Rated
                            </Badge>
                          )}
                          {storeRatings.length > 0 && (
                            <Button variant="ghost" size="sm" onClick={() => setShowAnalytics(store.id)} className="ml-2 p-1 h-6 w-6">
                              <BarChart3 className="h-3 w-3" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {/* Store Info */}
                      {store.address && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <MapPin className="h-4 w-4" />
                          <span className="truncate">{store.address}</span>
                        </div>
                      )}
                      {store.phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Phone className="h-4 w-4" />
                          <span>{store.phone}</span>
                        </div>
                      )}
                      {store.email && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-4 w-4" />
                          <span className="truncate">{store.email}</span>
                        </div>
                      )}
                      {store.website && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Globe className="h-4 w-4" />
                          <a href={store.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate">
                            Visit Website
                          </a>
                        </div>
                      )}

                      <Separator />

                      {/* Ratings */}
                      <div className="space-y-3">
                        {store.averageRating ? (
                          <div className="space-y-1">
                            {renderStars(store.averageRating)}
                            <p className="text-xs text-gray-500">{store.totalRatings} review{store.totalRatings !== 1 ? "s" : ""}</p>
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500">No ratings yet</p>
                        )}

                        <Button onClick={() => handleRateStore(store)} className="w-full" variant={userRating ? "outline" : "default"}>
                          <Star className="h-4 w-4 mr-2" />
                          {userRating ? "Update Rating" : "Rate Store"}
                        </Button>
                      </div>

                      {/* Recent Reviews */}
                      {storeRatings.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="text-sm font-medium">Recent Reviews:</h4>
                          {storeRatings.slice(0, 2).map((rating) => (
                            <div key={rating.id} className="bg-gray-50 p-3 rounded-lg">
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-2">{renderStars(rating.rating)}</div>
                                <span className="text-xs text-gray-500">{rating.userName}</span>
                              </div>
                              {rating.comment && <p className="text-sm text-gray-700 line-clamp-2">{rating.comment}</p>}
                            </div>
                          ))}
                          {storeRatings.length > 2 && <p className="text-xs text-gray-500 text-center">+{storeRatings.length - 2} more reviews</p>}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* No Stores Found */}
            {filteredStores.length === 0 && (
              <Card>
                <CardContent className="text-center py-12">
                  <StoreIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No stores found</h3>
                  <p className="text-gray-600">Try adjusting your search criteria or filters to find more stores.</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* My Ratings */}
          <TabsContent value="my-ratings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  My Reviews ({userRatings.length})
                </CardTitle>
                <CardDescription>Manage your store ratings and reviews</CardDescription>
              </CardHeader>
              <CardContent>
                {userRatings.length > 0 ? (
                  <div className="space-y-4">
                    {userRatings.map((rating) => {
                      const store = stores.find((s) => s.id === rating.storeId)
                      if (!store) return null

                      return (
                        <div key={rating.id} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-medium text-lg">{store.name}</h4>
                              <p className="text-sm text-gray-600">{store.address}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm" onClick={() => handleRateStore(store)}>
                                Edit
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteRating(rating.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                Delete
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              {renderStars(rating.rating)}
                              <div className="flex items-center gap-1 text-xs text-gray-500">
                                <Calendar className="h-3 w-3" />
                                {formatDate(rating.createdAt)}
                              </div>
                            </div>

                            {rating.comment && (
                              <div className="bg-gray-50 p-3 rounded-lg">
                                <p className="text-sm text-gray-700">{rating.comment}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No ratings yet</h3>
                    <p className="text-gray-600 mb-4">Start exploring stores and share your experiences!</p>
                    <Button onClick={() => setActiveTab("browse")}>Browse Stores</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Rating Analytics
                </CardTitle>
                <CardDescription>Insights from your rating activity</CardDescription>
              </CardHeader>
              <CardContent>
                {userRatings.length > 0 ? (
                  <RatingAnalytics ratings={userRatings} />
                ) : (
                  <div className="text-center py-12">
                    <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No ratings to analyze</h3>
                    <p className="text-gray-600 mb-4">Start rating stores to see analytics about your preferences!</p>
                    <Button onClick={() => setActiveTab("browse")}>Browse Stores</Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Analytics Dialog */}
        <Dialog open={showAnalytics !== null} onOpenChange={() => setShowAnalytics(null)}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>
                {showAnalytics && `Analytics for ${stores.find((s) => s.id === showAnalytics)?.name}`}
              </DialogTitle>
              <DialogDescription>Detailed rating breakdown and customer feedback analysis</DialogDescription>
            </DialogHeader>
            {showAnalytics && (
              <RatingAnalytics
                ratings={ratings.filter((r) => r.storeId === showAnalytics)}
                storeName={stores.find((s) => s.id === showAnalytics)?.name}
              />
            )}
          </DialogContent>
        </Dialog>

        {/* Rating Dialog */}
        <Dialog open={showRatingDialog} onOpenChange={setShowRatingDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {getUserRatingForStore(selectedStore?.id || 0) ? "Update Rating" : "Rate Store"}
              </DialogTitle>
              <DialogDescription>{selectedStore && `Share your experience at ${selectedStore.name}`}</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmitRating} className="space-y-4">
              <div className="space-y-2">
                <Label>Your Rating</Label>
                <div className="flex items-center gap-2">
                  {renderStars(ratingForm.rating, true, (rating) => setRatingForm((prev) => ({ ...prev, rating })))}
                  <span className="text-sm text-gray-600 ml-2">
                    ({ratingForm.rating} star{ratingForm.rating !== 1 ? "s" : ""})
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment">Review (Optional)</Label>
                <Textarea
                  id="comment"
                  placeholder="Share your thoughts about this store..."
                  value={ratingForm.comment}
                  onChange={(e) => setRatingForm((prev) => ({ ...prev, comment: e.target.value }))}
                  rows={4}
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
                <Button type="submit">
                  {getUserRatingForStore(selectedStore?.id || 0) ? "Update" : "Submit"} Rating
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
