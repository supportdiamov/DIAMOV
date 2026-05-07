import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Tableau de bord vendeur | DIAMOV",
  robots: { index: false, follow: false },
}

export default function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  return children
}
