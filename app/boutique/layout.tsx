import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Boutique iPhone | Acheter un iPhone au Sénégal | DIAMOV",
  description:
    "Découvrez notre catalogue d'iPhones d'occasion et neufs au Sénégal : iPhone 16, 15, 14, 13, 12. Filtrez par modèle, capacité, état, ville et prix. Vendeurs vérifiés, contact WhatsApp.",
  keywords: [
    "boutique iPhone Sénégal",
    "catalogue iPhone Dakar",
    "iPhone occasion Sénégal",
    "iPhone 16",
    "iPhone 15",
    "iPhone 14",
    "iPhone 13",
    "acheter iPhone",
  ],
  alternates: { canonical: "/boutique" },
  openGraph: {
    title: "Boutique iPhone | DIAMOV",
    description:
      "Catalogue complet d'iPhones au Sénégal. Vendeurs vérifiés, prix transparents, WhatsApp direct.",
    url: "/boutique",
    type: "website",
  },
}

export default function BoutiqueLayout({ children }: { children: React.ReactNode }) {
  return children
}
