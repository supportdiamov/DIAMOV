import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { requireAuth } from "@/lib/auth-server"

export const runtime = "nodejs"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  try {
    const { id } = await params

    // Un utilisateur ne peut modifier que son propre compte (sauf admin)
    if (auth.user.role !== "ADMIN" && auth.user.id !== id) {
      return NextResponse.json({ error: "Accès refusé" }, { status: 403 })
    }

    const body = await request.json()
    const { name, email, phone, city, password } = body

    const updateData: Record<string, unknown> = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (phone !== undefined) updateData.phone = phone
    if (city !== undefined) updateData.city = city
    if (typeof password === "string" && password.length >= 6) {
      updateData.password = await bcrypt.hash(password, 10)
    }

    // Le rôle ne peut être modifié que par un admin (et jamais par auto-promotion).
    // Tout champ "role" envoyé par un non-admin est ignoré silencieusement.
    if (auth.user.role === "ADMIN" && typeof body.role === "string") {
      const allowed = ["CLIENT", "SELLER", "ADMIN"] as const
      if (allowed.includes(body.role)) updateData.role = body.role
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        city: true,
        role: true,
        createdAt: true,
        seller: true,
      },
    })

    return NextResponse.json({ success: true, user })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
