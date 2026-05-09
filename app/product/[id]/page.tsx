"use client"

import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ChatWidgetProvider } from "@/components/chat-widget-provider"
import { MapPin, Star, Phone, ShieldCheck, ArrowLeft, RefreshCw, Smartphone, HardDrive, Palette, Activity } from "lucide-react"
import { formatPrice, formatDate } from "@/lib/utils"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import type { Listing } from "@/lib/types"
import { useEffect, useState } from "react"

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [listing, setListing] = useState<Listing | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchListing() {
      const { id } = await params
      try {
        const res = await fetch(`/api/listings/${id}`)
        const data = await res.json()
        if (data.listing) setListing(data.listing)
      } catch (error) {
        console.error("Error fetching listing:", error)
      } finally {
        setLoading(false)
      }
    }
    fetchListing()
  }, [params])

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
          <div className="grid lg:grid-cols-2 gap-8 animate-pulse">
            <div className="bg-white rounded-2xl h-[500px]" />
            <div className="bg-white rounded-2xl h-[600px]" />
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!listing) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Smartphone className="w-8 h-8 text-neutral-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Annonce introuvable</h1>
          <p className="text-neutral-400 mb-6">Cette annonce n'existe plus ou a été supprimée</p>
          <Link href="/boutique" className="px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">
            Retour à la boutique
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  return <ProductDetailClient listing={listing} />
}

