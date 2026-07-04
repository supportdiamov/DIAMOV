"use client"

import type { User, UserRole } from "./types"

const AUTH_STORAGE_KEY = "sentech_auth"

export interface AuthSession {
  user: User
  token: string
  expiresAt: number
}

// Get current session from localStorage
export function getSession(): AuthSession | null {
  if (typeof window === "undefined") return null

  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY)
    if (!stored) return null

    const session: AuthSession = JSON.parse(stored)

    if (Date.now() > session.expiresAt) {
      localStorage.removeItem(AUTH_STORAGE_KEY)
      return null
    }

    return session
  } catch {
    return null
  }
}

// Save session to localStorage
export function saveSession(session: AuthSession): void {
  if (typeof window === "undefined") return
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session))
}

// Clear session
export function clearSession(): void {
  if (typeof window === "undefined") return
  localStorage.removeItem(AUTH_STORAGE_KEY)
}

// Login with email and password
export async function login(
  email: string,
  password: string
): Promise<{ success: boolean; session?: AuthSession; error?: string }> {
  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      return { success: false, error: data.error || "Erreur de connexion" }
    }

    const session: AuthSession = {
      user: data.user,
      token: data.token,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }

    saveSession(session)
    return { success: true, session }
  } catch {
    return { success: false, error: "Erreur réseau" }
  }
}

// Register new user
export async function register(data: {
  email: string
  password: string
  name: string
  phone: string
  city?: string
  isSeller?: boolean
}): Promise<{ success: boolean; session?: AuthSession; error?: string }> {
  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })

    const result = await res.json()

    if (!res.ok) {
      return { success: false, error: result.error || "Erreur d'inscription" }
    }

    const session: AuthSession = {
      user: result.user,
      token: result.token,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
    }

    saveSession(session)
    return { success: true, session }
  } catch {
    return { success: false, error: "Erreur réseau" }
  }
}

// Logout
export function logout(): void {
  clearSession()
  // Best-effort : supprimer le cookie httpOnly côté serveur.
  // Non bloquant : si l'appel échoue, le localStorage est déjà nettoyé.
  if (typeof window !== "undefined") {
    fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => {})
  }
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
  return getSession() !== null
}

// Get current user
export function getCurrentUser(): User | null {
  const session = getSession()
  return session?.user || null
}

// Check if user has specific role
export function hasRole(role: UserRole): boolean {
  const user = getCurrentUser()
  return user?.role === role
}

export function updateUser(updatedUser: User): void {
  const session = getSession()
  if (!session) return

  const newSession: AuthSession = {
    ...session,
    user: updatedUser,
  }
  saveSession(newSession)

  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("auth-change"))
  }
}
