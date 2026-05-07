import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest, requireRole } from "@/lib/auth-server"

export const runtime = "nodejs"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const showAll = searchParams.get("all") === "true"

    // Lister les brouillons (?all=true) est réservé aux admins.
    // La lecture des articles publiés reste publique.
    if (showAll) {
      const user = await getUserFromRequest(request)
      if (!user || user.role !== "ADMIN") {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
      }
    }

    const posts = await prisma.blogPost.findMany({
      where: showAll ? {} : { published: true },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ posts })
  } catch (error) {
    console.error("Error fetching blog posts:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  const auth = await requireRole(request, "ADMIN")
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const { title, excerpt, content, coverImage, published } = body

    if (!title || !excerpt || !content) {
      return NextResponse.json({ error: "Titre, extrait et contenu requis" }, { status: 400 })
    }

    const slug = title
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")

    const existingPost = await prisma.blogPost.findUnique({ where: { slug } })
    const finalSlug = existingPost ? `${slug}-${Date.now()}` : slug

    const post = await prisma.blogPost.create({
      data: {
        title,
        slug: finalSlug,
        excerpt,
        content,
        coverImage: coverImage || null,
        published: published || false,
      },
    })

    return NextResponse.json({ post }, { status: 201 })
  } catch (error) {
    console.error("Error creating blog post:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
