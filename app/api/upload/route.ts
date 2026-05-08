import { NextResponse, type NextRequest } from "next/server"
import { getUserFromRequest } from "@/lib/auth-server"
import { uploadImage, UPLOAD_FOLDERS, type UploadFolder } from "@/lib/cloudinary"
import { rateLimit, getClientIp } from "@/lib/rate-limit"

export const runtime = "nodejs"
export const maxDuration = 30

const MAX_BASE64_LENGTH = 12 * 1024 * 1024

/** Dossiers ouverts aux visiteurs anonymes (échange iPhone, prospect, etc.).
 * Pour ces dossiers, on n'exige pas de session mais on applique un rate limit
 * IP strict pour éviter qu'un bot vide notre quota Cloudinary. */
const PUBLIC_FOLDERS = new Set<UploadFolder>(["exchanges"])

interface UploadBody {
  image?: string
  folder?: string
}

export async function POST(request: NextRequest) {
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
      { status: 400 },
    )
  }

  if (!folder || !UPLOAD_FOLDERS.includes(folder as UploadFolder)) {
    return NextResponse.json(
      { error: `Dossier invalide. Autorisés : ${UPLOAD_FOLDERS.join(", ")}` },
      { status: 400 },
    )
  }

  const folderTyped = folder as UploadFolder
  const isPublic = PUBLIC_FOLDERS.has(folderTyped)

  const user = await getUserFromRequest(request)

  if (!user && !isPublic) {
    return NextResponse.json({ error: "Authentification requise" }, { status: 401 })
  }

  if (folderTyped === "blog" && user?.role !== "ADMIN") {
    return NextResponse.json(
      { error: "Seul un administrateur peut uploader un visuel d'article." },
      { status: 403 },
    )
  }

  if (image.startsWith("data:") && !image.startsWith("data:image/")) {
    return NextResponse.json(
      { error: "Format de fichier non supporté. Image attendue." },
      { status: 415 },
    )
  }

  if (image.length > MAX_BASE64_LENGTH) {
    return NextResponse.json(
      { error: "Image trop volumineuse (max ~9 Mo après compression)." },
      { status: 413 },
    )
  }

  if (isPublic && !user) {
    const ip = getClientIp(request)
    const limit = rateLimit({
      key: `upload:public:${folderTyped}:${ip}`,
      max: 10,
      windowMs: 10 * 60 * 1000,
    })
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Trop d'envois. Réessayez dans quelques minutes." },
        {
          status: 429,
          headers: { "Retry-After": String(Math.max(limit.retryAfterSec ?? 60, 60)) },
        },
      )
    }
  }

  try {
    const result = await uploadImage(image, folderTyped, {
      context: user ? `user_id=${user.id}` : "anonymous=true",
    })
    return NextResponse.json(result, { status: 200 })
  } catch (err) {
    console.error("[/api/upload] cloudinary error:", err)
    const message =
      err instanceof Error ? err.message : "Erreur lors de l'upload sur Cloudinary"
    return NextResponse.json({ error: message }, { status: 502 })
  }
}
