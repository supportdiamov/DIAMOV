import type { MetadataRoute } from "next"
import { prisma } from "@/lib/prisma"

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://diamov.com"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/boutique`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE_URL}/echanger`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/a-propos`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/seller/apply`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/cgu`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/confidentialite`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ]

  try {
    const [listings, sellers, posts] = await Promise.all([
      prisma.listing.findMany({
        where: { status: "PUBLISHED" },
        select: { id: true, updatedAt: true },
        orderBy: { updatedAt: "desc" },
        take: 5000,
      }),
      prisma.seller.findMany({
        where: { suspended: false },
        select: { id: true, createdAt: true },
        take: 2000,
      }),
      prisma.blogPost.findMany({
        where: { published: true },
        select: { slug: true, updatedAt: true },
        take: 2000,
      }),
    ])

    const listingEntries: MetadataRoute.Sitemap = listings.map((l) => ({
      url: `${SITE_URL}/product/${l.id}`,
      lastModified: l.updatedAt,
      changeFrequency: "daily",
      priority: 0.8,
    }))

    const sellerEntries: MetadataRoute.Sitemap = sellers.map((s) => ({
      url: `${SITE_URL}/seller/${s.id}`,
      lastModified: s.createdAt,
      changeFrequency: "weekly",
      priority: 0.6,
    }))

    const postEntries: MetadataRoute.Sitemap = posts.map((p) => ({
      url: `${SITE_URL}/blog/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "monthly",
      priority: 0.5,
    }))

    return [...staticEntries, ...listingEntries, ...sellerEntries, ...postEntries]
  } catch (error) {
    console.error("Sitemap generation failed, falling back to static entries:", error)
    return staticEntries
  }
}
