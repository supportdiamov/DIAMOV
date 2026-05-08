"use client"

import { useState, useEffect } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { RefreshCw, CheckCircle2, MessageCircle } from "lucide-react"
import { getSession } from "@/lib/auth"
import { iPhoneModels, getValidCapacities, conditions, cities } from "@/lib/data"
import type { Listing } from "@/lib/types"
import type { iPhoneModel, Capacity, Condition, ExchangeDetails, PhoneConditionDetails } from "@/lib/types"
import { buildWhatsAppLink, formatExchangeMessage } from "@/lib/whatsapp"
import { PhotoUploadStep } from "@/components/photo-upload-step"
import { uploadDataUriToCloudinary, UploadError } from "@/lib/upload-client"

type Step = 1 | 2 | 3 | 4 | 5

/** Mapping de l'option batterie → label affiché (récap, WhatsApp). */
function batteryLabel(value: string): string {
  switch (value) {
    case "100":
      return "100 % (parfaite)"
    case "95":
      return "95 - 99 % (très bonne)"
    case "90":
      return "90 - 94 % (bonne)"
    case "85":
      return "85 - 89 % (correcte)"
    case "80":
      return "80 - 84 % (acceptable)"
    case "75":
      return "75 - 79 % (à surveiller)"
    case "70":
      return "Moins de 75 % (à remplacer)"
    default:
      return value ? `${value} %` : ""
  }
}

