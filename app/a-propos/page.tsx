import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Shield, Users, Smartphone, TrendingUp } from "lucide-react"

export default function AboutPage() {
  const features = [
    { icon: Shield, title: "Vendeurs Vérifiés", desc: "Tous nos vendeurs partenaires sont soigneusement vérifiés pour garantir la qualité et la fiabilité de leurs services.", color: "bg-brand-50 text-brand-800" },
    { icon: Users, title: "Communauté Active", desc: "Rejoignez une communauté grandissante d'acheteurs et vendeurs d'iPhones à travers tout le Sénégal.", color: "bg-green-50 text-green-600" },
    { icon: Smartphone, title: "Large Sélection", desc: "Accédez à un catalogue complet d'iPhones de tous modèles, capacités et états, à des prix compétitifs.", color: "bg-orange-50 text-orange-500" },
    { icon: TrendingUp, title: "Processus Simple", desc: "Achetez ou échangez votre iPhone en quelques clics grâce à notre processus simplifié et notre intégration WhatsApp.", color: "bg-gold-50 text-gold-600" },
  ]

  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />

      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-12 md:py-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">À propos de DIAMOV</h1>
          <p className="text-neutral-400 max-w-lg mx-auto">
            La marketplace #1 pour acheter et échanger des iPhones au Sénégal
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-10 mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Notre Mission</h2>
          <p className="text-neutral-500 leading-relaxed mb-4 text-sm">
            DIAMOV a été créé pour simplifier l'achat et l'échange d'iPhones au Sénégal. Nous connectons les
            acheteurs avec des vendeurs vérifiés et de confiance, offrant une expérience sécurisée et transparente pour
            tous.
          </p>
          <p className="text-neutral-500 leading-relaxed text-sm">
            Notre plateforme facilite les transactions en permettant un contact direct via WhatsApp, éliminant les
            intermédiaires inutiles et garantissant des prix justes pour tous.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {features.map((f) => (
            <div key={f.title} className="bg-white rounded-2xl border border-neutral-200 p-6">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                <f.icon className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-neutral-400 leading-relaxed text-sm">{f.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-brand-800 text-white rounded-2xl p-8 md:p-10 text-center">
          <h2 className="text-2xl font-bold mb-3">Contactez-nous</h2>
          <p className="text-brand-200 mb-6">Une question ? Notre équipe est là pour vous aider.</p>
          <div className="space-y-2 text-sm">
            <p><strong>Email:</strong> ndongoamedy@gmail.com</p>
            <p><strong>Téléphone:</strong> +221 77 751 55 63</p>
            <p><strong>Adresse:</strong> Dakar, Sénégal</p>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}
