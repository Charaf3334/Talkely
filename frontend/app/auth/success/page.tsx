'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

const AuthSuccess = () => {
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        const token = searchParams.get('token')
        if (token)
        {
            localStorage.setItem('token', token)
            router.replace('/chat')
        }
        else
        {
            router.replace('/')
        }
    }, [searchParams, router])

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="flex items-center justify-center"><div className="w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div></div>
        </div>
    )
}

export default AuthSuccess