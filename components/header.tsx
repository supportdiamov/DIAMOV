"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Menu, X, User, ChevronRight } from "lucide-react"
import { isAuthenticated, getCurrentUser } from "@/lib/auth"

export function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser>>(null)

  useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(isAuthenticated())
      setCurrentUser(getCurrentUser())
    }
    checkAuth()
    window.addEventListener("storage", checkAuth)
    window.addEventListener("auth-change", checkAuth)
    return () => {
      window.removeEventListener("storage", checkAuth)
      window.removeEventListener("auth-change", checkAuth)
    }
  }, [])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const handleUserClick = (e: React.MouseEvent) => {
    e.preventDefault()
    if (isLoggedIn && currentUser) {
      if (currentUser.role === "ADMIN") router.push("/admin")
      else if (currentUser.role === "SELLER") router.push("/seller/dashboard")
      else router.push("/profile")
    } else {
      router.push("/auth/login")
    }
  }

  const navLinks = [
    { href: "/", label: "Accueil" },
    { href: "/boutique", label: "Boutique" },
    { href: "/blog", label: "Blog" },
    { href: "/a-propos", label: "À propos" },
    { href: "/#comment-ca-marche", label: "Comment ça marche", isAnchor: true },
  ]

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/"
    return pathname.startsWith(href)
  }

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled ? "bg-white/95 backdrop-blur-md shadow-sm" : "bg-white"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-18">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <img src="/logo-diamov.png" alt="DIAMOV" className="h-12 w-auto" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = !link.isAnchor && isActive(link.href)
              const Tag = link.isAnchor ? "a" : Link
              return (
                <Tag
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "text-brand-800 bg-brand-50"
                      : "text-neutral-500 hover:text-brand-800 hover:bg-brand-50/50"
                  }`}
                >
                  {link.label}
                </Tag>
              )
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/echanger"
              className="hidden lg:flex items-center gap-1.5 px-5 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-all hover:shadow-lg hover:shadow-brand-800/20"
            >
              Demander un échange
              <ChevronRight className="w-4 h-4" />
            </Link>

            <button
              onClick={handleUserClick}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
                isLoggedIn
                  ? "bg-orange-500 text-white hover:bg-orange-600"
                  : "bg-brand-50 text-brand-800 hover:bg-brand-100"
              }`}
              title={isLoggedIn && currentUser ? currentUser.name : "Se connecter"}
            >
              {isLoggedIn && currentUser ? (
                <>
                  <span className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-sm font-bold">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden sm:block text-sm font-medium max-w-[100px] truncate">{currentUser.name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <User className="w-5 h-5" />
                  <span className="hidden sm:block text-sm font-medium">Se connecter</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden w-10 h-10 flex items-center justify-center hover:bg-neutral-100 rounded-xl transition-colors"
            >
              {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`lg:hidden overflow-hidden transition-all duration-300 ${
          showMobileMenu ? "max-h-96 border-t border-neutral-200" : "max-h-0"
        }`}
      >
        <nav className="px-4 py-4 space-y-1 bg-white">
          {navLinks.map((link) => {
            const active = !link.isAnchor && isActive(link.href)
            const Tag = link.isAnchor ? "a" : Link
            return (
              <Tag
                key={link.href}
                href={link.href}
                onClick={() => setShowMobileMenu(false)}
                className={`block py-3 px-4 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "text-brand-800 bg-brand-50"
                    : "text-neutral-500 hover:bg-brand-50/50 hover:text-brand-800"
                }`}
              >
                {link.label}
              </Tag>
            )
          })}
          <Link
            href="/echanger"
            onClick={() => setShowMobileMenu(false)}
            className="block w-full py-3 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-colors text-center mt-3"
          >
            Demander un échange
          </Link>
        </nav>
      </div>
    </header>
  )
}
