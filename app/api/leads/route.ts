import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-server"
import type { Prisma } from "@prisma/client"

export const runtime = "nodejs"
export const maxDuration = 30

/**
 * POST : public — un visiteur (connecté ou non) peut envoyer une demande
 * de contact / d'échange. Pas d'authentification requise.
 */
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, listingId, sellerId, clientName, clientEmail, clientPhone, clientCity, message, exchangeDetails } = body

    if (!type || !clientName || !clientPhone || !clientCity) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const lead = await prisma.lead.create({
      data: {
        type,
        listingId: listingId || null,
        sellerId: sellerId || null,
        clientName,
        clientEmail: clientEmail || null,
        clientPhone,
        clientCity,
        message: message || "",
        exchangeDetails: exchangeDetails ? (exchangeDetails as Prisma.JsonObject) : undefined,
        status: "NEW",
      },
      include: { listing: true, seller: true },
    })

    return NextResponse.json({ success: true, lead }, { status: 201 })
  } catch (error) {
    console.error("Error creating lead:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/**
 * GET :
 * - Admin : voit tout, peut filtrer par sellerId / listingId
 * - Vendeur : voit UNIQUEMENT les leads adressés à son shop
 *   (filtre forcé sur son sellerId, peu importe la query string)
 */
export async function GET(request: Request) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const { searchParams } = new URL(request.url)
    const querySellerId = searchParams.get("sellerId")
    const queryListingId = searchParams.get("listingId")

    const isAdmin = auth.user.role === "ADMIN"

    let where: Prisma.LeadWhereInput = {}
    if (isAdmin) {
      where = {
        ...(querySellerId && { sellerId: querySellerId }),
        ...(queryListingId && { listingId: queryListingId }),
      }
    } else {
      // Vendeur : filtre forcé sur son propre sellerId
      if (!auth.user.sellerId) {
        return NextResponse.json({ leads: [] })
      }
      where = {
        sellerId: auth.user.sellerId,
        ...(queryListingId && { listingId: queryListingId }),
      }
    }

    const leads = await prisma.lead.findMany({
      where,
      include: { listing: true, seller: true },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ leads })
  } catch (error) {
    console.error("Error fetching leads:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
