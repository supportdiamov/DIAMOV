import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Politique de confidentialité | DIAMOV",
  description:
    "Politique de confidentialité DIAMOV : comment nous collectons, utilisons et protégeons vos données personnelles au Sénégal.",
  alternates: { canonical: "/confidentialite" },
  robots: { index: true, follow: true },
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-neutral-100">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Politique de Confidentialité</h1>
        
        <div className="bg-white rounded-2xl border border-neutral-200 p-6 md:p-8 space-y-6">
          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">1. Introduction</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              DIAMOV s'engage à protéger la vie privée de ses utilisateurs. Cette politique de confidentialité 
              explique comment nous collectons, utilisons et protégeons vos données personnelles.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">2. Données Collectées</h2>
            <p className="text-neutral-600 text-sm leading-relaxed mb-3">Nous collectons les données suivantes :</p>
            <ul className="text-neutral-600 text-sm leading-relaxed space-y-2">
              <li>• <strong>Données d'identification :</strong> nom, prénom, email, numéro de téléphone</li>
              <li>• <strong>Données de localisation :</strong> ville de résidence</li>
              <li>• <strong>Pour les vendeurs :</strong> pièce d'identité (CNI), informations commerciales</li>
              <li>• <strong>Données de navigation :</strong> pages visitées, interactions sur la plateforme</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">3. Utilisation des Données</h2>
            <p className="text-neutral-600 text-sm leading-relaxed mb-3">Vos données sont utilisées pour :</p>
            <ul className="text-neutral-600 text-sm leading-relaxed space-y-2">
              <li>• Créer et gérer votre compte utilisateur</li>
              <li>• Faciliter la mise en relation entre vendeurs et acheteurs</li>
              <li>• Vérifier l'identité des vendeurs</li>
              <li>• Améliorer nos services et l'expérience utilisateur</li>
              <li>• Vous contacter concernant votre compte ou nos services</li>
              <li>• Prévenir les fraudes et assurer la sécurité de la plateforme</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">4. Partage des Données</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Vos données personnelles ne sont jamais vendues à des tiers. Elles peuvent être partagées avec :
            </p>
            <ul className="text-neutral-600 text-sm leading-relaxed space-y-2 mt-3">
              <li>• Les autres utilisateurs de la plateforme (informations de contact pour les transactions)</li>
              <li>• Nos prestataires techniques (hébergement, maintenance)</li>
              <li>• Les autorités compétentes si la loi l'exige</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">5. Sécurité des Données</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles pour protéger 
              vos données contre tout accès non autorisé, modification, divulgation ou destruction.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">6. Conservation des Données</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Vos données sont conservées pendant la durée de votre inscription sur la plateforme, puis 
              archivées conformément aux obligations légales. Les données des comptes supprimés sont 
              effacées dans un délai de 30 jours.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">7. Vos Droits</h2>
            <p className="text-neutral-600 text-sm leading-relaxed mb-3">Conformément à la réglementation, vous disposez des droits suivants :</p>
            <ul className="text-neutral-600 text-sm leading-relaxed space-y-2">
              <li>• <strong>Droit d'accès :</strong> obtenir une copie de vos données</li>
              <li>• <strong>Droit de rectification :</strong> corriger vos données inexactes</li>
              <li>• <strong>Droit à l'effacement :</strong> demander la suppression de vos données</li>
              <li>• <strong>Droit d'opposition :</strong> vous opposer au traitement de vos données</li>
              <li>• <strong>Droit à la portabilité :</strong> recevoir vos données dans un format structuré</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">8. Cookies</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              DIAMOV utilise des cookies essentiels au fonctionnement du site (authentification, préférences). 
              Aucun cookie publicitaire n'est utilisé.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-gray-900 mb-3">9. Contact</h2>
            <p className="text-neutral-600 text-sm leading-relaxed">
              Pour exercer vos droits ou pour toute question concernant vos données personnelles, 
              contactez-nous à : <a href="mailto:contact@diamov.com" className="text-brand-800 hover:underline">contact@diamov.com</a>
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
