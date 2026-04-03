import type { Metadata } from "next"
import { DM_Serif_Display } from "next/font/google"
import "./globals.css"
import Navbar from "./Navbar"
import Background from "./Background"
import { Toaster } from "sonner"

const dmSerif = DM_Serif_Display({
	subsets: ['latin'],
	weight: '400',
	variable: '--font-dm-serif',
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
		  <Toaster richColors position="top-center" />
        </main>
         </div>
      </body>
    </html>
  )
}