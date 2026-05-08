"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { usePathname, useSearchParams, useRouter } from "next/navigation"
import { Menu, LogOut, ExternalLink, Home, ShoppingBag, RefreshCw, FileText, Info, type LucideIcon } from "lucide-react"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

export interface DashboardNavItem {
  /** Identifiant unique = valeur du query param `tab` */
  id: string
  label: string
  icon: LucideIcon
  /** Badge optionnel (compteur). Affiché à droite. */
  badge?: number | string | null
  /** Couleur du badge (par défaut neutre). Utiliser avec parcimonie. */
  badgeTone?: "default" | "danger" | "success" | "warning"
}

/** Lien vers une URL externe au dashboard (ex: pages publiques). */
interface PublicLink {
  href: string
  label: string
  icon: LucideIcon
}

const PUBLIC_LINKS: PublicLink[] = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/boutique", label: "Boutique", icon: ShoppingBag },
  { href: "/echanger", label: "Échanger", icon: RefreshCw },
  { href: "/blog", label: "Blog", icon: FileText },
  { href: "/a-propos", label: "À propos", icon: Info },
]

/** Liens internes (profil, boutique…) sous la nav principale. */
export interface DashboardAccountLink {
  href: string
  label: string
  icon: LucideIcon
}

export interface DashboardLayoutProps {
  /** Texte de marque (accessibilité + secours si le logo ne charge pas). */
  brand: string
  /** Logo affiché à la place du nom (fichier dans `/public`, ex. `/logo-diamov.png`). */
  logoSrc?: string
  /** Sous-titre optionnel sous le brand (ex: "Administration"). */
  subtitle?: string
  /** Items de navigation. */
  items: DashboardNavItem[]
  /**
   * Item actuellement actif. Le composant ne lit pas l'URL lui-même —
   * la page parent passe la valeur à afficher (en général lue via
   * `useSearchParams().get('tab')`).
   */
  activeId: string
  /**
   * Param d'URL utilisé (par défaut "tab"). Permet d'avoir plusieurs
   * dashboards sur la même app sans collision si besoin.
   */
  paramName?: string
  /** Optionnel : handler de déconnexion. Si fourni, un bouton est ajouté en bas de sidebar. */
  onLogout?: () => void
  /** Contenu principal (rendu de l'onglet actif). */
  children: ReactNode
  /**
   * Bandeau optionnel rendu au-dessus de la zone de contenu (ex: stats cards).
   * Reste visible quel que soit l'onglet.
   */
  topBanner?: ReactNode
  /** Liens compte (ex. profil, page boutique vendeur) — au-dessus de « Site public ». */
  accountLinks?: DashboardAccountLink[]
}

/**
 * Layout dashboard réutilisable :
 * - Desktop : sidebar fixe à gauche.
 * - Mobile : header sticky avec bouton menu qui ouvre un Sheet (drawer).
 *
 * La navigation utilise `<Link href="?tab=...">` pour rester sur le même
 * pathname et juste changer le query param. Cela donne :
 *   - Refresh préservé (l'onglet ne saute pas au premier).
 *   - Retour arrière du navigateur fonctionnel.
 *   - Liens partageables.
 *
 * La page parent fait :
 *   const sp = useSearchParams()
 *   const activeId = sp.get('tab') ?? 'first-id'
 */
