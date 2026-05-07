import type { Metadata } from "next"
import { prisma } from "@/lib/prisma"

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://diamov.com"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params

  try {
    const post = await prisma.blogPost.findUnique({ where: { slug } })

    if (!post || !post.published) {
      return {
        title: "Article introuvable | DIAMOV",
        robots: { index: false, follow: false },
      }
    }

    const images = post.coverImage
      ? [{ url: post.coverImage, alt: post.title }]
      : [{ url: "/og-image.png", alt: "DIAMOV" }]

    return {
      title: `${post.title} | Blog DIAMOV`,
      description: post.excerpt,
      alternates: { canonical: `/blog/${post.slug}` },
      openGraph: {
        title: post.title,
        description: post.excerpt,
        url: `${SITE_URL}/blog/${post.slug}`,
        type: "article",
        publishedTime: post.createdAt.toISOString(),
        modifiedTime: post.updatedAt.toISOString(),
        images,
      },
      twitter: {
        card: "summary_large_image",
        title: post.title,
        description: post.excerpt,
        images: post.coverImage ? [post.coverImage] : ["/og-image.png"],
      },
    }
  } catch (error) {
    console.error("generateMetadata blog error:", error)
    return { title: "Blog | DIAMOV" }
  }
}

export default function BlogPostLayout({ children }: { children: React.ReactNode }) {
  return children
}
