"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Heart, ArrowLeft, Trash2 } from "lucide-react"
import Link from "next/link"
import { getCurrentUser } from "@/lib/auth"
import { ProductCard } from "@/components/product-card"
import type { Listing } from "@/lib/types"

export default function FavoritesPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<Listing[]>([])

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
      return
    }

    // Get favorites from localStorage
    const favIds: string[] = JSON.parse(localStorage.getItem("favorites") || "[]")
    
    if (favIds.length === 0) {
      setLoading(false)
      return
    }

    // Fetch all listings and filter by favorites
    fetch("/api/listings")
      .then((res) => res.json())
      .then((data) => {
        const favListings = (data.listings || []).filter((l: Listing) => favIds.includes(l.id))
        setFavorites(favListings)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [router])

  const removeFavorite = (listingId: string) => {
    const favIds: string[] = JSON.parse(localStorage.getItem("favorites") || "[]")
    const updated = favIds.filter((id) => id !== listingId)
    localStorage.setItem("favorites", JSON.stringify(updated))
    setFavorites((prev) => prev.filter((l) => l.id !== listingId))
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-8">
        <Link
          href="/profile"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-brand-800 mb-6 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au profil
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
            <Heart className="w-6 h-6 text-red-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mes Favoris</h1>
            <p className="text-sm text-neutral-400">{favorites.length} annonce{favorites.length > 1 ? "s" : ""} sauvegardée{favorites.length > 1 ? "s" : ""}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-neutral-400">Chargement...</div>
        ) : favorites.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
            <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Heart className="w-8 h-8 text-neutral-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucun favori</h3>
            <p className="text-neutral-400 text-sm mb-6">
              Parcourez nos annonces et ajoutez vos iPhones préférés à vos favoris
            </p>
            <Link
              href="/boutique"
              className="inline-block px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors"
            >
              Voir les annonces
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favorites.map((listing) => (
              <div key={listing.id} className="relative group">
                <ProductCard listing={listing} />
                <button
                  onClick={() => removeFavorite(listing.id)}
                  className="absolute top-3 right-3 w-8 h-8 bg-white/90 backdrop-blur rounded-lg flex items-center justify-center text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
                  title="Retirer des favoris"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
