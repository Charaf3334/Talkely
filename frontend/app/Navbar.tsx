'use client'

import { useState } from 'react'
import { BiMenu, BiX, BiLogIn, BiGroup } from 'react-icons/bi'
import Link from 'next/link'

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false)
  return (
    <div className='flex justify-around border border-[#7ca982]'>
        <Link href={'/'} className='font-bold text-2xl md:text-4xl text-[#7ca982] cursor-pointer hover:text-[#7ca982]/80 transition-colors duration-300 p-4'>
            Talkely
        </Link>
        <div className='md:hidden text-[#7ca982] p-4 mt-1 flex gap-2'>
            <div onClick={() => setIsOpen(!isOpen)}>
                {!isOpen ? <BiMenu size={30}/> : <BiX size={30}/>}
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
            <Link href={'/signup'} className='border px-6 rounded-xl border-[#7ca982] text-[#7ca982] hover:bg-[#7ca982] hover:text-[#f1f7ed] transition-colors duration-200 ease-in cursor-pointer'>Sign up</Link>
            <Link href={'/login'} className='border px-6 rounded-xl bg-[#7ca982] text-[#f1f7ed] cursor-pointer hover:bg-[#7ca982]/80 transition-colors duration-200 ease-in'>Log in</Link>
        </div>
    </div>
  )
}

export default Navbar