'use client'

import { useEffect, useState } from 'react'
import { BiExit, BiMessageDots, BiError, BiLoaderAlt, BiInfoCircle } from "react-icons/bi"
import Link from 'next/link'
import { motion } from "motion/react"
import Footer from "../components/Footer"
import { useRouter } from "next/navigation"
import { LuBotMessageSquare } from 'react-icons/lu'
import Chatbot from '@/components/Chatbot'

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
  const [chatbotOpen, setChatbotOpen] = useState<boolean>(false)

  useEffect(() => {
    const checkUser = async () => {
      const token = localStorage.getItem('token')
      const status = !!token
      if (status) {
        try 
		{
			let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, {headers: {Authorization: `Bearer ${token}`}})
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
			<p className="text-xs md:text-sm opacity-80 text-center">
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
			<div className="relative min-h-[90vh] flex items-center justify-center px-6 lg:px-16 overflow-hidden pt-20 pb-16 z-10">
				<div className="flex flex-col lg:flex-row items-center justify-between w-full max-w-7xl mx-auto gap-12 lg:gap-8">
					<div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left z-20 mt-10 lg:mt-0">
						<motion.h1 className="text-[#f1f7ed] text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight mb-8"
							initial={{opacity: 0, y: 30}} animate={{opacity: 1, y: 0}} transition={{delay: 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1]}}>
							Where words <br/> feel closer.<br />
							<span className="bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent">And people do too.</span>
						</motion.h1>
						<motion.p 
							className="text-[#f1f7ed]/60 text-sm md:text-base max-w-sm lg:max-w-md leading-relaxed mb-10"
							initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{delay: 0.3, duration: 0.7}}>
							A web based app that keeps you connected with the people who matter most. <br/> Share messages, photos and moments instantly.
						</motion.p>
						<motion.div
							className="flex items-center gap-6"
							initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{delay: 0.4, duration: 0.7, ease: "easeOut"}}>
							<Link href={'/signup'}>
								<div className="flex items-center gap-2 text-[#f1f7ed] bg-linear-to-r from-orange-500 to-pink-400 hover:opacity-90 transition-opacity duration-300 rounded-xl px-8 py-3.5 text-sm font-bold shadow-lg shadow-[#ff007a]/20">
									<span>Get started</span>
									<BiExit size={18}/>
								</div>
							</Link>
							<Link href={'/about'} className='bg-[#f1f7ed]/10 flex items-center justify-center gap-2 p-3 rounded-xl hover:bg-[#f1f7ed]/20 border-[#f1f7ed]/40'>
								<span className="text-[#f1f7ed]/40 text-sm">
									Why Talkely?
								</span>
								<BiInfoCircle size={18} className='text-[#f1f7ed]/40'/>
							</Link>
						</motion.div>
						<motion.div
							className="w-full max-w-md mt-14 hidden lg:block"
							initial={{opacity: 0}} animate={{opacity: 1}} transition={{delay: 0.7, duration: 0.8}}>
							<div className="h-px w-full bg-white/10 mb-7" />
							<div className="grid grid-cols-3 gap-4 text-left">
								<div>
									<p className="text-[#f1f7ed]/70 text-xs font-medium mb-1">Fast enough.</p>
									<p className="text-[#f1f7ed]/25 text-xs">Real time. No lag.</p>
								</div>
								<div>
									<p className="text-[#f1f7ed]/70 text-xs font-medium mb-1">Private.</p>
									<p className="text-[#f1f7ed]/25 text-xs">Nothing to sell.</p>
								</div>
								<div>
									<p className="text-[#f1f7ed]/70 text-xs font-medium mb-1">Simple.</p>
									<p className="text-[#f1f7ed]/25 text-xs">30s to sign up.</p>
								</div>
							</div>
						</motion.div>
					</div>
					<div className="w-full lg:w-1/2 relative flex justify-center items-center h-[400px] sm:h-[500px] lg:h-[600px] z-10">
						<motion.div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[450px] md:h-[450px] lg:w-[500px] lg:h-[500px] rounded-full bg-linear-to-br from-[#ff7a00]/15 to-[#ff007a]/15 blur-[80px] pointer-events-none" animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }} transition={{duration: 5, repeat: Infinity, ease: "easeInOut"}}/>
						<motion.div
							className="relative z-10 w-60 h-60 sm:w-[300px] sm:h-[300px] lg:w-[380px] lg:h-[380px] rounded-full bg-[#3b232a]/40 border border-white/5 shadow-2xl overflow-hidden flex items-end justify-center backdrop-blur-sm"
							initial={{opacity: 0, scale: 0.9}} animate={{opacity: 1, scale: 1}} transition={{delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1]}}>
							<img src="/person1.png" alt="" className="absolute inset-0 w-full h-full object-contain object-bottom scale-125 translate-y-4" loading="eager" />
						</motion.div>
						<motion.div
							className="absolute top-[5%] lg:top-[15%] left-[2%] sm:left-[5%] lg:left-[-10%] flex flex-col gap-1 z-20"
							initial={{opacity: 0, x: -30, y: -10}} animate={{opacity: 1, x: 0, y: [0, -8, 0]}} transition={{opacity: { delay: 0.5, duration: 0.7 }, x: { delay: 0.5, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 4, ease: "easeInOut", delay: 0.5 }}}>
							<div className="flex items-end gap-2">
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp1.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>
								</div>
								<div className="bg-[#12172b] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 shadow-xl backdrop-blur-md">
									<p className="text-[#f1f7ed] text-sm font-medium">Good morning!</p>
									<p className="text-[#f1f7ed]/30 text-[10px] mt-1">09:13 AM</p>
								</div>
							</div>
						</motion.div>
						<motion.div
							className="absolute top-[20%] lg:top-[25%] right-[2%] sm:right-[5%] lg:right-[-5%] flex justify-end z-20"
							initial={{opacity: 0, x: 30, y: -10}} animate={{opacity: 1, x: 0, y: [0, 8, 0]}} transition={{opacity: { delay: 0.65, duration: 0.7 }, x: { delay: 0.65, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.65 }}}>
							<div className="flex items-end gap-2">
								<div className="bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-lg shadow-[#ff007a]/20 max-w-[180px]">
									<p className="text-white text-sm font-medium leading-snug">Good morning! how are you today?</p>
									<p className="text-white/60 text-[10px] mt-1 text-right">09:21 AM</p>
								</div>
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp2.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>
								</div>
							</div>
						</motion.div>
						<motion.div
							className="absolute bottom-[20%] lg:bottom-[25%] left-[2%] sm:left-[5%] lg:left-[-10%] flex flex-col gap-1 z-20"
							initial={{opacity: 0, x: -30, y: 10}} animate={{opacity: 1, x: 0, y: [0, -6, 0]}} transition={{opacity: { delay: 0.8, duration: 0.7 }, x: { delay: 0.8, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 3.8, ease: "easeInOut", delay: 0.8 }}}>
							<div className="flex items-end gap-2">
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp1.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>	
								</div>
								<div className="bg-[#12172b] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 shadow-xl backdrop-blur-md">
									<p className="text-[#f1f7ed] text-sm font-medium">Great! it's raining outside</p>
									<p className="text-[#f1f7ed]/30 text-[10px] mt-1">09:23 AM</p>
								</div>
							</div>
						</motion.div>
						<motion.div
							className="absolute bottom-[5%] lg:bottom-[10%] right-[2%] sm:right-[5%] lg:right-[-15%] flex justify-end z-20"
							initial={{opacity: 0, x: 30, y: 10}} animate={{opacity: 1, x: 0, y: [0, 6, 0]}} transition={{opacity: { delay: 0.95, duration: 0.7 }, x: { delay: 0.95, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 4.2, ease: "easeInOut", delay: 0.95 }}}>
							<div className="flex items-end gap-2">
								<div className="bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-lg shadow-[#ff7a00]/20 max-w-[200px]">
									<p className="text-white text-sm font-medium leading-snug">That's awesome! i love rainy days!</p>
									<p className="text-white/60 text-[10px] mt-1 text-right">09:27 AM</p>
								</div>
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp2.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>
								</div>
							</div>
						</motion.div>
					</div>
				</div>
			</div>
			:
			<div className="relative min-h-[90vh] flex items-center justify-center px-6 lg:px-16 overflow-hidden pt-20 pb-16 z-10">
				<div className="flex flex-col lg:flex-row items-center justify-between w-full max-w-7xl mx-auto gap-12 lg:gap-8">
					<div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start text-center lg:text-left z-20 mt-10 lg:mt-0">
						{!isVerified && (
							<motion.div initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} className="flex items-center gap-3 rounded-xl border border-[#CFB159]/40 bg-[#CFB159]/10 px-4 py-2 shadow-sm mb-6">
								<BiError size={20} className="text-[#CFB159] shrink-0" />
								<span className="text-xs md:text-sm text-[#CFB159] text-left">Your account is not verified</span>
								<span className="h-3 w-px bg-[#CFB159]/60 mx-1 hidden sm:block"></span>
								<Link href={'/verify-account'} className="ml-auto text-xs md:text-sm font-semibold text-[#CFB159] hover:underline hover:underline-offset-2 hover:opacity-80 transition duration-300 whitespace-nowrap">
									Verify Account
								</Link>
							</motion.div>
						)}
						<motion.p className="text-[#f1f7ed]/40 text-xs tracking-[0.25em] font-medium uppercase mb-6" initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} transition={{delay: 0.05, duration: 0.5}}>
							you're in
						</motion.p>
						<motion.h1 className="text-[#f1f7ed] text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] tracking-tight mb-8" initial={{opacity: 0, y: 30}} animate={{opacity: 1, y: 0}} transition={{delay: 0.1, duration: 0.7, ease: [0.16, 1, 0.3, 1]}}>
							Hey, {user?.username}.<br />
							<span className="bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent">Start talking.</span>
						</motion.h1>
						<motion.p className="text-[#f1f7ed]/60 text-sm md:text-base max-w-sm lg:max-w-md leading-relaxed mb-10" initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{delay: 0.3, duration: 0.7}}>
							Open your inbox. See what's there. It takes two seconds.
						</motion.p>
						<motion.div className="flex flex-col sm:flex-row items-center gap-6" initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{delay: 0.4, duration: 0.7, ease: "easeOut"}}>
							<Link href={'/chat'}>
								<div className="flex items-center gap-2 text-[#f1f7ed] bg-linear-to-r from-orange-500 to-pink-400 rounded-xl px-8 py-3.5 text-sm font-bold shadow-lg shadow-[#ff007a]/20 hover:opacity-90 transition-opacity duration-300">
									<span>Open chat</span>
									<BiMessageDots size={18}/>
								</div>
							</Link>
						</motion.div>
					</div>
					<div className="w-full lg:w-1/2 relative flex justify-center items-center h-[400px] sm:h-[500px] lg:h-[600px] z-10">
						<motion.div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] md:w-[450px] md:h-[450px] lg:w-[500px] lg:h-[500px] rounded-full bg-linear-to-br from-[#ff7a00]/15 to-[#ff007a]/15 blur-[80px] pointer-events-none"
							animate={{scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5]}}
							transition={{duration: 5, repeat: Infinity, ease: "easeInOut"}}/>
						<motion.div className="relative z-10 w-60 h-60 sm:w-[300px] sm:h-[300px] lg:w-[380px] lg:h-[380px] rounded-full bg-[#3b232a]/40 border border-white/5 shadow-2xl overflow-hidden flex items-end justify-center backdrop-blur-sm"
							initial={{opacity: 0, scale: 0.9}} animate={{opacity: 1, scale: 1}} transition={{delay: 0.25, duration: 0.8, ease: [0.16, 1, 0.3, 1]}}>
							<img src="/person2.png" alt="" className="absolute inset-0 w-full h-full object-contain object-bottom scale-125 translate-y-4" loading="eager" />
						</motion.div>
						<motion.div className="absolute top-[5%] lg:top-[15%] left-[2%] sm:left-[5%] lg:left-[-10%] flex flex-col gap-1 z-20"
							initial={{opacity: 0, x: -30, y: -10}} animate={{opacity: 1, x: 0, y: [0, -8, 0]}} transition={{opacity: { delay: 0.5, duration: 0.7 }, x: { delay: 0.5, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 4, ease: "easeInOut", delay: 0.5 }}}>
							<div className="flex items-end gap-2">
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp3.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>
								</div>
								<div className="bg-[#12172b] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 shadow-xl backdrop-blur-md">
									<p className="text-[#f1f7ed] text-sm font-medium">Are you coming to see grandma today?</p>
									<p className="text-[#f1f7ed]/30 text-[10px] mt-1">01:02 PM</p>
								</div>
							</div>
						</motion.div>
						<motion.div className="absolute top-[20%] lg:top-[25%] right-[2%] sm:right-[5%] lg:right-[-5%] flex justify-end z-20"
							initial={{opacity: 0, x: 30, y: -10}} animate={{opacity: 1, x: 0, y: [0, 8, 0]}} transition={{opacity: { delay: 0.65, duration: 0.7 }, x: { delay: 0.65, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 4.5, ease: "easeInOut", delay: 0.65 }}}>
							<div className="flex items-end gap-2">
								<div className="bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-lg shadow-[#ff007a]/20 max-w-[180px]">
									<p className="text-white text-sm font-medium leading-snug">Yes, im on my way right now</p>
									<p className="text-white/60 text-[10px] mt-1 text-right">01:03 PM</p>
								</div>
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp4.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>
								</div>
							</div>
						</motion.div>
						<motion.div className="absolute bottom-[20%] lg:bottom-[25%] left-[2%] sm:left-[5%] lg:left-[-10%] flex flex-col gap-1 z-20"
							initial={{opacity: 0, x: -30, y: 10}} animate={{opacity: 1, x: 0, y: [0, -6, 0]}} transition={{opacity: { delay: 0.8, duration: 0.7 }, x: { delay: 0.8, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 3.8, ease: "easeInOut", delay: 0.8 }}}>
							<div className="flex items-end gap-2">
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp3.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>
								</div>
								<div className="bg-[#12172b] border border-white/5 rounded-2xl rounded-bl-sm px-4 py-3 shadow-xl backdrop-blur-md">
									<p className="text-[#f1f7ed] text-sm font-medium">Okay good, she's waiting for you</p>
									<p className="text-[#f1f7ed]/30 text-[10px] mt-1">01:04 PM</p>
								</div>
							</div>
						</motion.div>
						<motion.div className="absolute bottom-[5%] lg:bottom-[10%] right-[2%] sm:right-[5%] lg:right-[-15%] flex justify-end z-20"
							initial={{opacity: 0, x: 30, y: 10}} animate={{opacity: 1, x: 0, y: [0, 6, 0]}} transition={{opacity: { delay: 0.95, duration: 0.7 }, x: { delay: 0.95, duration: 0.7, ease: [0.16, 1, 0.3, 1] }, y: { repeat: Infinity, duration: 4.2, ease: "easeInOut", delay: 0.95 }}}>
							<div className="flex items-end gap-2">
								<div className="bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white rounded-2xl rounded-br-sm px-4 py-3 shadow-lg shadow-[#ff7a00]/20 max-w-[200px]">
									<p className="text-white text-sm font-medium leading-snug">Can't wait to see her!</p>
									<p className="text-white/60 text-[10px] mt-1 text-right">01:04 PM</p>
								</div>
								<div className="w-8 h-8 rounded-full bg-linear-to-r from-orange-500 to-pink-400 font-bold text-white flex items-center justify-center text-sm shadow-lg">
									<img src={'/pfp4.jpg'} alt="" className='rounded-full w-full h-full object-cover'/>
								</div>
							</div>
						</motion.div>
					</div>
				</div>
			</div>
		}
		<button onClick={() => setChatbotOpen(true)} className="absolute md:fixed bottom-25 md:bottom-30 right-6 md:right-15 z-50 flex items-center justify-center gap-2 md:px-5 md:py-3 px-3 py-2 rounded-full bg-linear-to-r from-orange-500 to-pink-400 shadow-lg shadow-[#ff007a]/30 hover:shadow-[#ff007a]/50 hover:-translate-y-1 hover:scale-102 transition-all duration-300 cursor-pointer">
			<LuBotMessageSquare size={22} className="text-white" />
			<span className="text-white font-medium whitespace-nowrap">Ask Talkely AI</span>
		</button>
		{chatbotOpen && (
			<Chatbot onClose={() => setChatbotOpen(false)} />
		)}
	</>
	}
      	<Footer />
    </>
  )
}

export default page