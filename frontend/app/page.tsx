'use client'

import { useEffect, useState } from 'react'
import { BiExit, BiHappy, BiRocket, BiShield, BiTime, BiMessageDots } from "react-icons/bi"
import Link from 'next/link'
import { motion } from "motion/react"
import Footer from "./Footer"

interface User {
  username: string
}

const page = () => {
  const [isLogged, setIsLogged] = useState<boolean>(false)
  const [waiting, setWaiting] = useState<boolean>(true)
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token')
      const status = !!token
      if (status)
      {
        try
        {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`,
              {headers: {Authorization: `Bearer ${token}`}})
          if (res.status !== 200)
          {
            setUser(null)
            setIsLogged(false)
            localStorage.removeItem('token')
            window.location.href = '/'
            return
          }
          const data = await res.json()
          setUser(data.user)
          setIsLogged(true)
        }
        catch (error)
        {
          console.error("Failed to fetch user info page:", error)
          setIsLogged(false)
          setUser(null)
        }
      }
      else
      {
		console.log("im here")
        setIsLogged(false)
        setUser(null)
      }
      setWaiting(false)
    }
    checkUser()
  }, [])

  return (
    <>
	{waiting ? <span></span> 
	: 
	<>
		{!isLogged 
		? 
		<>
			<motion.div className="flex flex-col items-center justify-center min-h-screen pt-16 md:pt-0"
				initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.5, ease: "easeOut"}} viewport={{once: true}}>
				<div className="text-center text-4xl md:text-7xl text-[#f1f7ed]">
					<h1>Connect <span className="font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent">Smarter.</span></h1>
					<h1><span className="font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent">Chat</span> Faster.</h1>
				</div>
				<div className="text-center mt-5">
					<span className="text-[#f1f7ed]/70 text-md md:text-xl">Smooth, quick, and easy to use.</span>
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
				<motion.div className="flex flex-col gap-5 mt-10 max-w-sm md:flex-row md:max-w-3xl px-4"
					initial={{opacity: 0, y: 20}} whileInView={{opacity: 1, y: 0}} transition={{duration: 0.8, delay: 0.2, ease: "easeOut"}} viewport={{once: true}}>
					<div className="flex flex-col text-[#f1f7ed] border border-gray-400/30 bg-linear-to-b from-gray-400/10 to-transparent backdrop-blur-sm p-6 rounded-2xl hover:border-orange-500/50 hover:from-orange-500/10 transition-all duration-300 group">
						<div className="flex items-center gap-3 mb-3">
							<div className="p-2 bg-linear-to-r from-orange-500 to-pink-400 rounded-lg group-hover:scale-110 transition-transform duration-300">
								<BiRocket className="w-5 h-5 md:w-6 md:h-6 text-white" />
							</div>
							<h2 className="text-md md:text-xl font-semibold">Lightning Fast</h2>
						</div>
					<p className="text-[#f1f7ed]/70 text-sm leading-relaxed">Experience instant message delivery with our optimized infrastructure. No lag, no delays.</p>      
					</div>
					<div className="flex flex-col text-[#f1f7ed] border border-gray-400/30 bg-linear-to-b from-gray-400/10 to-transparent backdrop-blur-sm p-6 rounded-2xl hover:border-pink-400/50 hover:from-pink-400/10 transition-all duration-300 group">
						<div className="flex items-center gap-3 mb-3">
							<div className="p-2 bg-linear-to-r from-pink-400 to-orange-500 rounded-lg group-hover:scale-110 transition-transform duration-300">
								<BiShield className="w-5 h-5 md:w-6 md:h-6 text-white"/>
							</div>
							<h2 className="text-md md:text-xl font-semibold">Secure & Private</h2>
						</div>
						<p className="text-[#f1f7ed]/70 text-sm leading-relaxed">Your conversations are encrypted end-to-end. Your privacy is our top priority.</p>      
					</div>
					<div className="flex flex-col text-[#f1f7ed] md:mb-0 mb-3 border border-gray-400/30 bg-linear-to-b from-gray-400/10 to-transparent backdrop-blur-sm p-6 rounded-2xl hover:border-orange-500/50 hover:from-orange-500/10 transition-all duration-300 group">
						<div className="flex items-center gap-3 mb-3">
							<div className="p-2 bg-linear-to-r from-orange-500 to-pink-400 rounded-lg group-hover:scale-110 transition-transform duration-300">
								<BiTime className="w-5 h-5 md:w-6 md:h-6 text-white"/>
							</div>
							<h2 className="text-md md:text-xl font-semibold">Always Available</h2>
						</div>
					<p className="text-[#f1f7ed]/70 text-sm leading-relaxed">Chat anytime, anywhere. 99.9% uptime guarantee keeps you connected 24/7.</p>      
					</div>
				</motion.div>
			</motion.div>
		</>
		:
		<>
			<motion.div className="flex flex-col items-center justify-center min-h-screen pt-16 md:pt-0 px-4"
				initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.5, ease: "easeOut"}}>
				<div className="text-center text-4xl md:text-7xl text-[#f1f7ed] relative z-10">
					<motion.h1
						initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.6, delay: 0.2}}>
						Welcome back, <span className="font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent">{user?.username}!</span>
					</motion.h1>
					<motion.h1
						initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.6, delay: 0.4}}>
						You're <span className='font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent'>connected.</span>
					</motion.h1>
				</div>
				<motion.div 
					className="text-center mt-6 relative z-10"
						initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 0.6, delay: 0.6}}>
					<span className="text-[#f1f7ed]/70 text-md md:text-xl">Your messages are waiting.</span>
				</motion.div>
				<motion.div 
					className="flex gap-5 mt-8 relative z-10"
						initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.7, delay: 0.8, ease: "easeOut"}}>
					<Link href={'/chat'} className="cursor-pointer">
						<div className="flex text-[#f1f7ed] rounded-2xl px-5 py-2 items-center gap-3 bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 transition-colors duration-300 ease-linear shadow-lg">
							<span className="text-md md:text-2xl font-medium">Chat now!</span>
							<BiMessageDots size={22}/>
						</div>
					</Link>
				</motion.div>
				<motion.div 
					className="mt-16 flex flex-col items-center gap-4 text-[#f1f7ed]/50 text-sm relative z-10"
						initial={{opacity: 0}} animate={{opacity: 1}} transition={{duration: 0.8, delay: 1}}>
					<div className="flex items-center gap-6">
						<div className="flex items-center gap-2">
							<div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
							<span>Online</span>
						</div>
						<div className="w-px h-4 bg-[#f1f7ed]/20"></div>
						<span>Real-time messaging</span>
						<div className="w-px h-4 bg-[#f1f7ed]/20"></div>
						<span>Secure & encrypted</span>
					</div>
				</motion.div>
			</motion.div>
		</>
		}
	</>
	}
      <Footer />
    </>
  )
}

export default page