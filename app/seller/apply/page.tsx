"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Store, CheckCircle2, Upload, X, ShieldCheck, Camera, FileText, CreditCard, Clock, AlertCircle, Loader2 } from "lucide-react"
import { cities } from "@/lib/data"
import { getCurrentUser, getSession } from "@/lib/auth"
import { uploadFileToCloudinary, UploadError } from "@/lib/upload-client"

export default function SellerApplyPage() {
  const router = useRouter()
  const [submitted, setSubmitted] = useState(false)
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1)
  const [existingApplication, setExistingApplication] = useState<{ status: string; rejectionReason?: string | null } | null>(null)
  const [checkingStatus, setCheckingStatus] = useState(true)

  useEffect(() => {
    const session = getSession()
    const userId = session?.user?.id

    if (!session || !userId) {
      router.push("/auth/login")
      return
    }

    // If already a seller, redirect to dashboard
    if (session.user.role === "SELLER") {
      router.push("/seller/dashboard")
      return
    }

    fetch(`/api/seller-applications?userId=${userId}`)
      .then((r) => r.json())
      .then((data) => {
        const apps = data.applications || []
        const active = apps.find((a: any) => a.status === "PENDING_REVIEW" || a.status === "APPROVED")
        if (active) setExistingApplication(active)
      })
      .catch(console.error)
      .finally(() => setCheckingStatus(false))
  }, [router])

  // Step 1: Informations boutique
  const [shopName, setShopName] = useState("")
  const [shopLogo, setShopLogo] = useState<string | null>(null)
  const [shopCoverImage, setShopCoverImage] = useState<string | null>(null)
  const [whatsapp, setWhatsapp] = useState("")
  const [city, setCity] = useState("")
  const [address, setAddress] = useState("")
  const [description, setDescription] = useState("")
  const [yearsExperience, setYearsExperience] = useState("")

  // Step 2: Vérification identité
  const [ownerName, setOwnerName] = useState("")
  const [cniNumber, setCniNumber] = useState("")
  const [cniPhoto, setCniPhoto] = useState<string | null>(null)
  const [cniPhotoVerso, setCniPhotoVerso] = useState<string | null>(null)
  const [registreCommerce, setRegistreCommerce] = useState("")

  // Step 3: Photos de la boutique
  const [shopPhotos, setShopPhotos] = useState<string[]>([])
  const [acceptRules, setAcceptRules] = useState(false)

  const [uploadingType, setUploadingType] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const progress = (currentStep / 3) * 100

  const canProceedStep1 = shopName && whatsapp && city
  const canProceedStep2 = ownerName && cniNumber && cniPhoto && cniPhotoVerso
  const canSubmit = acceptRules && shopPhotos.length >= 1

  const handlePhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "cni" | "cniVerso" | "shop" | "logo" | "cover",
  ) => {
    const files = e.target.files
    if (!files) return
    setUploadError(null)
    setUploadingType(type)
    try {
      const dim = type === "cni" || type === "cniVerso" || type === "logo" ? 1024 : 1280
      const quality = 0.78

      const folder =
        type === "cni" || type === "cniVerso"
          ? "seller-cni"
          : type === "logo"
            ? "seller-logos"
            : type === "cover"
              ? "seller-covers"
              : "seller-photos"

      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          setUploadError("Seules les images sont acceptées.")
          continue
        }
        const { url } = await uploadFileToCloudinary(file, {
          folder,
          maxDimension: dim,
          quality,
        })
        if (type === "cni") setCniPhoto(url)
        else if (type === "cniVerso") setCniPhotoVerso(url)
        else if (type === "logo") setShopLogo(url)
        else if (type === "cover") setShopCoverImage(url)
        else setShopPhotos((prev) => [...prev, url])
      }
    } catch (err) {
      console.error("upload error:", err)
      setUploadError(
        err instanceof UploadError
          ? err.message
          : "Impossible d'envoyer cette image. Réessayez avec une autre photo.",
      )
    } finally {
      setUploadingType(null)
      e.target.value = ""
    }
  }

  const removeShopPhoto = (index: number) => {
    setShopPhotos((prev) => prev.filter((_, i) => i !== index))
  }

  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError(null)

    try {
      const user = getCurrentUser()
      const userId = user?.id

      if (!userId) {
        setSubmitError("Vous devez être connecté pour soumettre une candidature.")
        setSubmitting(false)
        router.push("/auth/login")
        return
      }

      const res = await fetch("/api/seller-applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName,
          shopLogo,
          coverImage: shopCoverImage,
          whatsapp,
          city,
          address,
          description,
          ownerName,
          cniNumber,
          cniPhoto,
          cniPhotoVerso,
          registreCommerce,
          shopPhotos,
          proofPhotos: shopPhotos,
        }),
      })

      if (!res.ok) {
        let msg = "Erreur lors de la soumission. Réessayez."
        if (res.status === 413) {
          msg = "Vos photos sont trop volumineuses. Réduisez le nombre de photos boutique et réessayez."
        } else {
          try {
            const data = await res.json()
            if (data?.error) msg = data.error
          } catch {}
        }
        setSubmitError(msg)
        setSubmitting(false)
        return
      }

      setSubmitted(true)
    } catch (err) {
      console.error(err)
      setSubmitError("Connexion impossible. Vérifiez votre réseau et réessayez.")
      setSubmitting(false)
    }
  }

  if (checkingStatus) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <p className="text-neutral-400">Chargement...</p>
        </div>
        <Footer />
      </div>
    )
  }

  if (existingApplication && !submitted) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center">
            <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <Clock className="w-8 h-8 text-orange-500" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Candidature en cours d'examen</h1>
            <p className="text-neutral-400 text-sm mb-6 leading-relaxed max-w-md mx-auto">
              Vous avez déjà soumis une candidature pour devenir vendeur. Notre équipe est en train de l'examiner.
              Vous serez contacté(e) sous 48 heures.
            </p>
            <div className="bg-neutral-100 rounded-xl p-4 text-xs text-neutral-500 mb-8 max-w-sm mx-auto text-left">
              <div className="flex items-center gap-2 mb-2">
                <AlertCircle className="w-4 h-4 text-orange-500" />
                <span className="font-semibold text-gray-900">Statut : En attente de validation</span>
              </div>
              <p>Tant que votre candidature n'est pas approuvée par un administrateur, votre compte reste un compte client. Vous ne pouvez pas encore créer d'annonces.</p>
            </div>
            <button
              onClick={() => router.push("/profile")}
              className="px-8 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all hover:shadow-lg hover:shadow-brand-800/20"
            >
              Retour à mon profil
            </button>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Candidature envoyée !</h1>
            <p className="text-neutral-400 text-sm mb-3 leading-relaxed max-w-md mx-auto">
              Merci pour votre candidature. Notre équipe va vérifier vos documents et vous contactera sous 48 heures.
            </p>
            <div className="bg-neutral-100 rounded-xl p-4 text-xs text-neutral-500 mb-8 max-w-sm mx-auto">
              <p className="font-semibold text-gray-900 mb-1">Prochaines étapes :</p>
              <ol className="space-y-1 list-decimal list-inside">
                <li>Vérification de votre identité (CNI)</li>
                <li>Validation de votre boutique</li>
                <li>Activation de votre compte vendeur</li>
              </ol>
            </div>
            <button
              onClick={() => router.push("/")}
              className="px-8 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all hover:shadow-lg hover:shadow-brand-800/20"
            >
              Retour à l'accueil
            </button>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-2xl mx-auto px-4 lg:px-8 py-12">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Store className="w-7 h-7 text-brand-800" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Devenir vendeur partenaire</h1>
          <p className="text-neutral-400 text-sm">Complétez votre dossier en 3 étapes pour être vérifié</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
            <span>Étape {currentStep} sur 3</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
            <div className="h-full bg-brand-800 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>
          <div className="flex justify-between mt-3">
            {[
              { step: 1, icon: Store, label: "Boutique" },
              { step: 2, icon: CreditCard, label: "Identité" },
              { step: 3, icon: Camera, label: "Photos" },
            ].map((s) => (
              <button
                key={s.step}
                onClick={() => { if (s.step < currentStep) setCurrentStep(s.step as 1 | 2 | 3) }}
                className={`flex items-center gap-1.5 text-xs font-medium transition-colors ${
                  s.step === currentStep ? "text-brand-800" : s.step < currentStep ? "text-green-600 cursor-pointer" : "text-neutral-300"
                }`}
              >
                <s.icon className="w-3.5 h-3.5" />
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8">
          <form onSubmit={handleSubmit}>
            {/* Step 1: Informations boutique */}
            {currentStep === 1 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-1">Informations boutique</h2>
                  <p className="text-neutral-400 text-xs mb-5">Décrivez votre activité de vente</p>
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                      Nom de la boutique <span className="text-red-500">*</span>
                    </label>
                    <input type="text" value={shopName} onChange={(e) => setShopName(e.target.value)} required placeholder="Ex: Digital World"
                      className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm" />
                  </div>
                  <div className="shrink-0">
                    <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                      Logo <span className="text-neutral-300">(optionnel)</span>
                    </label>
                    {shopLogo ? (
                      <div className="relative w-[72px] h-[72px]">
                        <img src={shopLogo} alt="Logo" className="w-full h-full rounded-xl object-cover border border-neutral-200" />
                        <button type="button" onClick={() => setShopLogo(null)}
                          className="absolute -top-1.5 -right-1.5 p-0.5 bg-red-500 text-white rounded-full hover:bg-red-600">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-[72px] h-[72px] border-2 border-dashed border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                        <Camera className="w-5 h-5 text-neutral-300" />
                        <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e, "logo")} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Bannière de boutique <span className="text-neutral-300">(optionnel)</span>
                  </label>
                  <p className="text-xs text-neutral-400 mb-2">Image large pour votre page vendeur (paysage recommandé).</p>
                  {shopCoverImage ? (
                    <div className="relative w-full max-w-md">
                      <img src={shopCoverImage} alt="Bannière" className="w-full h-28 rounded-xl object-cover border border-neutral-200" />
                      <button
                        type="button"
                        onClick={() => setShopCoverImage(null)}
                        className="absolute -top-1.5 -right-1.5 p-0.5 bg-red-500 text-white rounded-full hover:bg-red-600"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-full max-w-md h-24 border-2 border-dashed border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                      <Camera className="w-5 h-5 text-neutral-300 mb-1" />
                      <span className="text-[10px] text-neutral-400">Ajouter une bannière</span>
                      <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e, "cover")} className="hidden" />
                    </label>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Numéro WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input type="tel" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} required placeholder="+221 77 XXX XX XX"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm" />
                  <p className="text-xs text-neutral-400 mt-1">Ce numéro sera utilisé pour les contacts clients</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                      Ville <span className="text-red-500">*</span>
                    </label>
                    <select value={city} onChange={(e) => setCity(e.target.value)} required
                      className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm">
                      <option value="">Sélectionnez</option>
                      {cities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                      Expérience
                    </label>
                    <select value={yearsExperience} onChange={(e) => setYearsExperience(e.target.value)}
                      className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm">
                      <option value="">Sélectionnez</option>
                      <option value="<1">Moins d'1 an</option>
                      <option value="1-3">1 à 3 ans</option>
                      <option value="3-5">3 à 5 ans</option>
                      <option value="5+">Plus de 5 ans</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Adresse du point de vente</label>
                  <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Ex: Sandaga, Rue 12"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Description de votre activité</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
                    placeholder="Types d'iPhones vendus, volumes, spécialités..."
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm resize-none" />
                </div>
              </div>
            )}

            {/* Step 2: Vérification identité */}
            {currentStep === 2 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-1">Vérification d'identité</h2>
                  <p className="text-neutral-400 text-xs mb-5">Pour la sécurité des acheteurs, nous vérifions chaque vendeur</p>
                </div>

                <div className="bg-orange-50 border border-orange-200 rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-orange-500 mt-0.5 shrink-0" />
                    <div className="text-xs text-orange-700">
                      <p className="font-semibold mb-1">Pourquoi cette vérification ?</p>
                      <p>Nous vérifions l'identité de chaque vendeur pour protéger les acheteurs et garantir la confiance sur la plateforme. Vos données sont traitées de manière confidentielle.</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Nom complet du propriétaire <span className="text-red-500">*</span>
                  </label>
                  <input type="text" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} required placeholder="Prénom et nom tel que sur la CNI"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm" />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Numéro CNI <span className="text-red-500">*</span>
                  </label>
                  <input type="text" value={cniNumber} onChange={(e) => setCniNumber(e.target.value)} required placeholder="Ex: 1 234 1990 12345"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                      CNI Recto (face avant) <span className="text-red-500">*</span>
                    </label>
                    {cniPhoto ? (
                      <div className="relative inline-block w-full">
                        <img src={cniPhoto} alt="CNI Recto" className="w-full h-28 rounded-xl object-cover border border-neutral-200" />
                        <button type="button" onClick={() => setCniPhoto(null)}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                        <Upload className="w-5 h-5 text-neutral-300 mb-1" />
                        <span className="text-[10px] text-neutral-400">Recto</span>
                        <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e, "cni")} className="hidden" />
                      </label>
                    )}
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                      CNI Verso (face arrière) <span className="text-red-500">*</span>
                    </label>
                    {cniPhotoVerso ? (
                      <div className="relative inline-block w-full">
                        <img src={cniPhotoVerso} alt="CNI Verso" className="w-full h-28 rounded-xl object-cover border border-neutral-200" />
                        <button type="button" onClick={() => setCniPhotoVerso(null)}
                          className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                        <Upload className="w-5 h-5 text-neutral-300 mb-1" />
                        <span className="text-[10px] text-neutral-400">Verso</span>
                        <input type="file" accept="image/*" onChange={(e) => handlePhotoUpload(e, "cniVerso")} className="hidden" />
                      </label>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    N° Registre de commerce <span className="text-neutral-300">(optionnel)</span>
                  </label>
                  <input type="text" value={registreCommerce} onChange={(e) => setRegistreCommerce(e.target.value)} placeholder="Si applicable"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm" />
                  <p className="text-xs text-neutral-400 mt-1">Fournir un registre de commerce accélère votre validation</p>
                </div>
              </div>
            )}

            {/* Step 3: Photos boutique */}
            {currentStep === 3 && (
              <div className="space-y-5">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 mb-1">Photos de votre boutique</h2>
                  <p className="text-neutral-400 text-xs mb-5">Ajoutez au moins 1 photo de votre point de vente (max 5)</p>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  {shopPhotos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img src={photo} alt={`Boutique ${index + 1}`} className="w-full h-28 object-cover rounded-xl border border-neutral-200" />
                      <button type="button" onClick={() => removeShopPhoto(index)}
                        className="absolute top-1.5 right-1.5 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  {shopPhotos.length < 5 && (
                    <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                      <Camera className="w-6 h-6 text-neutral-300 mb-1" />
                      <span className="text-[10px] text-neutral-400">Ajouter</span>
                      <input type="file" accept="image/*" multiple onChange={(e) => handlePhotoUpload(e, "shop")} className="hidden" />
                    </label>
                  )}
                </div>

                <div className="bg-brand-50 border border-brand-200 rounded-xl p-4">
                  <h3 className="font-semibold text-gray-900 text-sm mb-2">Avantages vendeur vérifié</h3>
                  <ul className="space-y-1 text-xs text-brand-700">
                    <li>✓ Badge "Vendeur vérifié" sur votre profil</li>
                    <li>✓ Visibilité maximale sur la plateforme</li>
                    <li>✓ Gestion simple de vos annonces</li>
                    <li>✓ Statistiques et suivi des leads</li>
                    <li>✓ Options de mise en avant (Boost)</li>
                  </ul>
                </div>

                <div className="flex items-start gap-3">
                  <input type="checkbox" id="accept" checked={acceptRules} onChange={(e) => setAcceptRules(e.target.checked)}
                    className="w-5 h-5 text-brand-800 rounded mt-0.5" />
                  <label htmlFor="accept" className="text-xs text-neutral-500 cursor-pointer leading-relaxed">
                    Je certifie que les informations fournies sont exactes. J'accepte les conditions d'utilisation et m'engage à respecter les règles de la plateforme. Je comprends que toute fausse déclaration entraînera la suspension de mon compte.
                  </label>
                </div>
              </div>
            )}

            {/* Erreurs (upload / submit) */}
            {(uploadError || submitError) && (
              <div className="mt-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {submitError || uploadError}
              </div>
            )}

            {/* Navigation */}
            <div className="flex gap-3 mt-8">
              {currentStep > 1 && (
                <button type="button" onClick={() => setCurrentStep((currentStep - 1) as 1 | 2)}
                  className="flex-1 px-6 py-3 border border-neutral-200 text-neutral-500 rounded-xl font-semibold hover:bg-neutral-100 transition-colors">
                  Retour
                </button>
              )}
              {currentStep < 3 ? (
                <button type="button"
                  onClick={() => setCurrentStep((currentStep + 1) as 2 | 3)}
                  disabled={(currentStep === 1 && !canProceedStep1) || (currentStep === 2 && !canProceedStep2)}
                  className="flex-1 px-6 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-brand-800/20">
                  Continuer
                </button>
              ) : (
                <button type="submit" disabled={!canSubmit || submitting || uploadingType !== null}
                  className="flex-1 px-6 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-brand-800/20">
                  {submitting ? "Envoi en cours..." : "Soumettre ma candidature"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  )
}
