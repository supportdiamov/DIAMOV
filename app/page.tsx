import Link from "next/link"
import { Search, RefreshCw, ChevronDown, ShieldCheck, Smartphone, MessageCircle, ArrowRight, Star, MapPin, Store } from "lucide-react"
import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { ProductCard } from "@/components/product-card"
import { prisma } from "@/lib/prisma"

/** Toujours relire le catalogue : sinon une annonce marquée « vendue » reste affichée tant que la page est en cache. */
export const dynamic = "force-dynamic"

export default async function HomePage() {
  const featuredListings = await prisma.listing.findMany({
    where: { status: "PUBLISHED", featuredUntil: { gte: new Date() } },
    include: { seller: true },
    orderBy: { featuredUntil: "desc" },
    take: 4,
  })

  const recentListings = await prisma.listing.findMany({
    where: { status: "PUBLISHED" },
    include: { seller: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  })

  const totalListings = await prisma.listing.count({ where: { status: "PUBLISHED" } })
  const totalSellers = await prisma.seller.count({ where: { verified: true } })

  return (
    <div className="min-h-screen bg-neutral-100 overflow-x-hidden">
      <Header />

      {/* Hero Section */}
      <section className="relative bg-brand-800 overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-700 rounded-full -translate-y-1/2 translate-x-1/3 opacity-60" />
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-900 rounded-full translate-y-1/2 -translate-x-1/3 opacity-40" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-600 rounded-full opacity-10" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-20 md:py-28 lg:py-32">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gold-500/20 text-gold-400 rounded-full text-sm font-medium mb-6 backdrop-blur-sm">
              <Star className="w-4 h-4 fill-current" />
              La marketplace #1 des iPhones au Sénégal
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-[1.1] tracking-tight">
              Achetez, vendez et
              <br />
              <span className="text-gold-500">échangez</span> votre iPhone
            </h1>

            <p className="text-lg md:text-xl text-brand-200 max-w-xl leading-relaxed mb-10">
              Vendeurs vérifiés, prix transparents, contact direct via WhatsApp. Simple, rapide et sécurisé.
            </p>

            {/* Search Bar */}
            <div className="bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-2xl shadow-brand-900/30 max-w-xl">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-300" />
                <input
                  type="text"
                  placeholder="Rechercher un iPhone..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl text-gray-900 focus:outline-none text-sm"
                />
              </div>
              <Link
                href="/boutique"
                className="px-6 py-3.5 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/30 whitespace-nowrap text-center text-sm"
              >
                Rechercher
              </Link>
            </div>

            {/* Quick actions */}
            <div className="flex flex-wrap gap-3 mt-6">
              <Link
                href="/echanger"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white text-sm font-medium hover:bg-white/20 transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                Échanger mon iPhone
              </Link>
              <Link
                href="/seller/apply"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white text-sm font-medium hover:bg-white/20 transition-all"
              >
                <Store className="w-4 h-4" />
                Devenir vendeur
              </Link>
            </div>

            {/* Stats — version mobile/tablette (l'encart flottant ci-dessous est caché sous lg) */}
            <div className="lg:hidden mt-10 grid grid-cols-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-4 sm:p-6 divide-x divide-white/20">
              <div className="text-center px-2">
                <div className="text-2xl sm:text-3xl font-bold text-white">{totalListings}+</div>
                <div className="text-brand-200 text-xs sm:text-sm">Annonces</div>
              </div>
              <div className="text-center px-2">
                <div className="text-2xl sm:text-3xl font-bold text-white">{totalSellers}</div>
                <div className="text-brand-200 text-xs sm:text-sm">Vendeurs vérifiés</div>
              </div>
              <div className="text-center px-2">
                <div className="text-2xl sm:text-3xl font-bold text-gold-500">100%</div>
                <div className="text-brand-200 text-xs sm:text-sm">Confiance</div>
              </div>
            </div>
          </div>

          {/* Stats floating card — desktop uniquement */}
          <div className="hidden lg:flex absolute bottom-8 right-8 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-white">{totalListings}+</div>
              <div className="text-brand-200 text-sm">Annonces</div>
            </div>
            <div className="w-px bg-white/20" />
            <div className="text-center">
              <div className="text-3xl font-bold text-white">{totalSellers}</div>
              <div className="text-brand-200 text-sm">Vendeurs vérifiés</div>
            </div>
            <div className="w-px bg-white/20" />
            <div className="text-center">
              <div className="text-3xl font-bold text-gold-500">100%</div>
              <div className="text-brand-200 text-sm">Confiance</div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Bar */}
      <section className="bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-brand-50 rounded-xl flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-brand-800" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">Vendeurs vérifiés</div>
                <div className="text-xs text-neutral-400">Contrôle qualité</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-orange-50 rounded-xl flex items-center justify-center shrink-0">
                <MessageCircle className="w-5 h-5 text-orange-500" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">Contact WhatsApp</div>
                <div className="text-xs text-neutral-400">Réponse rapide</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gold-50 rounded-xl flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5 text-gold-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">iPhones garantis</div>
                <div className="text-xs text-neutral-400">État vérifié</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-sm font-semibold text-gray-900">Partout au Sénégal</div>
                <div className="text-xs text-neutral-400">Dakar, Thiès, Saint-Louis...</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      {featuredListings.length > 0 && (
        <section className="py-14 md:py-16">
          <div className="max-w-7xl mx-auto px-4 lg:px-8">
            <div className="flex items-end justify-between mb-8">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-orange-50 text-orange-500 rounded-lg text-xs font-semibold mb-3">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  BOOSTÉ
                </div>
                <h2 className="text-2xl md:text-3xl font-bold text-gray-900">À la une</h2>
              </div>
              <Link
                href="/boutique"
                className="hidden md:inline-flex items-center gap-1.5 text-brand-800 hover:text-brand-600 font-medium text-sm transition-colors"
              >
                Tout voir
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {featuredListings.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section id="comment-ca-marche" className="bg-white py-16 md:py-20 scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">Comment ça marche ?</h2>
            <p className="text-neutral-400 text-lg max-w-lg mx-auto">Trois étapes simples pour acheter ou échanger votre iPhone</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: "1", icon: Search, title: "Parcourez la boutique", desc: "Explorez notre catalogue d'iPhones vérifiés. Filtrez par modèle, prix, état et ville.", color: "brand" },
              { step: "2", icon: MessageCircle, title: "Contactez le vendeur", desc: "Cliquez sur \"Acheter\" ou \"Échanger\" pour contacter directement via WhatsApp.", color: "orange" },
              { step: "3", icon: ShieldCheck, title: "Finalisez en sécurité", desc: "Rencontrez le vendeur, vérifiez l'appareil et finalisez votre achat en confiance.", color: "gold" },
            ].map((item) => (
              <div key={item.step} className="relative p-8 rounded-2xl bg-neutral-100 hover:bg-white hover:shadow-xl hover:shadow-neutral-200/50 transition-all duration-300 group">
                <div className="flex items-center gap-4 mb-5">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    item.color === "brand" ? "bg-brand-50 text-brand-800" :
                    item.color === "orange" ? "bg-orange-50 text-orange-500" :
                    "bg-gold-50 text-gold-600"
                  }`}>
                    <item.icon className="w-6 h-6" />
                  </div>
                  <span className="text-5xl font-bold text-neutral-200 group-hover:text-neutral-300 transition-colors">{item.step}</span>
                </div>
                <h3 className="text-xl font-bold mb-3 text-gray-900">{item.title}</h3>
                <p className="text-neutral-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Listings */}
      <section className="py-14 md:py-16">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900">Annonces récentes</h2>
              <p className="text-neutral-400 mt-1">Découvrez les dernières offres disponibles</p>
            </div>
            <Link
              href="/boutique"
              className="hidden md:inline-flex items-center gap-1.5 text-brand-800 hover:text-brand-600 font-medium text-sm transition-colors"
            >
              Tout voir
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentListings.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>

          <div className="text-center mt-10">
            <Link
              href="/boutique"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-brand-800 text-white rounded-xl font-semibold hover:bg-brand-700 transition-all hover:shadow-lg hover:shadow-brand-800/20"
            >
              Voir toutes les annonces
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="bg-white py-16 md:py-20 scroll-mt-20">
        <div className="max-w-3xl mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 text-gray-900">Questions fréquentes</h2>
            <p className="text-neutral-400 text-lg">Tout ce que vous devez savoir</p>
          </div>

          <div className="space-y-3">
            {[
              {
                question: "Comment puis-je acheter un iPhone ?",
                answer: "Parcourez notre boutique, sélectionnez l'iPhone qui vous intéresse, puis cliquez sur 'Acheter' pour contacter le vendeur directement via WhatsApp.",
              },
              {
                question: "Les vendeurs sont-ils vérifiés ?",
                answer: "Oui, tous nos vendeurs partenaires sont vérifiés par notre équipe. Vous pouvez identifier les vendeurs vérifiés grâce au badge sur leur profil.",
              },
              {
                question: "Comment fonctionne l'échange d'iPhone ?",
                answer: "Remplissez le formulaire d'échange en 4 étapes simples : décrivez votre iPhone actuel, choisissez le modèle souhaité, fournissez vos coordonnées, puis contactez le vendeur via WhatsApp.",
              },
              {
                question: "Puis-je vendre mon iPhone sur la plateforme ?",
                answer: "Pour vendre sur DIAMOV, vous devez devenir vendeur partenaire. Cliquez sur 'Devenir vendeur' et remplissez le formulaire de candidature.",
              },
              {
                question: "Quels sont les modes de paiement acceptés ?",
                answer: "Les modes de paiement sont convenus entre l'acheteur et le vendeur. Nous recommandons Wave, Orange Money, ou espèces en main propre.",
              },
              {
                question: "Que faire en cas de problème ?",
                answer: "Si vous rencontrez un problème, contactez-nous immédiatement via notre page de contact. Nous prendrons les mesures nécessaires.",
              },
            ].map((faq, index) => (
              <details key={index} className="rounded-xl border border-neutral-200 group">
                <summary className="px-6 py-4 cursor-pointer flex items-center justify-between font-semibold text-gray-900 hover:text-brand-800 transition-colors">
                  {faq.question}
                  <ChevronDown className="w-5 h-5 text-neutral-300 group-open:rotate-180 transition-transform" />
                </summary>
                <div className="px-6 pb-5 text-neutral-400 leading-relaxed">{faq.answer}</div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-brand-800 py-16 md:py-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brand-700 rounded-full -translate-y-1/2 translate-x-1/3 opacity-50" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-brand-900 rounded-full translate-y-1/2 -translate-x-1/3 opacity-40" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4 text-white">Prêt à vendre vos iPhone ?</h2>
          <p className="text-xl text-brand-200 mb-8 leading-relaxed max-w-lg mx-auto">
            Rejoignez notre réseau de vendeurs vérifiés et touchez des milliers d'acheteurs
          </p>
          <Link
            href="/seller/apply"
            className="inline-flex items-center gap-2 px-8 py-4 bg-orange-500 text-white rounded-xl font-semibold hover:bg-orange-600 transition-all shadow-lg shadow-orange-500/30 text-lg"
          >
            Devenir vendeur partenaire
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  )
}
