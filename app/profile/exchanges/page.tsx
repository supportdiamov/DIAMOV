"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ShoppingBag, ArrowLeft, RefreshCw, Phone, MapPin, Calendar } from "lucide-react"
import Link from "next/link"
import { getCurrentUser, getSession } from "@/lib/auth"
import { formatDate } from "@/lib/utils"
import type { Lead } from "@/lib/types"

export default function ExchangesPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [exchanges, setExchanges] = useState<Lead[]>([])

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      router.push("/auth/login")
      return
    }

    // Get exchanges from localStorage (client-side tracking)
    const exchangeIds: string[] = JSON.parse(localStorage.getItem("my-exchanges") || "[]")
    
    if (exchangeIds.length === 0) {
      setLoading(false)
      return
    }

    // Fetch leads and filter by user's exchanges
    fetch("/api/leads")
      .then((res) => res.json())
      .then((data) => {
        const userExchanges = (data.leads || []).filter((l: Lead) => exchangeIds.includes(l.id))
        setExchanges(userExchanges)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [router])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "NEW":
        return <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs font-medium rounded-lg">En attente</span>
      case "REPLIED":
        return <span className="px-2 py-1 bg-green-50 text-green-600 text-xs font-medium rounded-lg">Répondu</span>
      case "CLOSED":
        return <span className="px-2 py-1 bg-neutral-100 text-neutral-500 text-xs font-medium rounded-lg">Clôturé</span>
      default:
        return null
    }
  }

  const getTypeBadge = (type: string) => {
    if (type === "EXCHANGE") {
      return (
        <span className="flex items-center gap-1 px-2 py-1 bg-orange-50 text-orange-600 text-xs font-medium rounded-lg">
          <RefreshCw className="w-3 h-3" />
          Échange
        </span>
      )
    }
    return (
      <span className="flex items-center gap-1 px-2 py-1 bg-brand-50 text-brand-800 text-xs font-medium rounded-lg">
        <ShoppingBag className="w-3 h-3" />
        Achat
      </span>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-8">
        <Link
          href="/profile"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-brand-800 mb-6 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au profil
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
            <ShoppingBag className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mes Demandes</h1>
            <p className="text-sm text-neutral-400">{exchanges.length} demande{exchanges.length > 1 ? "s" : ""}</p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-neutral-400">Chargement...</div>
        ) : exchanges.length === 0 ? (
          <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
            <div className="w-16 h-16 bg-neutral-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 text-neutral-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune demande</h3>
            <p className="text-neutral-400 text-sm mb-6">
              Vous n'avez pas encore fait de demande d'achat ou d'échange
            </p>
            <Link
              href="/boutique"
              className="inline-block px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors"
            >
              Voir les annonces
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {exchanges.map((exchange) => (
              <div key={exchange.id} className="bg-white rounded-2xl border border-neutral-200 p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    {getTypeBadge(exchange.type)}
                    {getStatusBadge(exchange.status)}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-neutral-400">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatDate(exchange.createdAt)}
                  </div>
                </div>

                {exchange.listing && (
                  <Link href={`/product/${exchange.listing.id}`} className="block mb-4 group">
                    <div className="flex items-center gap-4">
                      {exchange.listing.photos?.[0] && (
                        <img
                          src={exchange.listing.photos[0]}
                          alt={exchange.listing.title}
                          className="w-16 h-16 object-cover rounded-xl"
                        />
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900 group-hover:text-brand-800 transition-colors">
                          {exchange.listing.title}
                        </h3>
                        <p className="text-sm text-neutral-400">{exchange.listing.city}</p>
                      </div>
                    </div>
                  </Link>
                )}

                {exchange.message && (
                  <p className="text-sm text-neutral-500 bg-neutral-50 rounded-xl p-3 mb-3">
                    {exchange.message}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-neutral-400">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    {exchange.clientPhone}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {exchange.clientCity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
