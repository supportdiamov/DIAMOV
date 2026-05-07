import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Connexion | DIAMOV",
  description: "Connectez-vous ou créez votre compte DIAMOV pour gérer vos annonces, échanges et favoris.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/auth/login" },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return children
}
