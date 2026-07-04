"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Mail, Phone, MapPin, Edit, Heart, ShoppingBag, LogOut } from "lucide-react"
import Link from "next/link"
import { getCurrentUser, logout } from "@/lib/auth"
import type { User } from "@/lib/types"

export default function ProfilePage() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = getCurrentUser()

    if (!currentUser) {
      // Redirect to login if not authenticated
      router.push("/auth/login")
      return
    }

    setUser(currentUser)
    setLoading(false)
  }, [router])

  const handleLogout = () => {
    logout()
    window.dispatchEvent(new Event("auth-change"))
    router.push("/")
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="text-center text-neutral-400">Chargement...</div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-12">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Mon Profil</h1>

        <div className="grid gap-4">
          {/* Profile Info Card */}
          <div className="bg-white rounded-2xl border border-neutral-200 p-6">
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-brand-800 rounded-2xl flex items-center justify-center text-white font-bold text-xl">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{user.name}</h2>
                  <p className="text-xs text-neutral-400">
                    {user.role === "CLIENT" ? "Client" : user.role === "SELLER" ? "Vendeur" : "Administrateur"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Link
                  href="/profile/edit"
                  className="px-4 py-2 bg-neutral-100 text-neutral-500 rounded-xl text-sm font-medium hover:bg-neutral-200 flex items-center gap-2 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                  Modifier
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2 border border-neutral-200 text-red-500 rounded-xl text-sm font-medium hover:bg-red-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>Déconnexion</span>
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-neutral-500">
                <Mail className="w-4 h-4 text-neutral-300" />
                <span>{user.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-neutral-500">
                <Phone className="w-4 h-4 text-neutral-300" />
                <span>{user.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-neutral-500">
                <MapPin className="w-4 h-4 text-neutral-300" />
                <span>{user.city}</span>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid md:grid-cols-2 gap-4">
            <Link
              href="/profile/favorites"
              className="bg-white rounded-2xl border border-neutral-200 p-5 hover:border-brand-200 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-red-50 rounded-xl flex items-center justify-center group-hover:bg-red-100 transition-colors">
                  <Heart className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">Mes Favoris</h3>
                  <p className="text-xs text-neutral-400">Annonces sauvegardées</p>
                </div>
              </div>
            </Link>

            <Link
              href="/profile/exchanges"
              className="bg-white rounded-2xl border border-neutral-200 p-5 hover:border-brand-200 transition-all group"
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 bg-orange-50 rounded-xl flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                  <ShoppingBag className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-sm">Mes Demandes</h3>
                  <p className="text-xs text-neutral-400">Achats et échanges</p>
                </div>
              </div>
            </Link>
          </div>

          {/* Become Seller CTA */}
          {user.role === "CLIENT" && (
            <div className="bg-brand-800 rounded-2xl p-8 text-white">
              <h3 className="text-xl font-bold mb-2">Devenez vendeur partenaire</h3>
              <p className="text-brand-200 text-sm mb-6">
                Rejoignez notre réseau de vendeurs vérifiés et bénéficiez d'une visibilité maximale
              </p>
              <Link
                href="/seller/apply"
                className="inline-block px-6 py-2.5 bg-white text-brand-800 rounded-xl text-sm font-semibold hover:bg-brand-50 transition-colors"
              >
                Postuler maintenant
              </Link>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}
