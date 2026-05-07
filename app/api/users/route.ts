import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth-server"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const auth = await requireRole(request, "ADMIN")
  if (!auth.ok) return auth.response

  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        city: true,
        role: true,
        createdAt: true,
        seller: {
          select: {
            id: true,
            shopName: true,
            verified: true,
            suspended: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
