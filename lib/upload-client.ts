/**
 * Helper côté navigateur pour uploader des images.
 *
 * Pipeline :
 *   1. Compression côté client (lib/image-compression) → réduit drastiquement
 *      la taille du payload envoyé au serveur (et donc à Cloudinary).
 *   2. POST vers `/api/upload` (authentifié via cookie httpOnly).
 *   3. Le serveur upload sur Cloudinary et renvoie l'URL finale + le public_id.
 *
 * Avantages vs upload direct base64 → API d'annonce :
 *   - On stocke des URLs courtes en BDD (au lieu de blobs base64).
 *   - Cloudinary gère CDN, formats modernes (WebP/AVIF), redimensionnement.
 *   - Évite les `413 Payload Too Large` côté API métier.
 */
import { compressImage, type CompressOptions } from "./image-compression"

/** Dossiers autorisés (doit correspondre à la whitelist côté `/api/upload`). */
export type UploadFolder =
  | "listings"
  | "seller-cni"
  | "seller-logos"
  | "seller-covers"
  | "seller-photos"
  | "blog"
  | "avatars"
  | "exchanges"

export interface UploadOptions extends CompressOptions {
  folder: UploadFolder
}

export interface UploadResponse {
  url: string
  publicId: string
  width: number
  height: number
  format: string
  bytes: number
}

export class UploadError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.name = "UploadError"
    this.status = status
  }
}

/**
 * Compresse `file` puis l'upload sur Cloudinary via `/api/upload`.
 * Renvoie l'URL Cloudinary à stocker en BDD.
 *
 * Lance `UploadError` si l'upload échoue (à attraper côté UI pour afficher
 * un message clair au lieu d'un crash silencieux).
 */
export async function uploadFileToCloudinary(
  file: File,
  options: UploadOptions
): Promise<UploadResponse> {
  const { folder, ...compressOpts } = options

  let compressed: string
  try {
    compressed = await compressImage(file, compressOpts)
  } catch (err) {
    throw new UploadError(
      err instanceof Error ? `Compression : ${err.message}` : "Compression échouée"
    )
  }

  let res: Response
  try {
    res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ image: compressed, folder }),
    })
  } catch (err) {
    throw new UploadError(
      err instanceof Error ? `Réseau : ${err.message}` : "Erreur réseau"
    )
  }

  if (!res.ok) {
    const message = await safeReadError(res)
    throw new UploadError(message, res.status)
  }

  const data = (await res.json()) as UploadResponse
  if (!data?.url) {
    throw new UploadError("Réponse Cloudinary invalide", res.status)
  }
  return data
}

/**
 * Variante : on a déjà une data URI base64 (ex: depuis un input dont on a
 * géré la compression manuellement). On appelle juste `/api/upload`.
 */
export async function uploadDataUriToCloudinary(
  dataUri: string,
  folder: UploadFolder
): Promise<UploadResponse> {
  let res: Response
  try {
    res = await fetch("/api/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ image: dataUri, folder }),
    })
  } catch (err) {
    throw new UploadError(
      err instanceof Error ? `Réseau : ${err.message}` : "Erreur réseau"
    )
  }
  if (!res.ok) {
    throw new UploadError(await safeReadError(res), res.status)
  }
  return (await res.json()) as UploadResponse
}

async function safeReadError(res: Response): Promise<string> {
  try {
    const j = await res.json()
    if (typeof j?.error === "string") return j.error
    if (typeof j?.message === "string") return j.message
  } catch {
    /* not json */
  }
  if (res.status === 401) return "Vous devez être connecté pour uploader."
  if (res.status === 413) return "Image trop grande, réessayez avec une photo plus petite."
  if (res.status === 415) return "Format d'image non supporté."
  if (res.status === 502 || res.status === 503) return "Service Cloudinary indisponible."
  return `Upload échoué (HTTP ${res.status})`
}
