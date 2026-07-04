"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { DashboardLayout, type DashboardNavItem } from "@/components/dashboard-layout"
import { Users, Package, MessageSquare, AlertCircle, Check, X, Eye, Store, MapPin, Phone, ShieldCheck, Ban, RotateCcw, Trash2, Zap, Flag, Image, RefreshCw, Mail, FileText, Plus, Pencil, Upload, Loader2, ShoppingBag, CheckCircle2, UserCircle } from "lucide-react"
import Link from "next/link"
import { formatPrice, formatDate } from "@/lib/utils"
import { logout, getCurrentUser } from "@/lib/auth"
import { uploadFileToCloudinary, UploadError } from "@/lib/upload-client"
import type { Listing, Lead, SellerApplication } from "@/lib/types"

interface Seller {
  id: string
  shopName: string
  city: string
  whatsapp: string
  logo?: string | null
  verified: boolean
  suspended: boolean
  rating: number
  createdAt: string
  _count?: { listings: number }
}

interface Report {
  id: string
  sellerId: string
  reporterName: string
  reporterPhone: string
  reporterEmail?: string
  reason: string
  description?: string
  status: "PENDING" | "REVIEWED" | "DISMISSED"
  adminNote?: string
  createdAt: string
  seller?: Seller
}

interface User {
  id: string
  name: string
  email: string
  phone: string
  city: string
  role: "ADMIN" | "SELLER" | "CLIENT"
  createdAt: string
  seller?: {
    id: string
    shopName: string
    verified: boolean
    suspended: boolean
  }
}

interface BlogPost {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  coverImage?: string
  published: boolean
  createdAt: string
}

type AdminTab = "applications" | "sellers" | "users" | "listings" | "leads" | "reports" | "blog"
const ADMIN_TABS: AdminTab[] = ["applications", "sellers", "users", "listings", "leads", "reports", "blog"]

