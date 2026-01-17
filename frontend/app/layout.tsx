import type { Metadata } from "next"
import { Geist, Geist_Mono, Fruktur, DM_Serif_Text} from "next/font/google"
import "./globals.css"
import Navbar from "./Navbar"
import Background from "./Background"
import Footer from "./Footer"

const fruktur = Fruktur({
  weight: "400",
  subsets: ["latin"],
})

const dmSerif = DM_Serif_Text({
  subsets: ['latin'],
  weight: '400'
})

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Talkely",
  description: "Chat with your friends and family anytime, anywhere.",
  icons: {
    icon: '/favicon.png',
  }
}

export default function RootLayout({
  children,
}: Readonly<{children: React.ReactNode}>){
  return (
    <html lang="en">
      <body className={`${dmSerif.className}`}>
        <div className="relative w-full h-full min-h-svh">
        <div className="absolute inset-0 -z-10">
          <Background />
        </div>
        <Navbar />
        <main>
          {children}
        </main>
        <Footer />
         </div>
      </body>
    </html>
  )
}