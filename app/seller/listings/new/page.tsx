"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { useRouter } from "next/navigation"
import { getCurrentUser } from "@/lib/auth"
import { iPhoneModels, capacities, conditions, colors, cities } from "@/lib/data"
import { getSession } from "@/lib/auth"
import type { iPhoneModel, Capacity, Condition, Color } from "@/lib/types"
import { ArrowLeft, Upload, X, Loader2 } from "lucide-react"
import Link from "next/link"
import { uploadFileToCloudinary, UploadError } from "@/lib/upload-client"

// Function to get valid capacities based on the selected model
const getValidCapacities = (model: iPhoneModel): Capacity[] => {
  // Example logic: return capacities based on the model
  switch (model) {
    case "iPhone 15 Pro":
      return ["128GB", "256GB", "512GB"]
    case "iPhone 15":
      return ["64GB", "128GB", "256GB"]
    default:
      return capacities
  }
}

export default function NewListingPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<ReturnType<typeof getCurrentUser>>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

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

  // State for valid capacities based on selected model
  const [validCapacities, setValidCapacities] = useState<Capacity[]>([])

  useEffect(() => {
    const user = getCurrentUser()
    if (!user || user.role !== "SELLER") {
      router.push("/auth/login")
      return
    }
    setCurrentUser(user)
  }, [router])

  useEffect(() => {
    if (model) {
      const capacities = getValidCapacities(model)
      setValidCapacities(capacities)
      // Reset capacity if current selection is not valid for new model
      if (!capacities.includes(capacity)) {
        setCapacity(capacities[0])
      }
    }
  }, [model])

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
      const res = await fetch("/api/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          model,
          capacity,
          color,
          condition,
          priceCFA: Number.parseInt(price),
          city,
          photos: photos.length > 0 ? photos : [],
          description,
          allowExchange,
        }),
      })

      if (res.ok) {
        alert("Annonce créée avec succès!")
        router.push("/seller/dashboard")
      } else {
        const data = await res.json()
        alert(data.error || "Erreur lors de la création")
        setIsSubmitting(false)
      }
    } catch {
      alert("Erreur réseau")
      setIsSubmitting(false)
    }
  }

  if (!currentUser) {
    return null
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-3xl mx-auto px-4 lg:px-8 py-8">
        <Link
          href="/seller/dashboard"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-brand-800 mb-6 text-sm font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour au tableau de bord
        </Link>

        <div className="bg-white rounded-2xl border border-neutral-200 p-6 lg:p-8">
          <h1 className="text-xl font-bold text-gray-900 mb-6">Nouvelle annonce</h1>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Model */}
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Modèle *</label>
              <select
                value={model}
                onChange={(e) => setModel(e.target.value as iPhoneModel)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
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
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Capacité *</label>
              <select
                value={capacity}
                onChange={(e) => setCapacity(e.target.value as Capacity)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                required
              >
                {validCapacities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <p className="text-xs text-neutral-400 mt-1">Capacités disponibles pour {model}</p>
            </div>

            {/* Color */}
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Couleur *</label>
              <select
                value={color}
                onChange={(e) => setColor(e.target.value as Color)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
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
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">État *</label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value as Condition)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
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
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Prix (CFA) *</label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="450000"
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                required
                min="0"
                step="1000"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Ville *</label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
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
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Photos</label>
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
                <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-xl transition-colors ${
                  photoUploading
                    ? "border-brand-300 bg-brand-50/50 cursor-wait"
                    : "border-neutral-200 cursor-pointer hover:bg-neutral-100"
                }`}>
                  {photoUploading ? (
                    <>
                      <Loader2 className="w-7 h-7 text-brand-500 mb-2 animate-spin" />
                      <span className="text-xs text-neutral-500">Envoi en cours…</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-7 h-7 text-neutral-300 mb-2" />
                      <span className="text-xs text-neutral-400">Cliquez pour ajouter des photos</span>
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
              <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Décrivez l'état du téléphone, la santé de la batterie, etc."
                className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
              />
            </div>

            {/* Allow Exchange */}
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="allowExchange"
                checked={allowExchange}
                onChange={(e) => setAllowExchange(e.target.checked)}
                className="w-4 h-4 text-brand-800 border-neutral-300 rounded focus:ring-brand-500"
              />
              <label htmlFor="allowExchange" className="text-sm text-neutral-500">
                Accepter les propositions d'échange
              </label>
            </div>

            {/* Submit */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isSubmitting || photoUploading}
                className="flex-1 px-6 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-brand-800/20"
              >
                {isSubmitting ? "Création..." : "Publier l'annonce"}
              </button>
              <Link
                href="/seller/dashboard"
                className="px-6 py-3 border border-neutral-200 text-neutral-500 rounded-xl font-semibold hover:bg-neutral-100 transition-colors"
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
