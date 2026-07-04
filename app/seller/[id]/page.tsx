import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { MapPin, Star, Phone, ShieldCheck, Store, Package, ArrowLeft } from "lucide-react"
import { prisma } from "@/lib/prisma"
import { ProductCard } from "@/components/product-card"
import { ReportSellerButton } from "@/components/report-seller-button"
import Link from "next/link"
import type { Metadata } from "next"

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://diamov.com"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params

  try {
    const seller = await prisma.seller.findUnique({ where: { id } })
    if (!seller) {
      return { title: "Vendeur introuvable | DIAMOV", robots: { index: false, follow: false } }
    }

    const verifiedLabel = seller.verified ? "vérifié " : ""
    const title = `${seller.shopName} - Vendeur ${verifiedLabel}iPhone à ${seller.city} | DIAMOV`
    const description =
      seller.description?.slice(0, 200) ||
      `${seller.shopName}, vendeur ${verifiedLabel}d'iPhones à ${seller.city}. Découvrez ses annonces et contactez-le directement via WhatsApp sur DIAMOV.`

    const robots = seller.suspended ? { index: false, follow: false } : { index: true, follow: true }

    return {
      title,
      description,
      keywords: [seller.shopName, `vendeur iPhone ${seller.city}`, "iPhone Sénégal", "DIAMOV"],
      alternates: { canonical: `/seller/${seller.id}` },
      robots,
      openGraph: {
        title,
        description,
        url: `${SITE_URL}/seller/${seller.id}`,
        type: "website",
        images: seller.coverImage
          ? [{ url: seller.coverImage, alt: seller.shopName }]
          : seller.logo
            ? [{ url: seller.logo, alt: seller.shopName }]
            : [{ url: "/og-image.png", alt: "DIAMOV" }],
      },
    }
  } catch (error) {
    console.error("generateMetadata seller error:", error)
    return { title: "Vendeur | DIAMOV" }
  }
}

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

  const hasCover = Boolean(seller.coverImage)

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

        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden mb-8">
          {hasCover && (
            <div className="relative h-36 md:h-44 w-full bg-neutral-200">
              <img src={seller.coverImage!} alt="" className="w-full h-full object-cover" />
            </div>
          )}

          <div className={`p-6 lg:p-8 ${hasCover ? "-mt-10 relative" : ""}`}>
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div
                className={`w-20 h-20 shrink-0 rounded-2xl overflow-hidden border-4 ${
                  hasCover ? "border-white shadow-md ring-1 ring-neutral-100 bg-white" : ""
                }`}
              >
                {seller.logo ? (
                  <img src={seller.logo} alt={seller.shopName} className="w-full h-full object-cover" />
                ) : (
                  <div
                    className={`w-full h-full flex items-center justify-center font-bold text-3xl ${
                      hasCover ? "bg-brand-50 text-brand-800" : "bg-brand-800 text-white"
                    }`}
                  >
                    {seller.shopName.charAt(0)}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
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
                    <span>
                      {sellerListings.length} annonce{sellerListings.length > 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {seller.description && <p className="text-neutral-500 leading-relaxed text-sm mb-5">{seller.description}</p>}

                {seller.shopPhotos && seller.shopPhotos.length > 0 && (
                  <div className="mb-6">
                    <h2 className="text-sm font-semibold text-gray-900 mb-3">La boutique en photos</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                      {seller.shopPhotos.map((url, idx) => (
                        <a
                          key={`${url}-${idx}`}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="aspect-square rounded-xl overflow-hidden border border-neutral-200 bg-neutral-100 hover:opacity-95 transition-opacity"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={url} alt={`Photo boutique ${idx + 1}`} className="w-full h-full object-cover" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-3">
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
        </div>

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
