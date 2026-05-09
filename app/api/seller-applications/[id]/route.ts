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
    const { status, reason } = body

    const application = await prisma.sellerApplication.update({
      where: { id },
      data: {
        status,
        ...(reason && { rejectionReason: reason }),
      },
      include: { user: true },
    })

    if (status === "APPROVED" && application.user) {
      await prisma.seller.create({
        data: {
          userId: application.userId,
          shopName: application.shopName,
          whatsapp: application.whatsapp,
          city: application.city,
          description: application.description || "",
          logo: application.shopLogo,
          coverImage: application.coverImage,
          shopPhotos:
            application.shopPhotos?.length
              ? application.shopPhotos
              : application.proofPhotos?.length
                ? application.proofPhotos
                : [],
          verified: true,
        },
      })

      await prisma.user.update({
        where: { id: application.userId },
        data: { role: "SELLER" },
      })
    }

    return NextResponse.json({ success: true, application })
  } catch (error) {
    console.error("Error updating application:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
