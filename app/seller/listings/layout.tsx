import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Gestion des annonces | DIAMOV",
  robots: { index: false, follow: false },
}

export default function SellerListingsLayout({ children }: { children: React.ReactNode }) {
  return children
}
