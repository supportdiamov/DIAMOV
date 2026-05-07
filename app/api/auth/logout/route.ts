import { NextResponse } from "next/server"
import { clearAuthCookieOnResponse } from "@/lib/auth-server"

export const runtime = "nodejs"

/**
 * Supprime le cookie de session côté serveur.
 * Le client doit appeler cette route en plus de vider son localStorage.
 */
export async function POST() {
  const response = NextResponse.json({ success: true })
  return clearAuthCookieOnResponse(response)
}
