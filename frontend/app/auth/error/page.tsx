'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { BiError } from "react-icons/bi"

const ErrorContent = () => {
    const searchParams = useSearchParams()
    const [errorMessage, setErrorMessage] = useState<string>('')
    const router = useRouter()
    const [waiting, setWaiting] = useState<boolean>(true)

    useEffect(() => {
        const message = searchParams.get('message')
        switch (message) {
            case 'account_exists':
                setErrorMessage('An account with this email already exists. Please log in instead.')
                setWaiting(false)
                break
            case 'wrong_provider':
                setErrorMessage('The user with this email uses a different login method. Please use your original login method.')
                setWaiting(false)
                break
            case 'no_account':
                setErrorMessage('No account found with this email. Please sign up first.')
                setWaiting(false)
                break
            default:
                router.replace('/')
        }
    }, [])
	
    if (waiting) {
        return (
            <div className='flex items-center justify-center min-h-screen'>
                <div className="w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
            </div>
        )
    }

    return (
        <div className="flex items-center justify-center min-h-screen px-4 py-8 pt-16 md:pt-0 text-[#f1f7ed]">
            <div className='w-full max-w-md border-[#f1f7ed]/20 text-[#f1f7ed] border px-8 py-8 rounded-2xl backdrop-blur-md shadow-2xl'>
                <div className='flex flex-col items-center justify-center gap-5'>
                    <div className='p-2 w-10 h-10 rounded-2xl bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center'>
                        <BiError size={24}/>
                    </div>
                    <div className='flex flex-col items-center gap-2'>
                        <h1 className='text-2xl font-bold'>Authentication Error</h1>
                        <p className='text-gray-400 text-sm text-center'>{errorMessage}</p>
                    </div>
                    <Link href={'/'} className="px-6 py-2 text-[#f1f7ed] rounded-2xl text-lg font-medium bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 transition-colors duration-300">
                        Go Back Home
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default function Page() {
    return (
        <Suspense fallback={<div className='flex items-center justify-center min-h-screen'>Loading...</div>}>
            <ErrorContent />
        </Suspense>
    )
}