// User roles
export type UserRole = "CLIENT" | "SELLER" | "ADMIN"

// User type
export interface User {
  id: string
  email: string
  name: string
  phone?: string | null
  city?: string | null
  role: UserRole
  createdAt: Date
  seller?: Seller | null
}

// Seller/Shop
export interface Seller {
  id: string
  userId: string
  shopName: string
  city: string
  whatsapp: string
  logo?: string | null
  coverImage?: string | null
  /** Photos de la boutique (galerie). */
  shopPhotos?: string[]
  description?: string | null
  verified: boolean
  suspended: boolean
  rating: number
  createdAt: Date
}

// iPhone models and specs (must match `iPhoneModels` + `modelStorageMap` in lib/data.ts)
export type iPhoneModel =
  | "iPhone 17 Pro Max"
  | "iPhone 17 Pro"
  | "iPhone 17"
  | "iPhone Air"
  | "iPhone 16 Pro Max"
  | "iPhone 16 Pro"
  | "iPhone 16 Plus"
  | "iPhone 16"
  | "iPhone 15 Pro Max"
  | "iPhone 15 Pro"
  | "iPhone 15 Plus"
  | "iPhone 15"
  | "iPhone 14 Pro Max"
  | "iPhone 14 Pro"
  | "iPhone 14 Plus"
  | "iPhone 14"
  | "iPhone 13 Pro Max"
  | "iPhone 13 Pro"
  | "iPhone 13"
  | "iPhone 13 mini"
  | "iPhone 12 Pro Max"
  | "iPhone 12 Pro"
  | "iPhone 12"
  | "iPhone 12 mini"
  | "iPhone 11 Pro Max"
  | "iPhone 11 Pro"
  | "iPhone 11"
  | "iPhone XS Max"
  | "iPhone XS"
  | "iPhone XR"
  | "iPhone SE (1ère gen)"
  | "iPhone SE (2020)"
  | "iPhone SE (2022)"

export type Capacity = "16GB" | "32GB" | "64GB" | "128GB" | "256GB" | "512GB" | "1TB"

export type Condition = "Neuf" | "Comme neuf" | "Excellent" | "Très bon" | "Bon" | "Correct"

export type Color =
  | "Noir"
  | "Blanc"
  | "Bleu"
  | "Rouge"
  | "Vert"
  | "Violet"
  | "Rose"
  | "Or"
  | "Argent"
  | "Titane Naturel"
  | "Titane Bleu"
  | "Titane Blanc"
  | "Titane Noir"
  | "Autre"

// Listing
export interface Listing {
  id: string
  sellerId: string
  seller?: Seller | null
  title: string
  model: string
  capacity: string
  color: string
  condition: string
  priceCFA: number
  city: string
  photos: string[]
  description?: string | null
  allowExchange: boolean
  featuredUntil?: Date | null
  status: "DRAFT" | "PUBLISHED" | "SOLD" | "SUSPENDED"
  createdAt: Date
  updatedAt: Date
}

// Lead types
export type LeadType = "BUY" | "EXCHANGE"
export type LeadStatus = "NEW" | "REPLIED" | "CLOSED"

// Lead (contact request)
export interface Lead {
  id: string
  type: LeadType
  listingId?: string | null
  listing?: Listing | null
  sellerId?: string | null
  seller?: Seller | null
  clientName: string
  clientEmail?: string | null
  clientPhone: string
  clientCity: string
  message: string
  status: LeadStatus
  exchangeDetails?: ExchangeDetails | null
  createdAt: Date
}

// Exchange details
export interface PhoneConditionDetails {
  // Screen condition
  screenStatus: "never_changed" | "changed" | "cracked"

  // Battery
  batteryHealth: number // percentage 0-100
  batteryReplaced: boolean

  // Face ID
  faceIdWorking: boolean
}

export interface ExchangeDetails {
  currentModel: string
  currentCapacity: string
  currentCondition: string
  currentPhotos?: string[]
  conditionDetails: PhoneConditionDetails
  desiredModel: string
  desiredCapacity: string
  minCondition: string
  maxBudgetCFA?: number
}

// Seller application
export interface SellerApplication {
  id: string
  userId: string
  shopName: string
  whatsapp: string
  city: string
  address?: string | null
  description?: string | null
  shopLogo?: string | null
  coverImage?: string | null
  /** Anciennes candidatures : photos boutique stockées ici par erreur (compat). */
  proofPhotos: string[]
  /** Photos officielles de la boutique. */
  shopPhotos?: string[]
  ownerName?: string | null
  cniNumber?: string | null
  cniPhoto?: string | null
  cniPhotoVerso?: string | null
  registreCommerce?: string | null
  status: "PENDING_REVIEW" | "APPROVED" | "REJECTED"
  rejectionReason?: string | null
  createdAt: Date
  reviewedAt?: Date | null
}

// Boost packs
export interface BoostPack {
  id: string
  name: string
  durationDays: number
  priceCFA: number
  description: string
}

// Boost order
export interface BoostOrder {
  id: string
  sellerId: string
  listingId: string
  packId: string
  pack?: BoostPack
  priceCFA: number
  createdAt: Date
  expiresAt: Date
}
