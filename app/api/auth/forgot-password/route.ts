import { NextResponse } from "next/server"
import { randomBytes, createHash } from "crypto"
import { prisma } from "@/lib/prisma"

const RESET_TOKEN_TTL_MINUTES = 60

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://diamov.com"

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex")
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email || typeof email !== "string") {
      return NextResponse.json({ error: "Email requis" }, { status: 400 })
    }

    const normalizedEmail = email.trim().toLowerCase()
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } })

    // Always return success to avoid leaking which emails exist
    const genericResponse = NextResponse.json({
      success: true,
      message:
        "Si un compte existe avec cet email, vous recevrez un lien de réinitialisation. Vérifiez aussi vos spams.",
    })

    if (!user) {
      return genericResponse
    }

    // Invalidate prior unused tokens for this user
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    })

    const rawToken = randomBytes(32).toString("hex")
    const tokenHash = hashToken(rawToken)
    const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000)

    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    })

    const resetUrl = `${SITE_URL}/auth/reset-password?token=${rawToken}`

    if (process.env.NODE_ENV !== "production") {
      // In dev, surface the link via server logs (no email service yet)
      console.log("[forgot-password] Reset link for", user.email, "→", resetUrl)
    }

    // TODO: integrate real email provider (Resend, Sendgrid, SES…)
    // await sendEmail({ to: user.email, subject: "Réinitialisation de votre mot de passe DIAMOV", html: ... })

    return genericResponse
  } catch (error) {
    console.error("Forgot password error:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
