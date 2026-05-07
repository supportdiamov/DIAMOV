import { NextResponse, type NextRequest } from "next/server"
import { cookies } from "next/headers"
import type { UserRole } from "@prisma/client"
import { prisma } from "./prisma"
import { signToken, verifyToken, type JwtPayload } from "./jwt"

/**
 * Server-side authentication helpers.
 *
 * Source de vérité pour l'identité utilisateur côté API :
 * 1. Cookie httpOnly signé (`AUTH_COOKIE_NAME`) — privilégié
 * 2. Header Authorization: Bearer <token> — fallback (clients non-navigateur, tests)
 *
 * Le cookie httpOnly est inaccessible au JS du navigateur → robuste contre
 * le vol de session via XSS.
 */

export const AUTH_COOKIE_NAME = "diamov_session"
const SEVEN_DAYS_SECONDS = 60 * 60 * 24 * 7

export interface AuthenticatedUser {
  id: string
  email: string
  name: string
  role: UserRole
  phone: string | null
  city: string | null
  sellerId: string | null
  sellerSuspended: boolean
}

// ---------- Cookie helpers ----------

export function buildAuthCookie(token: string) {
  return {
    name: AUTH_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SEVEN_DAYS_SECONDS,
  }
}

export function buildClearAuthCookie() {
  return {
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 0,
  }
}

/** Pose le cookie sur une NextResponse renvoyée par une route API. */
export function setAuthCookieOnResponse(response: NextResponse, token: string) {
  response.cookies.set(buildAuthCookie(token))
  return response
}

export function clearAuthCookieOnResponse(response: NextResponse) {
  response.cookies.set(buildClearAuthCookie())
  return response
}

// ---------- Token reading ----------

function readTokenFromRequest(request: NextRequest | Request): string | null {
  // 1. Cookie (préféré)
  if ("cookies" in request && typeof (request as NextRequest).cookies?.get === "function") {
    const c = (request as NextRequest).cookies.get(AUTH_COOKIE_NAME)
    if (c?.value) return c.value
  } else {
    // Request natif : parser l'en-tête Cookie
    const cookieHeader = request.headers.get("cookie")
    if (cookieHeader) {
      const match = cookieHeader.match(new RegExp(`(?:^|; )${AUTH_COOKIE_NAME}=([^;]+)`))
      if (match) return decodeURIComponent(match[1])
    }
  }

  // 2. Header Authorization: Bearer <token>
  const auth = request.headers.get("authorization")
  if (auth?.startsWith("Bearer ")) return auth.slice("Bearer ".length).trim()

  return null
}

// ---------- Core API ----------

/**
 * Charge l'utilisateur depuis la requête (cookie ou bearer) et **revalide
 * son rôle / état suspendu en base** pour ne jamais faire confiance aux
 * claims figés du JWT.
 */
export async function getUserFromRequest(
  request: NextRequest | Request,
): Promise<AuthenticatedUser | null> {
  const token = readTokenFromRequest(request)
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload) return null

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { seller: true },
  })
  if (!user) return null

  // Vendeur suspendu => session refusée
  if (user.role === "SELLER" && user.seller?.suspended) return null

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone ?? null,
    city: user.city ?? null,
    sellerId: user.seller?.id ?? null,
    sellerSuspended: !!user.seller?.suspended,
  }
}

/**
 * Variante qui lit depuis les cookies du runtime (Server Components / RSC).
 */
export async function getUserFromCookies(): Promise<AuthenticatedUser | null> {
  const store = await cookies()
  const token = store.get(AUTH_COOKIE_NAME)?.value
  if (!token) return null
  const payload = verifyToken(token)
  if (!payload) return null

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    include: { seller: true },
  })
  if (!user) return null
  if (user.role === "SELLER" && user.seller?.suspended) return null

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone ?? null,
    city: user.city ?? null,
    sellerId: user.seller?.id ?? null,
    sellerSuspended: !!user.seller?.suspended,
  }
}

// ---------- Guards ----------

export type GuardResult<T> = { ok: true; user: T } | { ok: false; response: NextResponse }

/**
 * À appeler en début de handler API. Renvoie soit l'utilisateur,
 * soit une `NextResponse` 401 prête à être retournée.
 *
 * Usage :
 *   const auth = await requireAuth(request)
 *   if (!auth.ok) return auth.response
 *   const user = auth.user
 */
export async function requireAuth(
  request: NextRequest | Request,
): Promise<GuardResult<AuthenticatedUser>> {
  const user = await getUserFromRequest(request)
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentification requise" }, { status: 401 }),
    }
  }
  return { ok: true, user }
}

export async function requireRole(
  request: NextRequest | Request,
  roles: UserRole | UserRole[],
): Promise<GuardResult<AuthenticatedUser>> {
  const auth = await requireAuth(request)
  if (!auth.ok) return auth
  const allowed = Array.isArray(roles) ? roles : [roles]
  if (!allowed.includes(auth.user.role)) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Accès refusé" }, { status: 403 }),
    }
  }
  return auth
}

// ---------- Issuance ----------

export function issueTokenFor(user: {
  id: string
  role: UserRole
  seller?: { id: string } | null
}): string {
  const payload: JwtPayload = {
    sub: user.id,
    role: user.role,
    sellerId: user.seller?.id,
  }
  return signToken(payload)
}
