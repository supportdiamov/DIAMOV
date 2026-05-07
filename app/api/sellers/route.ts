import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getUserFromRequest } from "@/lib/auth-server"

export const runtime = "nodejs"

/**
 * GET : liste publique des vendeurs (sans infos sensibles).
 * Si l'appelant est admin, on renvoie aussi le `suspended` et le `userId`.
 */
export async function GET(request: Request) {
  try {
    const user = await getUserFromRequest(request)
    const isAdmin = user?.role === "ADMIN"

    const sellers = await prisma.seller.findMany({
      where: isAdmin ? {} : { suspended: false },
      select: {
        id: true,
        shopName: true,
        city: true,
        whatsapp: true,
        logo: true,
        coverImage: true,
        description: true,
        verified: true,
        rating: true,
        createdAt: true,
        // Champs réservés aux admins
        ...(isAdmin && {
          suspended: true,
          userId: true,
          user: {
            select: { id: true, name: true, email: true, phone: true, city: true, role: true, createdAt: true },
          },
        }),
        _count: { select: { listings: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ sellers })
  } catch (error) {
    console.error("Error fetching sellers:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
