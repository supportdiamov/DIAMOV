import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { suspended } = body

    // Update seller
    const seller = await prisma.seller.update({
      where: { id },
      data: { suspended },
    })

    // If suspending, also suspend all their listings
    if (suspended) {
      await prisma.listing.updateMany({
        where: { sellerId: id },
        data: { status: "SUSPENDED" },
      })
    }

    return NextResponse.json({ success: true, seller })
  } catch (error) {
    console.error("Error updating seller:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    // Delete seller (cascade will delete listings, leads, etc.)
    await prisma.seller.delete({ where: { id } })

    return NextResponse.json({ success: true, id })
  } catch (error) {
    console.error("Error deleting seller:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
