/**
 * Rate limiter en mémoire à fenêtre glissante simple.
 *
 * Limite : tant qu'on est sur PM2 fork mode 1 instance, ça suffit. Dès qu'on
 * passe à plusieurs workers (cluster mode) ou plusieurs serveurs, il faudra
 * remplacer le store par Redis (interface `Store` ci-dessous prévue pour ça).
 *
 * Pourquoi pas un middleware ? Next.js Middleware (edge) tourne dans un
 * runtime séparé sans état partagé avec les routes Node. On en reste donc à
 * un appel explicite dans chaque route sensible.
 */

interface Bucket {
  /** Timestamps (ms) des hits dans la fenêtre. */
  hits: number[]
}

interface Store {
  get(key: string): Bucket | undefined
  set(key: string, bucket: Bucket): void
}

class MemoryStore implements Store {
  private map = new Map<string, Bucket>()
  private lastSweep = Date.now()
  private sweepIntervalMs = 5 * 60_000 // 5 min

  get(key: string): Bucket | undefined {
    this.maybeSweep()
    return this.map.get(key)
  }

  set(key: string, bucket: Bucket): void {
    this.map.set(key, bucket)
  }

  private maybeSweep() {
    const now = Date.now()
    if (now - this.lastSweep < this.sweepIntervalMs) return
    this.lastSweep = now
    // Garbage-collect les buckets dont tous les hits sont vieux de >24 h.
    const cutoff = now - 24 * 3600 * 1000
    for (const [key, bucket] of this.map) {
      const fresh = bucket.hits.filter((ts) => ts > cutoff)
      if (fresh.length === 0) this.map.delete(key)
      else bucket.hits = fresh
    }
  }
}

const defaultStore = new MemoryStore()

export interface RateLimitOptions {
  /** Identifiant unique du seau (ex: `forgot:${email}`, `upload:${ip}`). */
  key: string
  /** Nombre max d'évènements autorisés dans la fenêtre. */
  max: number
  /** Durée de la fenêtre en millisecondes. */
  windowMs: number
}

export interface RateLimitResult {
  /** `true` si la requête est autorisée. */
  allowed: boolean
  /** Combien de hits restants dans la fenêtre courante. */
  remaining: number
  /** Timestamp ms du moment où la limite expire (le hit le plus ancien sort). */
  resetAt: number
  /** Si refusé : retry conseillé après ce nombre de secondes. */
  retryAfterSec?: number
}

/**
 * Enregistre un évènement et indique s'il doit être autorisé.
 *
 * Exemple :
 *   const r = rateLimit({ key: `forgot:${email}`, max: 3, windowMs: 15 * 60_000 })
 *   if (!r.allowed) return new Response("Trop de tentatives", { status: 429 })
 */
export function rateLimit(options: RateLimitOptions): RateLimitResult {
  return rateLimitWithStore(defaultStore, options)
}

export function rateLimitWithStore(
  store: Store,
  { key, max, windowMs }: RateLimitOptions
): RateLimitResult {
  const now = Date.now()
  const cutoff = now - windowMs
  const bucket = store.get(key) ?? { hits: [] }
  const recent = bucket.hits.filter((ts) => ts > cutoff)

  if (recent.length >= max) {
    const oldest = recent[0]
    const retryAfterSec = Math.ceil((oldest + windowMs - now) / 1000)
    return {
      allowed: false,
      remaining: 0,
      resetAt: oldest + windowMs,
      retryAfterSec: Math.max(retryAfterSec, 1),
    }
  }

  recent.push(now)
  store.set(key, { hits: recent })
  return {
    allowed: true,
    remaining: max - recent.length,
    resetAt: recent[0] + windowMs,
  }
}

/**
 * Extrait une "IP" exploitable depuis une Request Next.js.
 *
 * Ordre d'essai :
 *   1. `x-forwarded-for` (Nginx, Cloudflare) — première IP de la chaîne
 *   2. `cf-connecting-ip` (Cloudflare)
 *   3. `x-real-ip`
 *   4. fallback "unknown" (la limite tombe sur le couple email/key alors)
 */
export function getClientIp(request: Request | { headers: Headers }): string {
  const h = "headers" in request ? request.headers : (request as Request).headers
  const xff = h.get("x-forwarded-for")
  if (xff) return xff.split(",")[0].trim()
  const cf = h.get("cf-connecting-ip")
  if (cf) return cf.trim()
  const real = h.get("x-real-ip")
  if (real) return real.trim()
  return "unknown"
}
