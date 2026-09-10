'use client'

import { BiLogoGithub } from "react-icons/bi"
import Link from "next/link"
import { Tooltip } from "@nextui-org/tooltip"

const Footer = () => {
  const createdDate = 2025
  return (
		<footer className="flex md:flex-row flex-col items-center justify-around h-22 border-t border-gray-700/50 bg-transparent backdrop-blur-md">
			<div className="md:hidden flex text-gray-500 gap-2 items-center">
				<Link href={'/privacy-policy'}>
					<span className="text-xs md:text-sm hover:text-gray-500/80 transition-all duration-300 hover:underline hover:underline-offset-1">Privacy Policy</span>
				</Link>
				<span>•</span>
				<Link href={'/terms'}>
					<span className="text-xs md:text-sm hover:text-gray-500/80 transition-all duration-300 hover:underline hover:underline-offset-1">Terms and Conditions</span>
				</Link>
				<span>|</span>
				<Tooltip content="Project repository" placement="top" classNames={{base: "before:bg-zinc-800", content: "py-2 px-3 shadow-xl text-white bg-zinc-800 rounded-lg border border-zinc-700 text-xs font-medium"}}>
					<Link href={'https://github.com/Charaf3334/Talkely'} target="_blank">
						<BiLogoGithub className="hover:text-gray-500/80 transition-all duration-300 mt-1 text-[18px] md:text-[20px]"/>
					</Link>
				</Tooltip>
			</div>
			<p className="text-xs md:text-sm text-gray-500 mb-2 md:mb-0">© {createdDate} - {new Date().getFullYear()} Talkely. All rights reserved.</p>
			<div className="hidden md:flex text-gray-500 gap-2 items-center">
				<Link href={'/privacy-policy'}>
					<span className="text-xs md:text-sm hover:text-gray-500/80 transition-all duration-300 hover:underline hover:underline-offset-1">Privacy Policy</span>
				</Link>
				<span>•</span>
				<Link href={'/terms'}>
					<span className="text-xs md:text-sm hover:text-gray-500/80 transition-all duration-300 hover:underline hover:underline-offset-1">Terms and Conditions</span>
				</Link>
				<span>|</span>
				<Tooltip content="Project repository" placement="top" classNames={{base: "before:bg-zinc-800", content: "py-2 px-3 shadow-xl text-white bg-zinc-800 rounded-lg border border-zinc-700 text-xs font-medium"}}>
					<Link href={'https://github.com/Charaf3334/Talkely'} target="_blank">
						<BiLogoGithub size={20} className="hover:text-gray-500/80 transition-all duration-300 mt-1"/>
					</Link>
				</Tooltip>
			</div>
    	</footer>
  	)
}

export default Footer