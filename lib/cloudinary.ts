/**
 * Helpers serveur pour Cloudinary.
 *
 * Le SDK lit automatiquement la variable d'environnement `CLOUDINARY_URL`
 * (format `cloudinary://API_KEY:API_SECRET@CLOUD_NAME`). On vérifie quand
 * même qu'elle existe pour éviter des erreurs cryptiques au runtime.
 */
import { v2 as cloudinary, type UploadApiOptions, type UploadApiResponse } from "cloudinary"

if (!process.env.CLOUDINARY_URL) {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "CLOUDINARY_URL is required in production. " +
        "Format: cloudinary://API_KEY:API_SECRET@CLOUD_NAME"
    )
  } else {
    console.warn(
      "[cloudinary] CLOUDINARY_URL is not set. Image uploads will fail."
    )
  }
}

cloudinary.config({ secure: true })

const ROOT_FOLDER = process.env.CLOUDINARY_UPLOAD_FOLDER || "diamov"

/** Sous-dossiers autorisés (whitelistés côté API). */
export const UPLOAD_FOLDERS = [
  "listings",
  "seller-cni",
  "seller-logos",
  "seller-covers",
  "seller-photos",
  "blog",
  "avatars",
  "exchanges",
] as const

export type UploadFolder = (typeof UPLOAD_FOLDERS)[number]

export interface UploadResult {
  url: string
  publicId: string
  width: number
  height: number
  format: string
  bytes: number
}

/**
 * Upload une image (data URI base64, URL distante, ou string raw) vers Cloudinary.
 *
 * - Force la conversion automatique en WebP/AVIF selon le navigateur (`f_auto`).
 * - Compresse la qualité automatiquement (`q_auto`).
 * - Limite la taille max à 1600 px de côté max (au cas où la compression
 *   client n'a pas été appliquée).
 * - Range les fichiers dans `<ROOT_FOLDER>/<folder>/<...>`.
 */
export async function uploadImage(
  source: string,
  folder: UploadFolder,
  options: UploadApiOptions = {}
): Promise<UploadResult> {
  const fullFolder = `${ROOT_FOLDER}/${folder}`

  const result: UploadApiResponse = await cloudinary.uploader.upload(source, {
    folder: fullFolder,
    resource_type: "image",
    transformation: [{ width: 1600, height: 1600, crop: "limit" }],
    fetch_format: "auto",
    quality: "auto",
    ...options,
  })

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    bytes: result.bytes,
  }
}

/**
 * Supprime une image par son public_id (ex: `diamov/listings/abc123`).
 * Renvoie `true` si la suppression a réussi, `false` sinon.
 */
export async function deleteImage(publicId: string): Promise<boolean> {
  try {
    const res = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
    })
    return res.result === "ok" || res.result === "not found"
  } catch (err) {
    console.error("[cloudinary] deleteImage failed:", err)
    return false
  }
}

/**
 * À partir d'une URL Cloudinary, retourne une variante optimisée.
 *
 * Exemple : passer d'une image originale 4000×3000 à une miniature 400×400 :
 *   getOptimizedUrl(url, { width: 400, height: 400, crop: "fill" })
 *
 * Si l'URL n'est pas une URL Cloudinary, elle est renvoyée telle quelle
 * (utile pendant la migration, quand certaines photos sont encore en base64
 * ou hébergées ailleurs).
 */
export function getOptimizedUrl(
  url: string,
  opts: { width?: number; height?: number; crop?: "fill" | "limit" | "fit" } = {}
): string {
  if (!url || !url.includes("res.cloudinary.com")) return url

  const transformations: string[] = ["f_auto", "q_auto"]
  if (opts.width) transformations.push(`w_${opts.width}`)
  if (opts.height) transformations.push(`h_${opts.height}`)
  if (opts.crop) transformations.push(`c_${opts.crop}`)

  const transformStr = transformations.join(",")
  return url.replace("/upload/", `/upload/${transformStr}/`)
}

/** Détecte si une chaîne ressemble à une data URI base64 (vs URL HTTP). */
export function isDataUri(s: string | null | undefined): boolean {
  return !!s && typeof s === "string" && s.startsWith("data:image/")
}

/** Détecte si une chaîne est une URL Cloudinary. */
export function isCloudinaryUrl(s: string | null | undefined): boolean {
  return !!s && typeof s === "string" && s.includes("res.cloudinary.com")
}

/**
 * À partir d'une URL Cloudinary, extrait le `public_id` qu'on peut passer à
 * `deleteImage()`. Renvoie null si l'URL n'est pas reconnue.
 *
 * Exemple :
 *   https://res.cloudinary.com/ds30navar/image/upload/v1234/diamov/listings/abc.jpg
 *   →  diamov/listings/abc
 */
export function extractPublicId(url: string): string | null {
  if (!isCloudinaryUrl(url)) return null
  try {
    const m = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-z0-9]+)?$/i)
    return m?.[1] ?? null
  } catch {
    return null
  }
}
