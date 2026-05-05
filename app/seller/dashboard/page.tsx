"use client"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Package, MessageSquare, TrendingUp, Plus, LogOut, Pencil, Trash2, Zap, Phone, Star, MapPin, Check, Store, CheckCircle2, Settings, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { boostPacks } from "@/lib/data"
import { formatPrice, formatDate } from "@/lib/utils"
import { logout, getCurrentUser, getSession } from "@/lib/auth"
import { buildWhatsAppLink } from "@/lib/whatsapp"
import type { Listing, Lead } from "@/lib/types"

export default function SellerDashboardPage() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"listings" | "leads" | "boost">("listings")
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser>>(null)
  const [sellerListings, setSellerListings] = useState<Listing[]>([])
  const [leads, setLeads] = useState<Lead[]>([])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user || user.role !== "SELLER") {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)

    const session = getSession()
    if (session?.user?.seller?.id) {
      fetch(`/api/listings?sellerId=${session.user.seller.id}&allStatuses=true`)
        .then((res) => res.json())
        .then((data) => setSellerListings(data.listings || []))
        .catch(console.error)

      fetch(`/api/leads?sellerId=${session.user.seller.id}`)
        .then((res) => res.json())
        .then((data) => setLeads(data.leads || []))
        .catch(console.error)
    }
  }, [router])

  const handleLogout = () => {
    logout()
    window.dispatchEvent(new Event("auth-change"))
    router.push("/")
  }

  const handleEditListing = (listingId: string) => {
    router.push(`/seller/listings/${listingId}/edit`)
  }

  const handleDeleteListing = async (listingId: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette annonce ?")) {
      try {
        await fetch(`/api/listings/${listingId}`, { method: "DELETE" })
        setSellerListings((prev) => prev.filter((l) => l.id !== listingId))
      } catch {
        alert("Erreur lors de la suppression")
      }
    }
  }

  const handleBoostListing = (listingId: string) => {
    setActiveTab("boost")
  }

  const handleMarkAsSold = async (listingId: string) => {
    if (!confirm("Marquer cette annonce comme vendue ?")) return
    try {
      await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "SOLD" }),
      })
      setSellerListings((prev) => prev.map((l) => l.id === listingId ? { ...l, status: "SOLD" as any } : l))
    } catch {
      alert("Erreur lors de la mise à jour")
    }
  }

  const handleContactClient = (lead: any) => {
    const message = `Bonjour ${lead.client}, merci pour votre intérêt pour ${lead.listing}. Je suis disponible pour discuter.`
    const whatsappUrl = buildWhatsAppLink(lead.phone, message)
    window.open(whatsappUrl, "_blank")
  }

  const handleMarkLeadAsDone = async (leadId: string) => {
    try {
      await fetch(`/api/leads/${leadId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REPLIED" }),
      })
      setLeads((prev) => prev.map((l) => l.id === leadId ? { ...l, status: "REPLIED" as any } : l))
    } catch {
      alert("Erreur lors de la mise à jour")
    }
  }

  const handleBuyBoostPack = (packId: string) => {
    const pack = boostPacks.find((p) => p.id === packId)
    if (!pack) return
    if (confirm(`Acheter le pack ${pack.name} pour ${formatPrice(pack.priceCFA)} CFA ?`)) {
      alert("Pack acheté avec succès !")
    }
  }

  const tabs = [
    { id: "listings" as const, label: "Mes annonces", icon: Package, count: sellerListings.length },
    { id: "leads" as const, label: "Leads", icon: MessageSquare, count: leads.filter((l) => l.status === "NEW").length },
    { id: "boost" as const, label: "Boost", icon: Zap },
  ]

  const newLeadsCount = leads.filter((l) => l.status === "NEW").length

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
            <p className="text-neutral-400 text-sm mt-1">Bienvenue, {currentUser?.name || "Vendeur"}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/seller/${getSession()?.user?.seller?.id}`}
              className="flex items-center gap-2 px-4 py-2.5 border border-neutral-200 bg-white text-neutral-500 rounded-xl text-sm font-medium hover:bg-neutral-100 transition-colors"
              title="Voir ma boutique"
            >
              <Store className="w-4 h-4" />
            </Link>
            <Link
              href="/seller/listings/new"
              className="flex items-center gap-2 px-5 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-all hover:shadow-lg hover:shadow-brand-800/20"
            >
              <Plus className="w-4 h-4" />
              Nouvelle annonce
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2.5 border border-neutral-200 bg-white text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Déconnexion</span>
            </button>
          </div>
        </div>

        {/* Alerte si vendeur suspendu */}
        {getSession()?.user?.seller?.suspended && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
              <div>
                <h3 className="font-semibold text-red-700 text-sm">Votre compte est suspendu</h3>
                <p className="text-red-600 text-xs mt-1">
                  Vos annonces ne sont plus visibles sur la plateforme. Si vous pensez qu'il s'agit d'une erreur, 
                  contactez-nous à <a href="mailto:contact@diamov.com" className="underline">contact@diamov.com</a>
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-neutral-200 p-5">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-brand-50 rounded-xl flex items-center justify-center">
                <Package className="w-5 h-5 text-brand-800" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{sellerListings.length}</div>
                <div className="text-xs text-neutral-400">Annonces actives</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-orange-50 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{leads.length}</div>
                <div className="text-xs text-neutral-400">Leads reçus</div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-5">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 bg-gold-50 rounded-xl flex items-center justify-center">
                <Star className="w-5 h-5 text-gold-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">4.8</div>
                <div className="text-xs text-neutral-400">Note moyenne</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
          <div className="border-b border-neutral-200 px-2 pt-2">
            <div className="flex gap-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-5 py-3 rounded-t-xl text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-brand-50 text-brand-800 border-b-2 border-brand-800 -mb-px"
                      : "text-neutral-400 hover:text-gray-700 hover:bg-neutral-100"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`text-[11px] font-bold px-1.5 py-0.5 rounded-md ${
                      activeTab === tab.id ? "bg-brand-800 text-white" : "bg-neutral-200 text-neutral-500"
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {/* Listings Tab */}
            {activeTab === "listings" && (
              <div className="space-y-3">
                {sellerListings.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Package className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucune annonce</p>
                    <p className="text-neutral-400 text-sm mb-6">Créez votre première annonce pour commencer à vendre</p>
                    <Link href="/seller/listings/new" className="px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">
                      Créer une annonce
                    </Link>
                  </div>
                ) : (
                  sellerListings.map((listing) => (
                    <div key={listing.id} className={`border rounded-xl p-4 transition-all group ${
                      listing.status === "SOLD" ? "border-green-200 bg-green-50/30" : "border-neutral-200 hover:border-brand-200"
                    }`}>
                      <div className="flex gap-4">
                        <div className="relative">
                          <img
                            src={listing.photos[0] || "/placeholder.svg"}
                            alt={listing.title}
                            className={`w-20 h-20 object-contain bg-neutral-100 rounded-xl shrink-0 ${listing.status === "SOLD" ? "opacity-60" : ""}`}
                          />
                          {listing.status === "SOLD" && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="px-2 py-1 bg-green-600 text-white text-[10px] font-bold rounded-lg rotate-[-15deg]">VENDU</span>
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3 mb-1">
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <h3 className="font-semibold text-gray-900 text-sm truncate">{listing.title}</h3>
                                {listing.status === "SOLD" && (
                                  <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[11px] font-semibold rounded-lg">Vendu</span>
                                )}
                              </div>
                              <p className="text-xs text-neutral-400">{listing.model} • {listing.capacity}</p>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-sm font-bold text-brand-800">{formatPrice(listing.priceCFA)} CFA</div>
                              {listing.featuredUntil && new Date(listing.featuredUntil) > new Date() && (
                                <span className="inline-flex items-center gap-1 text-[11px] text-orange-500 font-semibold">
                                  <Zap className="w-3 h-3" />
                                  Boosté
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-neutral-400 mb-3">
                            <span>{formatDate(listing.createdAt)}</span>
                            <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{listing.city}</span>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleEditListing(listing.id)}
                              className="px-3 py-1.5 bg-neutral-100 text-neutral-500 rounded-lg text-xs font-medium hover:bg-neutral-200 flex items-center gap-1 transition-colors"
                            >
                              <Pencil className="w-3 h-3" />
                              Modifier
                            </button>
                            {listing.status !== "SOLD" && (
                              <button
                                onClick={() => handleMarkAsSold(listing.id)}
                                className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-xs font-medium hover:bg-green-100 flex items-center gap-1 transition-colors"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                Vendu
                              </button>
                            )}
                            <button
                              onClick={() => handleBoostListing(listing.id)}
                              className="px-3 py-1.5 bg-orange-50 text-orange-500 rounded-lg text-xs font-medium hover:bg-orange-100 flex items-center gap-1 transition-colors"
                            >
                              <Zap className="w-3 h-3" />
                              Booster
                            </button>
                            <button
                              onClick={() => handleDeleteListing(listing.id)}
                              className="px-3 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100 flex items-center gap-1 transition-colors"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Leads Tab */}
            {activeTab === "leads" && (
              <div>
                {leads.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <MessageSquare className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucun lead</p>
                    <p className="text-neutral-400 text-sm">Les demandes de vos clients apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {leads.map((lead) => (
                      <div key={lead.id} className={`border rounded-xl p-4 transition-all ${
                        lead.status === "NEW" ? "border-orange-200 bg-orange-50/30" : "border-neutral-200"
                      }`}>
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2 mb-1.5">
                              <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${
                                lead.type === "BUY" ? "bg-brand-50 text-brand-800" : "bg-green-50 text-green-700"
                              }`}>
                                {lead.type === "BUY" ? "Achat" : "Échange"}
                              </span>
                              {lead.status === "NEW" ? (
                                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-orange-100 text-orange-600">
                                  Nouveau
                                </span>
                              ) : (
                                <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-neutral-100 text-neutral-400">
                                  Traité
                                </span>
                              )}
                            </div>
                            <h3 className="font-semibold text-gray-900 text-sm">{lead.clientName}</h3>
                            <p className="text-xs text-neutral-400">{lead.clientPhone}</p>
                          </div>
                          <span className="text-xs text-neutral-300">{formatDate(new Date(lead.createdAt))}</span>
                        </div>
                        <p className="text-xs text-neutral-500 mb-3 bg-neutral-100 rounded-lg px-3 py-2">
                          Intéressé par : <span className="font-medium text-gray-700">{lead.listing?.title || "Annonce"}</span>
                        </p>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleContactClient({ client: lead.clientName, phone: lead.clientPhone, listing: lead.listing?.title })}
                            className="px-4 py-2 bg-green-500 text-white rounded-xl text-xs font-semibold hover:bg-green-600 transition-all flex items-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            WhatsApp
                          </button>
                          {lead.status === "NEW" && (
                            <button
                              onClick={() => handleMarkLeadAsDone(lead.id)}
                              className="px-4 py-2 bg-neutral-100 text-neutral-500 rounded-xl text-xs font-medium hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Traité
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Boost Tab */}
            {activeTab === "boost" && (
              <div>
                <div className="mb-8">
                  <h2 className="text-lg font-bold text-gray-900 mb-1">Booster vos annonces</h2>
                  <p className="text-neutral-400 text-sm">Augmentez la visibilité en les mettant en avant sur la page d'accueil</p>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  {boostPacks.map((pack, idx) => (
                    <div key={pack.id} className={`border rounded-2xl p-6 transition-all hover:shadow-lg ${
                      idx === 1 ? "border-brand-500 ring-2 ring-brand-500/20 relative" : "border-neutral-200 hover:border-brand-200"
                    }`}>
                      {idx === 1 && (
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-brand-800 text-white text-[11px] font-bold rounded-lg">
                          Populaire
                        </div>
                      )}
                      <h3 className="text-lg font-bold text-gray-900 mb-1">{pack.name}</h3>
                      <p className="text-xs text-neutral-400 mb-4">{pack.description}</p>
                      <div className="text-2xl font-bold text-brand-800 mb-5">
                        {formatPrice(pack.priceCFA)} <span className="text-sm font-semibold text-neutral-400">CFA</span>
                      </div>
                      <button
                        onClick={() => handleBuyBoostPack(pack.id)}
                        className={`w-full px-4 py-3 rounded-xl font-semibold text-sm transition-all ${
                          idx === 1
                            ? "bg-brand-800 text-white hover:bg-brand-700 hover:shadow-lg hover:shadow-brand-800/20"
                            : "bg-orange-500 text-white hover:bg-orange-600 hover:shadow-lg hover:shadow-orange-500/20"
                        }`}
                      >
                        Acheter
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
