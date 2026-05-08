import { NextResponse } from "next/server"
import { randomBytes, createHash } from "crypto"
import { prisma } from "@/lib/prisma"
import { sendPasswordResetEmail } from "@/lib/email"
import { rateLimit, getClientIp } from "@/lib/rate-limit"

export const runtime = "nodejs"
export const maxDuration = 15

const RESET_TOKEN_TTL_MINUTES = 60

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://diamov.com"

const RATE_LIMIT_MAX = 3
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000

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
    const ip = getClientIp(request)

    const ipLimit = rateLimit({
      key: `forgot:ip:${ip}`,
      max: RATE_LIMIT_MAX * 2,
      windowMs: RATE_LIMIT_WINDOW_MS,
    })
    const emailLimit = rateLimit({
      key: `forgot:email:${normalizedEmail}`,
      max: RATE_LIMIT_MAX,
      windowMs: RATE_LIMIT_WINDOW_MS,
    })

    if (!ipLimit.allowed || !emailLimit.allowed) {
      const retry = Math.max(
        ipLimit.retryAfterSec ?? 0,
        emailLimit.retryAfterSec ?? 0,
      )
      return NextResponse.json(
        {
          error:
            "Trop de demandes de réinitialisation. Veuillez réessayer dans quelques minutes.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(Math.max(retry, 60)) },
        },
      )
    }

    const genericResponse = NextResponse.json({
      success: true,
      message:
        "Si un compte existe avec cet email, vous recevrez un lien de réinitialisation. Vérifiez aussi vos spams.",
    })

    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } })
    if (!user) {
      return genericResponse
    }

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
      console.log("[forgot-password] reset link for", user.email, "→", resetUrl)
    }

    const result = await sendPasswordResetEmail({
      to: user.email,
      name: user.name,
      resetUrl,
      validity: `${RESET_TOKEN_TTL_MINUTES} minutes`,
    })

    if (!result.ok) {
      console.error(
        "[forgot-password] e-mail send failed for",
        user.email,
        "—",
        result.error,
      )
    } else {
      console.log(
        "[forgot-password] e-mail sent to",
        user.email,
        "(resend id:",
        result.id,
        ")",
      )
    }

    return genericResponse
  } catch (error) {
    console.error("Forgot password error:", error)
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 })
  }
}
