'use client'

const Footer = () => {
  const createdDate = 2025
  return (
    <footer className="flex items-center justify-center h-16 border-t border-white/5 backdrop-blur-md">
      <p className="text-md text-gray-500">© {createdDate} - {new Date().getFullYear()} Talkely. All rights reserved.</p>
    </footer>
  )
}

export default Footer