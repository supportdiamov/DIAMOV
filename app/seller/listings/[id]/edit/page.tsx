"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useRouter, useParams } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { iPhoneModels, getValidCapacities, conditions, colors, cities } from "@/lib/data"
import type { iPhoneModel, Capacity, Condition, Color } from "@/lib/types"
import { ArrowLeft, Upload, X, Loader2 } from "lucide-react"
import Link from "next/link"
import { uploadFileToCloudinary, UploadError } from "@/lib/upload-client"

export default function EditListingPage() {
  const router = useRouter()
  const params = useParams()
  const listingId = params.id as string

  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser>>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [listing, setListing] = useState<any>(null)

  // Form state
  const [model, setModel] = useState<iPhoneModel>("iPhone 15 Pro")
  const [capacity, setCapacity] = useState<Capacity>("128GB")
  const [color, setColor] = useState<Color>("Noir")
  const [condition, setCondition] = useState<Condition>("Très bon")
  const [price, setPrice] = useState("")
  const [city, setCity] = useState("Dakar")
  const [description, setDescription] = useState("")
  const [allowExchange, setAllowExchange] = useState(true)
  const [photos, setPhotos] = useState<string[]>([])
  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const [validCapacities, setValidCapacities] = useState<Capacity[]>(() => getValidCapacities("iPhone 15 Pro"))

  useEffect(() => {
    const vc = getValidCapacities(model)
    setValidCapacities(vc)
    setCapacity((prev) => (vc.includes(prev as Capacity) ? prev : vc[0]))
  }, [model])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user || user.role !== "SELLER") {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)

    // Load listing data from API
    fetch(`/api/listings/${listingId}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data.listing) {
          alert("Annonce introuvable")
          router.push("/seller/dashboard")
          return
        }
        const l = data.listing
        setListing(l)
        setModel(l.model)
        setCapacity(l.capacity)
        setColor(l.color)
        setCondition(l.condition)
        setPrice(l.priceCFA.toString())
        setCity(l.city)
        setDescription(l.description || "")
        setAllowExchange(l.allowExchange)
        setPhotos(l.photos || [])
      })
      .catch(() => {
        alert("Erreur de chargement")
        router.push("/seller/dashboard")
      })
  }, [router, listingId])

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    setPhotoError(null)
    setPhotoUploading(true)

    try {
      const uploadedUrls: string[] = []
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setPhotoError("Seules les images sont acceptées.")
          continue
        }
        const { url } = await uploadFileToCloudinary(file, {
          folder: "listings",
          maxDimension: 1280,
          quality: 0.78,
        })
        uploadedUrls.push(url)
      }
      if (uploadedUrls.length > 0) {
        setPhotos((prev) => [...prev, ...uploadedUrls])
      }
    } catch (err) {
      console.error("upload error:", err)
      setPhotoError(
        err instanceof UploadError
          ? err.message
          : "Impossible d'envoyer ces photos. Réessayez.",
      )
    } finally {
      setPhotoUploading(false)
      e.target.value = ""
    }
  }

  const removePhoto = (index: number) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    const title = `${model} ${capacity} ${color}`

    try {
      const res = await fetch(`/api/listings/${listingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          model,
          capacity,
          color,
          condition,
          priceCFA: Number.parseInt(price),
          city,
          photos,
          description,
          allowExchange,
        }),
      })

      if (res.ok) {
        alert("Annonce modifiée avec succès!")
        router.push("/seller/dashboard")
      } else {
        const data = await res.json()
        alert(data.error || "Erreur lors de la modification")
        setIsSubmitting(false)
      }
    } catch {
      alert("Erreur réseau")
      setIsSubmitting(false)
    }
  }

  if (!currentUser || !listing) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link
          href="/seller/dashboard"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au tableau de bord
        </Link>

        <div className="bg-white rounded-xl border p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Modifier l'annonce</h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Model */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Modèle *</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as iPhoneModel)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {iPhoneModels.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Capacity */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Capacité *</label>
              <select
                value={capacity}
                onChange={(e) => setCapacity(e.target.value as Capacity)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {validCapacities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Couleur *</label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value as Color)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {colors.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Condition */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">État *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as Condition)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {conditions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Prix (CFA) *</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="450000"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                min="0"
                step="1000"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Ville *</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Photos */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Photos</label>
              <div className="space-y-4">
                {photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-4">
                    {photos.map((photo, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={photo || "/placeholder.svg"}
                          alt={`Photo ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(index)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg transition-colors ${
                  photoUploading
                    ? "border-blue-300 bg-blue-50/50 cursor-wait"
                    : "border-gray-300 cursor-pointer hover:bg-gray-50"
                }`}>
                  {photoUploading ? (
                    <>
                      <Loader2 className="w-8 h-8 text-blue-500 mb-2 animate-spin" />
                      <span className="text-sm text-gray-600">Envoi en cours…</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-600">Cliquez pour ajouter des photos</span>
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    disabled={photoUploading}
                    className="hidden"
                  />
                </label>
                {photoError && (
                  <p className="text-xs text-red-600 mt-2">{photoError}</p>
                )}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Décrivez l'état du téléphone, la santé de la batterie, etc."
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Allow Exchange */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="allowExchange"
                checked={allowExchange}
                onChange={(e) => setAllowExchange(e.target.checked)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <label htmlFor="allowExchange" className="text-sm text-gray-700">
                Accepter les propositions d'échange
              </label>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isSubmitting || photoUploading}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? "Enregistrement..." : "Enregistrer les modifications"}
              </button>
              <Link
                href="/seller/dashboard"
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50"
              >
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
