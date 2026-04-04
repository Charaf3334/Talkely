import type { Metadata } from "next"
import "./globals.css"
import Navbar from "./Navbar"
import Background from "./Background"
import { Toaster } from "sonner"
import { Inter } from 'next/font/google'

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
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