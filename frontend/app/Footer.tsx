'use client'

import { BiLogoGithub } from "react-icons/bi"
import Link from "next/link"
import Tooltip from "./Tooltip"

const Footer = () => {
  const createdDate = 2025
  return (
    <footer className="flex items-center justify-around h-16 border-t border-gray-700/50 bg-transparent backdrop-blur-md">
      <p className="text-sm md:text-md text-gray-500">© {createdDate} - {new Date().getFullYear()} Talkely. All rights reserved.</p>
      <Tooltip text="Project repository">
        <Link href={'https://github.com/Charaf3334/Talkely'} target="_blank">
          <BiLogoGithub size={20} className="text-gray-500 hover:text-gray-500/80 transition-all duration-300"/>
        </Link>
      </Tooltip>
    </footer>
  )
}

export default Footer