import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Shield, Users, Smartphone, TrendingUp, CheckCircle, Mail, MapPin } from "lucide-react"
import { prisma } from "@/lib/prisma"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "À propos de DIAMOV | Marketplace iPhone au Sénégal",
  description:
    "DIAMOV, la marketplace #1 d'iPhones au Sénégal : vendeurs vérifiés, transactions sécurisées, contact WhatsApp direct. Découvrez notre mission et notre équipe.",
  keywords: ["DIAMOV", "à propos", "marketplace iPhone Sénégal", "Dakar"],
  alternates: { canonical: "/a-propos" },
  openGraph: {
    title: "À propos de DIAMOV",
    description: "La marketplace #1 d'iPhones au Sénégal.",
    url: "/a-propos",
    type: "website",
  },
}

export default async function AboutPage() {
  const totalListings = await prisma.listing.count({ where: { status: "PUBLISHED" } })
  const totalSellers = await prisma.seller.count({ where: { verified: true } })
  const totalLeads = await prisma.lead.count()

  const features = [
    { icon: Shield, title: "Vendeurs Vérifiés", desc: "Tous nos vendeurs partenaires sont soigneusement vérifiés pour garantir la qualité et la fiabilité de leurs services.", color: "bg-brand-50 text-brand-800" },
    { icon: Users, title: "Communauté Active", desc: "Rejoignez une communauté grandissante d'acheteurs et vendeurs d'iPhones à travers tout le Sénégal.", color: "bg-green-50 text-green-600" },
    { icon: Smartphone, title: "Large Sélection", desc: "Accédez à un catalogue complet d'iPhones de tous modèles, capacités et états, à des prix compétitifs.", color: "bg-orange-50 text-orange-500" },
    { icon: TrendingUp, title: "Processus Simple", desc: "Achetez ou échangez votre iPhone en quelques clics grâce à notre processus simplifié et notre intégration WhatsApp.", color: "bg-gold-50 text-gold-600" },
  ]

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      {/* Hero Section */}
      <div className="bg-brand-800 text-white py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 lg:px-8 text-center">
          <img src="/logo-diamov.png" alt="DIAMOV" className="h-16 w-auto mx-auto mb-6" />
          <h1 className="text-3xl md:text-4xl font-bold mb-4">À propos de DIAMOV</h1>
          <p className="text-brand-200 max-w-lg mx-auto text-lg">
            La marketplace #1 pour acheter et échanger des iPhones au Sénégal
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-12 md:py-16">
        {/* Stats dynamiques */}
        <div className="grid grid-cols-3 gap-4 -mt-20 mb-12">
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 text-center shadow-lg">
            <div className="text-3xl md:text-4xl font-bold text-brand-800 mb-1">{totalListings}+</div>
            <div className="text-neutral-400 text-sm">Annonces</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 text-center shadow-lg">
            <div className="text-3xl md:text-4xl font-bold text-green-600 mb-1">{totalSellers}</div>
            <div className="text-neutral-400 text-sm">Vendeurs vérifiés</div>
          </div>
          <div className="bg-white rounded-2xl border border-neutral-200 p-6 text-center shadow-lg">
            <div className="text-3xl md:text-4xl font-bold text-orange-500 mb-1">{totalLeads}+</div>
            <div className="text-neutral-400 text-sm">Demandes traitées</div>
          </div>
        </div>

        {/* Mission */}
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-10 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Notre Mission</h2>
          <p className="text-neutral-500 leading-relaxed mb-4">
            DIAMOV a été créé pour simplifier l'achat et l'échange d'iPhones au Sénégal. Nous connectons les
            acheteurs avec des vendeurs vérifiés et de confiance, offrant une expérience sécurisée et transparente pour
            tous.
          </p>
          <p className="text-neutral-500 leading-relaxed mb-6">
            Notre plateforme facilite les transactions en permettant un contact direct via WhatsApp, éliminant les
            intermédiaires inutiles et garantissant des prix justes pour tous.
          </p>
          
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Vérification d'identité des vendeurs
            </div>
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Contact direct via WhatsApp
            </div>
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Prix transparents et négociables
            </div>
            <div className="flex items-center gap-2 text-sm text-neutral-600">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Couverture nationale (Sénégal)
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl border border-neutral-200 p-6 hover:shadow-lg transition-shadow">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-neutral-400 leading-relaxed text-sm">{f.desc}</p>
            </div>
          ))}
        </div>

        {/* Contact */}
        <div className="bg-brand-800 text-white rounded-2xl p-8 md:p-10">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold mb-3">Contactez-nous</h2>
            <p className="text-brand-200">Une question ? Notre équipe est là pour vous aider.</p>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-6 max-w-md mx-auto">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="text-brand-200 text-xs">Email</div>
                <a href="mailto:contact@diamov.com" className="font-medium hover:text-gold-400 transition-colors">
                  contact@diamov.com
                </a>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <div className="text-brand-200 text-xs">Adresse</div>
                <span className="font-medium">Dakar, Sénégal</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
