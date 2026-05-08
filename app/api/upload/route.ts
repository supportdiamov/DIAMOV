import { NextResponse, type NextRequest } from "next/server"
import { requireAuth } from "@/lib/auth-server"
import { uploadImage, UPLOAD_FOLDERS, type UploadFolder } from "@/lib/cloudinary"

export const runtime = "nodejs"
export const maxDuration = 30

const MAX_BASE64_LENGTH = 12 * 1024 * 1024

interface UploadBody {
  image?: string
  folder?: string
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth.response

  let body: UploadBody
  try {
    body = (await request.json()) as UploadBody
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 })
  }

  const { image, folder } = body
  if (!image || typeof image !== "string") {
    return NextResponse.json(
      { error: "Champ 'image' manquant (data URI ou URL attendu)" },
      { status: 400 }
    )
  }

  if (!folder || !UPLOAD_FOLDERS.includes(folder as UploadFolder)) {
    return NextResponse.json(
      { error: `Dossier invalide. Autorisés : ${UPLOAD_FOLDERS.join(", ")}` },
      { status: 400 }
    )
  }

  if (image.startsWith("data:") && !image.startsWith("data:image/")) {
    return NextResponse.json(
      { error: "Format de fichier non supporté. Image attendue." },
      { status: 415 }
    )
  }

  if (image.length > MAX_BASE64_LENGTH) {
    return NextResponse.json(
      { error: "Image trop volumineuse (max ~9 Mo après compression)." },
      { status: 413 }
    )
  }

  if (folder === "blog" && auth.user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Seul un administrateur peut uploader un visuel d'article." },
      { status: 403 }
    )
  }

  try {
    const result = await uploadImage(image, folder as UploadFolder, {
      context: `user_id=${auth.user.id}`,
    })
    return NextResponse.json(result, { status: 200 })
  } catch (err) {
    console.error("[/api/upload] cloudinary error:", err)
    const message =
      err instanceof Error ? err.message : "Erreur lors de l'upload sur Cloudinary"
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
