import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth, getUserFromRequest } from "@/lib/auth-server"
import type { Prisma } from "@prisma/client"

export const runtime = "nodejs"

/** GET : public (liste les annonces). `allStatuses=true` réservé à l'admin. */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const sellerId = searchParams.get("sellerId")
    const city = searchParams.get("city")
    const model = searchParams.get("model")
    const condition = searchParams.get("condition")
    const capacity = searchParams.get("capacity")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")
    const allStatuses = searchParams.get("allStatuses") === "true"

    if (allStatuses) {
      const user = await getUserFromRequest(request)
      const isAdmin = user?.role === "ADMIN"
      // Un vendeur a aussi le droit de voir TOUTES ses annonces (y compris brouillons)
      const isOwnerSeller = !!user && user.role === "SELLER" && !!sellerId && user.sellerId === sellerId
      if (!isAdmin && !isOwnerSeller) {
        return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
      }
    }

    const where: Prisma.ListingWhereInput = {
      ...(!allStatuses && { status: "PUBLISHED" }),
      ...(sellerId && { sellerId }),
      ...(city && { city }),
      ...(model && { model }),
      ...(condition && { condition }),
      ...(capacity && { capacity }),
      ...(minPrice || maxPrice
        ? {
            priceCFA: {
              ...(minPrice && { gte: parseInt(minPrice) }),
              ...(maxPrice && { lte: parseInt(maxPrice) }),
            },
          }
        : {}),
    }

    const listings = await prisma.listing.findMany({
      where,
      include: { seller: true },
      orderBy: [{ featuredUntil: "desc" }, { createdAt: "desc" }],
    })

    return NextResponse.json({ listings })
  } catch (error) {
    console.error("Error fetching listings:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * POST : seul un vendeur (non suspendu) peut créer une annonce.
 * Le `sellerId` est tiré du cookie JWT, pas du body.
 */
export async function POST(request: Request) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const user = auth.user

    if (user.role !== "SELLER" && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Vous devez être vendeur pour publier une annonce" },
        { status: 403 },
      )
    }

    const body = await request.json()
    const { sellerId: bodySellerId, title, model, capacity, color, condition, priceCFA, city, photos, description, allowExchange } = body

    // Pour un vendeur classique : sellerId vient du token. Un admin peut publier
    // au nom d'un vendeur en passant explicitement le sellerId dans le body.
    let sellerId = user.sellerId
    if (user.role === "ADMIN" && typeof bodySellerId === "string") {
      sellerId = bodySellerId
    }
    if (!sellerId) {
      return NextResponse.json({ error: "Aucun vendeur associé à ce compte" }, { status: 400 })
    }

    if (!title || !model || !capacity || !condition || !priceCFA || !city) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const listing = await prisma.listing.create({
      data: {
        sellerId,
        title,
        model,
        capacity,
        color: color || "Autre",
        condition,
        priceCFA: parseInt(priceCFA),
        city,
        photos: photos || [],
        description,
        allowExchange: allowExchange || false,
        status: "PUBLISHED",
      },
      include: { seller: true },
    })

    return NextResponse.json({ success: true, listing }, { status: 201 })
  } catch (error) {
    console.error("Error creating listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
