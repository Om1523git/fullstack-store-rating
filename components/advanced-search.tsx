"use client"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Search, Filter, X, MapPin, Star } from "lucide-react"

type SortOption = "name" | "rating" | "reviews"

interface SearchFilters {
  query: string
  sortBy: SortOption
  minRating: number
  maxRating: number
  location: string
  hasReviews: boolean
}

interface AdvancedSearchProps {
  filters: SearchFilters
  onFiltersChange: (filters: SearchFilters) => void
  onReset: () => void
  resultCount: number
}

export function AdvancedSearch({ filters, onFiltersChange, onReset, resultCount }: AdvancedSearchProps) {
  const [showAdvanced, setShowAdvanced] = useState(false)

  const updateFilter = (key: keyof SearchFilters, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.query.trim()) count++
    if (filters.minRating > 1 || filters.maxRating < 5) count++
    if (filters.location.trim()) count++
    if (filters.hasReviews) count++
    if (filters.sortBy !== "name") count++
    return count
  }

  const activeFiltersCount = getActiveFiltersCount()

  const toggleSort = (value: SortOption) => {
    updateFilter("sortBy", filters.sortBy === value ? "name" : value)
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            <CardTitle>Search & Filter Stores</CardTitle>
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeFiltersCount} active
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-800">{resultCount} results</span>
            <Button variant="outline" size="sm" onClick={() => setShowAdvanced(!showAdvanced)}>
              <Filter className="h-4 w-4 mr-2" />
              {showAdvanced ? "Simple" : "Advanced"}
            </Button>
            {activeFiltersCount > 0 && (
              <Button variant="outline" size="sm" onClick={onReset}>
                <X className="h-4 w-4 mr-2" />
                Clear
              </Button>
            )}
          </div>
        </div>
        <CardDescription>Find stores by name, location, rating, and more</CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Basic Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search</Label>
          <Input
            id="search"
            placeholder="Search stores by name, description, or location..."
            value={filters.query}
            onChange={(e) => updateFilter("query", e.target.value)}
            className="w-full"
          />
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={filters.sortBy === "rating" ? "default" : "outline"}
            size="sm"
            onClick={() => toggleSort("rating")}
          >
            <Star className="h-3 w-3 mr-1" />
            Top Rated
          </Button>
          <Button
            variant={filters.sortBy === "reviews" ? "default" : "outline"}
            size="sm"
            onClick={() => toggleSort("reviews")}
          >
            Most Reviews
          </Button>
          <Button
            variant={filters.minRating >= 4 ? "default" : "outline"}
            size="sm"
            onClick={() => updateFilter("minRating", filters.minRating >= 4 ? 1 : 4)}
          >
            4+ Stars
          </Button>
          <Button
            variant={filters.hasReviews ? "default" : "outline"}
            size="sm"
            onClick={() => updateFilter("hasReviews", !filters.hasReviews)}
          >
            Has Reviews
          </Button>
        </div>

        {showAdvanced && (
          <>
            <Separator />

            {/* Advanced Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-800" />
                  <Input
                    id="location"
                    placeholder="Filter by city, state, or address"
                    value={filters.location}
                    onChange={(e) => updateFilter("location", e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sortBy">Sort By</Label>
                <Select value={filters.sortBy} onValueChange={(value: SortOption) => updateFilter("sortBy", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select sorting" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="name">Name (A-Z)</SelectItem>
                    <SelectItem value="rating">Highest Rating</SelectItem>
                    <SelectItem value="reviews">Most Reviews</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Rating Range */}
            <div className="space-y-3">
              <Label>Rating Range</Label>
              <div className="px-3">
                <Slider
                  value={[filters.minRating, filters.maxRating]}
                  onValueChange={([min, max]) => {
                    updateFilter("minRating", min)
                    updateFilter("maxRating", max)
                  }}
                  max={5}
                  min={1}
                  step={0.5}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-gray-800 mt-1">
                  <span>{filters.minRating} stars</span>
                  <span>{filters.maxRating} stars</span>
                </div>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
