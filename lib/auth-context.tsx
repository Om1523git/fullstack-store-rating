"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { validateEmail, validatePassword, validateName, validateStoreData, validateRating } from "./validation"

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  role: "admin" | "normal_user" | "store_owner"
}

export interface Store {
  id: number
  name: string
  description: string
  address: string
  phone: string
  email: string
  website: string
  ownerId: number
  averageRating?: number
  totalRatings?: number
}

export interface Rating {
  id: number
  userId: number
  storeId: number
  rating: number
  comment: string
  createdAt: string
  userName?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  register: (userData: RegisterData) => Promise<{ success: boolean; error?: string }>
  stores: Store[]
  ratings: Rating[]
  users: User[]
  addStore: (store: Omit<Store, "id">) => { success: boolean; error?: string }
  updateStore: (id: number, store: Partial<Store>) => { success: boolean; error?: string }
  deleteStore: (id: number) => void
  addRating: (rating: Omit<Rating, "id" | "createdAt">) => { success: boolean; error?: string }
  updateRating: (id: number, rating: Partial<Rating>) => { success: boolean; error?: string }
  deleteRating: (id: number) => void
  addUser: (userData: Omit<User, "id">) => { success: boolean; error?: string }
  updateUser: (id: number, user: Partial<User>) => { success: boolean; error?: string }
  deleteUser: (id: number) => void
  loading: boolean
}

interface RegisterData {
  email: string
  password: string
  firstName: string
  lastName: string
  role: "normal_user" | "store_owner"
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

// Mock data
const mockUsers: User[] = [
  { id: 1, email: "admin@example.com", firstName: "System", lastName: "Administrator", role: "admin" },
  { id: 2, email: "owner1@example.com", firstName: "John", lastName: "Smith", role: "store_owner" },
  { id: 3, email: "owner2@example.com", firstName: "Jane", lastName: "Doe", role: "store_owner" },
  { id: 4, email: "owner3@example.com", firstName: "Mike", lastName: "Johnson", role: "store_owner" },
  { id: 5, email: "user1@example.com", firstName: "Alice", lastName: "Wilson", role: "normal_user" },
  { id: 6, email: "user2@example.com", firstName: "Bob", lastName: "Brown", role: "normal_user" },
  { id: 7, email: "user3@example.com", firstName: "Carol", lastName: "Davis", role: "normal_user" },
]

const mockStores: Store[] = [
  {
    id: 1,
    name: "Tech Paradise",
    description: "Your one-stop shop for all technology needs",
    address: "123 Tech Street, Silicon Valley, CA",
    phone: "555-0101",
    email: "info@techparadise.com",
    website: "https://techparadise.com",
    ownerId: 2,
  },
  {
    id: 2,
    name: "Green Grocers",
    description: "Fresh organic produce and healthy foods",
    address: "456 Green Ave, Portland, OR",
    phone: "555-0102",
    email: "hello@greengrocers.com",
    website: "https://greengrocers.com",
    ownerId: 3,
  },
  {
    id: 3,
    name: "Fashion Forward",
    description: "Trendy clothing and accessories",
    address: "789 Style Blvd, New York, NY",
    phone: "555-0103",
    email: "contact@fashionforward.com",
    website: "https://fashionforward.com",
    ownerId: 4,
  },
  {
    id: 4,
    name: "Book Haven",
    description: "Rare and popular books for all ages",
    address: "321 Library Lane, Boston, MA",
    phone: "555-0104",
    email: "books@bookhaven.com",
    website: "https://bookhaven.com",
    ownerId: 2,
  },
  {
    id: 5,
    name: "Coffee Corner",
    description: "Artisan coffee and cozy atmosphere",
    address: "654 Brew Street, Seattle, WA",
    phone: "555-0105",
    email: "info@coffeecorner.com",
    website: "https://coffeecorner.com",
    ownerId: 3,
  },
]

const mockRatings: Rating[] = [
  {
    id: 1,
    userId: 5,
    storeId: 1,
    rating: 5,
    comment: "Excellent service and great product selection!",
    createdAt: "2024-01-15T10:30:00Z",
  },
  {
    id: 2,
    userId: 6,
    storeId: 1,
    rating: 4,
    comment: "Good store, but could improve checkout speed.",
    createdAt: "2024-01-16T14:20:00Z",
  },
  {
    id: 3,
    userId: 7,
    storeId: 1,
    rating: 5,
    comment: "Love shopping here, always find what I need.",
    createdAt: "2024-01-17T09:15:00Z",
  },
  {
    id: 4,
    userId: 5,
    storeId: 2,
    rating: 4,
    comment: "Fresh produce, but prices are a bit high.",
    createdAt: "2024-01-18T16:45:00Z",
  },
  {
    id: 5,
    userId: 6,
    storeId: 2,
    rating: 5,
    comment: "Best organic vegetables in town!",
    createdAt: "2024-01-19T11:30:00Z",
  },
  {
    id: 6,
    userId: 7,
    storeId: 3,
    rating: 3,
    comment: "Nice clothes but limited size options.",
    createdAt: "2024-01-20T13:20:00Z",
  },
  {
    id: 7,
    userId: 5,
    storeId: 3,
    rating: 4,
    comment: "Great fashion selection and helpful staff.",
    createdAt: "2024-01-21T15:10:00Z",
  },
  {
    id: 8,
    userId: 6,
    storeId: 4,
    rating: 5,
    comment: "Amazing book collection, found rare titles here.",
    createdAt: "2024-01-22T12:00:00Z",
  },
  {
    id: 9,
    userId: 7,
    storeId: 5,
    rating: 4,
    comment: "Great coffee, cozy atmosphere for reading.",
    createdAt: "2024-01-23T08:45:00Z",
  },
]

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [stores, setStores] = useState<Store[]>(mockStores)
  const [ratings, setRatings] = useState<Rating[]>(mockRatings)
  const [loading, setLoading] = useState(false)

