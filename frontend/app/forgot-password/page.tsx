'use client'

import { useState, useRef, ChangeEvent, KeyboardEvent } from 'react'
import { BiFingerprint, BiLogoGmail, BiMessageAltDetail, BiLock, BiShow, BiHide, BiBadgeCheck } from "react-icons/bi"
import Link from 'next/link'

const Page = () => {
  const [emailFocused, setEmailFocused] = useState<boolean>(false)
  const [passwordFocused, setPasswordFocused] = useState<boolean>(false)
  const [confirmPasswordFocused, setConfirmPasswordFocused] = useState<boolean>(false)
  let [email, setEmail] = useState<string>("")
  const [emailError, setEmailError] = useState<boolean>(false)
  const [emailErrorMsg, setEmailErrorMsg] = useState<string>("")
  const [steps, setSteps] = useState<number>(1)
  const [otp, setOtp] = useState(["", "", "", ""])
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null)
  let [finalCode, setFinalCode] = useState<string>("")
  const [codeError, setcodeError] = useState<boolean>(false)
  const [codeErrorMsg, setcodeErrorMsg] = useState<string>("")
  const refs = [useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null), useRef<HTMLInputElement>(null)]
  const [passwordType, setPasswordType] = useState<string>("password")
  const [confirmPasswordType, setConfirmPasswordType] = useState<string>("password")
  let [password, setPassword] = useState<string>("")
  let [confirmPassword, setConfirmPassword] = useState<string>("")
  const [passwordError, setpasswordError] = useState<boolean>(false)
  const [passwordErrorMsg, setpasswordErrorMsg] = useState<string>("")
  const [confirmpasswordError, setconfirmpasswordError] = useState<boolean>(false)
  const [confirmpasswordErrorMsg, setconfirmpasswordErrorMsg] = useState<string>("")
  const [passwordStrength, setPasswordStrength] = useState<number>(0)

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
    if (e.key === "Backspace" && !otp[i] && i > 0)
      refs[i - 1].current?.focus()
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

  const handleFirstClick = () => {
    email = email.trim()
    if (email === '')
    {
      setEmailError(true)
      setEmailErrorMsg("Please enter your email address")
    }
    else
    {
      if (!/^\S+@\S+\.\S+$/.test(email))
      {
        setEmailError(true)
        setEmailErrorMsg("Please enter a valid email address")
      }
      else
      {
        setEmailError(false)
        setEmailErrorMsg("")
        setSteps(2)
      }
    }
  }

  const handleSecondClick = () => {
    finalCode = finalCode.trim()
    if (finalCode === '' || finalCode.length !== 4)
    {
      setcodeError(true)
      setcodeErrorMsg("Please enter the 4-digits code")
    }
    else
    {
      setcodeError(false)
      setcodeErrorMsg("")
      setSteps(3)
    }
  }

  const handleThirdClick = () => {
    password = password.trim()
    confirmPassword = confirmPassword.trim()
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
      setpasswordError(false)
      setpasswordErrorMsg("")
      setconfirmpasswordError(false)
      setconfirmpasswordErrorMsg("")
      if (password !== confirmPassword)
      {
        setconfirmpasswordError(true)
        setconfirmpasswordErrorMsg("The two passwords don't match")
      }
      else
      {
        if (passwordStrength !== 4)
        {
          setconfirmpasswordError(true)
          setconfirmpasswordErrorMsg("Please enter a strong password")
        }
        else
        {
          setSteps(4)
        }
      }
    }
  }

  return (
    <div className='flex items-center justify-center min-h-screen px-4 py-8 pt-16 md:pt-0 text-[#f1f7ed]'>
      {steps === 1 && (
        <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
          <div className='flex flex-col items-center justify-center gap-5'>
            <div className='p-2 w-10 h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
              <BiFingerprint size={24}/>
            </div>
            <div className='flex flex-col items-center gap-2'>
              <h1 className='text-2xl font-semibold'>Forgot your password?</h1>
              <p className='text-gray-400 text-sm text-center'>Enter your email for instructions.</p>
            </div>
            <div className='w-full'>
              <div className='relative w-full mt-2'>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder='Your email' 
                  onFocus={() => setEmailFocused(true)}
                  onBlur={() => setEmailFocused(false)}
                  className={`border border-gray-400/30 bg-white/5 backdrop-blur-sm text-[#f1f7ed] placeholder:text-gray-500 outline-none ${emailFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} w-full pl-4 pr-12 py-3 rounded-2xl transition-colors duration-300`} />
                <BiLogoGmail size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${emailFocused ? 'text-orange-500' : 'text-gray-400'}`} />
              </div>
              {emailError && <p className="text-sm text-[#ff3333] font-bold">* {emailErrorMsg}</p>}
            </div>
            <button onClick={handleFirstClick} className='w-full cursor-pointer mt-2 px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] font-medium transition-colors duration-300'>
              Send 4-digit code
            </button>
          </div>
        </div>
      )}
      {steps === 2 && (
        <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
          <div className='flex flex-col items-center justify-center gap-5'>
            <div className='p-2 w-10 h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
              <BiMessageAltDetail size={24} />
            </div>
            <div className='flex flex-col items-center gap-2'>
              <h1 className='text-2xl font-semibold'>Enter your code</h1>
              <p className='text-gray-400 text-sm text-center'>We sent a code to <span className='font-bold'>{email}</span>.</p>
            </div>
            <div className='flex gap-2'>
              {otp.map((value, i) => (
                <input key={i} maxLength={1} ref={refs[i]} value={value} onChange={(e) => handleChange(e, i)} onKeyDown={(e) => handleKey(e, i)} onFocus={() => handleFocus(i)} onBlur={handleBlur} 
                  className={`w-14 h-14 text-center text-2xl border rounded-2xl outline-none ${focusedIndex === i ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} transition-colors duration-300`}/>
              ))}
            </div>
            {codeError && <p className="text-sm text-[#ff3333] font-bold">* {codeErrorMsg}</p>}
            <p className='text-sm text-gray-400'>Didn&apos;t receive the email?<span className='ml-1 text-[#f1f7ed] underline cursor-pointer'>CLick to resend</span></p>
            <button onClick={handleSecondClick} className='w-full cursor-pointer mt-2 px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] font-medium transition-colors duration-300'>
              Submit
            </button>
          </div>
        </div>
      )}
      {steps === 3 && (
        <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
          <div className='flex flex-col items-center justify-center gap-5'>
            <div className='p-2 w-10 h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
              <BiLock size={24} />
            </div>
            <div className='flex flex-col items-center gap-2'>
              <h1 className='text-2xl font-semibold'>Set new password</h1>
              <p className='text-gray-400 text-sm text-center'>Enter a strong password.</p>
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
                  className={`border border-gray-400/30 bg-white/5 backdrop-blur-sm text-[#f1f7ed] placeholder:text-gray-500 outline-none ${passwordFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} w-full pl-4 pr-12 py-3 rounded-2xl transition-colors duration-300`} />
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
                </div>
            )}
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
                  className={`border border-gray-400/30 bg-white/5 backdrop-blur-sm text-[#f1f7ed] placeholder:text-gray-500 outline-none ${confirmPasswordFocused ? 'border-orange-500 shadow-lg shadow-orange-500/20' : ''} w-full pl-4 pr-12 py-3 rounded-2xl transition-colors duration-300`} />
                <div onClick={handleConfirmPasswordType} className='cursor-pointer'>
                  {confirmPasswordType === "password" ? <BiShow size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${confirmPasswordFocused ? 'text-orange-500' : 'text-gray-400'}`} /> : <BiHide size={20} className={`absolute right-4 top-1/2 -translate-y-1/2 transition-colors duration-300 ${confirmPasswordFocused ? 'text-orange-500' : 'text-gray-400'}`} />}
                </div>
              </div>
              {confirmpasswordError && <p className="text-sm text-[#ff3333] font-bold">* {confirmpasswordErrorMsg}</p>}
            </div>
            <button onClick={handleThirdClick} className='w-full cursor-pointer mt-2 px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] font-medium transition-colors duration-300'>
              Set new password
            </button>
          </div>
        </div>
      )}
      {steps === 4 && (
        <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
          <div className='flex flex-col items-center justify-center gap-5'>
            <div className='p-2 w-10 h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
              <BiBadgeCheck size={24} />
            </div>
            <div className='flex flex-col items-center gap-2'>
              <h1 className='text-2xl font-semibold'>All done!</h1>
              <p className='text-gray-400 text-sm text-center'>Your password has been reset.</p>
            </div>
            <Link href={'/'} className='w-full cursor-pointer text-center mt-2 px-6 py-3 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 text-[#f1f7ed] font-medium transition-colors duration-300'>
              Go Back Home
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default Page