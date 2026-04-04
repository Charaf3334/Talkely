'use client'

import { useEffect, useState } from 'react'
import { BiExit, BiHappy, BiRocket, BiShield, BiTime, BiMessageDots, BiError, BiChat, BiX, BiSend, BiLoaderAlt } from "react-icons/bi"
import Link from 'next/link'
import { motion } from "motion/react"
import Footer from "./Footer"
import { useRouter } from "next/navigation"

interface User 
{
  username: string
}

const page = () => {
  const [isLogged, setIsLogged] = useState<boolean>(false)
  const [waiting, setWaiting] = useState<boolean>(true)
  const [user, setUser] = useState<User | null>(null)
  const router = useRouter()
  const [isVerified, setIsverified] = useState<boolean>(false)
  const [firstPing, setFirstPing] = useState<boolean>(false)

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token')
      const status = !!token
      if (status)
      {
        try
        {
			let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`,
				{headers: {Authorization: `Bearer ${token}`}})
			if (res.status !== 200)
			{
				setUser(null)
				setIsLogged(false)
				localStorage.removeItem('token')
				window.location.href = '/'
				return
			}
			let data = await res.json()
			setUser(data.user)
			res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/is-account-verified`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					'Authorization': `Bearer ${token}`
				},
				body: JSON.stringify({email: data.user.email})
			})
			if (res.status !== 200)
			{
				setUser(null)
				setIsLogged(false)
				localStorage.removeItem('token')
				window.location.href = '/'
				return
			}
			data = await res.json()
			setIsverified(data.is_verified)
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
        setIsLogged(false)
        setUser(null)
      }
      setWaiting(false)
    }
	const checkServer = async () => {
		try
		{
			await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/is-awake`)
		}
		catch (error)
		{

		}
		setFirstPing(true)
		setUser(null)
	}
	checkServer()
    checkUser()
  }, [])

  return (
    <>
	{!firstPing ? 
		<motion.div className="flex flex-col items-center justify-center gap-4 min-h-screen text-[#f1f7ed]" initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.5, ease: "easeOut"}} viewport={{once: true}}>
			<p className="text-sm opacity-80">
				This app is hosted on a free tier, so it may take a few seconds to wake up. Thanks for your patience.
			</p>
			<BiLoaderAlt size={18} className='animate-spin [animation-duration:1.5s]'/>
		</motion.div>
	:
	<>
		{waiting 
		?
		<></>
		:
		!isLogged 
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
						{!isVerified && (
							<div className="flex items-center gap-2 rounded-xl border border-[#CFB159]/40 bg-[#CFB159]/10 px-2 py-1 md:px-4 md:py-2 shadow-sm mb-3">
								<BiError size={20} className="text-[#CFB159]" />
								<span className="text-xs md:text-sm text-[#CFB159]">
									Your account is not verified
								</span>
								<span className="h-3 w-px bg-[#CFB159]/60"></span>
								<button onClick={() => router.push('/verify-account')} className="ml-auto text-xs md:text-sm font-semibold text-[#CFB159] hover:underline hover:underline-offset-2 hover:opacity-80 transition cursor-pointer duration-300">
									Verify Account
								</button>
							</div>
						)}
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
						<Link href={'/about'} className="cursor-pointer">
							<div className="flex text-[#f1f7ed] border border-gray-400 bg-linear-to-t from-gray-400/20 to-transparent hover:from-gray-400/30 transition-colors duration-300 rounded-2xl px-5 py-2 items-center gap-3">
								<span className="text-sm md:text-2xl">Why Talkely?</span>
								<BiHappy className='md:text-[22px] text-[20px]'/>
							</div>
						</Link>
						<Link href={'/chat'} className="cursor-pointer">
							<div className="flex text-[#f1f7ed] rounded-2xl px-5 py-2 items-center gap-3 bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 transition-colors duration-300 ease-linear shadow-lg">
								<span className="text-sm md:text-2xl">Chat now!</span>
								<BiMessageDots className='md:text-[22px] text-[20px]'/>
							</div>
						</Link>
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