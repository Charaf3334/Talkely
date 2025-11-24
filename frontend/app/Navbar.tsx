'use client'

import { useState } from 'react'
import { BiMenu, BiX, BiLogIn, BiGroup } from 'react-icons/bi'
import Link from 'next/link'

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false)
  return (
    <div className='flex justify-around'>
        <Link href={'/'} className='font-bold text-2xl md:text-4xl bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 
            transition-colors duration-300 ease-in-out cursor-pointer p-4'>
            Talkely
        </Link>
        <div className='md:hidden text-[#7ca982] p-4 mt-1 flex gap-2'>
            <div onClick={() => setIsOpen(!isOpen)}>
                {!isOpen ? <BiMenu size={30} className='text-orange-500'/> : <BiX size={30} className='text-orange-500'/>}
            </div>
        </div>
        {isOpen && (
            <div className='absolute top-15 left-0 w-full flex flex-col text-[#f1f7ed]'>
                <Link href={'/signup'} className='flex items-center bg-[#7ca982]/80' onClick={() => setIsOpen(!isOpen)}>
                    <div className='w-full p-2'>Sign up</div>
                    <BiGroup size={20} className='mr-3'/>
                </Link>
                <Link href={'/login'} className='flex items-center bg-[#7ca982]' onClick={() => setIsOpen(!isOpen)}>
                    <div className='w-full p-2'>Log in</div>
                    <BiLogIn size={20} className='mr-3'/>
                </Link>
            </div>
        )}
        <div className='hidden md:p-4 md:mt-2 md:flex md:text-xl md:gap-x-3'>
            <Link href={'/signup'} className='px-6 rounded-xl bg-linear-to-r from-orange-500 to-pink-400 text-[#f1f7ed] font-medium cursor-pointer 
                hover:opacity-90 transition-opacity duration-300'>Sign up</Link>
            <Link href={'/login'} className='border px-6 rounded-xl border-gray-400 text-gray-400 bg-linear-to-t from-gray-400/20 to-transparent 
                cursor-pointer hover:from-gray-400/30 transition-colors duration-300'>Log in</Link>
        </div>
    </div>
  )
}

export default Navbar