import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const sellers = await prisma.seller.findMany({
      include: {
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
