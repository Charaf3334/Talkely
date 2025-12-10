'use client'

import { useState } from 'react'
import { BiFingerprint, BiLogoGmail } from "react-icons/bi"

const Page = () => {
  const [emailFocused, setEmailFocused] = useState(false)
  return (
    <div className='flex items-center justify-center min-h-screen pt-16 md:pt-0 text-[#f1f7ed]'>
      <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
        <div className='flex flex-col items-center justify-center gap-5'>
          <div className='p-2 w-10 h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
            <BiFingerprint size={24}/>
          </div>
          <div className='flex flex-col items-center gap-2'>
            <h1 className='text-2xl font-semibold'>Forgot your password?</h1>
            <p className='text-gray-400 text-sm text-center'>Enter your email for instructions.</p>
          </div>
          <div className='relative w-full mt-2'>
            <input 
              type="email" 
              placeholder='Your email' 
              onFocus={() => setEmailFocused(true)}
              onBlur={() => setEmailFocused(false)}
              className={`border border-gray-400/30 bg-white/5 backdrop-blur-sm text-[#f1f7ed] placeholder:text-gray-500 outline-none ${emailFocused ? 'border-orange-500' : ''} w-full pl-4 pr-12 py-3 rounded-2xl transition-colors duration-300`} />
            <BiLogoGmail size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${emailFocused ? 'text-orange-500' : 'text-gray-400'}`} />
          </div>
          <button className='w-full cursor-pointer mt-2 px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] font-medium transition-colors duration-300'>
            Send 4-digit code
          </button>
        </div>
      </div>
    </div>
  )
}

export default Page