export function DashboardLayout({
  brand,
  logoSrc = "/logo-diamov.png",
  subtitle,
  items,
  activeId,
  paramName = "tab",
  onLogout,
  children,
  topBanner,
  accountLinks = [],
}: DashboardLayoutProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  /** Construit le href en préservant les autres query params éventuels. */
  const buildHref = (id: string) => {
    const params = new URLSearchParams(searchParams?.toString() ?? "")
    params.set(paramName, id)
    return `${pathname}?${params.toString()}`
  }

  const handleNavClick = (id: string) => {
    const url = buildHref(id)
    router.push(url)
    setMobileOpen(false)
  }

  const activeItem = items.find((i) => i.id === activeId) ?? items[0]

  return (
    <div className="min-h-screen bg-neutral-100">
      <div className="flex">
        {/* Sidebar desktop (≥ lg) */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 h-screen border-r border-neutral-200 bg-white sticky top-0">
          <div className="px-6 py-6 border-b border-neutral-100">
            <Link href="/" className="block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoSrc}
                alt={brand}
                className="h-9 w-auto max-w-[160px] object-contain object-left"
              />
              {subtitle && <div className="text-xs text-neutral-400 mt-2">{subtitle}</div>}
            </Link>
          </div>

          <nav className="flex-1 overflow-y-auto p-3">
            <ul className="space-y-1">
              {items.map((item) => (
                <li key={item.id}>
                  <NavLink
                    item={item}
                    isActive={item.id === activeId}
                    href={buildHref(item.id)}
                  />
                </li>
              ))}
            </ul>

            {accountLinks.length > 0 && (
              <div className="mt-6 pt-4 border-t border-neutral-100">
                <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
                  Mon compte
                </div>
                <ul className="space-y-1">
                  {accountLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        prefetch={false}
                        className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-gray-900 transition-colors"
                      >
                        <link.icon className="w-4 h-4 shrink-0 text-neutral-400 group-hover:text-gray-700" />
                        <span className="flex-1 truncate">{link.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-neutral-100">
              <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
                Site public
              </div>
              <ul className="space-y-1">
                {PUBLIC_LINKS.map((link) => (
                  <li key={link.href}>
                    <PublicNavLink link={link} />
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          {onLogout && (
            <div className="p-3 border-t border-neutral-100">
              <button
                onClick={onLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-gray-900 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Déconnexion
              </button>
            </div>
          )}
        </aside>

        {/* Mobile : sheet drawer */}
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="w-72 p-0 gap-0">
            <SheetHeader className="px-6 py-5 border-b border-neutral-100 text-left shrink-0">
              <SheetTitle className="sr-only">{brand}</SheetTitle>
              <Link href="/" className="inline-block" onClick={() => setMobileOpen(false)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoSrc}
                  alt={brand}
                  className="h-9 w-auto max-w-[200px] object-contain object-left"
                />
              </Link>
              {subtitle && (
                <span className="text-xs text-neutral-400 mt-2 block">{subtitle}</span>
              )}
            </SheetHeader>
            <nav className="flex-1 overflow-y-auto p-3">
              <ul className="space-y-1">
                {items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={cn(
                        "w-full text-left",
                      )}
                    >
                      <NavLinkContent item={item} isActive={item.id === activeId} />
                    </button>
                  </li>
                ))}
              </ul>

              {accountLinks.length > 0 && (
                <div className="mt-6 pt-4 border-t border-neutral-100">
                  <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
                    Mon compte
                  </div>
                  <ul className="space-y-1">
                    {accountLinks.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          prefetch={false}
                          onClick={() => setMobileOpen(false)}
                          className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-gray-900 transition-colors"
                        >
                          <link.icon className="w-4 h-4 shrink-0 text-neutral-400 group-hover:text-gray-700" />
                          <span className="flex-1 truncate">{link.label}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-neutral-100">
                <div className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-wider text-neutral-300">
                  Site public
                </div>
                <ul className="space-y-1">
                  {PUBLIC_LINKS.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={() => setMobileOpen(false)}
                        className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-gray-900 transition-colors"
                      >
                        <link.icon className="w-4 h-4 shrink-0 text-neutral-400 group-hover:text-gray-700" />
                        <span className="flex-1 truncate">{link.label}</span>
                        <ExternalLink className="w-3.5 h-3.5 text-neutral-300 group-hover:text-neutral-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {onLogout && (
                <div className="pt-3 mt-3 border-t border-neutral-100">
                  <button
                    onClick={() => {
                      setMobileOpen(false)
                      onLogout()
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-gray-900 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    Déconnexion
                  </button>
                </div>
              )}
            </nav>
          </SheetContent>
        </Sheet>

        {/* Zone de contenu principal */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Header mobile (sticky) avec bouton menu */}
          <header className="lg:hidden sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-neutral-200">
            <div className="flex items-center gap-2 px-4 py-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Ouvrir le menu"
                className="p-2 -ml-2 rounded-lg hover:bg-neutral-100 transition-colors"
              >
                <Menu className="w-5 h-5 text-gray-900" />
              </button>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logoSrc}
                alt=""
                aria-hidden
                className="h-7 w-auto shrink-0 object-contain"
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-gray-900 truncate">
                  {activeItem?.label ?? brand}
                </div>
                {subtitle && (
                  <div className="text-[11px] text-neutral-400 truncate">{subtitle}</div>
                )}
              </div>
              <Link
                href="/"
                aria-label="Voir le site public"
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-50 text-brand-800 hover:bg-brand-100 transition-colors text-xs font-semibold"
              >
                <Home className="w-3.5 h-3.5" />
                Site
              </Link>
            </div>
          </header>

          <main className="flex-1 px-4 lg:px-8 py-6 lg:py-8 max-w-7xl w-full mx-auto overflow-x-hidden">
            {topBanner && <div className="mb-6 lg:mb-8">{topBanner}</div>}
            {children}
          </main>
        </div>
      </div>
    </div>
  )
}

interface NavLinkProps {
  item: DashboardNavItem
  isActive: boolean
  href: string
}

function NavLink({ item, isActive, href }: NavLinkProps) {
  return (
    <Link href={href} className="block" prefetch={false}>
      <NavLinkContent item={item} isActive={isActive} />
    </Link>
  )
}

function NavLinkContent({ item, isActive }: { item: DashboardNavItem; isActive: boolean }) {
  const Icon = item.icon
  const showBadge =
    item.badge !== undefined && item.badge !== null && item.badge !== 0 && item.badge !== ""

  const badgeToneCls =
    item.badgeTone === "danger"
      ? "bg-red-50 text-red-600"
      : item.badgeTone === "success"
        ? "bg-green-50 text-green-600"
        : item.badgeTone === "warning"
          ? "bg-orange-50 text-orange-600"
          : "bg-neutral-200 text-neutral-500"

  return (
    <div
      className={cn(
        "group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors border-l-2",
        isActive
          ? "bg-brand-50 text-brand-800 border-brand-800"
          : "text-neutral-500 border-transparent hover:bg-neutral-100 hover:text-gray-900",
      )}
    >
      <Icon className={cn("w-4 h-4 shrink-0", isActive ? "text-brand-800" : "text-neutral-400 group-hover:text-gray-700")} />
      <span className="flex-1 truncate">{item.label}</span>
      {showBadge && (
        <span
          className={cn(
            "text-[11px] font-bold px-1.5 py-0.5 rounded-md min-w-[20px] text-center",
            isActive ? "bg-brand-800 text-white" : badgeToneCls,
          )}
        >
          {item.badge}
        </span>
      )}
    </div>
  )
}

function PublicNavLink({ link }: { link: PublicLink }) {
  const Icon = link.icon
  return (
    <Link
      href={link.href}
      prefetch={false}
      className="group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-gray-900 transition-colors"
    >
      <Icon className="w-4 h-4 shrink-0 text-neutral-400 group-hover:text-gray-700" />
      <span className="flex-1 truncate">{link.label}</span>
      <ExternalLink className="w-3.5 h-3.5 text-neutral-300 group-hover:text-neutral-400" />
    </Link>
  )
}
