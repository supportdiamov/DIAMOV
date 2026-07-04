import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ChatWidgetProvider } from "@/components/chat-widget-provider"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://diamov.com"

export const metadata: Metadata = {
  title: {
    default: "DIAMOV - Achat, Vente et Échange d'iPhones au Sénégal",
    template: "%s | DIAMOV",
  },
  description: "DIAMOV est la marketplace #1 pour acheter, vendre et échanger des iPhones au Sénégal. Vendeurs vérifiés, prix transparents, contact WhatsApp direct. iPhone 15, 14, 13, 12 disponibles à Dakar, Thiès, Saint-Louis et partout au Sénégal.",
  keywords: ["iPhone Sénégal", "acheter iPhone Dakar", "vendre iPhone", "échange iPhone", "iPhone occasion Sénégal", "iPhone 15", "iPhone 14", "iPhone 13", "marketplace iPhone", "DIAMOV"],
  authors: [{ name: "DIAMOV" }],
  creator: "DIAMOV",
  publisher: "DIAMOV",
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_SN",
    url: SITE_URL,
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
  metadataBase: new URL(SITE_URL),
}

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "DIAMOV",
  url: SITE_URL,
  logo: `${SITE_URL}/logo-diamov.png`,
  email: "contact@diamov.com",
  sameAs: [] as string[],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dakar",
    addressCountry: "SN",
  },
}

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "DIAMOV",
  url: SITE_URL,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/boutique?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased overflow-x-hidden" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        {children}
        <ChatWidgetProvider />
        <Analytics />
      </body>
    </html>
  )
}
