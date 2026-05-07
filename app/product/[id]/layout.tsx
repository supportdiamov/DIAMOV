import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://diamov.com"

async function getListing(id: string) {
  try {
    return await prisma.listing.findUnique({
      where: { id },
      include: { seller: true },
    })
  } catch (error) {
    console.error("getListing error:", error)
    return null
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const listing = await getListing(id)

  if (!listing) {
    return {
      title: "Annonce introuvable",
      robots: { index: false, follow: false },
    }
  }

  const price = `${listing.priceCFA.toLocaleString("fr-FR")} CFA`
  const title = `${listing.title} - ${listing.model} ${listing.capacity} à ${price}`
  const description =
    `${listing.title} (${listing.model} ${listing.capacity}, ${listing.color}) - État ${listing.condition} - ${price} - ` +
    `Vendu à ${listing.city} par ${listing.seller?.shopName || "un vendeur DIAMOV"}` +
    (listing.allowExchange ? ". Échange possible." : ".")

  const cover = listing.photos?.[0]
  const images = cover
    ? [{ url: cover, alt: listing.title }]
    : [{ url: "/og-image.png", alt: "DIAMOV" }]

  return {
    title,
    description,
    keywords: [
      listing.model,
      `${listing.model} ${listing.capacity}`,
      `iPhone ${listing.city}`,
      "iPhone Sénégal",
      "iPhone occasion",
      listing.color,
      listing.condition,
    ],
    alternates: { canonical: `/product/${listing.id}` },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/product/${listing.id}`,
      type: "website",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: cover ? [cover] : ["/og-image.png"],
    },
  }
}

export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const listing = await getListing(id)

  if (!listing) {
    return <>{children}</>
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: listing.title,
    description: listing.description || `${listing.model} ${listing.capacity} (${listing.color}) - ${listing.condition}`,
    image: listing.photos?.length ? listing.photos : [`${SITE_URL}/og-image.png`],
    brand: { "@type": "Brand", name: "Apple" },
    model: listing.model,
    sku: listing.id,
    category: "Smartphone",
    color: listing.color,
    offers: {
      "@type": "Offer",
      url: `${SITE_URL}/product/${listing.id}`,
      priceCurrency: "XOF",
      price: listing.priceCFA,
      itemCondition:
        listing.condition === "Neuf"
          ? "https://schema.org/NewCondition"
          : "https://schema.org/UsedCondition",
      availability:
        listing.status === "PUBLISHED"
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      seller: listing.seller
        ? {
            "@type": "Organization",
            name: listing.seller.shopName,
          }
        : undefined,
      areaServed: { "@type": "Country", name: "Sénégal" },
    },
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Accueil", item: SITE_URL },
      { "@type": "ListItem", position: 2, name: "Boutique", item: `${SITE_URL}/boutique` },
      { "@type": "ListItem", position: 3, name: listing.title, item: `${SITE_URL}/product/${listing.id}` },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {children}
    </>
  )
}
