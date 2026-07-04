"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { login, register } from "@/lib/auth"
import { cities } from "@/lib/data"

export default function LoginPage() {
  const router = useRouter()
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [city, setCity] = useState("")
  const [isSeller, setIsSeller] = useState(false)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setError("")
    setLoading(true)

    try {
      if (authMode === "login") {
        const result = await login(email, password)

        if (result.success && result.session) {
          window.dispatchEvent(new Event("auth-change"))

          const user = result.session.user
          if (user.role === "ADMIN") {
            router.push("/admin")
          } else if (user.role === "SELLER") {
            router.push("/seller/dashboard")
          } else {
            router.push("/")
          }
        } else {
          setError(result.error || "Erreur de connexion")
          setLoading(false)
        }
      } else {
        if (!name || !phone || !city || !email || !password) {
          setError("Veuillez remplir tous les champs")
          setLoading(false)
          return
        }

        if (password.length < 6) {
          setError("Le mot de passe doit contenir au moins 6 caractères")
          setLoading(false)
          return
        }

        const result = await register({
          email,
          password,
          name,
          phone,
          city,
          isSeller,
        })

        if (result.success && result.session) {
          window.dispatchEvent(new Event("auth-change"))

          if (isSeller) {
            router.push("/seller/apply")
          } else {
            router.push("/")
          }
        } else {
          setError(result.error || "Erreur d'inscription")
          setLoading(false)
        }
      }
    } catch (err) {
      console.error("Auth error:", err)
      setError("Une erreur est survenue. Veuillez réessayer.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white rounded-2xl border border-neutral-200 p-8">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <img src="/logo-diamov.png" alt="DIAMOV" className="h-9 w-auto" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Bienvenue</h1>
            <p className="text-neutral-400 text-sm">Connectez-vous ou créez un compte</p>
          </div>

          {/* Tabs */}
          <div className="flex bg-neutral-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => { setAuthMode("login"); setError("") }}
              className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all ${
                authMode === "login" ? "bg-white shadow-sm text-gray-900" : "text-neutral-400"
              }`}
            >
              Connexion
            </button>
            <button
              onClick={() => { setAuthMode("register"); setError("") }}
              className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all ${
                authMode === "register" ? "bg-white shadow-sm text-gray-900" : "text-neutral-400"
              }`}
            >
              Inscription
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {authMode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Nom complet</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required={authMode === "register"}
                  placeholder="Amadou Diop"
                  className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="votre@email.com"
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            {authMode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Téléphone</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required={authMode === "register"}
                  placeholder="+221 77 123 45 67"
                  className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                />
              </div>
            )}

            {authMode === "register" && (
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Ville</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required={authMode === "register"}
                  className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                >
                  <option value="">Sélectionnez votre ville</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            {authMode === "register" && (
              <div className="flex items-start gap-3 p-4 bg-brand-50 border border-brand-200 rounded-xl">
                <input
                  type="checkbox"
                  id="seller"
                  checked={isSeller}
                  onChange={(e) => setIsSeller(e.target.checked)}
                  className="w-5 h-5 text-brand-800 rounded mt-0.5"
                />
                <label htmlFor="seller" className="text-sm font-medium cursor-pointer text-gray-900">
                  Je souhaite devenir vendeur
                  <span className="block text-xs text-neutral-400 font-normal mt-1">
                    Vous serez redirigé(e) vers le formulaire de candidature après l'inscription. Votre compte restera client jusqu'à validation par un administrateur.
                  </span>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-3.5 bg-brand-800 text-white rounded-xl hover:bg-brand-700 font-semibold transition-all hover:shadow-lg hover:shadow-brand-800/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Chargement..." : authMode === "login" ? "Se connecter" : "Créer un compte"}
            </button>
          </form>

          {authMode === "login" && (
            <div className="mt-5 space-y-3">
              <p className="text-center text-sm text-neutral-400">
                <Link
                  href="/auth/forgot-password"
                  className="text-brand-800 hover:text-brand-600 font-medium"
                >
                  Mot de passe oublié ?
                </Link>
              </p>
              <p className="text-center text-sm text-neutral-400">
                Pas encore de compte ?{" "}
                <button onClick={() => setAuthMode("register")} className="text-brand-800 hover:text-brand-600 font-medium">
                  S'inscrire
                </button>
              </p>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}
