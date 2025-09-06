export interface ValidationResult {
  isValid: boolean
  errors: string[]
}

export const validateEmail = (email: string): ValidationResult => {
  const errors: string[] = []

  if (!email) {
    errors.push("Email is required")
  } else {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      errors.push("Please enter a valid email address")
    }
  }

  return { isValid: errors.length === 0, errors }
}

export const validatePassword = (password: string): ValidationResult => {
  const errors: string[] = []

  if (!password) {
    errors.push("Password is required")
  } else {
    if (password.length < 6) {
      errors.push("Password must be at least 6 characters long")
    }
    if (password.length > 128) {
      errors.push("Password must be less than 128 characters")
    }
  }

  return { isValid: errors.length === 0, errors }
}

export const validateName = (name: string, fieldName: string): ValidationResult => {
  const errors: string[] = []

  if (!name) {
    errors.push(`${fieldName} is required`)
  } else {
    if (name.trim().length < 2) {
      errors.push(`${fieldName} must be at least 2 characters long`)
    }
    if (name.trim().length > 50) {
      errors.push(`${fieldName} must be less than 50 characters`)
    }
    if (!/^[a-zA-Z\s'-]+$/.test(name.trim())) {
      errors.push(`${fieldName} can only contain letters, spaces, hyphens, and apostrophes`)
    }
  }

  return { isValid: errors.length === 0, errors }
}

export const validatePhone = (phone: string): ValidationResult => {
  const errors: string[] = []

  if (phone && phone.trim()) {
    const phoneRegex = /^[+]?[1-9][\d]{0,15}$/
    const cleanPhone = phone.replace(/[\s\-$$$$.]/g, "")

    if (!phoneRegex.test(cleanPhone)) {
      errors.push("Please enter a valid phone number")
    }
  }

  return { isValid: errors.length === 0, errors }
}

export const validateWebsite = (website: string): ValidationResult => {
  const errors: string[] = []

  if (website && website.trim()) {
    try {
      const url = new URL(website)
      if (!["http:", "https:"].includes(url.protocol)) {
        errors.push("Website must start with http:// or https://")
      }
    } catch {
      errors.push("Please enter a valid website URL")
    }
  }

  return { isValid: errors.length === 0, errors }
}

export const validateStoreData = (data: {
  name: string
  description: string
  address: string
  phone?: string
  email?: string
  website?: string
}): ValidationResult => {
  const errors: string[] = []

  // Required fields
  const nameValidation = validateName(data.name, "Store name")
  if (!nameValidation.isValid) {
    errors.push(...nameValidation.errors)
  }

  if (!data.address || data.address.trim().length < 10) {
    errors.push("Address must be at least 10 characters long")
  }

  if (data.address && data.address.length > 200) {
    errors.push("Address must be less than 200 characters")
  }

  if (data.description && data.description.length > 500) {
    errors.push("Description must be less than 500 characters")
  }

  // Optional fields validation
  if (data.phone) {
    const phoneValidation = validatePhone(data.phone)
    if (!phoneValidation.isValid) {
      errors.push(...phoneValidation.errors)
    }
  }

  if (data.email) {
    const emailValidation = validateEmail(data.email)
    if (!emailValidation.isValid) {
      errors.push(...emailValidation.errors)
    }
  }

  if (data.website) {
    const websiteValidation = validateWebsite(data.website)
    if (!websiteValidation.isValid) {
      errors.push(...websiteValidation.errors)
    }
  }

  return { isValid: errors.length === 0, errors }
}

export const validateRating = (rating: number, comment?: string): ValidationResult => {
  const errors: string[] = []

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.push("Rating must be between 1 and 5 stars")
  }

  if (comment && comment.length > 1000) {
    errors.push("Comment must be less than 1000 characters")
  }

  return { isValid: errors.length === 0, errors }
}
