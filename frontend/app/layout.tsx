import type { Metadata } from "next"
import { Geist, Geist_Mono, Fruktur, DM_Serif_Text} from "next/font/google"
import "./globals.css"
import Navbar from "./Navbar"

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
      <body className={`${dmSerif.className} bg-[#F1F3E0]`}>
        <Navbar />
        {children}
      </body>
    </html>
  )
}