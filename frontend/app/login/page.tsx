'use client'

import { BiLogoGmail, BiShow, BiHide, BiLogoGoogle } from "react-icons/bi"
import { useEffect, useState } from "react"
import Link from 'next/link'
import { motion } from "motion/react"
import { useGoogleAuth } from '@/hooks/useGoogleAuth'
import { useRouter } from "next/navigation"

const Page = () => {
  const [emailFocused, setEmailFocused] = useState<boolean>(false)
  const [passFocused, setPassFocused] = useState<boolean>(false)
  const [typee, setType] = useState<string>('password')
  const [email, setEmail] = useState<string>("")
  const [emailError, setemailError] = useState<boolean>(false)
  const [emailErrorMsg, setemailErrorMsg] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  const [passwordError, setpasswordError] = useState<boolean>(false)
  const [passwordErrorMsg, setpasswordErrorMsg] = useState<string>("")
  const {loginWithGoogle, loading} = useGoogleAuth()
  const [waiting, setWaiting] = useState<boolean>(true)
  const [notDisable, setnotDisable] = useState<boolean>(false)
  const router = useRouter()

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
          if (res.status === 200)
          {
            router.replace('/')
            return
          }
        } 
        catch (err)
        {
          console.error("Failed to fetch user info:", err)
        }
      }
      setWaiting(false)
    }
    checkUser()
  }, [])

  const handleClick = () => {
    if (typee === 'password')
      setType('text')
    else
      setType('password')
  }

  const handleSubmit = async () => {
    setEmail(email.trim())
    setPassword(password.trim())
	setnotDisable(true)
    if (email === '' || password === '')
    {
      if (email === '')
      {
        setemailError(true)
        setemailErrorMsg("Please enter your email address")
      }
      else
      {
        setemailError(false)
        setemailErrorMsg("")
        if (!/^\S+@\S+\.\S+$/.test(email))
        {
          setemailError(true)
          setemailErrorMsg("Please enter a valid email address")
        }
      }
      if (password === '')
      {
        setpasswordError(true)
        setpasswordErrorMsg("Please enter your password")
      }
      else
      {
        setpasswordError(false)
        setpasswordErrorMsg("")
      }
    }
    else
    {
	  let hasError = false
      setemailError(false)
      setemailErrorMsg("")
      setpasswordError(false)
      setpasswordErrorMsg("")
      if (!/^\S+@\S+\.\S+$/.test(email))
      {
        setemailError(true)
        setemailErrorMsg("Please enter a valid email address")
		hasError = true
      }
      if (!hasError)
	  {
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/login`, {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({email: email, password: password})
			})
			const data = await res.json()
			if (Math.trunc(res.status / 100) == 4)
			{
				setpasswordError(true)
				setpasswordErrorMsg(data.error)
				setnotDisable(false)
				return
			}
			localStorage.setItem('token', data.token)
			router.replace('/')
		}
		catch (error)
		{
			console.error("Error when sending user login information: " + error)
		}
	  }
    }
	setnotDisable(false)
  }

  return (
    <motion.div className='flex flex-col justify-center items-center px-4 py-8 min-h-screen pt-16 md:pt-0'
      initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.3, ease: "easeOut"}}>
      {waiting 
      ? (
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
        </div>      
      )
      :
      <>
        <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
          <div className='text-center mb-6'>
            <h1 className='text-3xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent mb-2'>Welcome Back!</h1>
            <p className='text-gray-400 text-sm'>Please enter your personal details</p>
          </div>
          <div className='flex flex-col gap-4'>
            <div>
              <div className={`flex items-center border rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${emailFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
                <input 
                  type="text"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  placeholder='Email address'
                  className='w-full py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white'/>
                <BiLogoGmail size={20} className={`mx-3 transition-colors duration-300 text-gray-500 ${emailFocused ? 'text-orange-500' : ''}`}/>
              </div>
              {emailError && <p className="text-sm text-[#ff3333] font-bold">* {emailErrorMsg}</p>}
            </div>
            <div>
              <div className={`flex items-center border rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${passFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
                <input 
                  type={typee}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setPassFocused(true)}
                  onBlur={() => setPassFocused(false)}
                  placeholder="Password"
                  className='w-full py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white'/>
                <div className="cursor-pointer mx-3" onClick={handleClick}>
                  {typee === 'password' ? <BiShow size={20} className={`transition-colors duration-300 text-gray-500 ${passFocused ? 'text-orange-500' : ''}`}/> : 
                    <BiHide size={20} className={`transition-colors duration-300 text-gray-500 ${passFocused ? 'text-orange-500' : ''}`}/>}
                </div>
              </div>
              {passwordError && <p className="text-sm text-[#ff3333] font-bold">* {passwordErrorMsg}</p>}
            </div>
            <span>
              <Link href={'/forgot-password'} className="text-gray-400 text-sm hover:underline cursor-pointer">Forgot Password?</Link>
            </span>
            <button onClick={handleSubmit} disabled={notDisable} className={`py-3 rounded-lg bg-linear-to-r ${!notDisable ? "from-orange-500 to-pink-400 font-semibold cursor-pointer hover:from-pink-400 hover:to-orange-500" : "from-orange-500/50 to-pink-400/50 font-semibold cursor-not-allowed hover:from-pink-400/50 hover:to-orange-500/50"} transition-colors duration-300 ease-in`}>
              {!notDisable ? "Log In" : <div className="flex items-center justify-center"><div className="w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div></div>}
            </button>
          </div>
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-gray-700"></div>
            <span className="text-gray-500 text-sm">or</span>
            <div className="flex-1 h-px bg-gray-700"></div>
          </div>
          <button 
            onClick={loginWithGoogle}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 py-3 rounded-lg cursor-pointer bg-white/5 border border-gray-700 hover:bg-white/10 hover:border-gray-600 transition-all duration-300 group">
            <BiLogoGoogle size={20} className="text-gray-400 group-hover:text-white transition-colors duration-300"/>
            <span className="font-medium text-gray-300 group-hover:text-white transition-colors duration-300">Log In with Google</span>
          </button>
          <div className="text-center mt-6 text-gray-400">
            Dont have an account?
            <Link href={'/signup'} className="ml-1 cursor-pointer font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 transition-all duration-300">
              Sign Up
            </Link>
          </div>
        </div>
      </>
      }
    </motion.div>
  )
}

export default Page