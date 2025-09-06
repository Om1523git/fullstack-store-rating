"use client"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Star, TrendingUp, Users, MessageSquare } from "lucide-react"
import type { Rating } from "@/lib/auth-context"

interface RatingAnalyticsProps {
  ratings: Rating[]
  storeName?: string
}

export function RatingAnalytics({ ratings, storeName }: RatingAnalyticsProps) {
  if (!ratings || ratings.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No ratings available for analysis</p>
        </CardContent>
      </Card>
    )
  }

  // ---------- Calculations ----------
  const totalRatings = ratings.length
  const averageRating =
    ratings.reduce((sum, r) => sum + r.rating, 0) / totalRatings
  const ratingsWithComments = ratings.filter(
    (r) => r.comment && r.comment.trim().length > 0
  ).length

  // Distribution (exact star counts)
  const ratingCounts = [1, 2, 3, 4, 5].map(
    (rating) => ratings.filter((r) => r.rating === rating).length
  )

  // Trend (compare first half vs second half)
  const midPoint = Math.floor(totalRatings / 2)
  const firstHalf = ratings.slice(0, midPoint)
  const secondHalf = ratings.slice(midPoint)

  const avg = (arr: Rating[]) =>
    arr.length > 0 ? arr.reduce((s, r) => s + r.rating, 0) / arr.length : 0

  const trend = avg(secondHalf) - avg(firstHalf)

  // ---------- Helpers ----------
  const renderStars = (rating: number) => {
    const rounded = Math.round(rating)
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rounded
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    )
  }

  // ---------- UI ----------
  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{averageRating.toFixed(1)}</div>
            <div className="mt-1">{renderStars(averageRating)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRatings}</div>
            <p className="text-xs text-muted-foreground">Customer reviews</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Comments</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{ratingsWithComments}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((ratingsWithComments / totalRatings) * 100)}% of
              reviews
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Trend</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div
              className={`text-2xl font-bold ${
                trend > 0
                  ? "text-green-600"
                  : trend < 0
                  ? "text-red-600"
                  : "text-gray-600"
              }`}
            >
              {trend > 0 ? "+" : ""}
              {trend.toFixed(1)}
            </div>
            <p className="text-xs text-muted-foreground">Recent vs older</p>
          </CardContent>
        </Card>
      </div>

      {/* Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Rating Distribution</CardTitle>
          <CardDescription>
            {storeName
              ? `Breakdown of ratings for ${storeName}`
              : "How customers rate this store"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {[5, 4, 3, 2, 1].map((rating) => {
            const count = ratingCounts[rating - 1]
            const percentage =
              totalRatings > 0 ? (count / totalRatings) * 100 : 0
            return (
              <div key={rating} className="flex items-center gap-4">
                {/* Label */}
                <div className="flex items-center gap-2 w-20">
                  <span className="text-sm font-medium">{rating}</span>
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                </div>

                {/* Bar */}
                <div className="flex-1">
                  <Progress value={percentage} className="h-2" />
                </div>

                {/* Count */}
                <div className="text-sm text-gray-600 w-16 text-right">
                  {count} ({Math.round(percentage)}%)
                </div>
              </div>
            )
          })}
        </CardContent>
      </Card>
    </div>
  )
}