export default function ExchangePage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const listingId = searchParams.get("listing")

  const [currentStep, setCurrentStep] = useState<Step>(1)
  const [submitted, setSubmitted] = useState(false)

  // Step 1: Mon iPhone actuel
  const [currentModel, setCurrentModel] = useState<iPhoneModel | "">("")
  const [currentCapacity, setCurrentCapacity] = useState<Capacity | "">("")
  const [currentCondition, setCurrentCondition] = useState<Condition | "">("")

  const [screenStatus, setScreenStatus] = useState<"never_changed" | "changed" | "cracked" | "">("")
  const [batteryHealth, setBatteryHealth] = useState("")
  const [batteryReplaced, setBatteryReplaced] = useState<boolean | null>(null)
  const [faceIdWorking, setFaceIdWorking] = useState<boolean | null>(null)

  const [currentPhotos, setCurrentPhotos] = useState<Record<string, string>>({})

  // Step 3: iPhone souhaité (skipped if coming from listing)
  const [desiredModel, setDesiredModel] = useState<iPhoneModel | "">("")
  const [desiredCapacity, setDesiredCapacity] = useState<Capacity | "">("")
  const [minCondition, setMinCondition] = useState<Condition | "">("")
  const [maxBudget, setMaxBudget] = useState("")

  // Step 4: Mes informations
  const [clientName, setClientName] = useState("")
  const [clientEmail, setClientEmail] = useState("")
  const [clientPhone, setClientPhone] = useState("")
  const [clientCity, setClientCity] = useState("")

  const [currentValidCapacities, setCurrentValidCapacities] = useState<Capacity[]>([])

  // Pré-remplir les infos si l'utilisateur est connecté
  useEffect(() => {
    const session = getSession()
    if (session?.user) {
      setClientName(session.user.name || "")
      setClientEmail(session.user.email || "")
      setClientPhone(session.user.phone || "")
      setClientCity(session.user.city || "")
    }
  }, [])
  const [desiredValidCapacities, setDesiredValidCapacities] = useState<Capacity[]>([])
  const [targetListing, setTargetListing] = useState<Listing | null>(null)

  useEffect(() => {
    if (currentModel) {
      const validCaps = getValidCapacities(currentModel)
      setCurrentValidCapacities(validCaps)
      if (currentCapacity && !validCaps.includes(currentCapacity)) {
        setCurrentCapacity("")
      }
    } else {
      setCurrentValidCapacities([])
    }
  }, [currentModel])

  useEffect(() => {
    if (desiredModel) {
      const validCaps = getValidCapacities(desiredModel)
      setDesiredValidCapacities(validCaps)
      if (desiredCapacity && !validCaps.includes(desiredCapacity)) {
        setDesiredCapacity("")
      }
    } else {
      setDesiredValidCapacities([])
    }
  }, [desiredModel])

  // Pre-fill desired product if coming from a listing
  useEffect(() => {
    if (listingId) {
      fetch(`/api/listings/${listingId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.listing) {
            setTargetListing(data.listing)
            setDesiredModel(data.listing.model)
            setDesiredCapacity(data.listing.capacity)
            setMinCondition(data.listing.condition)
            setCurrentStep(1)
          }
        })
        .catch(console.error)
    }
  }, [listingId])

  const totalSteps = listingId ? 4 : 5
  const adjustedStep = listingId && currentStep > 2 ? currentStep + 1 : currentStep
  const progress = (adjustedStep / 5) * 100

  const canProceedStep1 =
    currentModel &&
    currentCapacity &&
    currentCondition &&
    screenStatus &&
    batteryHealth &&
    batteryReplaced !== null &&
    faceIdWorking !== null

  const requiredPhotoSlots = ["front", "back"]
  const canProceedStep2 = requiredPhotoSlots.every((slot) => currentPhotos[slot])

  const canProceedStep3 = desiredModel && desiredCapacity && minCondition
  const canProceedStep4 = clientName && clientPhone && clientCity

  const handleNext = () => {
    if (listingId && currentStep === 2) {
      setCurrentStep(4 as Step)
    } else if (currentStep < 5) {
      setCurrentStep((currentStep + 1) as Step)
    }
  }

  const handleBack = () => {
    if (listingId && currentStep === 4) {
      setCurrentStep(2 as Step)
    } else if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step)
    }
  }

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async () => {
    setSubmitting(true)
    setSubmitError(null)

    // 1. Uploader les photos sur Cloudinary pour qu'elles soient cliquables
    //    dans le message WhatsApp et consultables côté admin.
    //    L'ordre des slots ("front" puis "back") est conservé pour que le
    //    premier lien dans WhatsApp soit la Face et le second le Dos.
    const photoEntries: Array<{ slot: string; dataUri: string }> = []
    for (const slot of ["front", "back"]) {
      const v = currentPhotos[slot]
      if (v) photoEntries.push({ slot, dataUri: v })
    }

    let uploadedPhotoUrls: string[] = []
    if (photoEntries.length > 0) {
      try {
        const results = await Promise.all(
          photoEntries.map((p) => uploadDataUriToCloudinary(p.dataUri, "exchanges")),
        )
        uploadedPhotoUrls = results.map((r) => r.url)
      } catch (err) {
        console.error("Photo upload error:", err)
        setSubmitError(
          err instanceof UploadError
            ? `Échec de l'envoi des photos : ${err.message}`
            : "Impossible d'envoyer vos photos. Vérifiez votre connexion et réessayez.",
        )
        setSubmitting(false)
        return
      }
    }

    const conditionDetails: PhoneConditionDetails = {
      screenStatus: screenStatus as "never_changed" | "changed" | "cracked",
      batteryHealth: Number.parseInt(batteryHealth),
      batteryReplaced: batteryReplaced!,
      faceIdWorking: faceIdWorking!,
    }

    const exchangeDetails: ExchangeDetails = {
      currentModel: currentModel as iPhoneModel,
      currentCapacity: currentCapacity as Capacity,
      currentCondition: currentCondition as Condition,
      currentPhotos: uploadedPhotoUrls,
      conditionDetails,
      desiredModel: desiredModel as iPhoneModel,
      desiredCapacity: desiredCapacity as Capacity,
      minCondition: minCondition as Condition,
      maxBudgetCFA: maxBudget ? Number.parseInt(maxBudget) : undefined,
    }

    // Create lead in database — on stocke aussi les URLs Cloudinary
    // (légères) pour la traçabilité côté admin.
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "EXCHANGE",
          listingId: targetListing?.id || null,
          sellerId: targetListing?.sellerId || null,
          clientName,
          clientEmail: clientEmail || null,
          clientPhone,
          clientCity,
          message: `Échange: ${currentModel} ${currentCapacity} ${currentCondition}`,
          exchangeDetails,
        }),
      })

      if (!res.ok) {
        let errMsg = "Erreur lors de l'envoi de la demande. Réessayez ou contactez-nous."
        if (res.status === 413) errMsg = "La demande est trop volumineuse. Réessayez."
        try {
          const data = await res.json()
          if (data?.error) errMsg = data.error
        } catch {}
        setSubmitError(errMsg)
        setSubmitting(false)
        return
      }

      const data = await res.json()
      if (data.lead?.id && typeof window !== "undefined") {
        try {
          const myExchanges: string[] = JSON.parse(localStorage.getItem("my-exchanges") || "[]")
          myExchanges.push(data.lead.id)
          localStorage.setItem("my-exchanges", JSON.stringify(myExchanges))
        } catch {
          // localStorage peut être bloqué (mode privé Safari) — non bloquant
        }
      }
    } catch (err) {
      console.error("Error creating lead:", err)
      setSubmitError("Connexion impossible. Vérifiez votre réseau et réessayez.")
      setSubmitting(false)
      return
    }

    // Si on a une annonce spécifique, ouvrir WhatsApp du vendeur
    if (targetListing?.seller?.whatsapp) {
      const message = formatExchangeMessage(targetListing, exchangeDetails, clientName, clientPhone, clientCity)
      const whatsappUrl = buildWhatsAppLink(targetListing.seller.whatsapp, message)
      window.open(whatsappUrl, "_blank")
    }

    setSubmitting(false)
    setSubmitted(true)
  }

  // Écran de succès après soumission
  if (submitted) {
    return (
      <div className="min-h-screen bg-neutral-100">
        <Header />
        <div className="max-w-2xl mx-auto px-4 py-16">
          <div className="bg-white rounded-2xl border border-neutral-200 p-8 text-center">
            <div className="w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-3">Demande envoyée avec succès !</h1>
            <p className="text-neutral-400 text-sm mb-6 leading-relaxed max-w-md mx-auto">
              {targetListing 
                ? "Votre demande d'échange a été envoyée au vendeur via WhatsApp. Il vous contactera sous peu."
                : "Votre demande d'échange a été enregistrée. Nos vendeurs partenaires vous contacteront sous 24h."}
            </p>
            
            <div className="bg-neutral-100 rounded-xl p-4 text-left text-sm mb-6 max-w-sm mx-auto">
              <p className="font-semibold text-gray-900 mb-2">Récapitulatif :</p>
              <p className="text-neutral-500">
                <span className="font-medium">Votre iPhone :</span> {currentModel} {currentCapacity}
              </p>
              <p className="text-neutral-500">
                <span className="font-medium">iPhone souhaité :</span> {desiredModel} {desiredCapacity}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => router.push("/boutique")}
                className="px-6 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all"
              >
                Voir la boutique
              </button>
              <button
                onClick={() => router.push("/")}
                className="px-6 py-3 border border-neutral-200 text-neutral-500 rounded-xl font-semibold hover:bg-neutral-100 transition-colors"
              >
                Retour à l'accueil
              </button>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-100 overflow-x-hidden">
      <Header />

      <div className="max-w-3xl mx-auto px-4 lg:px-8 py-12 pb-28 md:pb-12">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <RefreshCw className="w-7 h-7 text-brand-800" />
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Échanger mon iPhone</h1>
          <p className="text-neutral-400 text-sm">Remplissez le formulaire en {totalSteps} étapes simples</p>
        </div>

        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
            <span>
              Étape {listingId && currentStep > 2 ? currentStep - 1 : currentStep} sur {totalSteps}
            </span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-neutral-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-brand-800 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Form */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8">
          {/* Step 1: Mon iPhone actuel */}
          {currentStep === 1 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Mon iPhone actuel</h2>
              <p className="text-gray-600 mb-6">Décrivez l'iPhone que vous souhaitez échanger</p>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Modèle <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={currentModel}
                    onChange={(e) => setCurrentModel(e.target.value as iPhoneModel)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  >
                    <option value="">Sélectionnez un modèle</option>
                    {iPhoneModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Capacité <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={currentCapacity}
                    onChange={(e) => setCurrentCapacity(e.target.value as Capacity)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                    disabled={!currentModel}
                  >
                    <option value="">Sélectionnez la capacité</option>
                    {currentValidCapacities.map((capacity) => (
                      <option key={capacity} value={capacity}>
                        {capacity}
                      </option>
                    ))}
                  </select>
                  {currentModel && (
                    <p className="text-xs text-neutral-400 mt-1">Capacités disponibles pour {currentModel}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    État général <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={currentCondition}
                    onChange={(e) => setCurrentCondition(e.target.value as Condition)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  >
                    <option value="">Sélectionnez l'état</option>
                    {conditions.map((condition) => (
                      <option key={condition} value={condition}>
                        {condition}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                    État de l'écran <span className="text-red-500">*</span>
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                      <input
                        type="radio"
                        name="screenStatus"
                        value="never_changed"
                        checked={screenStatus === "never_changed"}
                        onChange={(e) => setScreenStatus(e.target.value as "never_changed")}
                        className="w-4 h-4 text-brand-800"
                      />
                      <span className="text-gray-900 text-sm">Jamais changé / Bon état</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                      <input
                        type="radio"
                        name="screenStatus"
                        value="changed"
                        checked={screenStatus === "changed"}
                        onChange={(e) => setScreenStatus(e.target.value as "changed")}
                        className="w-4 h-4 text-brand-800"
                      />
                      <span className="text-gray-900 text-sm">Écran changé</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors">
                      <input
                        type="radio"
                        name="screenStatus"
                        value="cracked"
                        checked={screenStatus === "cracked"}
                        onChange={(e) => setScreenStatus(e.target.value as "cracked")}
                        className="w-4 h-4 text-brand-800"
                      />
                      <span className="text-gray-900 text-sm">Fissuré</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    État de la batterie <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={batteryHealth}
                    onChange={(e) => setBatteryHealth(e.target.value)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  >
                    <option value="">Sélectionnez un état</option>
                    <option value="100">100 % (parfaite)</option>
                    <option value="95">95 - 99 % (très bonne)</option>
                    <option value="90">90 - 94 % (bonne)</option>
                    <option value="85">85 - 89 % (correcte)</option>
                    <option value="80">80 - 84 % (acceptable)</option>
                    <option value="75">75 - 79 % (à surveiller)</option>
                    <option value="70">Moins de 75 % (à remplacer)</option>
                  </select>
                  <p className="text-xs text-neutral-400 mt-1">Vérifiez dans Réglages → Batterie → État de la batterie</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                    Batterie changée ? <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors flex-1">
                      <input
                        type="radio"
                        name="batteryReplaced"
                        checked={batteryReplaced === false}
                        onChange={() => setBatteryReplaced(false)}
                        className="w-4 h-4 text-brand-800"
                      />
                      <span className="text-gray-900 text-sm">Jamais changée</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors flex-1">
                      <input
                        type="radio"
                        name="batteryReplaced"
                        checked={batteryReplaced === true}
                        onChange={() => setBatteryReplaced(true)}
                        className="w-4 h-4 text-brand-800"
                      />
                      <span className="text-gray-900 text-sm">Changée</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-3">
                    Face ID fonctionne ? <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors flex-1">
                      <input
                        type="radio"
                        name="faceIdWorking"
                        checked={faceIdWorking === true}
                        onChange={() => setFaceIdWorking(true)}
                        className="w-4 h-4 text-brand-800"
                      />
                      <span className="text-gray-900 text-sm">Fonctionne</span>
                    </label>
                    <label className="flex items-center gap-3 p-3 border border-neutral-200 rounded-xl cursor-pointer hover:bg-neutral-100 transition-colors flex-1">
                      <input
                        type="radio"
                        name="faceIdWorking"
                        checked={faceIdWorking === false}
                        onChange={() => setFaceIdWorking(false)}
                        className="w-4 h-4 text-brand-800"
                      />
                      <span className="text-gray-900 text-sm">Ne fonctionne pas</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && <PhotoUploadStep photos={currentPhotos} onPhotosChange={setCurrentPhotos} />}

          {/* Step 3: iPhone souhaité (only if not from listing) */}
          {currentStep === 3 && !listingId && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">iPhone souhaité</h2>
              <p className="text-gray-600 mb-6">Quel iPhone recherchez-vous ?</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Modèle souhaité <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={desiredModel}
                    onChange={(e) => setDesiredModel(e.target.value as iPhoneModel)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  >
                    <option value="">Sélectionnez un modèle</option>
                    {iPhoneModels.map((model) => (
                      <option key={model} value={model}>
                        {model}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Capacité souhaitée <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={desiredCapacity}
                    onChange={(e) => setDesiredCapacity(e.target.value as Capacity)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                    disabled={!desiredModel}
                  >
                    <option value="">Sélectionnez la capacité</option>
                    {desiredValidCapacities.map((capacity) => (
                      <option key={capacity} value={capacity}>
                        {capacity}
                      </option>
                    ))}
                  </select>
                  {desiredModel && (
                    <p className="text-xs text-neutral-400 mt-1">Capacités disponibles pour {desiredModel}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    État minimum accepté <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={minCondition}
                    onChange={(e) => setMinCondition(e.target.value as Condition)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  >
                    <option value="">Sélectionnez l'état</option>
                    {conditions.map((condition) => (
                      <option key={condition} value={condition}>
                        {condition}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Budget maximum à ajouter (CFA) - Optionnel
                  </label>
                  <input
                    type="number"
                    value={maxBudget}
                    onChange={(e) => setMaxBudget(e.target.value)}
                    placeholder="Ex: 100000"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                  <p className="text-xs text-neutral-400 mt-1">
                    Montant maximum que vous êtes prêt à ajouter pour la différence
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Mes informations */}
          {currentStep === 4 && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Mes informations</h2>
              <p className="text-gray-600 mb-6">Comment pouvons-nous vous contacter ?</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Nom complet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Votre nom"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">Email - Optionnel</label>
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="votre@email.com"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Numéro WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="+221 77 XXX XX XX"
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-2">
                    Ville <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={clientCity}
                    onChange={(e) => setClientCity(e.target.value)}
                    className="w-full px-4 py-3 bg-neutral-100 border-0 rounded-xl focus:ring-2 focus:ring-brand-500 text-sm"
                  >
                    <option value="">Ex: Dakar</option>
                    {cities.map((city) => (
                      <option key={city} value={city}>
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 5: Récapitulatif */}
          {currentStep === 5 && (
            <div>
              <div className="text-center mb-6">
                <div className="w-14 h-14 bg-green-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-7 h-7 text-green-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-1">Récapitulatif</h2>
                <p className="text-neutral-400 text-sm">Vérifiez vos informations avant envoi</p>
              </div>

              <div className="space-y-4">
                <div className="bg-neutral-100 rounded-xl p-4">
                  <h3 className="font-bold text-gray-900 text-sm mb-3">Mon iPhone actuel</h3>
                  <div className="space-y-2 text-gray-700 text-sm">
                    <p className="font-medium">
                      {currentModel} {currentCapacity} - {currentCondition}
                    </p>
                    <div className="text-sm space-y-1 mt-2 pt-2 border-t">
                      <p>
                        <span className="font-medium">Écran:</span>{" "}
                        {screenStatus === "never_changed"
                          ? "Jamais changé"
                          : screenStatus === "changed"
                            ? "Changé"
                            : "Fissuré"}
                      </p>
                      <p>
                        <span className="font-medium">Batterie:</span> {batteryLabel(batteryHealth)}
                        {batteryReplaced ? " (Changée)" : " (Jamais changée)"}
                      </p>
                      <p>
                        <span className="font-medium">Face ID:</span>{" "}
                        {faceIdWorking ? "Fonctionne" : "Ne fonctionne pas"}
                      </p>
                      <p>
                        <span className="font-medium">Photos:</span> {Object.keys(currentPhotos).length} ajoutée(s)
                      </p>
                    </div>
                  </div>
                </div>

                <div className="bg-neutral-100 rounded-xl p-4">
                  <h3 className="font-bold text-gray-900 text-sm mb-3">iPhone recherché</h3>
                  <p className="text-sm text-gray-700">
                    {desiredModel} {desiredCapacity} - Minimum {minCondition}
                  </p>
                  {maxBudget && (
                    <p className="text-xs text-neutral-400 mt-1">
                      Budget différence max : {Number.parseInt(maxBudget).toLocaleString()} CFA
                    </p>
                  )}
                </div>

                <div className="bg-neutral-100 rounded-xl p-4">
                  <h3 className="font-bold text-gray-900 text-sm mb-3">Mes coordonnées</h3>
                  <div className="space-y-1 text-sm text-gray-700">
                    <p>{clientName}</p>
                    {clientEmail && <p>{clientEmail}</p>}
                    <p>{clientPhone}</p>
                    <p>{clientCity}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-neutral-200 bg-white/95 backdrop-blur-md shadow-[0_-4px_20px_rgba(0,0,0,0.06)] md:static md:z-0 md:border-0 md:bg-transparent md:shadow-none">
          <div className="max-w-3xl mx-auto px-4 lg:px-8 flex flex-col gap-2 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:py-0 md:pb-0 md:mt-8">
            {submitError && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-sm text-red-700">
                {submitError}
              </div>
            )}
            <div className="flex gap-3">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="flex-1 px-6 py-3 border border-neutral-200 text-neutral-500 rounded-xl font-semibold hover:bg-neutral-100 transition-colors"
                >
                  Retour
                </button>
              )}
              {currentStep < 5 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={
                    (currentStep === 1 && !canProceedStep1) ||
                    (currentStep === 2 && !canProceedStep2) ||
                    (currentStep === 3 && !canProceedStep3) ||
                    (currentStep === 4 && !canProceedStep4)
                  }
                  className="flex-1 px-6 py-3 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-brand-800/20"
                >
                  Continuer
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-green-500 text-white rounded-xl font-semibold hover:bg-green-600 disabled:bg-neutral-300 disabled:cursor-not-allowed transition-all hover:shadow-lg hover:shadow-green-500/20"
                >
                  {submitting ? "Envoi en cours..." : "Envoyer ma demande"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
