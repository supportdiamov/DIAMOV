import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { MapPin, Star, Phone, ShieldCheck, Store, Package, ArrowLeft } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { ProductCard } from "@/components/product-card"
import { ReportSellerButton } from "@/components/report-seller-button"
import Link from "next/link"

export default async function SellerProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const seller = await prisma.seller.findUnique({ where: { id } })
  const sellerListings = await prisma.listing.findMany({
    where: { sellerId: id, status: "PUBLISHED" },
    include: { seller: true },
    orderBy: { createdAt: "desc" },
  })

  if (!seller) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="w-16 h-16 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store className="w-8 h-8 text-neutral-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Vendeur introuvable</h1>
          <p className="text-neutral-400 mb-6">Ce profil n'existe pas ou a été supprimé</p>
          <Link href="/boutique" className="px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors">
            Retour à la boutique
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        <Link
          href="/boutique"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-brand-800 mb-6 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour à la boutique
        </Link>

        {/* Seller Header */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 lg:p-8 mb-8">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            <div className="w-20 h-20 bg-brand-800 rounded-2xl flex items-center justify-center text-white font-bold text-3xl shrink-0">
              {seller.shopName.charAt(0)}
            </div>

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h1 className="text-2xl font-bold text-gray-900">{seller.shopName}</h1>
                {seller.verified && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-50 text-orange-600 rounded-lg text-xs font-semibold border border-orange-200">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Vendeur vérifié
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-4 text-sm mb-4">
                <div className="flex items-center gap-1.5 text-neutral-500">
                  <Star className="w-4 h-4 fill-gold-500 text-gold-500" />
                  <span className="font-semibold text-gray-900">{seller.rating}</span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-400">
                  <MapPin className="w-4 h-4" />
                  <span>{seller.city}</span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-400">
                  <Package className="w-4 h-4" />
                  <span>{sellerListings.length} annonce{sellerListings.length > 1 ? "s" : ""}</span>
                </div>
              </div>

              {seller.description && <p className="text-neutral-500 leading-relaxed text-sm mb-5">{seller.description}</p>}

              <div className="flex items-center gap-3">
                <a
                  href={`https://wa.me/${seller.whatsapp?.replace(/[^0-9+]/g, "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-500 text-white rounded-xl text-sm font-semibold hover:bg-green-600 transition-all hover:shadow-lg hover:shadow-green-500/20"
                >
                  <Phone className="w-4 h-4" />
                  Contacter sur WhatsApp
                </a>
                <ReportSellerButton sellerId={seller.id} sellerName={seller.shopName} />
              </div>
            </div>
          </div>
        </div>

        {/* Seller Listings */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Annonces de {seller.shopName}</h2>

          {sellerListings.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {sellerListings.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-neutral-200 p-16 text-center">
              <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Package className="w-7 h-7 text-neutral-400" />
              </div>
              <p className="text-neutral-400">Ce vendeur n'a pas encore d'annonces actives.</p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}
