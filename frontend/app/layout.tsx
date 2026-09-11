import type { Metadata } from "next"
import "./globals.css"
import Navbar from "../components/Navbar"
import Background from "../components/Background"
import { Toaster } from "sonner"
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})

const siteUrl = "https://www.talkely.app"

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Talkely - Free Chat App to Talk with Friends & Family",
    template: "%s | Talkely",
  },
  description:
    "Talkely is a free chat app that lets you message friends and family anytime, anywhere. No fees, no limits - just fast, simple, real-time conversations.",
  keywords: [
    "free chat app",
    "chat with friends online",
    "free messaging app",
    "talk to friends and family",
    "real-time chat app",
    "online chat platform",
    "Talkely",
  ],
  applicationName: "Talkely",
  authors: [{ name: "Talkely" }],
  creator: "Talkely",
  publisher: "Talkely",
  icons: {
    icon: "/favicon.png",
  },
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Talkely",
    title: "Talkely - Free Chat App to Talk with Friends & Family",
    description:
      "Chat with your friends and family anytime, anywhere  completely free. Join Talkely and start talking in seconds.",
    locale: "en_US",
  },
  twitter: {
    card: "summary",
    title: "Talkely - Free Chat App to Talk with Friends & Family",
    description:
      "Chat with your friends and family anytime, anywhere - completely free.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "technology",
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.className}`}>
        <div className="relative w-full h-full min-h-svh">
          <div className="absolute inset-0 -z-10">
            <Background />
          </div>
          <Navbar />
          <main>
            {children}
            <Toaster richColors position="top-center" />
          </main>
        </div>
      </body>
    </html>
  )
}
