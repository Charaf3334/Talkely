'use client'

import {  useEffect, useState } from 'react'
import { BiMenu, BiX, BiLogIn, BiGroup, BiLogOut, BiCog } from 'react-icons/bi'
import Link from 'next/link'
import { AnimatePresence, motion } from "framer-motion"
import { usePathname } from 'next/navigation'
import Image from 'next/image'

const Navbar = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const pathname = usePathname()
  const [isLogged, setIsLogged] = useState<boolean>(false)
  const [isDropdown, setisDropdown] = useState<boolean>(false)
  const [entered, setIsEntered] = useState<boolean>(false)

  useEffect(() => {
    setIsLogged(pathname === "/chat")
  }, [pathname])

  return (
    <div className='fixed top-0 left-0 right-0 flex justify-between items-center h-16 backdrop-blur-md z-50 border-b border-white/5'>
        <Link href={'/'} className='font-bold text-2xl md:text-4xl bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 
            transition-colors duration-300 ease-in-out cursor-pointer p-4 ml-10 md:ml-30'>
            Talkely
        </Link>
        <div className={`${pathname !== '/' && pathname !== '/about' ? 'hidden' : 'md:hidden p-4 mt-1 flex gap-2 mr-10 md:mr-30'}`}>
            <div onClick={() => setIsOpen(!isOpen)}>
                {!isOpen ? <BiMenu size={30} className='text-orange-500'/> : <BiX size={30} className='text-orange-500'/>}
            </div>
        </div>
        <AnimatePresence>
            {isOpen && (
                <motion.div className='absolute top-16 left-0 w-full flex flex-col text-[#f1f7ed] z-40'
                    initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -10}} transition={{duration: 0.4, ease: "easeOut" }}>
                    <Link href={'/signup'} className='flex items-center backdrop-blur-lg bg-[#0e011a] border border-white/5' onClick={() => setIsOpen(!isOpen)}>
                        <div className='w-full p-2'>Sign up</div>
                        <BiGroup size={20} className='mr-3'/>
                    </Link>
                    <Link href={'/login'} className='flex items-center backdrop-blur-lg bg-[#0e011a] border border-white/5' onClick={() => setIsOpen(!isOpen)}>
                        <div className='w-full p-2'>Log in</div>
                        <BiLogIn size={20} className='mr-3'/>
                    </Link>
                </motion.div>
            )}
        </AnimatePresence>
        {!isLogged && (
            <div className={`${pathname !== '/' && pathname !== '/about' ? 'hidden' : 'hidden md:p-4 md:mt-2 md:flex md:text-xl md:gap-x-3 mr-10 md:mr-30'}`}>
                <Link href={'/signup'} className='px-6 rounded-xl bg-linear-to-r from-orange-500 to-pink-400 text-[#f1f7ed] font-medium cursor-pointer 
                    hover:opacity-90 transition-opacity duration-300'>Sign up</Link>
                <Link href={'/login'} className='border px-6 rounded-xl border-gray-400 text-gray-400 bg-linear-to-t from-gray-400/20 to-transparent 
                    cursor-pointer hover:from-gray-400/30 transition-colors duration-300'>Log in</Link>
            </div>
        )}
        {isLogged && (
            <div className='relative md:p-4 mt-2 md:flex md:text-xl md:gap-x-3 mr-10 md:mr-30'>
                <div className={`p-0.5 rounded-full mb-2 ${entered ? 'bg-linear-to-r from-orange-500 to-pink-400' : ''} transition-all duration-300`} onMouseEnter={() => setIsEntered(true)} onMouseLeave={() => setIsEntered(false)}>
                    <Image src="/avatar.jpeg" alt="avatar" width={32} height={32} className='rounded-full cursor-pointer bg-neutral-900'
                        onClick={() => setisDropdown(!isDropdown)}/>
                </div>
                {isDropdown && (
                    <div className="absolute top-full right-0 mt-2 w-40 bg-neutral-900 backdrop-blur-md rounded-xl shadow-lg p-2 z-50">
                        <Link href={'/settings'} className='flex items-center text-sm text-neutral-200 hover:bg-white/10 hover:text-white rounded-lg'>
                            <div className='w-full p-2'>Settings</div>
                            <BiCog size={20} className='mr-3'/>
                        </Link>
                        <Link href={'/'} className='flex items-center text-sm text-neutral-200 hover:bg-white/10 hover:text-white rounded-lg'>
                            <div className='w-full p-2'>Log out</div>
                            <BiLogOut size={20} className='mr-3'/>
                        </Link>
                    </div>
                )}
            </div>
        )}
    </div>
  )
}

export default Navbar