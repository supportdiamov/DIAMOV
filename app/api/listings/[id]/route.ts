import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const listing = await prisma.listing.findUnique({
      where: { id },
      include: { seller: true },
    })

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 })
    }

    return NextResponse.json({ listing })
  } catch (error) {
    console.error("Error fetching listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()

    const listing = await prisma.listing.update({
      where: { id },
      data: body,
      include: { seller: true },
    })

    return NextResponse.json({ success: true, listing })
  } catch (error) {
    console.error("Error updating listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    await prisma.listing.delete({ where: { id } })

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error("Error deleting listing:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
