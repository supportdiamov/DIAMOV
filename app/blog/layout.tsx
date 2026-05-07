import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Blog DIAMOV | Conseils & Actualités iPhone au Sénégal",
  description:
    "Conseils, guides d'achat et actualités sur l'iPhone au Sénégal : choisir son modèle, vérifier un iPhone d'occasion, comparer les prix, prolonger sa batterie.",
  keywords: [
    "blog iPhone Sénégal",
    "guide iPhone Dakar",
    "conseils iPhone occasion",
    "actualités Apple Sénégal",
  ],
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Blog DIAMOV",
    description: "Conseils et actualités iPhone au Sénégal.",
    url: "/blog",
    type: "website",
  },
}

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children
}
