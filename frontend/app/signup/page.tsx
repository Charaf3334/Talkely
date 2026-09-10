'use client'

import { useState, useEffect } from "react"
import { BiSolidUser, BiLogoGmail, BiShow, BiHide, BiLogoGoogle, BiShieldQuarter, BiMailSend } from "react-icons/bi"
import Link from 'next/link'
import { motion } from "motion/react"
import { useGoogleAuth } from '@/hooks/useGoogleAuth'
import { useRouter } from "next/navigation"

const Page = () => {
  const [nameFocused, setNameFocused] = useState<boolean>(false)
  const [emailFocused, setEmailFocused] = useState<boolean>(false)
  const [passFocused, setPassFocused] = useState<boolean>(false)
  const [typee, setType] = useState<string>('password')
  const [passwordStrength, setPasswordStrength] = useState<number>(0)
  const [username, setUsername] = useState<string>("")
  const [email, setEmail] = useState<string>("")
  const [password, setPassword] = useState<string>("")
  const [usernameError, setUsernameError] = useState<boolean>(false)
  const [usernameErrorMsg, setUsernameErrorMsg] = useState<string>("")
  const [emailError, setEmailError] = useState<boolean>(false)
  const [emailErrorMsg, setemailErrorMsg] = useState<string>("")
  const [passwordError, setPasswordError] = useState<boolean>(false)
  const [passwordErrorMsg, setpasswordErrorMsg] = useState<string>("")
  const [agreed, setAgreed] = useState<boolean>(false)
  const [agreedError, setAgreedError] = useState<boolean>(false)
  const {signupWithGoogle, loading} = useGoogleAuth()
  const [waiting, setWaiting] = useState<boolean>(true)
  const [notDisable, setnotDisable] = useState<boolean>(false)
  const [sendEmail, setSendEmail] = useState<boolean>(false)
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

  const checkPasswordStrength = (password: string) => {
    setPassword(password)
    let strength = 0
    if (password.length >= 8) 
      strength++
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) 
      strength++
    if (/[0-9]/.test(password)) 
      strength++
    if (/[^a-zA-Z0-9]/.test(password)) 
      strength++
    setPasswordStrength(strength)
  }

  const getStrengthColor = () => {
    if (passwordStrength === 0) 
      return 'bg-gray-300'
    if (passwordStrength === 1) 
      return 'bg-red-500'
    if (passwordStrength === 2) 
      return 'bg-yellow-500'
    if (passwordStrength === 3) 
      return 'bg-blue-500'
    return 'bg-green-500'
  }

  const getStrengthText = () => {
    if (passwordStrength === 0) 
      return ''
    if (passwordStrength === 1)
       return 'Weak'
    if (passwordStrength === 2) 
      return 'Fair'
    if (passwordStrength === 3) 
      return 'Good'
    return 'Strong'
  }

  const handleSubmit = async () => {
	const Username = username.trim()
	const Email = email.trim()
	const Password = password.trim()
	setnotDisable(true)

	if (!agreed)
	{
		setAgreedError(true)
		setnotDisable(false)
		return
	}
	setAgreedError(false)

    if (Username === '' || Email === '' || Password === '')
    {
      if (Username === '')
      {
        setUsernameError(true)
        setUsernameErrorMsg("Please enter your username")
      }
      else
      {
        setUsernameError(false)
        setUsernameErrorMsg("")
        if (!/^[A-Za-z0-9_]+$/.test(Username))
        {
          setUsernameError(true)
          setUsernameErrorMsg("Only letters, numbers, and _ are allowed in the username")
        }
        if (!(Username.length >= 8 && Username.length <= 32))
        {
          setUsernameError(true)
          if (Username.length < 8)
            setUsernameErrorMsg("Username must be at least 8 characters long")
          else if (Username.length > 32)
            setUsernameErrorMsg("Username cannot exceed 32 characters")
        }
      }
      if (Email === '')
      {
        setEmailError(true)
        setemailErrorMsg("Please enter your email address")
      }
      else
      {
        setEmailError(false)
        setemailErrorMsg("")
        if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(Email))
        {
          setEmailError(true)
          setemailErrorMsg("Please enter a valid email address")
        }
      }
      if (Password === '')
      {
        setPasswordError(true)
        setpasswordErrorMsg("Please enter your password")
      }
      else
      {
        setPasswordError(false)
        setpasswordErrorMsg("")
        if (passwordStrength !== 4)
        {
          setPasswordError(true)
          setpasswordErrorMsg("Please enter a strong password before continuing")
        }
      }
    }
    else
    {
	  let hasError = false
      setUsernameError(false)
      setUsernameErrorMsg("")
      setEmailError(false)
      setemailErrorMsg("")
      setPasswordError(false)
      setpasswordErrorMsg("")
      if (!/^[A-Za-z0-9_]+$/.test(Username))
      {
        setUsernameError(true)
        setUsernameErrorMsg("Only letters, numbers, and _ are allowed in the username.")
		hasError = true
      }
      if (!(Username.length >= 8 && Username.length <= 32))
      {
        setUsernameError(true)
        if (Username.length < 8)
          setUsernameErrorMsg("Username must be at least 8 characters long")
        else if (Username.length > 32)
          setUsernameErrorMsg("Username cannot exceed 32 characters")
		hasError = true
      }
      if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(Email))
      {
        setEmailError(true)
        setemailErrorMsg("Please enter a valid email address")
		hasError = true
      }
      if (passwordStrength !== 4)
      {
        setPasswordError(true)
        setpasswordErrorMsg("Please enter a strong password before continuing")
		hasError = true
      }
	  if (!hasError)
	  {
		  try
		  {
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/signup`, {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({username: Username, email: Email, password: Password})
			})
			const data = await res.json()
			if (Math.trunc(res.status / 100) == 4)
			{
				setPasswordError(true)
				setpasswordErrorMsg(data.error)
				setnotDisable(false)
				return
			}
			localStorage.setItem('token', data.token)
			setSendEmail(true)
		  }
		  catch (error)
		  {
			console.error("Error when sending user sign up information: " + error)
		  }
	  }
    }
	setnotDisable(false)
  }

  return (
    <motion.div className='flex flex-col justify-center items-center px-4 py-8 min-h-screen pt-16 md:pt-0'
      initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.3, ease: "easeOut"}}>
      {waiting ? (
        <div className="flex items-center justify-center">
          <div className="w-8 h-8 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
        </div>  
      )
      :
      <>
        <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
	  	  {!sendEmail ? (
			<>
				<div className='text-center mb-6'>
					<h1 className='md:text-3xl text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent mb-2'>Create Your Account</h1>
					<p className='text-gray-400 text-xs md:text-sm'>Join Talkely and start connecting</p>
				</div>
				<div className="flex flex-col gap-4">
					<div>
						<div className={`flex items-center border rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${nameFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
							<input type="text" placeholder='Username' value={username} onChange={(e) => setUsername(e.target.value)} onFocus={() => setNameFocused(true)} onBlur={() => setNameFocused(false)} className='w-full text-sm md:text-base py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white'/>
							<BiSolidUser size={20} className={`mx-3 transition-colors duration-300 ${nameFocused ? 'text-orange-500' : 'text-gray-500'}`}/>
						</div>
						{usernameError && <p className="text-sm text-[#ff3333] font-bold">* {usernameErrorMsg}</p>}
					</div>
					<div>
						<div className={`flex items-center border rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${emailFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
							<input type="text" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} onFocus={() => setEmailFocused(true)} onBlur={() => setEmailFocused(false)} className='w-full text-sm md:text-base py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white'/>
							<BiLogoGmail size={20} className={`mx-3 transition-colors duration-300 ${emailFocused ? 'text-orange-500' : 'text-gray-500'}`} />
						</div>
						{emailError && <p className="text-sm text-[#ff3333] font-bold">* {emailErrorMsg}</p>}
					</div>
					<div>
						<div className={`flex items-center border rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${passFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
							<input type={typee} placeholder="Password" value={password} onFocus={() => setPassFocused(true)} onBlur={() => setPassFocused(false)} onChange={(e) => checkPasswordStrength(e.target.value)} className="w-full text-sm md:text-base py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white"/>
							<div onClick={handleClick} className="cursor-pointer mx-3">
								{typee === 'password' ? 
									<BiShow size={20} className={`transition-colors duration-300 ${passFocused ? 'text-orange-500' : 'text-gray-500'}`} /> : 
									<BiHide size={20} className={`transition-colors duration-300 ${passFocused ? 'text-orange-500' : 'text-gray-500'}`} />
								}
							</div>
						</div>
						{passwordError && <p className="text-sm text-[#ff3333] font-bold">* {passwordErrorMsg}</p>}
						{passwordStrength > 0 && (
							<div className='mt-2'>
								<div className='flex gap-1 mb-1'>
									{[1, 2, 3, 4].map((level) => (
									<div
										key={level}
										className={`h-1 flex-1 rounded-full transition-all duration-300 ${level <= passwordStrength ? getStrengthColor() : 'bg-gray-700'}`}/>))}
									</div>
								<p className={`text-xs ${passwordStrength <= 2 ? 'text-yellow-500' : 'text-green-500'}`}>
									{getStrengthText()}
								</p>
							</div>
						)}
					</div>
					<div>
						<div className="flex items-start gap-2.5">
							<div className="relative shrink-0 mt-0.5 cursor-pointer" onClick={() => {setAgreed(!agreed); if (!agreed) setAgreedError(false)}}>
								<input type="checkbox" checked={agreed} onChange={() => {}} className="peer sr-only"/>
								<div className={`w-4.5 h-4.5 rounded-md border flex items-center justify-center transition-all duration-200 ${agreed ? 'bg-linear-to-r from-orange-500 to-pink-400 border-transparent' : 'bg-white/5 border-gray-600 hover:border-gray-500'} peer-focus-visible:ring-2 peer-focus-visible:ring-orange-500/50 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-black`}>
									<svg className={`w-3 h-3 text-white transition-all duration-200 ${agreed ? 'scale-100 opacity-100' : 'scale-50 opacity-0'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
										<polyline points="20 6 9 17 4 12"/>
									</svg>
								</div>
							</div>
							<p className="text-gray-400 text-xs md:text-sm text-left leading-5">
								I have read and agree to the{' '}
								<Link href={'/terms'} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 transition-all duration-300">Terms and Conditions</Link>
								{' '}and{' '}
								<Link href={'/privacy-policy'} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 transition-all duration-300">Privacy Policy</Link>
								.
							</p>
						</div>
						{agreedError && <p className="text-sm text-[#ff3333] font-bold mt-1">* Please agree to the Terms and Conditions to continue</p>}
					</div>
					<button onClick={handleSubmit} disabled={notDisable} className={`py-3 text-sm md:text-base rounded-lg ${!notDisable ? "bg-linear-to-r from-orange-500 to-pink-400 font-semibold cursor-pointer hover:from-pink-400 hover:to-orange-500" : "bg-linear-to-r from-orange-500/50 to-pink-400/50 font-semibold cursor-not-allowed hover:from-pink-400/50 hover:to-orange-500/50"}  transition-colors duration-300 ease-in`}>
						{!notDisable ? "Sign Up" : <div className="flex items-center justify-center"><div className="md:w-6 md:h-6 w-5 h-5 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div></div>}
					</button>
				</div>
				<div className="flex items-center gap-3 my-6">
					<div className="flex-1 h-px bg-gray-700"></div>
					<span className="text-gray-500 text-sm">or</span>
					<div className="flex-1 h-px bg-gray-700"></div>
				</div>
				<button onClick={signupWithGoogle} disabled={loading} className="w-full flex items-center justify-center gap-3 py-3 rounded-lg cursor-pointer bg-white/5 border border-gray-700 hover:bg-white/10 hover:border-gray-600 transition-all duration-300 group">
					<BiLogoGoogle size={20} className="text-gray-400 group-hover:text-white transition-colors duration-300"/>
					<span className="text-gray-300 text-sm md:text-base group-hover:text-white transition-colors duration-300">Sign up with Google</span>
				</button>
				<div className="text-center mt-6 text-gray-400 text-sm md:text-base">
					Already have an account? 
					<Link href={'/login'}
						className="ml-1 cursor-pointer font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 transition-all duration-300">
						Log In
					</Link>
				</div>
			</>
		  )
		  :
		  <>
		  	<div className="flex flex-col items-center justify-center gap-5">
				<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
					<BiMailSend className="text-[20px] md:text-[24px]" />
				</div>
				<div className='flex flex-col items-center gap-2'>
					<h1 className='md:text-2xl text-xl font-semibold'>Almost there!</h1>
					<p className='text-gray-400 md:text-sm text-xs text-center'>In order to verify your account, We&apos;ve sent a link to <span className='font-bold'>{email}</span>.</p>
				</div>
			</div>
		  </>
		  }
        </div>
      </>
      }
    </motion.div>
  )
}

export default Page