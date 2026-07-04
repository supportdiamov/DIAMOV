import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-server"

export const runtime = "nodejs"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { seller: true },
    })

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 })
    }

    return NextResponse.json({ listing })
  } catch (error) {
    console.error("Error fetching listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

/** Champs autorisés à la mise à jour côté vendeur (jamais sellerId). */
const SELLER_ALLOWED_FIELDS = new Set([
  "title",
  "model",
  "capacity",
  "color",
  "condition",
  "priceCFA",
  "city",
  "photos",
  "description",
  "allowExchange",
  // Le vendeur peut basculer son annonce entre PUBLISHED / SOLD / DRAFT.
  // SUSPENDED reste une action exclusivement admin (cf. whitelist plus bas).
  "status",
])

/** Statuts qu'un vendeur a le droit de positionner sur sa propre annonce. */
const SELLER_ALLOWED_STATUSES = new Set(["PUBLISHED", "SOLD", "DRAFT"])

/** Champs autorisés à un admin (en plus de ceux du vendeur). */
const ADMIN_EXTRA_FIELDS = new Set(["sellerId", "featuredUntil"])

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const { id } = await params
    const body = await request.json()

    const listing = await prisma.listing.findUnique({ where: { id } })
    if (!listing) {
      return NextResponse.json({ error: "Annonce introuvable" }, { status: 404 })
    }

    const isAdmin = auth.user.role === "ADMIN"
    const isOwner = auth.user.role === "SELLER" && auth.user.sellerId === listing.sellerId

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    const allowed = new Set(SELLER_ALLOWED_FIELDS)
    if (isAdmin) ADMIN_EXTRA_FIELDS.forEach((f) => allowed.add(f))

    const data: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(body)) {
      if (!allowed.has(key)) continue
      if (key === "status" && !isAdmin && typeof value === "string" && !SELLER_ALLOWED_STATUSES.has(value)) {
        return NextResponse.json(
          { error: "Statut non autorisé pour un vendeur." },
          { status: 403 },
        )
      }
      data[key] = value
    }

    const updated = await prisma.listing.update({
      where: { id },
      data,
      include: { seller: true },
    })

    return NextResponse.json({ success: true, listing: updated })
  } catch (error) {
    console.error("Error updating listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const { id } = await params

    const listing = await prisma.listing.findUnique({ where: { id } })
    if (!listing) {
      return NextResponse.json({ error: "Annonce introuvable" }, { status: 404 })
    }

    const isAdmin = auth.user.role === "ADMIN"
    const isOwner = auth.user.role === "SELLER" && auth.user.sellerId === listing.sellerId

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    await prisma.listing.delete({ where: { id } })

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error("Error deleting listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
