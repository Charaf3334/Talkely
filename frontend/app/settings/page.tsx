'use client'

import { BiCog, BiLock, BiTrash, BiX, BiCamera, BiLogoGmail, BiUser, BiShow, BiHide, BiBadgeCheck } from 'react-icons/bi'
import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from "motion/react"

interface User 
{
	id: number
	username: string
	email: string
	avatar_url: string | null
}

const page = () => {
	const router = useRouter()
	const [currentUser, setCurrentUser] = useState<User | null>(null)
	const [tokenChecked, setTokenChecked] = useState<boolean>(false)
	const [isHovering, setIsHovering] = useState<boolean>(false)
	const [showDeletePopup, setShowDeletePopup] = useState<boolean>(false)
	const [showErrorPopup, setShowErrorPopup] = useState<boolean>(false)
	const [errorMessage, setErrorMessage] = useState<string>('')
	const fileInputRef = useRef<HTMLInputElement | null>(null)
	const [uploading, setUploading] = useState<boolean>(false)
	const [step, setStep] = useState<number>(0)
	const [typee, setType] = useState<string>('password')
	const [confirmedPasswordType, setConfirmedPasswordType] = useState<string>('password')
	const [passFocused, setPassFocused] = useState<boolean>(false)
	const [confirmedPasswordFocused, setConfirmedPasswordFocused] = useState<boolean>(false)
	const [emailFocused, setEmailFocused] = useState<boolean>(false)
	const [usernameFocused, setUsernameFocused] = useState<boolean>(false)
	const [passwordStrength, setPasswordStrength] = useState<number>(0)
	const [password, setPassword] = useState<string>("")
	const [passError, setPassError] = useState<boolean>(false)
	const [passErrorMsg, setPassErrorMsg] = useState<string>('')
	const [confirmedPassword, setConfirmedPassword] = useState<string>('')
	const [email, setEmail] = useState<string>("")
	const [emailError, setEmailError] = useState<boolean>(false)
	const [emailErrorMsg, setEmailErrorMsg] = useState<string>("")
	const [username, setUsername] = useState<string>('')
	const [usernameError, setUsernameError] = useState<boolean>(false)
	const [usernameErrorMsg, setUsernameErrorMsg] = useState<string>('')
	const [isGoogleAuth, setIsGoogleAuth] = useState<boolean>(false)
	const [isSending, setIsSending] = useState<boolean>(false)
	const [imgError, setImgError] = useState<boolean>(false)

	useEffect(() => {
		const checkToken = async () => {
			const token = localStorage.getItem('token')
			if (!token) 
			{
				router.replace('/login')
				return
			}
			try 
			{
				const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, {headers: {Authorization: `Bearer ${token}`}})
				if (res.status !== 200) 
					throw new Error()
				const data = await res.json()
				const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/is-account-verified`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'Authorization': `Bearer ${token}`
					},
					body: JSON.stringify({email: data.user.email})
				})
				const verifyData = await result.json()
				if (result.status !== 200 || !verifyData.is_verified) 
					throw new Error()
				setCurrentUser({
					id: data.user.id,
					username: data.user.username,
					email: data.user.email,
					avatar_url: data.user.avatar_url || null
				})
				setTokenChecked(true)
			} 
			catch (error) 
			{
				setTokenChecked(false)
				router.replace('/login')
			}
		}
		const retrieveAuthProvider = async () => {
			const token = localStorage.getItem('token')
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/auth-provider`, {
				headers: {Authorization: `Bearer ${token}`}
			})
			const data = await res.json()
			data.auth_provider === 'google' ? setIsGoogleAuth(true) : setIsGoogleAuth(false)
		}
		checkToken()
		retrieveAuthProvider()
	}, [])

	const handleDeleteAccount = async () => {
		const token = localStorage.getItem('token')
		const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/delete-account`, {
			method: 'DELETE',
			headers: {Authorization: `Bearer ${token}`}
		})
		setShowDeletePopup(false)
		if (res.status === 200) 
		{
			localStorage.removeItem('token')
			window.location.href = '/'
		} 
		else 
		{
			setErrorMessage('Failed to delete account. Please try again.')
			setShowErrorPopup(true)
		}
	}

	const handleChangePicture = () => {
		fileInputRef.current?.click()
	}

	const getAvatarText = (title?: string | null) => {
		if (title)
		{
			const arr = title.split(' ')
			return arr.length > 1 ? arr[0][0].toUpperCase() + arr[1][0].toUpperCase() : arr[0][0].toUpperCase()
		}
		return 'T'
	}

	const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file)
			return
		const token = localStorage.getItem('token')
		if (!token)
			return
		setUploading(true)
		const formData = new FormData()
		formData.append('image', file)
		try
		{
			const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/upload`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
				},
				body: formData
			})
			const data = await result.json()
			if (result.status !== 201)
			{
				setErrorMessage(data.error)
				setShowErrorPopup(true)
				setUploading(false)
				return
			}
			setUploading(false)
			window.location.reload()
		}
		catch (error)
		{
			setErrorMessage('Failed to upload image, try again later')
			setShowErrorPopup(true)
			setUploading(false)
		}
	}

	const changePasswordType = () => {
		if (typee === 'password')
			setType('text')
		else
			setType('password')
	}

	const changeConfirmedPasswordType = () => {
		if (confirmedPasswordType === 'password')
			setConfirmedPasswordType('text')
		else
			setConfirmedPasswordType('password')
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

	const handleSubmitNewPassword = async () => {
		setIsSending(true)
		const Password = password.trim()
		const ConfirmPassword = confirmedPassword.trim()
		const token = localStorage.getItem('token')
		if (!Password)
		{
			setPassError(true)
			setPassErrorMsg("Please enter your new password")
			setIsSending(false)
			return
		}
		if (!ConfirmPassword)
		{
			setPassError(true)
			setPassErrorMsg("Please confirm your new password")
			setIsSending(false)
			return
		}
		if (passwordStrength !== 4)
		{
			setPassError(true)
			setPassErrorMsg("Please enter a strong password")
			setIsSending(false)
			return
		}
		if (Password !== ConfirmPassword)
		{
			setPassError(true)
			setPassErrorMsg("The two passwords don't match")
			setIsSending(false)
			return
		}
		setPassError(false)
		setPassErrorMsg('')
		try
		{
			const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/change-password`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({password: Password, confirmedPassword: ConfirmPassword})
			})
			const data = await result.json()
			if (result.status === 200)
			{
				setPassword('')
				setConfirmedPassword('')
				setPasswordStrength(0)
				setStep(2)
			}
			else
			{
				setPassError(true)
				setPassErrorMsg(data.error)
			}
			setIsSending(false)
		}
		catch (error)
		{

		}
	}

	const handleSubmitNewEmail = async () => {
		setIsSending(true)
		const Email = email.trim()
		const token = localStorage.getItem('token')
		if (!Email)
		{
			setEmailError(true)
			setEmailErrorMsg("Please enter your new email")
			setIsSending(false)
			return
		}
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(Email))
		{
			setEmailError(true)
			setEmailErrorMsg("Please enter a valid email address")
			setIsSending(false)
			return
		}
		setEmailError(false)
		setEmailErrorMsg('')
		try
		{
			const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/change-email`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({email: Email})
			})
			const data = await result.json()
			if (result.status === 200)
			{
				setEmail('')
				localStorage.setItem('token', data.token)
				setStep(4)
			}
			else
			{
				setEmailError(true)
				setEmailErrorMsg(data.error)
			}
			setIsSending(false)
		}
		catch (error)
		{

		}
	}

	const handleSubmitNewUsername = async () => {
		setIsSending(true)
		const token = localStorage.getItem('token')
		const userName = username.trim()
		if (!userName)
		{
			setUsernameError(true)
			setUsernameErrorMsg("Please enter your username")
			setIsSending(false)
			return
		}
		if (!/^[A-Za-z0-9_]+$/.test(userName))
		{
			setUsernameError(true)
			setUsernameErrorMsg("Only letters, numbers, and _ are allowed in the username.")
			setIsSending(false)
			return
		}
		if (!(userName.length >= 8 && userName.length <= 32))
		{
			setUsernameError(true)
			if (userName.length < 8)
				setUsernameErrorMsg("Username must be at least 8 characters long")
			else if (userName.length > 32)
				setUsernameErrorMsg("Username cannot exceed 32 characters")
			setIsSending(false)
			return
		}
		setUsernameError(false)
		setUsernameErrorMsg('')
		try
		{
			const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/change-username`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({username: userName})
			})
			const data = await result.json()
			if (result.status === 200)
			{
				setUsername('')
				localStorage.setItem('token', data.token)
				window.dispatchEvent(new CustomEvent('userProfileUpdated', {detail: {username: userName}}))
				setCurrentUser(prev => prev ? {...prev, username: userName} : null)
				setStep(6)
			}
			else
			{
				setUsernameError(true)
				setUsernameErrorMsg(data.error)
			}
			setIsSending(false)
		}
		catch (error)
		{

		}
	}

	const successCode = (message: string) => {
		return (
			<div className='flex flex-col items-center justify-center gap-3'>
				<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
					<BiBadgeCheck className="text-[20px] md:text-[24px]" />
				</div>
				<div className='flex flex-col items-center gap-2'>
					<h1 className='md:text-3xl text-2xl font-semibold'>All done!</h1>
					<p className='text-gray-400 text-xs md:text-sm text-center'>{message}</p>
				</div>
				<Link href={'/'} className='w-full text-sm md:text-base cursor-pointer text-center mt-2 px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] transition-colors duration-300'>
					Go Back Home
				</Link>
				<button onClick={() => setStep(0)} className='w-full text-sm md:text-base py-3 cursor-pointer rounded-2xl bg-white/10 hover:bg-white/20 text-[#f1f7ed] border border-white/10 transition-colors duration-300 ease-in'>
					Back to Settings
				</button>
			</div>
		)
	}

	return (
		<motion.div className='flex flex-col justify-center items-center px-6 py-10 md:px-4 md:py-8 min-h-screen pt-16 md:pt-0' initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.3, ease: "easeOut"}}>
			{!tokenChecked ? (
				<div className='flex flex-1 justify-center items-center'>
					<div className='w-8 h-8 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin'></div>
				</div>
			) : (
				<motion.div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl mt-10' initial={{opacity: 0, y: 20}} animate={{opacity: 1, y: 0}} transition={{duration: 0.3, ease: "easeOut"}}>
					{step === 0 && (
						<div className='flex flex-col items-center justify-center gap-3'>
							<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
								<BiCog className="text-[20px] md:text-[24px]" />
							</div>
							<div className='text-center mb-3'>
								<h1 className='md:text-3xl text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent mb-2'>Profile Settings</h1>
								<p className='text-gray-400 text-xs md:text-sm'>Here you can change your profile settings for Talkely</p>
							</div>
							<div className='md:w-40 md:h-40 w-32 h-32 rounded-full overflow-hidden relative cursor-pointer' onMouseEnter={() => setIsHovering(true)} onMouseLeave={() => setIsHovering(false)} onClick={handleChangePicture}>
								{currentUser?.avatar_url && !imgError ? (
									<img src={currentUser?.avatar_url} onError={() => setImgError(true)} className='w-full h-full object-cover rounded-full hover:opacity-80 transition-opacity duration-200' />
								) : (
									<div className='flex items-center justify-center w-full h-full bg-linear-to-r from-orange-500 to-pink-400'>
										<p className='text-8xl'>{getAvatarText(currentUser?.username)}</p>
									</div>
								)}
								{isHovering && (
									<div className='absolute inset-0 bg-black/80 flex flex-col items-center justify-center rounded-full transition-all duration-200'>
										<BiCamera className="text-[40px] md:text-[50px]"/>
										<span className='text-[#f1f7ed] md:text-md text-sm'>{currentUser?.avatar_url ? "Change Picture" : "Set Picture"}</span>
									</div>
								)}
								{uploading && (
									<div className='absolute inset-0 flex items-center justify-center bg-black/50 rounded-full'>
										<div className='w-8 h-8 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin'></div>
									</div>
								)}
							</div>
							<div className='flex flex-col w-full gap-4 mt-6'>
								{!isGoogleAuth && (
									<button onClick={() => setStep(1)} className='cursor-pointer text-sm md:text-base flex items-center justify-center gap-2 w-full py-2 bg-white/10 hover:bg-white/20 text-[#f1f7ed] border border-white/10 rounded-lg font-medium transition-colors duration-300'>
										<BiLock className="text-[18px] md:text-[20px]"/> 
										Change Password
									</button>
								)}
								{!isGoogleAuth && (
									<button onClick={() => setStep(3)} className='cursor-pointer text-sm md:text-base flex items-center justify-center gap-2 w-full py-2 bg-white/10 hover:bg-white/20 text-[#f1f7ed] border border-white/10 rounded-lg font-medium transition-colors duration-300'>
										<BiLogoGmail className="text-[18px] md:text-[20px]"/> 
										Change Email
									</button>
								)}
								<button onClick={() => setStep(5)}  className='cursor-pointer text-sm md:text-base flex items-center justify-center gap-2 w-full py-2 bg-white/10 hover:bg-white/20 text-[#f1f7ed] border border-white/10 rounded-lg font-medium transition-colors duration-300'>
									<BiUser className="text-[18px] md:text-[20px]"/> 
									Change Username
								</button>
								<button onClick={() => setShowDeletePopup(true)} className='cursor-pointer text-sm md:text-base flex items-center justify-center gap-2 w-full py-2 bg-linear-to-r from-orange-500 to-pink-400 hover:bg-linear-to-r hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] rounded-lg font-medium transition'>
									<BiTrash className="text-[18px] md:text-[20px]"/> 
									Delete Account
								</button>
							</div>
							<input type="file" accept="image/jpeg,image/png" ref={fileInputRef} className='hidden' onChange={handleFileChange} disabled={uploading}/>
						</div>
					)}
					{step === 1 && (
						<div className='flex flex-col items-center justify-center gap-3'>
							<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
								<BiLock className="text-[20px] md:text-[24px]" />
							</div>
							<div className='text-center mb-3'>
								<h1 className='md:text-3xl text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent mb-2'>Change password</h1>
								<p className='text-gray-400 text-xs md:text-sm'>Set up your new password for Talkely</p>
							</div>
							<div className={`w-full flex items-center border border-gray-500 rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${passFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
								<input placeholder='New password' type={typee} value={password} onChange={(e) => checkPasswordStrength(e.target.value)} onFocus={() => setPassFocused(true)} onBlur={() => setPassFocused(false)} className='w-full py-3 px-4 text-sm md:text-base outline-none placeholder:text-gray-500 bg-transparent text-white' />
								<div onClick={changePasswordType} className="cursor-pointer mx-3 text-gray-500">
									{typee === 'password' ? 
										<BiShow size={20} className={`transition-colors duration-300 ${passFocused ? 'text-orange-500' : 'text-gray-500'}`}/> : 
										<BiHide size={20} className={`transition-colors duration-300 ${passFocused ? 'text-orange-500' : 'text-gray-500'}`}/>
									}
								</div>
							</div>
							{passwordStrength > 0 && (
								<div className='mt-2 w-full'>
									<div className='flex gap-1 mb-1'>
										{[1, 2, 3, 4].map((level) => <div key={level} className={`h-1 flex-1 rounded-full transition-all duration-300 ${level <= passwordStrength ? getStrengthColor() : 'bg-gray-700'}`}/>)}
									</div>
									<p className={`text-xs ${passwordStrength <= 2 ? 'text-yellow-500' : 'text-green-500'}`}>
										{getStrengthText()}
									</p>
								</div>
							)}
							<div className={`w-full flex items-center border border-gray-500 rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${confirmedPasswordFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
								<input type={confirmedPasswordType} placeholder='Confirm new password' value={confirmedPassword} onChange={(e) => setConfirmedPassword(e.target.value)} onFocus={() => setConfirmedPasswordFocused(true)} onBlur={() => setConfirmedPasswordFocused(false)} className='w-full text-sm md:text-base py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white' />
								<div onClick={changeConfirmedPasswordType} className='cursor-pointer mx-3 text-gray-500'>
									{confirmedPasswordType === 'password' ? <BiShow size={20} className={`transition-colors duration-300 ${confirmedPasswordFocused ? 'text-orange-500' : 'text-gray-500'}`}/> : <BiHide size={20} className={`transition-colors duration-300 ${confirmedPasswordFocused ? 'text-orange-500' : 'text-gray-500'}`}/>}
								</div>
							</div>
							{passError && <p className="text-sm text-[#ff3333] font-bold">* {passErrorMsg}</p>}
							<button disabled={isSending} onClick={handleSubmitNewPassword} className={`w-full py-3 text-sm md:text-base rounded-2xl bg-linear-to-r ${isSending ? 'from-orange-500/50 to-pink-400/50 hover:from-pink-400/50 hover:to-orange-500/50 cursor-not-allowed' : 'from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 cursor-pointer'} transition-colors duration-300 ease-in`}>
								{!isSending ? 'Submit' : <div className='flex items-center justify-center'><div className='w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin'></div></div>}
							</button>
							<button onClick={() => setStep(0)} className='w-full py-3 text-sm md:text-base cursor-pointer rounded-2xl bg-white/10 hover:bg-white/20 text-[#f1f7ed] border border-white/10 transition-colors duration-300 ease-in'>
								Back to Settings
							</button>
						</div>
					)}
					{step === 2 && successCode('Your new password is set successfully.')}
					{step === 3 && (
						<div className='flex flex-col items-center justify-center gap-3'>
							<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
								<BiLogoGmail className="text-[20px] md:text-[24px]"/>
							</div>
							<div className='text-center mb-3'>
								<h1 className='md:text-3xl text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent mb-2'>Change email</h1>
								<p className='text-gray-400 text-xs md:text-sm'>Set up your new email for Talkely</p>
							</div>
							<div className={`w-full flex items-center border border-gray-500 rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${emailFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
								<input type="text" value={email} onChange={(e) => setEmail(e.target.value)} placeholder='New email' onFocus={() => setEmailFocused(true)} onBlur={() => setEmailFocused(false)} className='w-full text-sm md:text-base py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white' />
								<div className='mx-3 text-gray-500'>
									<BiLogoGmail size={20} className={`transition-colors duration-300 ${emailFocused ? 'text-orange-500' : 'text-gray-500'}`}/>
								</div>
							</div>
							{emailError && <p className="text-sm text-[#ff3333] font-bold">* {emailErrorMsg}</p>}
							<button disabled={isSending} onClick={handleSubmitNewEmail} className={`w-full py-3 text-sm md:text-base rounded-2xl bg-linear-to-r ${isSending ? 'from-orange-500/50 to-pink-400/50 hover:from-pink-400/50 hover:to-orange-500/50 cursor-not-allowed' : 'from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 cursor-pointer'} transition-colors duration-300 ease-in`}>
								{!isSending ? 'Submit' : <div className='flex items-center justify-center'><div className='w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin'></div></div>}
							</button>
							<button onClick={() => setStep(0)} className='w-full text-sm md:text-base py-3 cursor-pointer rounded-2xl bg-white/10 hover:bg-white/20 text-[#f1f7ed] border border-white/10 transition-colors duration-300 ease-in'>
								Back to Settings
							</button>
						</div>
					)}
					{step === 4 && successCode('Your new email is set successfully.')}
					{step === 5 && (
						<div className='flex flex-col items-center justify-center gap-3'>
							<div className='p-2 w-9 h-9 md:w-10 md:h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
								<BiUser className="text-[20px] md:text-[24px]"/>
							</div>
							<div className='text-center mb-3'>
								<h1 className='md:text-3xl text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent mb-2'>Change username</h1>
								<p className='text-gray-400 text-xs md:text-sm'>Set up your new username for Talkely</p>
							</div>
							<div className={`w-full flex items-center border border-gray-500 rounded-lg overflow-hidden transition-all duration-300 bg-white/5 ${usernameFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : 'border-gray-700'}`}>
								<input type="text" placeholder='New username' value={username} onChange={(e) => setUsername(e.target.value)} onFocus={() => setUsernameFocused(true)} onBlur={() => setUsernameFocused(false)} className='w-full text-sm md:text-base py-3 px-4 outline-none placeholder:text-gray-500 bg-transparent text-white'/>
								<div className='mx-3 text-gray-500'>
									<BiUser size={20} className={`transition-colors duration-300 ${usernameFocused ? 'text-orange-500' : 'text-gray-500'}`} />
								</div>
							</div>
							{usernameError && <p className='text-sm text-[#ff3333] font-bold'>* {usernameErrorMsg}</p>}
							<button disabled={isSending} onClick={handleSubmitNewUsername} className={`w-full text-sm md:text-base py-3 rounded-2xl bg-linear-to-r ${isSending ? 'from-orange-500/50 to-pink-400/50 hover:from-pink-400/50 hover:to-orange-500/50 cursor-not-allowed' : 'from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 cursor-pointer'} transition-colors duration-300 ease-in`}>
								{!isSending ? 'Submit' : <div className='flex items-center justify-center'><div className='w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin'></div></div>}
							</button>
							<button onClick={() => setStep(0)} className='w-full text-sm md:text-base py-3 cursor-pointer rounded-2xl bg-white/10 hover:bg-white/20 text-[#f1f7ed] border border-white/10 transition-colors duration-300 ease-in'>
								Back to Settings
							</button>
						</div>
					)}
					{step === 6 && successCode('Your new username is set successfully.')}
				</motion.div>
			)}
			{showDeletePopup && (
				<div className='fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4'>
					<div className='bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-md w-full shadow-2xl'>
						<div className='flex justify-between items-start mb-4'>
							<h2 className='text-xl md:text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent'>Delete Account</h2>
							<button onClick={() => setShowDeletePopup(false)} className='text-gray-400 hover:text-[#f1f7ed] transition cursor-pointer'>
								<BiX className="text-[22px] md:text-[28px]" />
							</button>
						</div>
						<p className='text-gray-300 mb-6 text-sm md:text-base'>
							{currentUser?.username}, Are you sure you want to delete your account? This action is irreversible and all your data will be permanently removed.
						</p>
						<div className='flex gap-3'>
							<button onClick={() => setShowDeletePopup(false)} className='cursor-pointer flex-1 py-2 bg-gray-700 hover:bg-gray-600 text-[#f1f7ed] rounded-lg transition text-sm md:text-base'>
								Cancel
							</button>
							<button onClick={handleDeleteAccount} className='cursor-pointer flex-1 py-2 bg-linear-to-r from-orange-500 to-pink-400 hover:bg-linear-to-r hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] rounded-lg transition text-sm md:text-base'>
								Delete
							</button>
						</div>
					</div>
				</div>
			)}
			{showErrorPopup && (
				<div className='fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4'>
					<div className='bg-gray-900 border border-gray-700 rounded-2xl p-6 max-w-md w-full shadow-2xl'>
						<div className='flex justify-between items-start mb-4'>
							<h2 className='text-xl md:text-2xl font-bold bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent'>Error</h2>
							<button onClick={() => setShowErrorPopup(false)} className='text-gray-400 hover:text-[#f1f7ed] transition cursor-pointer'>
								<BiX className="text-[22px] md:text-[28px]" />
							</button>
						</div>
						<p className='text-gray-300 mb-6 text-sm md:text-base'>{errorMessage}</p>
						<button onClick={() => setShowErrorPopup(false)} className='w-full text-sm md:text-base py-2 bg-gray-700 hover:bg-gray-600 text-[#f1f7ed] rounded-lg transition cursor-pointer'>
							Close
						</button>
					</div>
				</div>
			)}
		</motion.div>
	)
}

export default page