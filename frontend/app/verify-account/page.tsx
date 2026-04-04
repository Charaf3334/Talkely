'use client'

import { BiMessageAltDetail } from "react-icons/bi"
import { useEffect, useState, useRef, ChangeEvent, KeyboardEvent } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"

interface User 
{
	username: string,
	email: string
}

const page = () => {
	const [waiting, setwaiting] = useState<boolean>(true)
	const [user, setUser] = useState<User | null>(null)
	const router = useRouter()
	const [otp, setOtp] = useState(["", "", "", ""])
	const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)]
	const [finalCode, setFinalCode] = useState<string>("")
	const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
	const [codeError, setcodeError] = useState<boolean>(false)
	const [codeErrorMsg, setcodeErrorMsg] = useState<string>("")
	const [disabled, setisDisabled] = useState<boolean>(false)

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

	useEffect(() => {
		const checkUser = async () => {
			const token = localStorage.getItem('token')
			const status = !!token
			if (status)
			{
				try
				{
					let res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, {headers: {Authorization: `Bearer ${token}`}})
					if (res.status === 401)
					{
						router.replace('/')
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
					data = await res.json()
					if (Math.trunc(res.status / 100) == 4)
					{
						router.replace('/')
						return
					}
					if (data.is_verified)
					{
						router.replace('/')
						return
					}
				}
				catch (error)
				{
					console.error("Error in fetching <verify-account>")
				}
			}
			else
			{
				router.replace('/')
				return
			}
			setwaiting(false)
		}
		checkUser()
	}, [])

	const handleClick = async () => {
		setFinalCode(finalCode.trim())
		let hasError = false
		const token = localStorage.getItem('token')
		if (!token)
			return
		setisDisabled(true)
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
		}
		if (!hasError)
		{
			try
			{
				const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/verify-account`, {
					method: 'POST',
					headers: {
						Authorization: `Bearer ${token}`,
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({email: user?.email, otp: finalCode})
				})
				const data = await res.json()
				if (Math.trunc(res.status / 100) == 4)
				{
					setcodeError(true)
					setcodeErrorMsg(data.error)
					setisDisabled(false)
					return
				}
				router.replace('/')
			}
			catch (error)
			{
				console.error("Error when verifying user account: " + error)
			}
		}
		setisDisabled(false)
	}

	const handleResendingEmail = async () => {
		const token = localStorage.getItem('token')
		if (!token)
			return
		setisDisabled(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/resend-verification-email`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({email: user?.email})
			})
			const data = await res.json()
			if (Math.trunc(res.status / 100) == 4)
			{
				setcodeError(true)
				setcodeErrorMsg(data.error)
				setisDisabled(false)
				return
			}
		}
		catch (error)
		{
			console.error("Error when resending verification email")
		}
		toast.success("We've sent a new OTP code, check your email!", {
			style: {
				background: 'green',
				color: 'white',
				border: 'none'
			}
		})
		setisDisabled(false)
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
		<>
			{waiting ? <span></span> : (
				<div className='flex items-center justify-center min-h-screen px-4 py-8 pt-16 md:pt-0 text-[#f1f7ed]'>
					<div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
						<div className='flex flex-col items-center justify-center gap-5'>
							<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
								<BiMessageAltDetail className="text-[20px] md:text-[24px]" />
							</div>
							<div className='flex flex-col items-center gap-2'>
								<h1 className='text-2xl font-semibold'>Enter your code</h1>
								<p className='text-gray-400 text-xs md:text-sm text-center'>We sent a code to <span className='font-bold'>{user?.email}</span>.</p>
							</div>
							<div className='flex gap-2'>
								{otp.map((value, i) => (
								<input key={i} maxLength={1} ref={refs[i]} value={value} onPaste={handlePaste} onChange={(e) => handleChange(e, i)} onKeyDown={(e) => handleKey(e, i)} onFocus={() => handleFocus(i)} onBlur={handleBlur} 
									className={`w-14 h-14 text-center text-2xl border rounded-2xl outline-none ${focusedIndex === i ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} transition-colors duration-300`}/>
								))}
							</div>
							{codeError && <p className="text-sm text-[#ff3333] font-bold">* {codeErrorMsg}</p>}
							<p onClick={handleResendingEmail} className='text-xs md:text-sm text-gray-400'>Didn&apos;t receive the email?<span className='ml-1 text-[#f1f7ed] underline cursor-pointer'>Click to resend</span></p>
							<button onClick={handleClick} disabled={disabled} 
								className={`w-full cursor-pointer text-sm md:text-base mt-2 px-6 py-3 rounded-2xl bg-linear-to-r ${!disabled ? "from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500" : "from-orange-500/50 to-pink-400/50 hover:from-pink-400/50 hover:to-orange-500/50"} text-[#f1f7ed] font-medium transition-colors duration-300`}>
								{!disabled ? "Submit" : <div className="flex items-center justify-center"><div className="w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div></div>}
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	)
}

export default page