export default function AdminDashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const tabParam = searchParams.get("tab") as AdminTab | null
  const activeTab: AdminTab = tabParam && ADMIN_TABS.includes(tabParam) ? tabParam : "applications"
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser>>(null)
  const [allListings, setAllListings] = useState<Listing[]>([])
  const [allLeads, setAllLeads] = useState<Lead[]>([])
  const [applications, setApplications] = useState<SellerApplication[]>([])
  const [sellers, setSellers] = useState<Seller[]>([])
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([])
  const [showPhotosModal, setShowPhotosModal] = useState<{ title: string; photos: string[] } | null>(null)
  const [showCniModal, setShowCniModal] = useState<SellerApplication | null>(null)
  
  // Blog form state
  const [showBlogForm, setShowBlogForm] = useState(false)
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null)
  const [blogTitle, setBlogTitle] = useState("")
  const [blogExcerpt, setBlogExcerpt] = useState("")
  const [blogContent, setBlogContent] = useState("")
  const [blogCoverImage, setBlogCoverImage] = useState("")
  const [blogPublished, setBlogPublished] = useState(false)
  const [savingBlog, setSavingBlog] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const [coverError, setCoverError] = useState<string | null>(null)

  const fetchData = () => {
    fetch("/api/listings?allStatuses=true").then(r => r.json()).then(d => setAllListings(d.listings || [])).catch(console.error)
    fetch("/api/leads").then(r => r.json()).then(d => setAllLeads(d.leads || [])).catch(console.error)
    fetch("/api/reports").then(r => r.json()).then(d => setReports(d.reports || [])).catch(console.error)
    fetch("/api/seller-applications?status=PENDING_REVIEW").then(r => r.json()).then(d => setApplications(d.applications || [])).catch(console.error)
    fetch("/api/sellers").then(r => r.json()).then(d => setSellers(d.sellers || [])).catch(console.error)
    fetch("/api/users").then(r => r.json()).then(d => setAllUsers(d.users || [])).catch(console.error)
    fetch("/api/blog?all=true").then(r => r.json()).then(d => setBlogPosts(d.posts || [])).catch(console.error)
  }

  useEffect(() => {
    const user = getCurrentUser()
    if (!user || user.role !== "ADMIN") {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
    fetchData()
  }, [router])

  const handleLogout = () => {
    logout()
    window.dispatchEvent(new Event("auth-change"))
    router.push("/")
  }

  const handleApproveApplication = async (appId: string) => {
    if (!confirm("Approuver cette candidature vendeur ?")) return
    try {
      await fetch(`/api/seller-applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APPROVED" }),
      })
      setApplications((prev) => prev.filter((a) => a.id !== appId))
      fetchData()
    } catch { alert("Erreur") }
  }

  const handleRejectApplication = async (appId: string) => {
    const reason = prompt("Raison du rejet (optionnel) :")
    if (reason === null) return
    try {
      await fetch(`/api/seller-applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "REJECTED", reason }),
      })
      setApplications((prev) => prev.filter((a) => a.id !== appId))
    } catch { alert("Erreur") }
  }

  const handleSuspendListing = async (listingId: string) => {
    if (!confirm("Suspendre cette annonce ?")) return
    try {
      await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "SUSPENDED" }),
      })
      setAllListings((prev) => prev.map((l) => l.id === listingId ? { ...l, status: "SUSPENDED" as any } : l))
    } catch { alert("Erreur") }
  }

  const handleRestoreListing = async (listingId: string) => {
    try {
      await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "PUBLISHED" }),
      })
      setAllListings((prev) => prev.map((l) => l.id === listingId ? { ...l, status: "PUBLISHED" as any } : l))
    } catch { alert("Erreur") }
  }

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm("Supprimer définitivement cette annonce ?")) return
    try {
      await fetch(`/api/listings/${listingId}`, { method: "DELETE" })
      setAllListings((prev) => prev.filter((l) => l.id !== listingId))
    } catch { alert("Erreur") }
  }

  const handleBoostListing = async (listingId: string) => {
    const days = prompt("Durée du boost en jours (7, 14, 30) :", "7")
    if (!days) return
    const daysNum = parseInt(days)
    if (![7, 14, 30].includes(daysNum)) {
      alert("Durée invalide. Choisissez 7, 14 ou 30 jours.")
      return
    }
    
    const featuredUntil = new Date()
    featuredUntil.setDate(featuredUntil.getDate() + daysNum)
    
    try {
      await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featuredUntil: featuredUntil.toISOString() }),
      })
      setAllListings((prev) => prev.map((l) => 
        l.id === listingId ? { ...l, featuredUntil: featuredUntil } : l
      ))
      alert(`Annonce boostée pour ${daysNum} jours !`)
    } catch { alert("Erreur") }
  }

  const handleRemoveBoost = async (listingId: string) => {
    if (!confirm("Retirer le boost de cette annonce ?")) return
    try {
      await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ featuredUntil: null }),
      })
      setAllListings((prev) => prev.map((l) => 
        l.id === listingId ? { ...l, featuredUntil: null } : l
      ))
    } catch { alert("Erreur") }
  }

  const handleViewListing = (listingId: string) => {
    const listing = allListings.find((l) => l.id === listingId)
    // Pour les annonces non publiées (vendu / suspendu / brouillon), on ouvre la fiche en mode
    // « aperçu administrateur » : le visiteur lambda voit lui une page « Annonce indisponible ».
    const path =
      listing && listing.status !== "PUBLISHED"
        ? `/product/${listingId}?preview=1`
        : `/product/${listingId}`
    router.push(path)
  }

  const isListingBoosted = (listing: Listing) => {
    return listing.featuredUntil && new Date(listing.featuredUntil) > new Date()
  }

  // Seller management
  const handleSuspendSeller = async (sellerId: string) => {
    if (!confirm("Suspendre ce vendeur ? Toutes ses annonces seront également suspendues.")) return
    try {
      await fetch(`/api/sellers/${sellerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suspended: true }),
      })
      setSellers((prev) => prev.map((s) => s.id === sellerId ? { ...s, suspended: true } : s))
      fetchData()
    } catch { alert("Erreur") }
  }

  const handleReactivateSeller = async (sellerId: string) => {
    try {
      await fetch(`/api/sellers/${sellerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ suspended: false }),
      })
      setSellers((prev) => prev.map((s) => s.id === sellerId ? { ...s, suspended: false } : s))
    } catch { alert("Erreur") }
  }

  const handleToggleVerified = async (sellerId: string, currentVerified: boolean) => {
    try {
      await fetch(`/api/sellers/${sellerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ verified: !currentVerified }),
      })
      setSellers((prev) => prev.map((s) => s.id === sellerId ? { ...s, verified: !currentVerified } : s))
    } catch { alert("Erreur") }
  }

  const handleDeleteSeller = async (sellerId: string) => {
    if (!confirm("Supprimer définitivement ce vendeur et toutes ses annonces ?")) return
    try {
      await fetch(`/api/sellers/${sellerId}`, { method: "DELETE" })
      setSellers((prev) => prev.filter((s) => s.id !== sellerId))
      fetchData()
    } catch { alert("Erreur") }
  }

  // Report management
  const handleReviewReport = async (reportId: string, status: "REVIEWED" | "DISMISSED") => {
    const adminNote = status === "REVIEWED" 
      ? prompt("Note admin (action prise) :") 
      : prompt("Raison du rejet :")
    if (adminNote === null) return
    
    try {
      await fetch(`/api/reports/${reportId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNote }),
      })
      setReports((prev) => prev.map((r) => r.id === reportId ? { ...r, status, adminNote } : r))
    } catch { alert("Erreur") }
  }

  const pendingReportsCount = reports.filter((r) => r.status === "PENDING").length

  const generalExchangeLeads = allLeads.filter(l => l.type === "EXCHANGE" && !l.sellerId)

  // Blog management
  const resetBlogForm = () => {
    setEditingPost(null)
    setBlogTitle("")
    setBlogExcerpt("")
    setBlogContent("")
    setBlogCoverImage("")
    setBlogPublished(false)
    setShowBlogForm(false)
    setCoverError(null)
    setUploadingCover(false)
  }

  const handleEditBlogPost = (post: BlogPost) => {
    setEditingPost(post)
    setBlogTitle(post.title)
    setBlogExcerpt(post.excerpt)
    setBlogContent(post.content)
    setBlogCoverImage(post.coverImage || "")
    setBlogPublished(post.published)
    setShowBlogForm(true)
  }

  const handleSaveBlogPost = async () => {
    if (!blogTitle || !blogExcerpt || !blogContent) {
      alert("Veuillez remplir tous les champs obligatoires")
      return
    }
    setSavingBlog(true)
    try {
      if (editingPost) {
        await fetch(`/api/blog/${editingPost.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: blogTitle,
            excerpt: blogExcerpt,
            content: blogContent,
            coverImage: blogCoverImage || null,
            published: blogPublished,
          }),
        })
      } else {
        await fetch("/api/blog", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: blogTitle,
            excerpt: blogExcerpt,
            content: blogContent,
            coverImage: blogCoverImage || null,
            published: blogPublished,
          }),
        })
      }
      resetBlogForm()
      fetchData()
    } catch { alert("Erreur lors de la sauvegarde") }
    setSavingBlog(false)
  }

  const handleDeleteBlogPost = async (postId: string) => {
    if (!confirm("Supprimer cet article ?")) return
    try {
      await fetch(`/api/blog/${postId}`, { method: "DELETE" })
      setBlogPosts((prev) => prev.filter((p) => p.id !== postId))
    } catch { alert("Erreur") }
  }

  const handleTogglePublish = async (post: BlogPost) => {
    try {
      await fetch(`/api/blog/${post.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ published: !post.published }),
      })
      setBlogPosts((prev) => prev.map((p) => p.id === post.id ? { ...p, published: !p.published } : p))
    } catch { alert("Erreur") }
  }
  
  const navItems: DashboardNavItem[] = [
    { id: "applications", label: "Candidatures", icon: AlertCircle, badge: applications.length, badgeTone: "warning" },
    { id: "sellers", label: "Vendeurs", icon: Store, badge: sellers.length },
    { id: "users", label: "Utilisateurs", icon: Users, badge: allUsers.length },
    { id: "listings", label: "Annonces", icon: Package, badge: allListings.length },
    { id: "leads", label: "Leads", icon: MessageSquare, badge: allLeads.length },
    { id: "reports", label: "Signalements", icon: Flag, badge: pendingReportsCount, badgeTone: "danger" },
    { id: "blog", label: "Blog", icon: FileText, badge: blogPosts.length },
  ]

  const statusLabel = (s: string) => {
    if (s === "PUBLISHED") return { text: "Publié", cls: "bg-green-50 text-green-700" }
    if (s === "SUSPENDED") return { text: "Suspendu", cls: "bg-red-50 text-red-600" }
    if (s === "SOLD") return { text: "Vendu", cls: "bg-brand-50 text-brand-800" }
    return { text: s, cls: "bg-neutral-100 text-neutral-500" }
  }

  const publishedCount = allListings.filter((l) => l.status === "PUBLISHED").length
  const suspendedCount = allListings.filter((l) => l.status === "SUSPENDED").length
  const draftListingsCount = allListings.filter((l) => l.status === "DRAFT").length
  const soldListingsCount = allListings.filter((l) => l.status === "SOLD").length
  const leadBuyCount = allLeads.filter((l) => l.type === "BUY").length
  const leadExchangeCount = allLeads.filter((l) => l.type === "EXCHANGE").length
  const newLeadsCount = allLeads.filter((l) => l.status === "NEW").length
  const blogPublishedCount = blogPosts.filter((p) => p.published).length

  return (
    <DashboardLayout
      brand="DIAMOV"
      subtitle="Administration"
      accountLinks={[{ href: "/profile/edit", label: "Mon profil", icon: UserCircle }]}
      items={navItems}
      activeId={activeTab}
      onLogout={handleLogout}
      topBanner={
        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Tableau de bord</h2>
            <p className="text-xs text-neutral-400 mt-0.5">Chiffres clés de la plateforme</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 lg:gap-4">
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-50 rounded-xl flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-brand-800" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{sellers.length}</div>
                  <div className="text-[11px] text-neutral-400">Vendeurs</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-neutral-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{allUsers.length}</div>
                  <div className="text-[11px] text-neutral-400">Utilisateurs</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">
                    {publishedCount}
                    <span className="text-xs text-neutral-300 ml-1">/{allListings.length}</span>
                  </div>
                  <div className="text-[11px] text-neutral-400">Annonces publiées</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-neutral-500" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{draftListingsCount}</div>
                  <div className="text-[11px] text-neutral-400">Brouillons</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center shrink-0">
                  <Package className="w-5 h-5 text-emerald-700" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{soldListingsCount}</div>
                  <div className="text-[11px] text-neutral-400">Vendues</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
                  <MessageSquare className="w-5 h-5 text-orange-500" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{allLeads.length}</div>
                  <div className="text-[11px] text-neutral-400">
                    Leads · <span className="text-orange-600 font-semibold">{newLeadsCount} nouveaux</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-sky-50 rounded-xl flex items-center justify-center shrink-0">
                  <RefreshCw className="w-5 h-5 text-sky-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{leadExchangeCount}</div>
                  <div className="text-[11px] text-neutral-400">Demandes échange</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-violet-50 rounded-xl flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5 text-violet-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{leadBuyCount}</div>
                  <div className="text-[11px] text-neutral-400">Demandes achat</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gold-50 rounded-xl flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5 text-gold-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{applications.length}</div>
                  <div className="text-[11px] text-neutral-400">Candidatures</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center shrink-0">
                  <Flag className="w-5 h-5 text-red-500" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{pendingReportsCount}</div>
                  <div className="text-[11px] text-neutral-400">Signalements</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neutral-100 rounded-xl flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-neutral-600" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">
                    {blogPublishedCount}
                    <span className="text-xs text-neutral-300 ml-1">/{blogPosts.length}</span>
                  </div>
                  <div className="text-[11px] text-neutral-400">Articles blog</div>
                </div>
              </div>
            </div>
            <div className="bg-white rounded-2xl border border-neutral-200 p-4 lg:p-5 lg:col-span-1">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
                  <Ban className="w-5 h-5 text-amber-700" />
                </div>
                <div className="min-w-0">
                  <div className="text-xl font-bold text-gray-900">{suspendedCount}</div>
                  <div className="text-[11px] text-neutral-400">Annonces suspendues</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      }
    >
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden">
        <div className="p-4 lg:p-6">
          {/* Applications Tab */}
            {activeTab === "applications" && (
              <div>
                {applications.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <ShieldCheck className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucune candidature en attente</p>
                    <p className="text-neutral-400 text-sm">Les nouvelles demandes apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {applications.map((app) => (
                      <div key={app.id} className="border border-neutral-200 rounded-xl p-5 hover:border-brand-200 transition-all">
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-4">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className="w-11 h-11 rounded-xl overflow-hidden shrink-0 bg-brand-800 flex items-center justify-center text-white font-bold text-sm">
                              {app.shopLogo ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={app.shopLogo} alt={app.shopName} className="w-full h-full object-cover" />
                              ) : (
                                <span>{app.shopName.charAt(0)}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-semibold text-gray-900 break-words">{app.shopName}</h3>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-neutral-400">
                                <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" />{app.city}</span>
                                <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 shrink-0" />{app.whatsapp}</span>
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-neutral-300 sm:shrink-0">{formatDate(app.createdAt)}</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(app.cniPhoto || app.cniPhotoVerso || app.ownerName || app.cniNumber) ? (
                            <button
                              onClick={() => setShowCniModal(app)}
                              className="px-4 py-2 bg-brand-50 text-brand-800 rounded-xl text-xs font-medium hover:bg-brand-100 transition-colors flex items-center gap-1.5"
                            >
                              <ShieldCheck className="w-3.5 h-3.5" />
                              Voir CNI
                            </button>
                          ) : (
                            <span className="px-3 py-2 bg-amber-50 text-amber-700 rounded-xl text-[11px] font-semibold flex items-center gap-1.5 border border-amber-200">
                              <AlertCircle className="w-3.5 h-3.5" />
                              CNI manquante
                            </span>
                          )}
                          {(() => {
                            const boutiquePhotos = app.shopPhotos?.length ? app.shopPhotos : app.proofPhotos
                            return boutiquePhotos && boutiquePhotos.length > 0 ? (
                              <button
                                onClick={() => setShowPhotosModal({ title: `Boutique — ${app.shopName}`, photos: boutiquePhotos })}
                                className="px-4 py-2 bg-neutral-100 text-gray-700 rounded-xl text-xs font-medium hover:bg-neutral-200 transition-colors flex items-center gap-1.5"
                              >
                                <Image className="w-3.5 h-3.5" />
                                Voir boutique ({boutiquePhotos.length})
                              </button>
                            ) : null
                          })()}
                          <button
                            onClick={() => handleApproveApplication(app.id)}
                            className="px-4 py-2 bg-green-500 text-white rounded-xl text-xs font-semibold hover:bg-green-600 transition-all flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Approuver
                          </button>
                          <button
                            onClick={() => handleRejectApplication(app.id)}
                            className="px-4 py-2 bg-red-50 text-red-500 rounded-xl text-xs font-medium hover:bg-red-100 transition-colors flex items-center gap-1.5"
                          >
                            <X className="w-3.5 h-3.5" />
                            Rejeter
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sellers Tab */}
            {activeTab === "sellers" && (
              <div>
                {sellers.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Store className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucun vendeur</p>
                    <p className="text-neutral-400 text-sm">Les vendeurs actifs apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sellers.map((seller) => (
                      <div key={seller.id} className={`border rounded-xl p-4 transition-all ${
                        seller.suspended ? "border-red-200 bg-red-50/30" : "border-neutral-200 hover:border-brand-200"
                      }`}>
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            <div className={`w-10 h-10 rounded-xl overflow-hidden shrink-0 flex items-center justify-center text-white font-bold text-sm ${
                              seller.suspended ? "bg-red-400" : "bg-brand-800"
                            }`}>
                              {seller.logo ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={seller.logo} alt={seller.shopName} className="w-full h-full object-cover" />
                              ) : (
                                <span>{seller.shopName.charAt(0)}</span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <h3 className="font-semibold text-gray-900 text-sm">{seller.shopName}</h3>
                                {seller.suspended && (
                                  <span className="px-2 py-0.5 bg-red-100 text-red-600 text-[11px] font-semibold rounded-lg">Suspendu</span>
                                )}
                                {!seller.suspended && seller.verified && (
                                  <span className="px-2 py-0.5 bg-green-50 text-green-700 text-[11px] font-semibold rounded-lg">Vérifié</span>
                                )}
                                {!seller.suspended && !seller.verified && (
                                  <span className="px-2 py-0.5 bg-orange-50 text-orange-500 text-[11px] font-semibold rounded-lg">Non vérifié</span>
                                )}
                              </div>
                              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-neutral-400">
                                <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" />{seller.city}</span>
                                <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 shrink-0" />{seller.whatsapp}</span>
                                <span className="inline-flex items-center gap-1"><Package className="w-3 h-3 shrink-0" />{seller._count?.listings ?? 0} annonces</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap lg:justify-end lg:shrink-0">
                            <Link href={`/seller/${seller.id}`}
                              className="px-3 py-1.5 bg-neutral-100 text-neutral-500 rounded-lg text-xs font-medium hover:bg-neutral-200 flex items-center gap-1 transition-colors">
                              <Eye className="w-3 h-3" />
                              Profil
                            </Link>
                            <button onClick={() => handleToggleVerified(seller.id, seller.verified)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                                seller.verified 
                                  ? "bg-orange-50 text-orange-600 hover:bg-orange-100" 
                                  : "bg-green-50 text-green-600 hover:bg-green-100"
                              }`}>
                              <ShieldCheck className="w-3 h-3" />
                              {seller.verified ? "Retirer badge" : "Certifier"}
                            </button>
                            {!seller.suspended ? (
                              <button onClick={() => handleSuspendSeller(seller.id)}
                                className="px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-lg text-xs font-medium hover:bg-yellow-100 flex items-center gap-1 transition-colors">
                                <Ban className="w-3 h-3" />
                                Suspendre
                              </button>
                            ) : (
                              <button onClick={() => handleReactivateSeller(seller.id)}
                                className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-xs font-medium hover:bg-green-100 flex items-center gap-1 transition-colors">
                                <RotateCcw className="w-3 h-3" />
                                Réactiver
                              </button>
                            )}
                            <button onClick={() => handleDeleteSeller(seller.id)}
                              aria-label="Supprimer le vendeur"
                              className="px-3 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100 flex items-center gap-1 transition-colors">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Users Tab */}
            {activeTab === "users" && (
              <div>
                {allUsers.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Users className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucun utilisateur</p>
                    <p className="text-neutral-400 text-sm">Les utilisateurs apparaîtront ici</p>
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      <span className="px-3 py-1.5 bg-brand-50 text-brand-800 rounded-lg text-xs font-medium">
                        Total: {allUsers.length}
                      </span>
                      <span className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium">
                        Vendeurs: {allUsers.filter(u => u.role === "SELLER").length}
                      </span>
                      <span className="px-3 py-1.5 bg-orange-50 text-orange-500 rounded-lg text-xs font-medium">
                        Clients: {allUsers.filter(u => u.role === "CLIENT").length}
                      </span>
                      <span className="px-3 py-1.5 bg-purple-50 text-purple-600 rounded-lg text-xs font-medium">
                        Admins: {allUsers.filter(u => u.role === "ADMIN").length}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {allUsers.map((user) => (
                        <div key={user.id} className="border border-neutral-200 rounded-xl p-4 hover:border-brand-200 transition-all">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                            <div className="flex items-start gap-3 min-w-0">
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                                user.role === "ADMIN" ? "bg-purple-600" : user.role === "SELLER" ? "bg-brand-800" : "bg-neutral-400"
                              }`}>
                                {user.name?.charAt(0) || "?"}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <h3 className="font-semibold text-gray-900 text-sm">{user.name}</h3>
                                  <span className={`px-2 py-0.5 text-[11px] font-semibold rounded-lg ${
                                    user.role === "ADMIN" ? "bg-purple-50 text-purple-600" :
                                    user.role === "SELLER" ? "bg-green-50 text-green-700" :
                                    "bg-neutral-100 text-neutral-500"
                                  }`}>
                                    {user.role === "ADMIN" ? "Admin" : user.role === "SELLER" ? "Vendeur" : "Client"}
                                  </span>
                                  {user.seller?.shopName && (
                                    <span className="text-xs text-brand-600 truncate">({user.seller.shopName})</span>
                                  )}
                                </div>
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-xs text-neutral-400">
                                  <span className="inline-flex items-center gap-1 min-w-0"><Mail className="w-3 h-3 shrink-0" /><span className="truncate">{user.email}</span></span>
                                  <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 shrink-0" />{user.phone}</span>
                                  <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" />{user.city}</span>
                                </div>
                              </div>
                            </div>
                            <span className="text-xs text-neutral-300 sm:shrink-0 sm:ml-2">{formatDate(user.createdAt)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Listings Tab */}
            {activeTab === "listings" && (
              <div>
                {allListings.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Package className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucune annonce</p>
                    <p className="text-neutral-400 text-sm">Les annonces de la plateforme apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {allListings.map((listing) => {
                      const st = statusLabel(listing.status)
                      return (
                        <div key={listing.id} className={`border rounded-xl p-4 transition-all ${
                          listing.status === "SUSPENDED" ? "border-red-200 bg-red-50/30" : "border-neutral-200 hover:border-brand-200"
                        }`}>
                          <div className="flex gap-3 sm:gap-4">
                            <img
                              src={listing.photos[0] || "/placeholder.svg"}
                              alt={listing.title}
                              className="w-14 h-14 sm:w-16 sm:h-16 object-contain bg-neutral-100 rounded-xl shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-1">
                                <div className="min-w-0">
                                  <h3 className="font-semibold text-gray-900 text-sm truncate">{listing.title}</h3>
                                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-400 mt-0.5">
                                    <span className="inline-flex items-center gap-1 min-w-0"><Store className="w-3 h-3 shrink-0" /><span className="truncate">{listing.seller?.shopName}</span></span>
                                    <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3 shrink-0" />{listing.city}</span>
                                  </div>
                                </div>
                                <div className="sm:text-right sm:shrink-0">
                                  <div className="text-sm font-bold text-brand-800">{formatPrice(listing.priceCFA)} CFA</div>
                                  <div className="flex items-center gap-1.5 sm:justify-end mt-1 flex-wrap">
                                    {isListingBoosted(listing) && (
                                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-orange-500 text-white">
                                        <Zap className="w-3 h-3" /> Boosté
                                      </span>
                                    )}
                                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-lg ${st.cls}`}>
                                      {st.text}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-2 mt-3">
                                <button
                                  onClick={() => handleViewListing(listing.id)}
                                  title={listing.status === "PUBLISHED" ? "Voir l'annonce" : "Aperçu — annonce non publique"}
                                  className="px-3 py-1.5 bg-neutral-100 text-neutral-500 rounded-lg text-xs font-medium hover:bg-neutral-200 flex items-center gap-1 transition-colors"
                                >
                                  <Eye className="w-3 h-3" /> {listing.status === "PUBLISHED" ? "Voir" : "Aperçu"}
                                </button>
                                {listing.status === "PUBLISHED" && !isListingBoosted(listing) && (
                                  <button onClick={() => handleBoostListing(listing.id)}
                                    className="px-3 py-1.5 bg-orange-500 text-white rounded-lg text-xs font-medium hover:bg-orange-600 flex items-center gap-1 transition-colors">
                                    <Zap className="w-3 h-3" /> Booster
                                  </button>
                                )}
                                {isListingBoosted(listing) && (
                                  <button onClick={() => handleRemoveBoost(listing.id)}
                                    className="px-3 py-1.5 bg-orange-100 text-orange-600 rounded-lg text-xs font-medium hover:bg-orange-200 flex items-center gap-1 transition-colors">
                                    <Zap className="w-3 h-3 fill-current" /> Retirer boost
                                  </button>
                                )}
                                {listing.status === "PUBLISHED" && (
                                  <button onClick={() => handleSuspendListing(listing.id)}
                                    className="px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-lg text-xs font-medium hover:bg-yellow-100 flex items-center gap-1 transition-colors">
                                    <Ban className="w-3 h-3" /> Suspendre
                                  </button>
                                )}
                                {listing.status === "SUSPENDED" && (
                                  <button onClick={() => handleRestoreListing(listing.id)}
                                    className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-xs font-medium hover:bg-green-100 flex items-center gap-1 transition-colors">
                                    <RotateCcw className="w-3 h-3" /> Restaurer
                                  </button>
                                )}
                                <button onClick={() => handleDeleteListing(listing.id)}
                                  className="px-3 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100 flex items-center gap-1 transition-colors">
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Leads Tab */}
            {activeTab === "leads" && (
              <div>
                {/* Alerte pour les demandes générales d'échange */}
                {generalExchangeLeads.length > 0 && (
                  <div className="mb-4 p-4 bg-orange-50 border border-orange-200 rounded-xl">
                    <div className="flex items-center gap-2 text-orange-600 font-semibold text-sm mb-2">
                      <RefreshCw className="w-4 h-4" />
                      {generalExchangeLeads.length} demande(s) d'échange générale(s) à traiter
                    </div>
                    <p className="text-xs text-orange-500">
                      Ces demandes viennent du bouton "Demander un échange" du header et n'ont pas de vendeur assigné. 
                      Vous devez les transmettre aux vendeurs appropriés.
                    </p>
                  </div>
                )}
                
                {allLeads.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <MessageSquare className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucun lead</p>
                    <p className="text-neutral-400 text-sm">Les leads de la plateforme apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto -mx-6">
                    <table className="w-full min-w-[700px]">
                      <thead>
                        <tr className="border-b border-neutral-200">
                          <th className="px-6 py-3 text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Date</th>
                          <th className="px-4 py-3 text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Type</th>
                          <th className="px-4 py-3 text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Client</th>
                          <th className="px-4 py-3 text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Détails</th>
                          <th className="px-4 py-3 text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Vendeur</th>
                          <th className="px-4 py-3 text-left text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">Statut</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {allLeads.map((lead) => {
                          const isGeneralExchange = lead.type === "EXCHANGE" && !lead.sellerId
                          const exchangeDetails = lead.exchangeDetails as { currentModel?: string; currentCapacity?: string; desiredModel?: string; desiredCapacity?: string } | null
                          return (
                            <tr key={lead.id} className={`hover:bg-neutral-100/50 transition-colors ${isGeneralExchange ? "bg-orange-50/50" : ""}`}>
                              <td className="px-6 py-3 text-xs text-neutral-400">{formatDate(new Date(lead.createdAt))}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1.5">
                                  <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${
                                    lead.type === "BUY" ? "bg-brand-50 text-brand-800" : "bg-green-50 text-green-700"
                                  }`}>
                                    {lead.type === "BUY" ? "Achat" : "Échange"}
                                  </span>
                                  {isGeneralExchange && (
                                    <span className="px-2 py-0.5 bg-orange-100 text-orange-600 rounded-lg text-[10px] font-semibold">
                                      Général
                                    </span>
                                  )}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <div className="text-sm font-medium text-gray-900">{lead.clientName}</div>
                                <div className="text-xs text-neutral-400">{lead.clientPhone} • {lead.clientCity}</div>
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {lead.listing?.title ? (
                                  <span className="text-neutral-500">{lead.listing.title}</span>
                                ) : exchangeDetails ? (
                                  <div className="text-neutral-500">
                                    <div><span className="font-medium">A :</span> {exchangeDetails.currentModel} {exchangeDetails.currentCapacity}</div>
                                    <div><span className="font-medium">Veut :</span> {exchangeDetails.desiredModel} {exchangeDetails.desiredCapacity}</div>
                                  </div>
                                ) : (
                                  <span className="text-neutral-300">—</span>
                                )}
                              </td>
                              <td className="px-4 py-3 text-xs">
                                {lead.seller?.shopName ? (
                                  <span className="text-neutral-500">{lead.seller.shopName}</span>
                                ) : (
                                  <span className="text-orange-500 font-medium">À assigner</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${
                                  lead.status === "NEW" ? "bg-orange-100 text-orange-600" : "bg-neutral-100 text-neutral-400"
                                }`}>
                                  {lead.status === "NEW" ? "Nouveau" : "Répondu"}
                                </span>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Reports Tab */}
            {activeTab === "reports" && (
              <div>
                {reports.length === 0 ? (
                  <div className="text-center py-16">
                    <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Flag className="w-7 h-7 text-neutral-400" />
                    </div>
                    <p className="text-gray-900 font-semibold mb-2">Aucun signalement</p>
                    <p className="text-neutral-400 text-sm">Les signalements de vendeurs apparaîtront ici</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reports.map((report) => (
                      <div key={report.id} className={`border rounded-xl p-5 transition-all ${
                        report.status === "PENDING" ? "border-orange-200 bg-orange-50/30" : "border-neutral-200"
                      }`}>
                        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold ${
                                report.status === "PENDING" ? "bg-orange-100 text-orange-600" :
                                report.status === "REVIEWED" ? "bg-green-100 text-green-600" :
                                "bg-neutral-100 text-neutral-400"
                              }`}>
                                {report.status === "PENDING" ? "En attente" : report.status === "REVIEWED" ? "Traité" : "Rejeté"}
                              </span>
                            </div>
                            <h3 className="font-semibold text-gray-900 break-words">Signalement contre : {report.seller?.shopName}</h3>
                            <p className="text-sm text-red-600 font-medium mt-1 break-words">{report.reason}</p>
                            {report.description && (
                              <p className="text-xs text-neutral-500 mt-2 bg-neutral-100 rounded-lg px-3 py-2 break-words">{report.description}</p>
                            )}
                          </div>
                          <span className="text-xs text-neutral-300 sm:shrink-0">{formatDate(report.createdAt)}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400 mb-3">
                          <span>Par : {report.reporterName}</span>
                          <span className="inline-flex items-center gap-1"><Phone className="w-3 h-3 shrink-0" />{report.reporterPhone}</span>
                        </div>
                        {report.adminNote && (
                          <p className="text-xs text-neutral-500 mb-3 bg-brand-50 rounded-lg px-3 py-2 break-words">
                            <span className="font-semibold">Note admin :</span> {report.adminNote}
                          </p>
                        )}
                        {report.status === "PENDING" && (
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => handleReviewReport(report.id, "REVIEWED")}
                              className="px-4 py-2 bg-green-500 text-white rounded-xl text-xs font-semibold hover:bg-green-600 transition-all flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5" />
                              Traiter
                            </button>
                            <button onClick={() => handleReviewReport(report.id, "DISMISSED")}
                              className="px-4 py-2 bg-neutral-100 text-neutral-500 rounded-xl text-xs font-medium hover:bg-neutral-200 transition-colors flex items-center gap-1.5">
                              <X className="w-3.5 h-3.5" />
                              Rejeter
                            </button>
                            <Link href={`/seller/${report.sellerId}`}
                              className="px-4 py-2 bg-brand-50 text-brand-800 rounded-xl text-xs font-medium hover:bg-brand-100 transition-colors flex items-center gap-1.5">
                              <Eye className="w-3.5 h-3.5" />
                              Voir vendeur
                            </Link>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Blog Tab */}
            {activeTab === "blog" && (
              <div>
                {showBlogForm ? (
                  <div className="bg-white rounded-2xl border border-neutral-200 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-lg font-bold text-gray-900">
                        {editingPost ? "Modifier l'article" : "Nouvel article"}
                      </h2>
                      <button onClick={resetBlogForm} className="p-2 hover:bg-neutral-100 rounded-lg">
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                          Titre <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={blogTitle}
                          onChange={(e) => setBlogTitle(e.target.value)}
                          placeholder="Titre de l'article"
                          className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                          Image de couverture
                        </label>
                        {blogCoverImage ? (
                          <div className="relative inline-block">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={blogCoverImage}
                              alt="Couverture"
                              className="h-32 w-auto rounded-xl border border-neutral-200 object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setBlogCoverImage("")
                                setCoverError(null)
                              }}
                              className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border border-neutral-200 shadow-sm flex items-center justify-center hover:bg-red-50"
                              aria-label="Retirer la couverture"
                            >
                              <X className="w-4 h-4 text-red-500" />
                            </button>
                          </div>
                        ) : (
                          <label
                            className={`flex items-center justify-center gap-2 w-full px-4 py-6 bg-neutral-100 border-2 border-dashed border-neutral-200 rounded-xl text-sm cursor-pointer hover:bg-neutral-200/60 transition-colors ${uploadingCover ? "opacity-60 cursor-wait" : ""}`}
                          >
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              disabled={uploadingCover}
                              onChange={async (e) => {
                                const file = e.target.files?.[0]
                                e.target.value = ""
                                if (!file) return
                                setUploadingCover(true)
                                setCoverError(null)
                                try {
                                  const res = await uploadFileToCloudinary(file, { folder: "blog" })
                                  setBlogCoverImage(res.url)
                                } catch (err) {
                                  console.error("blog cover upload:", err)
                                  setCoverError(
                                    err instanceof UploadError
                                      ? err.message
                                      : "Échec de l'upload. Réessayez.",
                                  )
                                } finally {
                                  setUploadingCover(false)
                                }
                              }}
                            />
                            {uploadingCover ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin text-neutral-500" />
                                <span className="text-neutral-500">Envoi en cours...</span>
                              </>
                            ) : (
                              <>
                                <Upload className="w-4 h-4 text-neutral-500" />
                                <span className="text-neutral-500">Cliquez pour choisir une image</span>
                              </>
                            )}
                          </label>
                        )}
                        {coverError && (
                          <p className="text-xs text-red-600 mt-2">{coverError}</p>
                        )}
                        <p className="text-xs text-neutral-400 mt-2">
                          L'image sera optimisée et stockée sur Cloudinary.
                        </p>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                          Extrait <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          value={blogExcerpt}
                          onChange={(e) => setBlogExcerpt(e.target.value)}
                          placeholder="Résumé court de l'article..."
                          rows={2}
                          className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                          Contenu <span className="text-red-500">*</span>
                        </label>
                        <textarea
                          value={blogContent}
                          onChange={(e) => setBlogContent(e.target.value)}
                          placeholder="Contenu de l'article..."
                          rows={10}
                          className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm resize-none"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          id="published"
                          checked={blogPublished}
                          onChange={(e) => setBlogPublished(e.target.checked)}
                          className="w-5 h-5 text-brand-800 rounded"
                        />
                        <label htmlFor="published" className="text-sm font-medium text-gray-900 cursor-pointer">
                          Publier immédiatement
                        </label>
                      </div>
                      <div className="flex gap-3 pt-4">
                        <button
                          onClick={handleSaveBlogPost}
                          disabled={savingBlog}
                          className="flex-1 px-6 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 disabled:opacity-50 transition-all"
                        >
                          {savingBlog ? "Enregistrement..." : editingPost ? "Mettre à jour" : "Créer l'article"}
                        </button>
                        <button
                          onClick={resetBlogForm}
                          className="px-6 py-3 border border-neutral-200 text-neutral-500 rounded-xl font-medium hover:bg-neutral-100 transition-colors"
                        >
                          Annuler
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                      <div className="flex flex-wrap gap-2">
                        <span className="px-3 py-1.5 bg-brand-50 text-brand-800 rounded-lg text-xs font-medium">
                          Total: {blogPosts.length}
                        </span>
                        <span className="px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xs font-medium">
                          Publiés: {blogPosts.filter(p => p.published).length}
                        </span>
                      </div>
                      <button
                        onClick={() => setShowBlogForm(true)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-all sm:self-auto"
                      >
                        <Plus className="w-4 h-4" />
                        Nouvel article
                      </button>
                    </div>

                    {blogPosts.length === 0 ? (
                      <div className="text-center py-16 bg-white rounded-2xl border border-neutral-200">
                        <div className="w-14 h-14 bg-neutral-200 rounded-2xl flex items-center justify-center mx-auto mb-4">
                          <FileText className="w-7 h-7 text-neutral-400" />
                        </div>
                        <p className="text-gray-900 font-semibold mb-2">Aucun article</p>
                        <p className="text-neutral-400 text-sm mb-4">Créez votre premier article de blog</p>
                        <button
                          onClick={() => setShowBlogForm(true)}
                          className="px-5 py-2.5 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 transition-all"
                        >
                          Créer un article
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {blogPosts.map((post) => (
                          <div key={post.id} className="bg-white rounded-xl border border-neutral-200 p-4">
                            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                  <h3 className="font-semibold text-gray-900 truncate">{post.title}</h3>
                                  <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                                    post.published ? "bg-green-50 text-green-700" : "bg-yellow-50 text-yellow-700"
                                  }`}>
                                    {post.published ? "Publié" : "Brouillon"}
                                  </span>
                                </div>
                                <p className="text-sm text-neutral-400 line-clamp-1">{post.excerpt}</p>
                                <p className="text-xs text-neutral-300 mt-1">{formatDate(post.createdAt)}</p>
                              </div>
                              <div className="flex items-center gap-2 flex-wrap sm:shrink-0">
                                <button
                                  onClick={() => handleTogglePublish(post)}
                                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                    post.published
                                      ? "bg-yellow-50 text-yellow-600 hover:bg-yellow-100"
                                      : "bg-green-50 text-green-600 hover:bg-green-100"
                                  }`}
                                >
                                  {post.published ? "Dépublier" : "Publier"}
                                </button>
                                <button
                                  onClick={() => handleEditBlogPost(post)}
                                  className="px-3 py-1.5 bg-neutral-100 text-neutral-500 rounded-lg text-xs font-medium hover:bg-neutral-200 transition-colors flex items-center gap-1"
                                >
                                  <Pencil className="w-3 h-3" />
                                  Modifier
                                </button>
                                <button
                                  onClick={() => handleDeleteBlogPost(post.id)}
                                  aria-label="Supprimer l'article"
                                  className="px-3 py-1.5 bg-red-50 text-red-500 rounded-lg text-xs font-medium hover:bg-red-100 transition-colors"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
        </div>
      </div>

      {/* Photos Modal (boutique) */}
      {showPhotosModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowPhotosModal(null)}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-gray-900">{showPhotosModal.title}</h3>
              <button onClick={() => setShowPhotosModal(null)} className="p-2 hover:bg-neutral-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {showPhotosModal.photos.map((photo, idx) => (
                // eslint-disable-next-line @next/next/no-img-element
                <a key={idx} href={photo} target="_blank" rel="noreferrer noopener">
                  <img src={photo} alt={`Photo ${idx + 1}`} className="w-full rounded-xl border" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CNI Modal */}
      {showCniModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4" onClick={() => setShowCniModal(null)}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-4 gap-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">Vérification d&apos;identité</h3>
                <p className="text-xs text-neutral-400 mt-0.5">Boutique : {showCniModal.shopName}</p>
              </div>
              <button onClick={() => setShowCniModal(null)} className="p-2 hover:bg-neutral-100 rounded-lg shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
              <div className="bg-neutral-50 rounded-xl p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">Nom du propriétaire</div>
                <div className="text-sm font-medium text-gray-900 break-words">
                  {showCniModal.ownerName || <span className="text-amber-600">Non fourni</span>}
                </div>
              </div>
              <div className="bg-neutral-50 rounded-xl p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">Numéro CNI</div>
                <div className="text-sm font-medium text-gray-900 font-mono break-words">
                  {showCniModal.cniNumber || <span className="text-amber-600">Non fourni</span>}
                </div>
              </div>
              {showCniModal.registreCommerce && (
                <div className="bg-neutral-50 rounded-xl p-3 sm:col-span-2">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-1">Registre de commerce</div>
                  <div className="text-sm font-medium text-gray-900 font-mono break-words">{showCniModal.registreCommerce}</div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">CNI Recto</div>
                {showCniModal.cniPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <a href={showCniModal.cniPhoto} target="_blank" rel="noreferrer noopener">
                    <img src={showCniModal.cniPhoto} alt="CNI Recto" className="w-full rounded-xl border" />
                  </a>
                ) : (
                  <div className="w-full aspect-[3/2] rounded-xl border border-dashed border-amber-200 bg-amber-50 flex items-center justify-center text-xs text-amber-700">
                    Photo manquante
                  </div>
                )}
              </div>
              <div>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 mb-2">CNI Verso</div>
                {showCniModal.cniPhotoVerso ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <a href={showCniModal.cniPhotoVerso} target="_blank" rel="noreferrer noopener">
                    <img src={showCniModal.cniPhotoVerso} alt="CNI Verso" className="w-full rounded-xl border" />
                  </a>
                ) : (
                  <div className="w-full aspect-[3/2] rounded-xl border border-dashed border-amber-200 bg-amber-50 flex items-center justify-center text-xs text-amber-700">
                    Photo manquante
                  </div>
                )}
              </div>
            </div>

            {(!showCniModal.cniPhoto || !showCniModal.cniPhotoVerso || !showCniModal.cniNumber || !showCniModal.ownerName) && (
              <div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-800">
                Cette candidature a été soumise avant la mise à jour du formulaire — certaines pièces d&apos;identité sont manquantes. Demandez au vendeur de les renvoyer avant validation.
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
