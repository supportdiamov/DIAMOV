import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth-server"

export const runtime = "nodejs"

export async function GET(request: Request) {
  const auth = await requireRole(request, "ADMIN")
  if (!auth.ok) return auth.response

  try {
    const reports = await prisma.report.findMany({
      include: { seller: true },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ reports })
  } catch (error) {
    console.error("Error fetching reports:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

// POST reste public : un visiteur peut signaler un vendeur sans être connecté.
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { sellerId, reporterName, reporterPhone, reporterEmail, reason, description } = body

    if (!sellerId || !reporterName || !reporterPhone || !reason) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const report = await prisma.report.create({
      data: {
        sellerId,
        reporterName,
        reporterPhone,
        reporterEmail,
        reason,
        description,
      },
      include: { seller: true },
    })

    return NextResponse.json({ success: true, report }, { status: 201 })
  } catch (error) {
    console.error("Error creating report:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
