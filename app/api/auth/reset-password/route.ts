import { NextResponse } from "next/server"
import { createHash } from "crypto"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export async function POST(request: Request) {
  try {
    const { token, password } = await request.json()

    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Lien invalide" }, { status: 400 })
    }
    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Le mot de passe doit contenir au moins 6 caractères" },
        { status: 400 },
      )
    }

    const tokenHash = hashToken(token)
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    })

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Lien expiré ou déjà utilisé. Veuillez refaire une demande." },
        { status: 400 },
      )
    }

    const hashed = await bcrypt.hash(password, 10)

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { password: hashed },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
      // Invalidate any other live tokens for the same user
      prisma.passwordResetToken.updateMany({
        where: {
          userId: record.userId,
          usedAt: null,
          id: { not: record.id },
        },
        data: { usedAt: new Date() },
      }),
    ])

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Reset password error:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get("token")
    if (!token) {
      return NextResponse.json({ valid: false, reason: "missing" }, { status: 400 })
    }

    const tokenHash = hashToken(token)
    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } })

    if (!record) return NextResponse.json({ valid: false, reason: "not_found" })
    if (record.usedAt) return NextResponse.json({ valid: false, reason: "used" })
    if (record.expiresAt < new Date()) return NextResponse.json({ valid: false, reason: "expired" })

    return NextResponse.json({ valid: true })
  } catch (error) {
    console.error("Reset password validate error:", error)
    return NextResponse.json({ valid: false, reason: "error" }, { status: 500 })
  }
}
