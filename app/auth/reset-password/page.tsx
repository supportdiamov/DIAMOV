"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Lock, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react"

type Status = "validating" | "ready" | "invalid" | "submitting" | "success" | "error"

export default function ResetPasswordPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = searchParams.get("token") || ""

  const [status, setStatus] = useState<Status>("validating")
  const [reason, setReason] = useState<string>("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    if (!token) {
      setStatus("invalid")
      setReason("missing")
      return
    }
    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.valid) {
          setStatus("ready")
        } else {
          setStatus("invalid")
          setReason(data.reason || "invalid")
        }
      })
      .catch(() => {
        setStatus("invalid")
        setReason("error")
      })
  }, [token])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères")
      return
    }
    if (password !== confirm) {
      setError("Les deux mots de passe ne correspondent pas")
      return
    }
    setStatus("submitting")
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Erreur lors de la réinitialisation")
        setStatus("ready")
        return
      }
      setStatus("success")
      setTimeout(() => router.push("/auth/login"), 2500)
    } catch {
      setError("Erreur réseau. Réessayez.")
      setStatus("ready")
    }
  }

  const invalidMessage = (() => {
    switch (reason) {
      case "missing":
        return "Le lien est incomplet."
      case "expired":
        return "Ce lien a expiré. Demandez-en un nouveau."
      case "used":
        return "Ce lien a déjà été utilisé."
      case "not_found":
        return "Ce lien n'est pas valide."
      default:
        return "Lien invalide."
    }
  })()

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-neutral-200 p-8">
          {status === "validating" && (
            <div className="text-center py-6">
              <Loader2 className="w-8 h-8 text-brand-800 animate-spin mx-auto mb-3" />
              <p className="text-sm text-neutral-400">Vérification du lien...</p>
            </div>
          )}

          {status === "invalid" && (
            <div className="text-center">
              <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-7 h-7 text-red-500" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">Lien invalide</h1>
              <p className="text-neutral-500 text-sm mb-6">{invalidMessage}</p>
              <Link
                href="/auth/forgot-password"
                className="inline-block px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors"
              >
                Demander un nouveau lien
              </Link>
            </div>
          )}

          {status === "success" && (
            <div className="text-center">
              <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-7 h-7 text-green-600" />
              </div>
              <h1 className="text-xl font-bold text-gray-900 mb-2">Mot de passe mis à jour</h1>
              <p className="text-neutral-500 text-sm mb-6">
                Vous allez être redirigé vers la page de connexion.
              </p>
              <Link
                href="/auth/login"
                className="inline-block px-6 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors"
              >
                Se connecter
              </Link>
            </div>
          )}

          {(status === "ready" || status === "submitting") && (
            <>
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-7 h-7 text-brand-800" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 mb-2">Nouveau mot de passe</h1>
                <p className="text-neutral-400 text-sm">Choisissez un mot de passe sécurisé.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Nouveau mot de passe
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Confirmer
                  </label>
                  <input
                    type="password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    required
                    minLength={6}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full px-4 py-3.5 bg-brand-800 text-white rounded-xl hover:bg-brand-700 font-semibold transition-all hover:shadow-lg hover:shadow-brand-800/20 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {status === "submitting" ? "Mise à jour..." : "Réinitialiser le mot de passe"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}
