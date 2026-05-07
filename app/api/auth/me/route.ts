import { NextResponse } from "next/server"
import { getUserFromRequest } from "@/lib/auth-server"

export const runtime = "nodejs"

/**
 * Renvoie l'utilisateur courant à partir du cookie httpOnly signé.
 * Utile pour rafraîchir le state client après reload (sans faire confiance au localStorage).
 */
export async function GET(request: Request) {
  const user = await getUserFromRequest(request)
  if (!user) return NextResponse.json({ user: null }, { status: 200 })
  return NextResponse.json({ user })
}
