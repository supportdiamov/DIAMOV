import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const runtime = "nodejs"
export const maxDuration = 30

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const { userId, shopName, whatsapp, city, address, description, proofPhotos, shopLogo, coverImage } = body

    if (!userId || !shopName || !whatsapp || !city) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Prevent duplicate pending or approved applications for the same user
    const existing = await prisma.sellerApplication.findFirst({
      where: {
        userId,
        status: { in: ["PENDING_REVIEW", "APPROVED"] },
      },
    })
    if (existing) {
      return NextResponse.json(
        {
          error: existing.status === "APPROVED"
            ? "Vous êtes déjà vendeur sur la plateforme"
            : "Une candidature est déjà en cours d'examen",
        },
        { status: 409 }
      )
    }

    const application = await prisma.sellerApplication.create({
      data: {
        userId,
        shopName,
        whatsapp,
        city,
        address,
        description,
        shopLogo: typeof shopLogo === "string" ? shopLogo : null,
        coverImage: typeof coverImage === "string" ? coverImage : null,
        proofPhotos: proofPhotos || [],
        status: "PENDING_REVIEW",
      },
      include: { user: true },
    })

    return NextResponse.json({ success: true, application }, { status: 201 })
  } catch (error) {
    console.error("Error creating seller application:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const userId = searchParams.get("userId")

    const applications = await prisma.sellerApplication.findMany({
      where: {
        ...(status && { status: status as any }),
        ...(userId && { userId }),
      },
      include: { user: true },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ applications })
  } catch (error) {
    console.error("Error fetching applications:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
