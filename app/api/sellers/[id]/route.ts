import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth, requireRole } from "@/lib/auth-server"

export const runtime = "nodejs"

/**
 * PATCH :
 * - Admin : peut suspendre/réactiver, modifier toutes les infos
 * - Vendeur : peut modifier UNIQUEMENT son propre profil (description, logo, etc.)
 *   et NE PEUT PAS modifier `verified` ni `suspended`.
 */
const SELLER_OWN_FIELDS = new Set([
  "shopName",
  "whatsapp",
  "city",
  "description",
  "logo",
  "coverImage",
  "shopPhotos",
])
const ADMIN_EXTRA = new Set(["suspended", "verified", "rating"])

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const { id } = await params
    const body = await request.json()

    const isAdmin = auth.user.role === "ADMIN"
    const isOwner = auth.user.role === "SELLER" && auth.user.sellerId === id

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    const allowed = new Set(SELLER_OWN_FIELDS)
    if (isAdmin) ADMIN_EXTRA.forEach((f) => allowed.add(f))

    const data: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(body)) {
      if (!allowed.has(key)) continue
      if (key === "shopPhotos") {
        if (!Array.isArray(value)) {
          return NextResponse.json({ error: "shopPhotos doit être un tableau d'URLs" }, { status: 400 })
        }
        const urls = value.filter((u): u is string => typeof u === "string" && u.length > 0 && u.length < 2048)
        if (urls.length > 24) {
          return NextResponse.json({ error: "Maximum 24 photos boutique" }, { status: 400 })
        }
        data.shopPhotos = urls
        continue
      }
      data[key] = value
    }

    const seller = await prisma.seller.update({
      where: { id },
      data,
    })

    // Si admin suspend, suspendre aussi toutes les annonces.
    if (isAdmin && body.suspended === true) {
      await prisma.listing.updateMany({
        where: { sellerId: id },
        data: { status: "SUSPENDED" },
      })
    }

    return NextResponse.json({ success: true, seller })
  } catch (error) {
    const meta = error && typeof error === "object" && "meta" in error ? (error as { meta?: unknown }).meta : undefined
    const code = error && typeof error === "object" && "code" in error ? (error as { code?: unknown }).code : undefined
    console.error("[/api/sellers/[id] PATCH] FAILED", {
      message: error instanceof Error ? error.message : String(error),
      name: error instanceof Error ? error.name : undefined,
      code,
      meta,
      stack: error instanceof Error ? error.stack : undefined,
    })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(request, "ADMIN")
  if (!auth.ok) return auth.response

  try {
    const { id } = await params
    await prisma.seller.delete({ where: { id } })
    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error("[/api/sellers/[id] DELETE] FAILED", {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
