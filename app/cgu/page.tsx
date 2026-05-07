import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation | DIAMOV",
  description:
    "Conditions générales d'utilisation de la marketplace DIAMOV : règles, droits et obligations des utilisateurs.",
  alternates: { canonical: "/cgu" },
  robots: { index: true, follow: true },
}

export default function CGUPage() {
  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Conditions Générales d'Utilisation</h1>
        
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 space-y-6">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Objet</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Les présentes Conditions Générales d'Utilisation (CGU) régissent l'utilisation de la plateforme DIAMOV, 
              accessible à l'adresse diamov.com. DIAMOV est une marketplace permettant la mise en relation entre 
              vendeurs d'iPhones et acheteurs potentiels au Sénégal.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">2. Inscription et Compte Utilisateur</h2>
            <p className="text-neutral-600 text-sm leading-relaxed mb-3">
              L'inscription sur DIAMOV est gratuite. L'utilisateur s'engage à fournir des informations exactes et à jour. 
              Chaque utilisateur est responsable de la confidentialité de ses identifiants de connexion.
            </p>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Pour devenir vendeur, une vérification d'identité est requise. Les vendeurs doivent fournir une pièce 
              d'identité valide (CNI) et des informations sur leur activité commerciale.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">3. Rôle de DIAMOV</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              DIAMOV agit uniquement en tant qu'intermédiaire de mise en relation. La plateforme ne participe pas 
              directement aux transactions entre vendeurs et acheteurs. DIAMOV ne peut être tenu responsable des 
              litiges survenant entre les parties.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">4. Obligations des Vendeurs</h2>
            <ul className="text-neutral-600 text-sm leading-relaxed space-y-2">
              <li>• Fournir des descriptions exactes et des photos réelles des produits</li>
              <li>• Indiquer l'état réel des iPhones (neuf, bon état, etc.)</li>
              <li>• Respecter les prix affichés sur la plateforme</li>
              <li>• Répondre aux demandes des acheteurs dans un délai raisonnable</li>
              <li>• Ne pas vendre de produits volés ou contrefaits</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Obligations des Acheteurs</h2>
            <ul className="text-neutral-600 text-sm leading-relaxed space-y-2">
              <li>• Vérifier l'état du produit avant tout achat</li>
              <li>• Effectuer les transactions de manière honnête</li>
              <li>• Signaler tout comportement suspect à DIAMOV</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">6. Propriété Intellectuelle</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Tous les contenus présents sur DIAMOV (logo, textes, images, design) sont protégés par le droit 
              de la propriété intellectuelle. Toute reproduction non autorisée est interdite.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">7. Sanctions</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              DIAMOV se réserve le droit de suspendre ou supprimer tout compte en cas de non-respect des présentes 
              CGU, notamment en cas de fraude, fausses déclarations ou comportement inapproprié.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">8. Modification des CGU</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              DIAMOV se réserve le droit de modifier les présentes CGU à tout moment. Les utilisateurs seront 
              informés de toute modification importante.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">9. Contact</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Pour toute question concernant ces CGU, contactez-nous à : <a href="mailto:contact@diamov.com" className="text-brand-800 hover:underline">contact@diamov.com</a>
            </p>
          </section>

          <p className="text-neutral-400 text-xs pt-4 border-t">
            Dernière mise à jour : Mai 2026
          </p>
        </div>
      </div>

      <Footer />
    </div>
  )
}
