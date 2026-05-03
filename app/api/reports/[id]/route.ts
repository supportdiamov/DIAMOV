import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, adminNote } = body

    const report = await prisma.report.update({
      where: { id },
      data: {
        status,
        adminNote,
        reviewedAt: new Date(),
      },
      include: { seller: true },
    })

    return NextResponse.json({ success: true, report })
  } catch (error) {
    console.error("Error updating report:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
