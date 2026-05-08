import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"
import { issueTokenFor, setAuthCookieOnResponse } from "@/lib/auth-server"

export const runtime = "nodejs"

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ error: "Email et mot de passe requis" }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { seller: true },
    })

    if (!user) {
      return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 })
    }

    const passwordMatch = await bcrypt.compare(password, user.password)
    if (!passwordMatch) {
      return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 })
    }

    if (user.role === "SELLER" && user.seller?.suspended) {
      return NextResponse.json(
        {
          error:
            "Votre compte vendeur est suspendu. Vos annonces ne sont plus visibles. Contactez contact@diamov.com pour plus d'informations.",
        },
        { status: 403 },
      )
    }

    const token = issueTokenFor(user)

    const { password: _password, ...userWithoutPassword } = user

    const response = NextResponse.json({
      success: true,
      user: userWithoutPassword,
      // Le token est aussi renvoyé en body pour compat ascendante avec
      // l'ancien client (lib/auth.ts) — mais l'authentification serveur
      // se fait via le cookie httpOnly ci-dessous.
      token,
    })

    return setAuthCookieOnResponse(response, token)
  } catch (error) {
    // Log détaillé côté serveur (visible dans `pm2 logs diamov`)
    // pour diagnostiquer rapidement les 500.
    console.error("[/api/auth/login] FAILED", {
      message: error instanceof Error ? error.message : String(error),
      name: error instanceof Error ? error.name : undefined,
      stack: error instanceof Error ? error.stack : undefined,
    })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
