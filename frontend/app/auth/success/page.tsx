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
            router.push('/chat')
        }
        else
        {
            router.push('/')
        }
    }, [searchParams, router])

    return (
        <div className="flex items-center justify-center min-h-screen">
            <p className="text-white">Logging you in...</p>
        </div>
    )
}

export default AuthSuccess