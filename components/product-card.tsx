"use client"

import type React from "react"
import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MapPin, ShoppingCart, RefreshCw, ShieldCheck, Star, Heart } from "lucide-react"
import type { Listing } from "@/lib/types"
import { formatPrice, isFeatured } from "@/lib/utils"

interface ProductCardProps {
  listing: Listing
  showFavorite?: boolean
}

export function ProductCard({ listing, showFavorite = true }: ProductCardProps) {
  const router = useRouter()
  const featured = isFeatured(listing)
  const canTransact = listing.status === "PUBLISHED"
  const [isFavorite, setIsFavorite] = useState(false)

  useEffect(() => {
    const favs: string[] = JSON.parse(localStorage.getItem("favorites") || "[]")
    setIsFavorite(favs.includes(listing.id))
  }, [listing.id])

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const favs: string[] = JSON.parse(localStorage.getItem("favorites") || "[]")
    if (favs.includes(listing.id)) {
      const updated = favs.filter((id) => id !== listing.id)
      localStorage.setItem("favorites", JSON.stringify(updated))
      setIsFavorite(false)
    } else {
      favs.push(listing.id)
      localStorage.setItem("favorites", JSON.stringify(favs))
      setIsFavorite(true)
    }
  }

  const handleCardClick = () => {
    router.push(`/product/${listing.id}`)
  }

  const handleBuy = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!canTransact) return
    const productUrl = `${typeof window !== "undefined" ? window.location.origin : ""}/product/${listing.id}`
    const message = `Bonjour, je suis intéressé par ${listing.title} (${listing.model} ${listing.capacity}, réf ${listing.id}) à ${listing.priceCFA.toLocaleString()} CFA.\n\nLien: ${productUrl}\n\nEst-il disponible ?`
    const whatsappUrl = `https://wa.me/${listing.seller?.whatsapp?.replace(/[^0-9+]/g, "")}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, "_blank")
  }

  const handleExchange = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!canTransact) return
    window.location.href = `/echanger?listing=${listing.id}`
  }

  const conditionColor = (c: string) => {
    if (c === "Neuf") return "bg-green-50 text-green-700"
    if (c === "Comme neuf") return "bg-emerald-50 text-emerald-700"
    if (c === "Excellent") return "bg-brand-50 text-brand-800"
    if (c === "Très bon") return "bg-blue-50 text-blue-700"
    return "bg-neutral-100 text-neutral-500"
  }

  return (
    <div
      onClick={handleCardClick}
      className="bg-white rounded-2xl border border-neutral-200 overflow-hidden hover:shadow-xl hover:shadow-neutral-200/60 hover:-translate-y-1 transition-all duration-300 group cursor-pointer h-full flex flex-col"
    >
      {/* Image */}
      <div className="relative bg-neutral-100 overflow-hidden">
        <img
          src={listing.photos[0] || "/placeholder.svg?height=300&width=300&query=iPhone"}
          alt={listing.title}
          className="w-full h-52 object-contain p-2 group-hover:scale-105 transition-transform duration-500"
        />
        {/* Badges - Badge boost masqué côté utilisateur */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {listing.allowExchange && canTransact && (
            <div className="flex items-center gap-1 bg-brand-800 text-white text-[11px] font-semibold px-2.5 py-1 rounded-lg shadow-sm">
              <RefreshCw className="w-3 h-3" />
              Échange
            </div>
          )}
        </div>
        {/* Condition badge */}
        <div className={`absolute top-3 right-3 text-[11px] font-semibold px-2.5 py-1 rounded-lg ${conditionColor(listing.condition)}`}>
          {listing.condition}
        </div>
        {/* Favorite button */}
        {showFavorite && (
          <button
            onClick={toggleFavorite}
            className={`absolute bottom-3 right-3 w-9 h-9 rounded-xl flex items-center justify-center transition-all ${
              isFavorite 
                ? "bg-red-500 text-white" 
                : "bg-white/90 backdrop-blur text-neutral-400 hover:text-red-500 hover:bg-white"
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? "fill-current" : ""}`} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 line-clamp-1 text-[15px]">{listing.title}</h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              {listing.model} • {listing.capacity}
            </p>
          </div>
        </div>

        <div className="text-xl font-bold text-brand-800 mb-3">
          {formatPrice(listing.priceCFA)} <span className="text-xs font-semibold text-neutral-400">CFA</span>
        </div>

        {/* Seller */}
        <Link
          href={`/seller/${listing.seller?.id}`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2.5 mb-3 py-2.5 px-3 -mx-1 rounded-xl hover:bg-neutral-100 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 bg-brand-800 flex items-center justify-center text-white font-semibold text-xs">
            {listing.seller?.logo ? (
              <img
                src={listing.seller.logo}
                alt={listing.seller.shopName}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            ) : (
              <span>{listing.seller?.shopName.charAt(0) || "S"}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium text-gray-900 truncate">{listing.seller?.shopName}</div>
          </div>
          {listing.seller?.verified && (
            <ShieldCheck className="w-4 h-4 text-brand-500 shrink-0" />
          )}
        </Link>

        {/* Location */}
        <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-4">
          <MapPin className="w-3.5 h-3.5" />
          <span>{listing.city}</span>
        </div>

        {/* Actions */}
        <div className="mt-auto space-y-2">
          {!canTransact && (
            <div className="text-center text-xs font-semibold text-neutral-500 py-2 rounded-xl bg-neutral-100">
              {listing.status === "SOLD"
                ? "Vendu"
                : listing.status === "SUSPENDED"
                  ? "Indisponible"
                  : "Non publié"}
            </div>
          )}
          <div className={`grid gap-2 ${canTransact ? "grid-cols-2" : "grid-cols-1"}`}>
            <button
              type="button"
              onClick={handleBuy}
              disabled={!canTransact}
              className="px-3 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-brand-700 transition-all hover:shadow-md hover:shadow-brand-800/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Acheter
            </button>
            <button
              type="button"
              onClick={handleExchange}
              disabled={!canTransact}
              className="px-3 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 hover:bg-orange-600 transition-all hover:shadow-md hover:shadow-orange-500/20 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Échanger
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
