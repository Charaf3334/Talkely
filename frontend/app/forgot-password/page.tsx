'use client'

import { useState, useRef, ChangeEvent, KeyboardEvent, useEffect } from 'react'
import { BiFingerprint, BiLogoGmail, BiMessageAltDetail, BiLock, BiShow, BiHide, BiBadgeCheck } from "react-icons/bi"
import Link from 'next/link'
import { useRouter } from "next/navigation"

const Page = () => {
	const [emailFocused, setEmailFocused] = useState<boolean>(false)
	const [passwordFocused, setPasswordFocused] = useState<boolean>(false)
	const [confirmPasswordFocused, setConfirmPasswordFocused] = useState<boolean>(false)
	const [email, setEmail] = useState<string>("")
	const [emailError, setEmailError] = useState<boolean>(false)
	const [emailErrorMsg, setEmailErrorMsg] = useState<string>("")
	const [steps, setSteps] = useState<number>(1)
	const [otp, setOtp] = useState(["", "", "", ""])
	const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
	const [finalCode, setFinalCode] = useState<string>("")
	const [codeError, setcodeError] = useState<boolean>(false)
	const [codeErrorMsg, setcodeErrorMsg] = useState<string>("")
	const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)]
	const [passwordType, setPasswordType] = useState<string>("password")
	const [confirmPasswordType, setConfirmPasswordType] = useState<string>("password")
	const [password, setPassword] = useState<string>("")
	const [confirmPassword, setConfirmPassword] = useState<string>("")
	const [passwordError, setpasswordError] = useState<boolean>(false)
	const [passwordErrorMsg, setpasswordErrorMsg] = useState<string>("")
	const [confirmpasswordError, setconfirmpasswordError] = useState<boolean>(false)
	const [confirmpasswordErrorMsg, setconfirmpasswordErrorMsg] = useState<string>("")
	const [passwordStrength, setPasswordStrength] = useState<number>(0)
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
					const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, {headers: {Authorization: `Bearer ${token}`}})
					if (res.status === 200)
					{
						router.replace('/')
						return
					}
				}
				catch (error)
				{
					console.error("Error in fetching <forgot-password>")
				}
			}
			setWaiting(false)
		}
		checkUser()
	}, [])

	const handleChange = (e: ChangeEvent<HTMLInputElement>, i: number) => {
		const val = e.target.value.slice(-1)
		const newOtp = [...otp]
		newOtp[i] = val
		if (/^\d*$/.test(newOtp[i]))
		{
			setOtp(newOtp)
			if (val && i < 3)
				refs[i + 1].current?.focus()
			const code = newOtp.join('')
			setFinalCode(code)
		}
	}

	const handleKey = (e: KeyboardEvent<HTMLInputElement>, i: number) => {
		if (e.key === "Backspace")
		{
			if (!otp[i] && i > 0)
			{
				const newOtp = [...otp]
				newOtp[i - 1] = ""
				setOtp(newOtp)
				setFinalCode(newOtp.join(''))
				refs[i - 1].current?.focus()
			}
		}
		else if (e.key === 'ArrowLeft' && i > 0)
			refs[i - 1].current?.focus()
		else if (e.key === 'ArrowRight' && i < 3)
			refs[i + 1].current?.focus()
	}

	const handleFocus = (i: number) => setFocusedIndex(i)
	const handleBlur = () => setFocusedIndex(null)

	const handlePasswordType = () => {
		if (passwordType === "password")
			setPasswordType("text")
		else
			setPasswordType("password")
	}

	const handleConfirmPasswordType = () => {
		if (confirmPasswordType === "password")
			setConfirmPasswordType("text")
		else
			setConfirmPasswordType("password")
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

	const handleFirstClick = async () => {
		setnotDisable(true)
		setEmail(email)
		if (email === '')
		{
			setEmailError(true)
			setEmailErrorMsg("Please enter your email address")
		}
		else
		{
			let hasError = false
			if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
			{
				setEmailError(true)
				setEmailErrorMsg("Please enter a valid email address")
				hasError = true
			}
			else
			{
				setEmailError(false)
				setEmailErrorMsg("")
				if (!hasError)
				{
					try
					{
						const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/forgot-password`, {
							method: 'POST',
							headers: {'Content-Type': 'application/json'},
							body: JSON.stringify({email: email, step: "1"})
						})
						const data = await res.json()
						if (Math.trunc(res.status / 100) == 4)
						{
							setEmailError(true)
							setEmailErrorMsg(data.error)
							setnotDisable(false)
							return
						}
						setSteps(2)
					}
					catch (error)
					{
						console.error("Error appeared when sending email in <forgot-password>")
					}
				}
			}
		}
		setnotDisable(false)
	}

	const handleSecondClick = async () => {
		setnotDisable(true)
		setFinalCode(finalCode.trim())
		let hasError = false
		if (finalCode === '' || finalCode.length !== 4)
		{
			setcodeError(true)
			setcodeErrorMsg("Please enter the 4-digits code")
			hasError = true
		}
		else
		{
			setcodeError(false)
			setcodeErrorMsg("")
			if (!hasError)
			{
				try
				{
					const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/forgot-password`, {
						method: 'POST',
						headers: {'Content-Type': 'application/json'},
						body: JSON.stringify({email: email, otp: finalCode, step: "2"})
					})
					const data = await res.json()
					if (Math.trunc(res.status / 100) == 4)
					{
						setcodeError(true)
						setcodeErrorMsg(data.error)
						setnotDisable(false)
						return
					}
					setSteps(3)
				}
				catch (error)
				{
					console.error("Error appeared when sending otp in <forgot-password>")
				}
			}
		}
		setnotDisable(false)
	}

	const handleThirdClick = async () => {
		setnotDisable(true)
		setPassword(password.trim())
		setConfirmPassword(confirmPassword.trim())
		if (password === '' || confirmPassword === '')
		{
			if (password === '')
			{
				setpasswordError(true)
				setpasswordErrorMsg("Please enter your new password")
			}
			else
			{
				setpasswordError(false)
				setpasswordErrorMsg("")
			}
			if (confirmPassword === '')
			{
				setconfirmpasswordError(true)
				setconfirmpasswordErrorMsg("Please confirm your new password")
			}
			else
			{
				setconfirmpasswordError(false)
				setconfirmpasswordErrorMsg("")
			}
		}
		else
		{
			let hasError = false
			setpasswordError(false)
			setpasswordErrorMsg("")
			setconfirmpasswordError(false)
			setconfirmpasswordErrorMsg("")
			if (password !== confirmPassword)
			{
				setconfirmpasswordError(true)
				setconfirmpasswordErrorMsg("The two passwords don't match")
				hasError = true
			}
			else
			{
				if (passwordStrength !== 4)
				{
					setconfirmpasswordError(true)
					setconfirmpasswordErrorMsg("Please enter a strong password")
					hasError = true
				}
				else
				{
					if (!hasError)
					{
						try
						{
							const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/forgot-password`, {
								method: 'POST',
								headers: {'Content-Type': 'application/json'},
								body: JSON.stringify({email: email, password: password, confirmedPassword: confirmPassword, step: "3"})
							})
							const data = await res.json()
							if (Math.trunc(res.status / 100) == 4)
							{
								setconfirmpasswordError(true)
								setconfirmpasswordErrorMsg(data.error)
								setnotDisable(false)
								return
							}
							setSteps(4)
						}
						catch (error)
						{
							console.error("Error appeared when sending new password in <forgot-password>")
						}
					}
				}
			}
		}
		setnotDisable(false)
	}

	const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
		e.preventDefault()
		const code = e.clipboardData.getData('text')
		if (!code)
			return
		const newOtp = [...otp]
		let lastIndex = -1
		const digits = code.split('')
		digits.forEach((digit, i) => {
			if (i < 4 && /^\d$/.test(digit))
			{
				newOtp[i] = digit
				lastIndex = i
			}
		})
		setOtp(newOtp)
		setFinalCode(newOtp.join(''))
		const nextIndex = Math.min(lastIndex + 1, 3)
		setFocusedIndex(nextIndex)
		refs[nextIndex].current?.focus()
	}

  return (
    <div className='flex items-center justify-center min-h-screen px-4 py-8 pt-16 md:pt-0 text-[#f1f7ed]'>
		{waiting ? (
			<div className="flex items-center justify-center">
				<div className="w-8 h-8 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
			</div> 
		)
		:
		<>
			{steps === 1 && (
				<div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
					<div className='flex flex-col items-center justify-center gap-5'>
						<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
							<BiFingerprint className="text-[20px] md:text-[24px]"/>
						</div>
						<div className='flex flex-col items-center'>
							<h1 className='md:text-3xl text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent mb-2'>Forgot your password?</h1>
							<p className='text-gray-400 text-xs md:text-sm text-center'>Enter your email for instructions.</p>
						</div>
						<div className='w-full'>
							<div className='relative w-full'>
								<input 
									type="text"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									placeholder='Your email' 
									onFocus={() => setEmailFocused(true)}
									onBlur={() => setEmailFocused(false)}
									className={`border text-sm md:text-base border-gray-400/30 bg-white/5 backdrop-blur-sm text-[#f1f7ed] placeholder:text-gray-500 outline-none ${emailFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} w-full pl-4 pr-12 py-3 rounded-2xl transition-colors duration-300`} />
								<BiLogoGmail size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${emailFocused ? 'text-orange-500' : 'text-gray-400'}`} />
							</div>
							{emailError && <p className="text-sm text-[#ff3333] font-bold">* {emailErrorMsg}</p>}
						</div>
						<button onClick={handleFirstClick} disabled={notDisable} className={`w-full text-sm md:text-base px-6 py-3 rounded-2xl bg-linear-to-r ${!notDisable ? 'from-orange-500 cursor-pointer to-pink-400 hover:from-pink-400 hover:to-orange-500' : 'from-orange-500/50 to-pink-400/50 cursor-not-allowed hover:from-pink-400/50 hover:to-orange-500/50'} text-[#f1f7ed] font-medium transition-colors duration-300`}>
							{!notDisable ? "Send 4-digit code" : <div className="flex items-center justify-center"><div className="md:w-6 md:h-6 h-5 w-5 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div></div>}
						</button>
					</div>
			</div>
			)}
			{steps === 2 && (
				<div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
					<div className='flex flex-col items-center justify-center gap-5'>
						<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
							<BiMessageAltDetail className="text-[20px] md:text-[24px]" />
						</div>
						<div className='flex flex-col items-center gap-2'>
							<h1 className='text-2xl font-semibold'>Enter your code</h1>
							<p className='text-gray-400 text-xs md:text-sm text-center'>We sent a code to <span className='font-bold'>{email}</span>.</p>
						</div>
						<div className='flex gap-2'>
							{otp.map((value, i) => (
							<input key={i} maxLength={1} ref={refs[i]} value={value} onPaste={handlePaste} onChange={(e) => handleChange(e, i)} onKeyDown={(e) => handleKey(e, i)} onFocus={() => handleFocus(i)} onBlur={handleBlur} 
								className={`w-14 h-14 text-center text-2xl border rounded-2xl outline-none ${focusedIndex === i ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} transition-colors duration-300`}/>
							))}
						</div>
						{codeError && <p className="text-sm text-[#ff3333] font-bold">* {codeErrorMsg}</p>}
						<p className='text-xs md:text-sm text-gray-400'>Didn&apos;t receive the email?<span onClick={handleFirstClick} className='ml-1 text-[#f1f7ed] underline cursor-pointer'>Click to resend</span></p>
						<button onClick={handleSecondClick} disabled={notDisable} className={`w-full text-sm md:text-base px-6 py-3 rounded-2xl bg-linear-to-r ${!notDisable ? 'from-orange-500 to-pink-400 cursor-pointer hover:from-pink-400 hover:to-orange-500' : 'from-orange-500/50 to-pink-400/50 cursor-not-allowed hover:from-pink-400/50 hover:to-orange-500/50'} text-[#f1f7ed] font-medium transition-colors duration-300`}>
							{!notDisable ? "Submit" : <div className="flex items-center justify-center"><div className="md:w-6 md:h-6 h-5 w-5 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div></div>}
						</button>
					</div>
				</div>
			)}
			{steps === 3 && (
				<div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
					<div className='flex flex-col items-center justify-center gap-5'>
						<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
							<BiLock className="text-[20px] md:text-[24px]" />
						</div>
						<div className='flex flex-col items-center gap-2'>
							<h1 className='text-2xl font-semibold'>Set new password</h1>
							<p className='text-gray-400 text-xs md:text-sm text-center'>Enter a strong password.</p>
						</div>
						<div className='w-full mt-2'>
							<div className='relative'>
								<input 
									type={passwordType}
									value={password}
									onChange={(e) => checkPasswordStrength(e.target.value)}
									placeholder='Password'
									onFocus={() => setPasswordFocused(true)}
									onBlur={() => setPasswordFocused(false)}
									className={`border text-sm md:text-base border-gray-400/30 bg-white/5 backdrop-blur-sm text-[#f1f7ed] placeholder:text-gray-500 outline-none ${passwordFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} w-full pl-4 pr-12 py-3 rounded-2xl transition-colors duration-300`} />
								<div onClick={handlePasswordType} className='cursor-pointer'>
									{passwordType === "password" ? <BiShow size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${passwordFocused ? 'text-orange-500' : 'text-gray-400'}`} /> : <BiHide size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${passwordFocused ? 'text-orange-500' : 'text-gray-400'}`} />}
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
								</div>)
							}
						</div>
						<div className='w-full'>
							<div className='relative'>
								<input 
									type={confirmPasswordType}
									value={confirmPassword}
									onChange={(e) => setConfirmPassword(e.target.value)}
									placeholder='Confirm password'
									onFocus={() => setConfirmPasswordFocused(true)}
									onBlur={() => setConfirmPasswordFocused(false)}
									className={`border text-sm md:text-base border-gray-400/30 bg-white/5 backdrop-blur-sm text-[#f1f7ed] placeholder:text-gray-500 outline-none ${confirmPasswordFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} w-full pl-4 pr-12 py-3 rounded-2xl transition-colors duration-300`} />
								<div onClick={handleConfirmPasswordType} className='cursor-pointer'>
									{confirmPasswordType === "password" ? <BiShow size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${confirmPasswordFocused ? 'text-orange-500' : 'text-gray-400'}`} /> : <BiHide size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${confirmPasswordFocused ? 'text-orange-500' : 'text-gray-400'}`} />}
								</div>
							</div>
							{confirmpasswordError && <p className="text-sm text-[#ff3333] font-bold">* {confirmpasswordErrorMsg}</p>}
						</div>
					<button onClick={handleThirdClick} disabled={notDisable} className={`w-full  text-sm md:text-base px-6 py-3 rounded-2xl bg-linear-to-r ${!notDisable ? 'from-orange-500 to-pink-400 cursor-pointer hover:from-pink-400 hover:to-orange-500' : 'from-orange-500/50 to-pink-400/50 cursor-not-allowed hover:from-pink-400/50 hover:to-orange-500/50'} text-[#f1f7ed] font-medium transition-colors duration-300`}>
						{!notDisable ? "Set new password" : <div className="flex items-center justify-center"><div className="md:w-6 md:h-6 h-5 w-5 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div></div>}
					</button>
					</div>
				</div>
			)}
			{steps === 4 && (
				<div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
					<div className='flex flex-col items-center justify-center gap-5'>
						<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
							<BiBadgeCheck className="text-[20px] md:text-[24px]" />
						</div>
						<div className='flex flex-col items-center gap-2'>
							<h1 className='text-2xl font-semibold'>All done!</h1>
							<p className='text-gray-400 text-xs md:text-sm text-center'>Your password has been reset.</p>
						</div>
						<Link href={'/'} className='w-full text-sm md:text-base cursor-pointer text-center px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] font-medium transition-colors duration-300'>
							Go Back Home
						</Link>
					</div>
				</div>
			)}
		</>
		}
    </div>
  )
}

export default Page