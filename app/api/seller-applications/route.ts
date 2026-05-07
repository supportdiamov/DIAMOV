import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-server"
import type { Prisma } from "@prisma/client"

export const runtime = "nodejs"
export const maxDuration = 30

/**
 * Le user crée sa propre candidature. Le `userId` est tiré du cookie JWT
 * (jamais du body) — impossible de postuler au nom d'un autre utilisateur.
 */
export async function POST(request: Request) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const body = await request.json()
    const { shopName, whatsapp, city, address, description, proofPhotos, shopLogo, coverImage } = body

    if (!shopName || !whatsapp || !city) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const userId = auth.user.id

    const existing = await prisma.sellerApplication.findFirst({
      where: {
        userId,
        status: { in: ["PENDING_REVIEW", "APPROVED"] },
      },
    })
    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.status === "APPROVED"
              ? "Vous êtes déjà vendeur sur la plateforme"
              : "Une candidature est déjà en cours d'examen",
        },
        { status: 409 },
      )
    }

    const application = await prisma.sellerApplication.create({
      data: {
        userId,
        shopName,
        whatsapp,
        city,
        address,
        description,
        shopLogo: typeof shopLogo === "string" ? shopLogo : null,
        coverImage: typeof coverImage === "string" ? coverImage : null,
        proofPhotos: proofPhotos || [],
        status: "PENDING_REVIEW",
      },
      include: { user: true },
    })

    return NextResponse.json({ success: true, application }, { status: 201 })
  } catch (error) {
    console.error("Error creating seller application:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * GET :
 * - Admin : peut tout lister, filtrer par statut/userId
 * - Utilisateur connecté : ne voit QUE ses propres candidatures
 *   (ignorerait `userId` autre que le sien si fourni)
 */
export async function GET(request: Request) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const requestedUserId = searchParams.get("userId")

    const isAdmin = auth.user.role === "ADMIN"

    const where: Prisma.SellerApplicationWhereInput = {}
    if (isAdmin) {
      if (status) where.status = status as Prisma.SellerApplicationWhereInput["status"]
      if (requestedUserId) where.userId = requestedUserId
    } else {
      // Non-admin : forcer le filtre sur son propre id
      where.userId = auth.user.id
      if (status) where.status = status as Prisma.SellerApplicationWhereInput["status"]
    }

    const applications = await prisma.sellerApplication.findMany({
      where,
      include: isAdmin ? { user: true } : undefined,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ applications })
  } catch (error) {
    console.error("Error fetching applications:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