function ProductDetailClient({ listing }: { listing: Listing }) {
  const searchParams = useSearchParams()
  const [selectedPhoto, setSelectedPhoto] = useState(0)

  const handleBuy = () => {
    const productUrl = `${window.location.origin}/product/${listing.id}`
    const message = `Bonjour, je suis intéressé par ${listing.title} (${listing.model} ${listing.capacity}, réf ${listing.id}) à ${listing.priceCFA.toLocaleString()} CFA.\n\nLien: ${productUrl}\n\nEst-il disponible ?`
    const whatsappUrl = buildWhatsAppLink(listing.seller?.whatsapp || "", message)
    window.open(whatsappUrl, "_blank")
  }

  const handleExchange = () => {
    window.location.href = `/echanger?listing=${listing.id}`
  }

  const conditionColor = (c: string) => {
    if (c === "Neuf") return "bg-green-50 text-green-700 border-green-200"
    if (c === "Comme neuf") return "bg-emerald-50 text-emerald-700 border-emerald-200"
    if (c === "Excellent") return "bg-brand-50 text-brand-800 border-brand-200"
    if (c === "Très bon") return "bg-blue-50 text-blue-700 border-blue-200"
    return "bg-neutral-100 text-neutral-500 border-neutral-200"
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Breadcrumb */}
        <Link
          href="/boutique"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-brand-800 mb-6 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à la boutique
        </Link>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Images — 3 cols */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
              <img
                src={listing.photos[selectedPhoto] || "/placeholder.svg?height=600&width=600&query=iPhone"}
                alt={listing.title}
                className="w-full aspect-4/3 object-contain p-4"
              />
            </div>
            {listing.photos.length > 1 && (
              <div className="grid grid-cols-4 gap-2 mt-3">
                {listing.photos.slice(0, 4).map((photo, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedPhoto(idx)}
                    className={`bg-white rounded-xl overflow-hidden border-2 aspect-square transition-all ${
                      selectedPhoto === idx ? "border-brand-500 ring-2 ring-brand-500/20" : "border-neutral-200 hover:border-neutral-300"
                    }`}
                  >
                    <img
                      src={photo || "/placeholder.svg"}
                      alt={`${listing.title} ${idx + 1}`}
                      className="w-full h-full object-contain p-1"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details — 2 cols */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-neutral-200 p-6 lg:p-7 sticky top-24">
              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold border ${conditionColor(listing.condition)}`}>
                  {listing.condition}
                </span>
                {listing.allowExchange && (
                  <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-800 border border-brand-200 flex items-center gap-1">
                    <RefreshCw className="w-3 h-3" />
                    Échange possible
                  </span>
                )}
                {listing.seller?.verified && (
                  <span className="px-3 py-1 rounded-lg text-xs font-semibold bg-orange-50 text-orange-600 border border-orange-200 flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" />
                    Vérifié
                  </span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-2xl font-bold text-gray-900 mb-1">{listing.title}</h1>
              <div className="flex items-center gap-1.5 text-sm text-neutral-400 mb-5">
                <MapPin className="w-3.5 h-3.5" />
                {listing.city}
              </div>

              {/* Price */}
              <div className="bg-brand-50 rounded-xl p-4 mb-6">
                <div className="text-3xl font-bold text-brand-800">
                  {formatPrice(listing.priceCFA)} <span className="text-base font-semibold text-brand-500">CFA</span>
                </div>
              </div>

              {/* Specs Grid */}
              <div className="grid grid-cols-2 gap-3 mb-6">
                {[
                  { icon: Smartphone, label: "Modèle", value: listing.model },
                  { icon: HardDrive, label: "Capacité", value: listing.capacity },
                  { icon: Palette, label: "Couleur", value: listing.color },
                  { icon: Activity, label: "État", value: listing.condition },
                ].map((spec) => (
                  <div key={spec.label} className="bg-neutral-100 rounded-xl p-3">
                    <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
                      <spec.icon className="w-3.5 h-3.5" />
                      {spec.label}
                    </div>
                    <div className="text-sm font-semibold text-gray-900">{spec.value}</div>
                  </div>
                ))}
              </div>

              {/* Description */}
              {listing.description && (
                <div className="mb-6">
                  <p className="text-sm text-neutral-500 leading-relaxed">{listing.description}</p>
                </div>
              )}

              {/* Seller */}
              <Link
                href={`/seller/${listing.seller?.id}`}
                className="flex items-center gap-3 p-3 -mx-1 rounded-xl hover:bg-neutral-100 transition-colors mb-6"
              >
                <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-brand-800 flex items-center justify-center text-white font-bold text-sm">
                  {listing.seller?.logo ? (
                    <img
                      src={listing.seller.logo}
                      alt={listing.seller.shopName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span>{listing.seller?.shopName.charAt(0)}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-gray-900 text-sm">{listing.seller?.shopName}</div>
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <div className="flex items-center gap-0.5">
                      <Star className="w-3.5 h-3.5 fill-gold-500 text-gold-500" />
                      <span className="font-medium text-gray-700">{listing.seller?.rating}</span>
                    </div>
                    {listing.seller?.verified && (
                      <>
                        <span className="w-1 h-1 bg-neutral-300 rounded-full" />
                        <span className="text-orange-500 font-medium">Pro</span>
                      </>
                    )}
                  </div>
                </div>
              </Link>

              {/* Action buttons */}
              <div className="space-y-2.5">
                <button
                  onClick={handleBuy}
                  className="w-full px-6 py-3.5 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all hover:shadow-lg hover:shadow-brand-800/20 flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  Acheter via WhatsApp
                </button>
                {listing.allowExchange && (
                  <button
                    onClick={handleExchange}
                    className="w-full px-6 py-3.5 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-all hover:shadow-lg hover:shadow-orange-500/20 flex items-center justify-center gap-2"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Échanger mon iPhone
                  </button>
                )}
              </div>

              <p className="text-[11px] text-neutral-300 text-center mt-4">Publié le {formatDate(listing.createdAt)}</p>
            </div>
          </div>
        </div>
      </div>

      <ChatWidgetProvider
        contextListingId={listing.id}
        contextModel={listing.model}
        contextCapacity={listing.capacity}
        contextPrice={listing.priceCFA}
        contextSellerId={listing.sellerId}
        contextSellerPhone={listing.seller?.whatsapp}
        contextListingTitle={listing.title}
      />

      <Footer />
    </div>
  )
}
