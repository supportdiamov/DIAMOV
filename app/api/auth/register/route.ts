import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcryptjs"

export async function POST(request: Request) {
  try {
    const { email, password, name, phone, city } = await request.json()

    if (!email || !password || !name || !phone) {
      return NextResponse.json({ error: "Champs requis manquants" }, { status: 400 })
    }

    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    // All new users start as CLIENT. To become a SELLER, they must submit
    // a seller application that an admin will review and approve.
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        phone,
        city: city || "Dakar",
        role: "CLIENT",
      },
    })

    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json(
      {
        success: true,
        user: userWithoutPassword,
        token: `token_${user.id}_${Date.now()}`,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Error during registration:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