  // Calculate average ratings for stores
  const storesWithRatings = stores.map((store) => {
    const storeRatings = ratings.filter((r) => r.storeId === store.id)
    const averageRating =
      storeRatings.length > 0 ? storeRatings.reduce((sum, r) => sum + r.rating, 0) / storeRatings.length : 0
    return {
      ...store,
      averageRating: Math.round(averageRating * 10) / 10,
      totalRatings: storeRatings.length,
    }
  })

  // Add user names to ratings
  const ratingsWithUserNames = ratings.map((rating) => {
    const ratingUser = users.find((u) => u.id === rating.userId)
    return {
      ...rating,
      userName: ratingUser ? `${ratingUser.firstName} ${ratingUser.lastName}` : "Unknown User",
    }
  })

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setLoading(true)

    const emailValidation = validateEmail(email)
    const passwordValidation = validatePassword(password)

    if (!emailValidation.isValid) {
      setLoading(false)
      return { success: false, error: emailValidation.errors[0] }
    }

    if (!passwordValidation.isValid) {
      setLoading(false)
      return { success: false, error: passwordValidation.errors[0] }
    }

    await new Promise((resolve) => setTimeout(resolve, 500))

    const foundUser = users.find((u) => u.email === email)
    if (foundUser) {
      setUser(foundUser)
      localStorage.setItem("currentUser", JSON.stringify(foundUser))
      setLoading(false)
      return { success: true }
    }

