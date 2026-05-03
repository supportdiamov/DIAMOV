import type React from "react"
import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { ChatWidgetProvider } from "@/components/chat-widget-provider"
import "./globals.css"

const _geist = Geist({ subsets: ["latin"] })
const _geistMono = Geist_Mono({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "DIAMOV - Le marché qui bouge",
  description: "La marketplace de confiance pour acheter, vendre et échanger des iPhones au Sénégal. Vendeurs vérifiés, transactions sécurisées.",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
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
