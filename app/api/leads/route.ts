import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import type { Prisma } from "@prisma/client"

export const runtime = "nodejs"
export const maxDuration = 30

export async function POST(request: Request) {
  try {
    const body = await request.json()

    const { type, listingId, sellerId, clientName, clientEmail, clientPhone, clientCity, message, exchangeDetails } =
      body

    // listingId et sellerId sont optionnels pour les demandes générales d'échange
    if (!type || !clientName || !clientPhone || !clientCity) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const lead = await prisma.lead.create({
      data: {
        type,
        listingId: listingId || null,
        sellerId: sellerId || null,
        clientName,
        clientEmail: clientEmail || null,
        clientPhone,
        clientCity,
        message: message || "",
        exchangeDetails: exchangeDetails ? (exchangeDetails as Prisma.JsonObject) : undefined,
        status: "NEW",
      },
      include: { listing: true, seller: true },
    })

    return NextResponse.json({ success: true, lead }, { status: 201 })
  } catch (error) {
    console.error("Error creating lead:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const sellerId = searchParams.get("sellerId")
    const listingId = searchParams.get("listingId")

    const where: Prisma.LeadWhereInput = {
      ...(sellerId && { sellerId }),
      ...(listingId && { listingId }),
    }

    const leads = await prisma.lead.findMany({
      where,
      include: { listing: true, seller: true },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ leads })
  } catch (error) {
    console.error("Error fetching leads:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
