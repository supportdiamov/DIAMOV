import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth-server"

export const runtime = "nodejs"

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireRole(request, "ADMIN")
  if (!auth.ok) return auth.response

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
