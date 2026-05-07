/**
 * Compresse une image côté client avant upload :
 * - Redimensionne au plus grand côté `maxDimension` (px)
 * - Ré-encode en JPEG qualité `quality` (0-1)
 * - Retourne une string base64 (data URL)
 *
 * Sert à éviter les payloads >1 MB qui font échouer les API
 * (limite par défaut Next.js, NGINX, etc.) sur les téléphones
 * récents qui prennent des photos lourdes (3-5 MB).
 */
export interface CompressOptions {
  maxDimension?: number
  quality?: number
  mimeType?: "image/jpeg" | "image/webp"
}

const DEFAULTS: Required<CompressOptions> = {
  maxDimension: 1280,
  quality: 0.78,
  mimeType: "image/jpeg",
}

export async function compressImage(file: File, opts: CompressOptions = {}): Promise<string> {
  const { maxDimension, quality, mimeType } = { ...DEFAULTS, ...opts }

  if (typeof window === "undefined") {
    throw new Error("compressImage doit être appelé côté client")
  }

  // Si ce n'est pas une image, retourner tel quel (sécurité)
  if (!file.type.startsWith("image/")) {
    return await fileToDataURL(file)
  }

  // Lire le fichier en bitmap (rapide, pas de DOM Image() qui peut bloquer)
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    // Fallback via <img> pour les vieux navigateurs (Safari < 15)
    return await compressViaImgFallback(file, maxDimension, quality, mimeType)
  }

  const { width, height } = scaleDown(bitmap.width, bitmap.height, maxDimension)

  const canvas =
    typeof OffscreenCanvas !== "undefined"
      ? new OffscreenCanvas(width, height)
      : Object.assign(document.createElement("canvas"), { width, height })

  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas 2D context indisponible")
  ctx.drawImage(bitmap, 0, 0, width, height)
  bitmap.close?.()

  let blob: Blob
  if ("convertToBlob" in canvas) {
    blob = await (canvas as OffscreenCanvas).convertToBlob({ type: mimeType, quality })
  } else {
    blob = await new Promise<Blob>((resolve, reject) => {
      ;(canvas as HTMLCanvasElement).toBlob(
        (b) => (b ? resolve(b) : reject(new Error("toBlob a échoué"))),
        mimeType,
        quality,
      )
    })
  }

  return await blobToDataURL(blob)
}

function scaleDown(w: number, h: number, max: number) {
  if (w <= max && h <= max) return { width: w, height: h }
  const ratio = w / h
  if (w >= h) return { width: max, height: Math.round(max / ratio) }
  return { width: Math.round(max * ratio), height: max }
}

function blobToDataURL(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

function fileToDataURL(file: File): Promise<string> {
  return blobToDataURL(file)
}

async function compressViaImgFallback(
  file: File,
  maxDimension: number,
  quality: number,
  mimeType: "image/jpeg" | "image/webp",
): Promise<string> {
  const dataUrl = await fileToDataURL(file)
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const { width, height } = scaleDown(img.naturalWidth, img.naturalHeight, maxDimension)
      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext("2d")
      if (!ctx) return reject(new Error("Canvas 2D context indisponible"))
      ctx.drawImage(img, 0, 0, width, height)
      resolve(canvas.toDataURL(mimeType, quality))
    }
    img.onerror = () => reject(new Error("Lecture de l'image impossible"))
    img.src = dataUrl
  })
}
