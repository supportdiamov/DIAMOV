import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ChatWidgetProvider } from "@/components/chat-widget-provider"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "DIAMOV - Achat, Vente et Échange d'iPhones au Sénégal",
  description: "DIAMOV est la marketplace #1 pour acheter, vendre et échanger des iPhones au Sénégal. Vendeurs vérifiés, prix transparents, contact WhatsApp direct. iPhone 15, 14, 13, 12 disponibles à Dakar, Thiès, Saint-Louis et partout au Sénégal.",
  keywords: ["iPhone Sénégal", "acheter iPhone Dakar", "vendre iPhone", "échange iPhone", "iPhone occasion Sénégal", "iPhone 15", "iPhone 14", "iPhone 13", "marketplace iPhone", "DIAMOV"],
  authors: [{ name: "DIAMOV" }],
  creator: "DIAMOV",
  publisher: "DIAMOV",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "fr_SN",
    url: "https://diamov.com",
    siteName: "DIAMOV",
    title: "DIAMOV - Achat, Vente et Échange d'iPhones au Sénégal",
    description: "La marketplace #1 pour acheter, vendre et échanger des iPhones au Sénégal. Vendeurs vérifiés, transactions sécurisées.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "DIAMOV - Marketplace iPhone Sénégal",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "DIAMOV - Achat, Vente et Échange d'iPhones au Sénégal",
    description: "La marketplace #1 pour acheter et échanger des iPhones au Sénégal.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
  metadataBase: new URL("https://diamov.com"),
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className={`font-sans antialiased`} suppressHydrationWarning>
        {children}
        <ChatWidgetProvider />
        <Analytics />
      </body>
    </html>
  )
}
