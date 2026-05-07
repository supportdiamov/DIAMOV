import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Devenir vendeur partenaire | DIAMOV",
  description:
    "Rejoignez le réseau de vendeurs vérifiés DIAMOV au Sénégal. Touchez des milliers d'acheteurs, gérez vos annonces et boostez votre visibilité.",
  keywords: ["devenir vendeur iPhone", "vendeur partenaire DIAMOV", "vendre iPhone Sénégal"],
  alternates: { canonical: "/seller/apply" },
  openGraph: {
    title: "Devenir vendeur partenaire | DIAMOV",
    description: "Rejoignez le réseau de vendeurs vérifiés iPhone au Sénégal.",
    url: "/seller/apply",
    type: "website",
  },
}

export default function SellerApplyLayout({ children }: { children: React.ReactNode }) {
  return children
}