    setLoading(false)
    return { success: false, error: "Invalid email or password" }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("currentUser")
  }

  const register = async (userData: RegisterData): Promise<{ success: boolean; error?: string }> => {
    setLoading(true)

    const emailValidation = validateEmail(userData.email)
    const passwordValidation = validatePassword(userData.password)
    const firstNameValidation = validateName(userData.firstName, "First name")
    const lastNameValidation = validateName(userData.lastName, "Last name")

    const validationErrors = [
      ...emailValidation.errors,
      ...passwordValidation.errors,
      ...firstNameValidation.errors,
      ...lastNameValidation.errors,
    ]

    if (validationErrors.length > 0) {
      setLoading(false)
      return { success: false, error: validationErrors[0] }
    }

    if (users.find((u) => u.email === userData.email)) {
      setLoading(false)
      return { success: false, error: "Email already exists" }
    }

    await new Promise((resolve) => setTimeout(resolve, 500))

    const newUser: User = {
      id: Math.max(...users.map((u) => u.id)) + 1,
      email: userData.email.trim().toLowerCase(),
      firstName: userData.firstName.trim(),
      lastName: userData.lastName.trim(),
      role: userData.role,
    }

    setUsers((prev) => [...prev, newUser])
    setUser(newUser)
    localStorage.setItem("currentUser", JSON.stringify(newUser))
    setLoading(false)
    return { success: true }
  }

  const addStore = (store: Omit<Store, "id">): { success: boolean; error?: string } => {
    const validation = validateStoreData(store)

    if (!validation.isValid) {
      return { success: false, error: validation.errors[0] }
    }

    const newStore: Store = {
      ...store,
      id: Math.max(...stores.map((s) => s.id)) + 1,
      name: store.name.trim(),
      description: store.description.trim(),
      address: store.address.trim(),
      phone: store.phone?.trim() || "",
      email: store.email?.trim().toLowerCase() || "",
      website: store.website?.trim() || "",
    }
    setStores((prev) => [...prev, newStore])
    return { success: true }
  }

  const updateStore = (id: number, storeUpdate: Partial<Store>): { success: boolean; error?: string } => {
    const existingStore = stores.find((s) => s.id === id)
    if (!existingStore) {
      return { success: false, error: "Store not found" }
    }

    const updatedStore = { ...existingStore, ...storeUpdate }
    const validation = validateStoreData(updatedStore)

    if (!validation.isValid) {
      return { success: false, error: validation.errors[0] }
    }

    setStores((prev) => prev.map((store) => (store.id === id ? { ...store, ...storeUpdate } : store)))
    return { success: true }
  }

  const deleteStore = (id: number) => {
    setStores((prev) => prev.filter((store) => store.id !== id))
    setRatings((prev) => prev.filter((rating) => rating.storeId !== id))
  }

  const addRating = (rating: Omit<Rating, "id" | "createdAt">): { success: boolean; error?: string } => {
    const validation = validateRating(rating.rating, rating.comment)

    if (!validation.isValid) {
      return { success: false, error: validation.errors[0] }
    }

    const existingRating = ratings.find((r) => r.userId === rating.userId && r.storeId === rating.storeId)
    if (existingRating) {
      return { success: false, error: "You have already rated this store" }
    }

    const newRating: Rating = {
      ...rating,
      id: Math.max(...ratings.map((r) => r.id)) + 1,
      createdAt: new Date().toISOString(),
      comment: rating.comment.trim(),
    }
    setRatings((prev) => [...prev, newRating])
    return { success: true }
  }

  const updateRating = (id: number, ratingUpdate: Partial<Rating>): { success: boolean; error?: string } => {
    const existingRating = ratings.find((r) => r.id === id)
    if (!existingRating) {
      return { success: false, error: "Rating not found" }
    }

    const updatedRating = { ...existingRating, ...ratingUpdate }
    const validation = validateRating(updatedRating.rating, updatedRating.comment)

    if (!validation.isValid) {
      return { success: false, error: validation.errors[0] }
    }

    setRatings((prev) => prev.map((rating) => (rating.id === id ? { ...rating, ...ratingUpdate } : rating)))
    return { success: true }
  }

  const deleteRating = (id: number) => {
    setRatings((prev) => prev.filter((rating) => rating.id !== id))
  }

  const addUser = (userData: Omit<User, "id">): { success: boolean; error?: string } => {
    const emailValidation = validateEmail(userData.email)
    const firstNameValidation = validateName(userData.firstName, "First name")
    const lastNameValidation = validateName(userData.lastName, "Last name")

    const validationErrors = [...emailValidation.errors, ...firstNameValidation.errors, ...lastNameValidation.errors]

    if (validationErrors.length > 0) {
      return { success: false, error: validationErrors[0] }
    }

    if (users.find((u) => u.email === userData.email)) {
      return { success: false, error: "Email already exists" }
    }

    const newUser: User = {
      ...userData,
      id: Math.max(...users.map((u) => u.id)) + 1,
      email: userData.email.trim().toLowerCase(),
      firstName: userData.firstName.trim(),
      lastName: userData.lastName.trim(),
    }
    setUsers((prev) => [...prev, newUser])
    return { success: true }
  }

  const updateUser = (id: number, userUpdate: Partial<User>): { success: boolean; error?: string } => {
    const existingUser = users.find((u) => u.id === id)
    if (!existingUser) {
      return { success: false, error: "User not found" }
    }

    const updatedUser = { ...existingUser, ...userUpdate }

    if (userUpdate.email) {
      const emailValidation = validateEmail(userUpdate.email)
      if (!emailValidation.isValid) {
        return { success: false, error: emailValidation.errors[0] }
      }

      if (users.find((u) => u.email === userUpdate.email && u.id !== id)) {
        return { success: false, error: "Email already exists" }
      }
    }

    if (userUpdate.firstName) {
      const firstNameValidation = validateName(userUpdate.firstName, "First name")
      if (!firstNameValidation.isValid) {
        return { success: false, error: firstNameValidation.errors[0] }
      }
    }

    if (userUpdate.lastName) {
      const lastNameValidation = validateName(userUpdate.lastName, "Last name")
      if (!lastNameValidation.isValid) {
        return { success: false, error: lastNameValidation.errors[0] }
      }
    }

    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...userUpdate } : u)))
    return { success: true }
  }

  const deleteUser = (id: number) => {
    setUsers((prev) => prev.filter((u) => u.id !== id))
    setStores((prev) => prev.filter((store) => store.ownerId !== id))
    setRatings((prev) => prev.filter((rating) => rating.userId !== id))
  }

  useEffect(() => {
    const savedUser = localStorage.getItem("currentUser")
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch {
        localStorage.removeItem("currentUser")
      }
    }
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        register,
        stores: storesWithRatings,
        ratings: ratingsWithUserNames,
        users,
        addStore,
        updateStore,
        deleteStore,
        addRating,
        updateRating,
        deleteRating,
        addUser,
        updateUser,
        deleteUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
