'use client'

import { BiExit, BiHappy } from "react-icons/bi"
import Link from 'next/link'
import { motion } from "motion/react"

const page = () => {
  return (
    <motion.div className="flex flex-col items-center mt-20"
      initial={{opacity: 0, y: 20}} whileInView={{opacity: 1, y: 0}} transition={{duration: 0.5, ease: "easeOut"}} viewport={{once: true}}>
      <div className="text-center text-4xl md:text-7xl text-[#f1f7ed]">
        <h1>Connect <span className="font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent">Smarter.</span></h1>
        <h1><span className="font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent">Chat</span> Faster.</h1>
      </div>
      <div className="text-center mt-5">
        <span className="text-[#f1f7ed]/70 text-xl">Smooth, quick, and easy to use.</span>
      </div>
      <motion.div className="flex gap-5 mt-5"
        initial={{opacity: 0, y: 20}} whileInView={{opacity: 1, y: 0}} transition={{duration: 0.7, ease: "easeOut"}} viewport={{once: true}}>
        <Link href={'/about'} className="cursor-pointer">
          <div className="flex text-[#f1f7ed] border border-gray-400 bg-linear-to-t from-gray-400/20 to-transparent hover:from-gray-400/30 transition-colors duration-300 rounded-2xl px-5 py-2 items-center gap-3">
            <span className="text-md md:text-2xl">Why Talkely?</span>
            <BiHappy size={22}/>
          </div>
        </Link>
        <Link href={'/signup'} className="cursor-pointer">
          <div className="flex text-[#f1f7ed] rounded-2xl px-5 py-2 items-center gap-3 bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 transition-colors duration-300 ease-linear">
            <span className="text-md md:text-2xl">Try now!</span>
            <BiExit size={22}/>
          </div>
        </Link>
      </motion.div>
    </motion.div>
  )
}

export default page