import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/auth-server"

export const runtime = "nodejs"

/** Champs autorisés en mise à jour (jamais d'écrasement libre du body) */
const ALLOWED_FIELDS = new Set(["status"])

/**
 * PATCH :
 * - Admin : peut mettre à jour n'importe quel lead
 * - Vendeur : peut mettre à jour UNIQUEMENT les leads qui lui sont adressés
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const { id } = await params

    const lead = await prisma.lead.findUnique({ where: { id } })
    if (!lead) {
      return NextResponse.json({ error: "Lead introuvable" }, { status: 404 })
    }

    const isAdmin = auth.user.role === "ADMIN"
    const isOwnerSeller =
      auth.user.role === "SELLER" && !!auth.user.sellerId && lead.sellerId === auth.user.sellerId

    if (!isAdmin && !isOwnerSeller) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    const body = await request.json()
    const data: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(body)) {
      if (ALLOWED_FIELDS.has(key)) data[key] = value
    }

    const updated = await prisma.lead.update({
      where: { id },
      data,
      include: { listing: true, seller: true },
    })

    return NextResponse.json({ success: true, lead: updated })
  } catch (error) {
    console.error("Error updating lead:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
