'use client'

import { useEffect, useState } from 'react'
import { BiLogIn, BiGroup, BiLogOut, BiCog, BiUser } from 'react-icons/bi'
import Link from 'next/link'
import { AnimatePresence, motion } from "framer-motion"
import { usePathname } from 'next/navigation'

interface User 
{
    username: string,
    avatar_url: string
}

const Navbar = () => {
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const pathname = usePathname()
  const [isLogged, setIsLogged] = useState<boolean>(false)
  const [isDropdown, setisDropdown] = useState<boolean>(false)
  const [entered, setIsEntered] = useState<boolean>(false)
  const [user, setUser] = useState<User | null>(null)
  const [waiting, setWaiting] = useState<boolean>(true)
  const [imgError, setImgError] = useState<boolean>(false)

  	const getAvatarText = (text: string | undefined) => {
		if (text)
		{
			const arr = text.split(' ')
			return arr.length > 1 ? arr[0][0].toUpperCase() + arr[1][0].toUpperCase() : arr[0][0].toUpperCase()
		}
	}

	useEffect(() => {
		const checkUser = async () => {
			if (user)
			{
				setWaiting(false)
				return
			}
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
					setUser({
						username: data.user.username,
						avatar_url: data.user.avatar_url
					})
					setIsLogged(true)
				} 
				catch (err) 
				{
					console.error("Failed to fetch user info:", err)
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
		checkUser()
	}, [pathname])

 	useEffect(() => {
		const handleProfileUpdate = (e: Event) => {
			const customEvent = e as CustomEvent
			if (customEvent.detail?.username)
				setUser(prev => prev ? {...prev, username: customEvent.detail.username} : null)
		}
		window.addEventListener('userProfileUpdated', handleProfileUpdate)
		return () => {
			window.removeEventListener('userProfileUpdated', handleProfileUpdate)
		}
	}, [])

	const handleLogout = async () => {
		setisDropdown(false)
		localStorage.removeItem('token')
		window.location.href = '/'
	}

	const getName = (name: string | undefined) => {
		if (!name) 
			return 'User'
		let result = name
		if (result.length > 10)
			result = result.substring(0, 10) + '...'
		return result
	}

  return (
    <div className='fixed top-0 left-0 right-0 flex justify-between items-center h-16 backdrop-blur-md bg-transparent z-50 border-b border-gray-700/50'>
        {waiting 
        ? 
        <span></span> 
        : 
        <>
            <Link href={'/'} className='font-bold text-2xl md:text-4xl bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 
                transition-colors duration-300 ease-in-out cursor-pointer p-4 ml-10 md:ml-30'>
                Talkely
            </Link>
            {!isLogged && (
                <>
                    <div className={`${pathname !== '/' && pathname !== '/about' ? 'hidden' : 'md:hidden p-4 mt-1 flex gap-2 mr-10 md:mr-30'}`}>
                        <div onClick={() => setIsOpen(!isOpen)}>
                            {!isOpen ? <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-[30px] h-[30px]"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#f97316"/><stop offset="100%" stopColor="#f472b6"/></linearGradient></defs><path stroke="url(#g1)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5M12 17.25h8.25"/></svg> : <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className="w-[30px] h-[30px]"><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#f97316"/><stop offset="100%" stopColor="#f472b6"/></linearGradient></defs><path stroke="url(#g2)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12"/></svg>}
                        </div>
                    </div>
                    <AnimatePresence>
                        {isOpen && (
                            <motion.div className='absolute top-16 left-0 w-full flex flex-col text-[#f1f7ed] z-40 shadow-md'
                                initial={{opacity: 0, y: -10}} animate={{opacity: 1, y: 0}} exit={{opacity: 0, y: -10}} transition={{duration: 0.4, ease: "easeOut" }}>
                                <Link href={'/signup'} className='flex items-center backdrop-blur-lg bg-[#080d23] border border-white/5' onClick={() => setIsOpen(!isOpen)}>
                                    <div className='w-full p-2'>Sign up</div>
                                    <BiGroup size={20} className='mr-3'/>
                                </Link>
                                <Link href={'/login'} className='flex items-center backdrop-blur-lg bg-[#080d23] border border-white/5' onClick={() => setIsOpen(!isOpen)}>
                                    <div className='w-full p-2'>Log in</div>
                                    <BiLogIn size={20} className='mr-3'/>
                                </Link>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </>
            )}
            {!waiting && (
                <>
                {!isLogged 
                ? (
                    <div className={`${pathname !== '/' && pathname !== '/about' ? 'hidden' : 'hidden md:p-4 md:mt-2 md:flex md:text-xl md:gap-x-3 mr-10 md:mr-30'}`}>
                        <Link href={'/signup'} className='px-6 rounded-xl bg-linear-to-r from-orange-500 to-pink-400 text-[#f1f7ed] font-medium cursor-pointer 
                            hover:opacity-90 transition-opacity duration-300'>Sign up</Link>
                        <Link href={'/login'} className='border px-6 rounded-xl border-gray-400 text-gray-400 bg-linear-to-t from-gray-400/20 to-transparent 
                            cursor-pointer hover:from-gray-400/30 transition-colors duration-300'>Log in</Link>
                    </div>
                )
                :
                <div className='relative md:p-4 mt-2 md:flex md:text-xl md:gap-x-3 mr-10 md:mr-30'>
                    <div className={`p-0.5 rounded-full mb-2 ${entered && user?.avatar_url ? 'bg-linear-to-r from-orange-500 to-pink-400' : ''} ${entered && !user?.avatar_url ? 'bg-[#f1f7ed]' : ''} transition-all duration-300`} onMouseEnter={() => setIsEntered(true)} onMouseLeave={() => setIsEntered(false)}>
                        {user?.avatar_url && !imgError ? (
							<div className='cursor-pointer rounded-full bg-linear-to-r w-9 h-9 from-orange-500 to-pink-400 flex items-center justify-center' onClick={() => {setisDropdown(!isDropdown); setImgError(false)}}>
								<img src={user?.avatar_url} onError={() => setImgError(true)} alt="avatar" className='rounded-full w-full h-full object-cover'/>
							</div>
						) : (
							<div className='cursor-pointer rounded-full bg-linear-to-r w-9 h-9 from-orange-500 to-pink-400 flex items-center justify-center' onClick={() => {setisDropdown(!isDropdown); setImgError(false)}}>
								<p className='text-[#f1f7ed] text-center'>{getAvatarText(user?.username)}</p>
							</div>
						)}
                    </div>
                    {isDropdown && (
                        <div className="absolute top-full right-0 mt-2 w-40 bg-neutral-900 backdrop-blur-md rounded-xl shadow-lg p-2 z-50">
                            <div className='flex justify-between items-center text-[13px] md:text-sm text-neutral-200 hover:bg-white/10 hover:text-white rounded-lg'>
                                <p className='text-neutral-200 p-2'>{user ? getName(user.username) : "User"}</p>
                                <BiUser className="text-[18px] md:text-[20px] mr-3"/>
                            </div>
                            <div className="h-px bg-gray-400 mt-1 mb-1"></div>
                            <Link href={'/settings'} onClick={() => setisDropdown(false)} className='flex items-center text-[13px] md:text-sm text-neutral-200 hover:bg-white/10 hover:text-white rounded-lg'>
                                <div className='w-full p-2'>Settings</div>
                                <BiCog className="text-[18px] md:text-[20px] mr-3"/>
                            </Link>
                            <button onClick={handleLogout} className='w-full cursor-pointer flex items-center justify-between text-[13px] md:text-sm text-neutral-200 hover:bg-[#ff3333]/30 hover:text-white rounded-lg'>
                                <div className='p-2'>Log out</div>
                                <BiLogOut className='text-[18px] md:text-[20px] mr-3'/>
                            </button>
                        </div>
                    )}
                </div>
                }
                </>
            )}
        </>
        }
    </div>
  )
}

export default Navbar