import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import type { Prisma } from "@prisma/client"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const sellerId = searchParams.get("sellerId")
    const city = searchParams.get("city")
    const model = searchParams.get("model")
    const condition = searchParams.get("condition")
    const capacity = searchParams.get("capacity")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")

    const allStatuses = searchParams.get("allStatuses") === "true"

    const where: Prisma.ListingWhereInput = {
      ...(!allStatuses && { status: "PUBLISHED" }),
      ...(sellerId && { sellerId }),
      ...(city && { city }),
      ...(model && { model }),
      ...(condition && { condition }),
      ...(capacity && { capacity }),
      ...(minPrice || maxPrice
        ? {
            priceCFA: {
              ...(minPrice && { gte: parseInt(minPrice) }),
              ...(maxPrice && { lte: parseInt(maxPrice) }),
            },
          }
        : {}),
    }

    const listings = await prisma.listing.findMany({
      where,
      include: { seller: true },
      orderBy: [{ featuredUntil: "desc" }, { createdAt: "desc" }],
    })

    return NextResponse.json({ listings })
  } catch (error) {
    console.error("Error fetching listings:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const { sellerId, title, model, capacity, color, condition, priceCFA, city, photos, description, allowExchange } =
      body

    if (!sellerId || !title || !model || !capacity || !condition || !priceCFA || !city) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const listing = await prisma.listing.create({
      data: {
        sellerId,
        title,
        model,
        capacity,
        color: color || "Autre",
        condition,
        priceCFA: parseInt(priceCFA),
        city,
        photos: photos || [],
        description,
        allowExchange: allowExchange || false,
        status: "PUBLISHED",
      },
      include: { seller: true },
    })

    return NextResponse.json({ success: true, listing }, { status: 201 })
  } catch (error) {
    console.error("Error creating listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
