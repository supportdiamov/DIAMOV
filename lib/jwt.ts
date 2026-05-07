import jwt, { type SignOptions } from "jsonwebtoken"
import type { UserRole } from "@prisma/client"

/**
 * JWT helpers (server-side only).
 *
 * Une seule clé secrète, lue depuis l'environnement. En dev on peut
 * utiliser un fallback explicite mais on REFUSE de signer en
 * production sans secret configuré (sécurité).
 */

const JWT_SECRET = process.env.JWT_SECRET
const NODE_ENV = process.env.NODE_ENV
const FALLBACK_SECRET = "diamov-dev-only-do-not-use-in-prod"

function getSecret(): string {
  if (JWT_SECRET && JWT_SECRET.length >= 16) return JWT_SECRET
  if (NODE_ENV === "production") {
    throw new Error(
      "JWT_SECRET manquant ou trop court (>=16 caractères) en production. Définis-le dans le .env.",
    )
  }
  // En développement uniquement
  return FALLBACK_SECRET
}

export interface JwtPayload {
  /** ID utilisateur (UUID) */
  sub: string
  /** Rôle au moment de l'émission. Toujours revérifier en DB côté serveur. */
  role: UserRole
  /** ID vendeur si l'utilisateur est SELLER au moment de l'émission. */
  sellerId?: string
}

const DEFAULT_EXPIRES_IN: SignOptions["expiresIn"] = "7d"

export function signToken(
  payload: JwtPayload,
  expiresIn: SignOptions["expiresIn"] = DEFAULT_EXPIRES_IN,
): string {
  return jwt.sign(payload, getSecret(), {
    expiresIn,
    issuer: "diamov",
  })
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getSecret(), { issuer: "diamov" })
    if (typeof decoded === "string") return null
    if (typeof decoded.sub !== "string" || !decoded.role) return null
    return {
      sub: decoded.sub,
      role: decoded.role as UserRole,
      sellerId: typeof decoded.sellerId === "string" ? decoded.sellerId : undefined,
    }
  } catch {
    return null
  }
}
