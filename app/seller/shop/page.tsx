"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ArrowLeft, Save, Store, Upload, X, Loader2, ImageIcon } from "lucide-react"
import { cities } from "@/lib/data"
import { getSession, updateUser } from "@/lib/auth"
import { uploadFileToCloudinary, UploadError } from "@/lib/upload-client"
import type { Seller, User } from "@/lib/types"

const MAX_SHOP_PHOTOS = 12

export default function SellerShopEditPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [sellerId, setSellerId] = useState<string | null>(null)
  const [uploadBusy, setUploadBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const [shopName, setShopName] = useState("")
  const [whatsapp, setWhatsapp] = useState("")
  const [city, setCity] = useState("")
  const [description, setDescription] = useState("")
  const [logo, setLogo] = useState<string | null>(null)
  const [coverImage, setCoverImage] = useState<string | null>(null)
  const [shopPhotos, setShopPhotos] = useState<string[]>([])

  useEffect(() => {
    const session = getSession()
    if (!session?.user || session.user.role !== "SELLER" || !session.user.seller) {
      router.replace("/auth/login")
      return
    }
    const s = session.user.seller as Seller
    setSellerId(s.id)
    setShopName(s.shopName || "")
    setWhatsapp(s.whatsapp || "")
    setCity(s.city || "")
    setDescription(s.description || "")
    setLogo(s.logo ?? null)
    setCoverImage(s.coverImage ?? null)
    setShopPhotos(Array.isArray(s.shopPhotos) ? s.shopPhotos : [])
    setLoading(false)
  }, [router])

  const handleImage =
    (type: "logo" | "cover" | "gallery") => async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files
      if (!files?.length) return
      setError(null)
      setUploadBusy(type)
      try {
        const folder =
          type === "logo" ? "seller-logos" : type === "cover" ? "seller-covers" : "seller-photos"
        const maxDimension = type === "logo" ? 1024 : 1280
        for (const file of Array.from(files)) {
          if (!file.type.startsWith("image/")) {
            setError("Seules les images sont acceptées.")
            continue
          }
          if (type === "gallery" && shopPhotos.length >= MAX_SHOP_PHOTOS) {
            setError(`Maximum ${MAX_SHOP_PHOTOS} photos.`)
            break
          }
          const { url } = await uploadFileToCloudinary(file, { folder, maxDimension, quality: 0.78 })
          if (type === "logo") setLogo(url)
          else if (type === "cover") setCoverImage(url)
          else setShopPhotos((prev) => (prev.length >= MAX_SHOP_PHOTOS ? prev : [...prev, url]))
        }
      } catch (err) {
        setError(err instanceof UploadError ? err.message : "Échec de l'upload.")
      } finally {
        setUploadBusy(null)
        e.target.value = ""
      }
    }

  const removeGallery = (index: number) => {
    setShopPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sellerId) return
    setSaving(true)
    setError(null)
    try {
      const res = await fetch(`/api/sellers/${sellerId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          shopName,
          whatsapp,
          city,
          description,
          logo,
          coverImage,
          shopPhotos,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        setError(data.error || "Enregistrement impossible.")
        setSaving(false)
        return
      }
      const { seller } = (await res.json()) as { seller: Seller }
      const session = getSession()
      if (session?.user) {
        const nextUser: User = {
          ...session.user,
          seller: { ...session.user.seller!, ...seller },
        }
        updateUser(nextUser)
      }
      router.push("/seller/dashboard")
    } catch {
      setError("Erreur réseau.")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center text-neutral-400 text-sm">Chargement…</div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />
      <div className="max-w-2xl mx-auto px-4 py-8 pb-16">
        <Link
          href="/seller/dashboard"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-brand-800 text-sm font-medium mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au tableau de bord
        </Link>

        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-11 h-11 rounded-xl bg-brand-50 flex items-center justify-center">
              <Store className="w-5 h-5 text-brand-800" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">Ma boutique</h1>
              <p className="text-xs text-neutral-400">
                Logo, couverture et photos visibles sur votre page publique
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="mt-8 space-y-6">
            {error && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-100">{error}</div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Logo
                </label>
                <div className="flex items-start gap-3">
                  <div className="w-20 h-20 rounded-xl border border-neutral-200 bg-neutral-50 overflow-hidden shrink-0">
                    {logo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={logo} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                    )}
                  </div>
                  <label className="cursor-pointer">
                    <input type="file" accept="image/*" className="hidden" onChange={handleImage("logo")} disabled={!!uploadBusy} />
                    <span className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-100 rounded-lg text-xs font-medium text-neutral-600 hover:bg-neutral-200">
                      {uploadBusy === "logo" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      Changer
                    </span>
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                  Image de couverture
                </label>
                <div className="space-y-2">
                  <div className="h-24 rounded-xl border border-neutral-200 bg-neutral-50 overflow-hidden">
                    {coverImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={coverImage} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-neutral-300 text-xs">
                        Bannière en-tête
                      </div>
                    )}
                  </div>
                  <label className="cursor-pointer inline-flex">
                    <input type="file" accept="image/*" className="hidden" onChange={handleImage("cover")} disabled={!!uploadBusy} />
                    <span className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-100 rounded-lg text-xs font-medium text-neutral-600 hover:bg-neutral-200">
                      {uploadBusy === "cover" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                      Changer la couverture
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                Photos de la boutique ({shopPhotos.length}/{MAX_SHOP_PHOTOS})
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {shopPhotos.map((url, i) => (
                  <div key={`${url}-${i}`} className="relative aspect-square rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeGallery(i)}
                      className="absolute top-1 right-1 w-7 h-7 rounded-full bg-white/90 border border-neutral-200 flex items-center justify-center shadow-sm hover:bg-red-50"
                      aria-label="Retirer"
                    >
                      <X className="w-3.5 h-3.5 text-red-500" />
                    </button>
                  </div>
                ))}
                {shopPhotos.length < MAX_SHOP_PHOTOS && (
                  <label className="aspect-square rounded-lg border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center cursor-pointer hover:bg-neutral-50 text-neutral-400 text-xs gap-1">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={handleImage("gallery")}
                      disabled={!!uploadBusy}
                    />
                    {uploadBusy === "gallery" ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                    Ajouter
                  </label>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Nom de la boutique</label>
              <input
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">WhatsApp</label>
              <input
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Ville</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl text-sm"
                required
              >
                <option value="">Choisir</option>
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl text-sm resize-none"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 bg-brand-800 text-white rounded-xl text-sm font-semibold hover:bg-brand-700 disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Enregistrer
              </button>
              <Link href="/seller/dashboard" className="px-6 py-3 border border-neutral-200 rounded-xl text-sm font-medium text-neutral-500 hover:bg-neutral-50">
                Annuler
              </Link>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  )
}
