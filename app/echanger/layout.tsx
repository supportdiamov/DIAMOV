import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Échanger mon iPhone au Sénégal | Reprise & Soulte | DIAMOV",
  description:
    "Échangez votre iPhone actuel contre un modèle plus récent au Sénégal. Estimation gratuite de la soulte selon l'état (écran, batterie, Face ID). Reprise rapide via WhatsApp.",
  keywords: [
    "échange iPhone Sénégal",
    "reprise iPhone Dakar",
    "soulte iPhone",
    "trade-in iPhone",
    "estimation iPhone",
  ],
  alternates: { canonical: "/echanger" },
  openGraph: {
    title: "Échanger mon iPhone | DIAMOV",
    description:
      "Échangez votre iPhone en quelques minutes. Estimation immédiate, contact WhatsApp.",
    url: "/echanger",
    type: "website",
  },
}

export default function EchangerLayout({ children }: { children: React.ReactNode }) {
  return children
}
