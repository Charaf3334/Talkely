'use client'

import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'

const AuthSuccessContent = () => {
    const router = useRouter()
    const searchParams = useSearchParams()

    useEffect(() => {
        const exchange = async () => {
            const code = searchParams.get('code')
            if (!code) 
				return router.replace('/')
            try 
			{
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/exchange-code`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ code })
                })
                const data = await res.json()
                if (data.token) 
				{
                    localStorage.setItem('token', data.token)
                    router.replace('/chat')
                } 
				else
                    router.replace('/')
            } 
			catch 
			{
                router.replace('/')
            }
        }
        exchange()
    }, [searchParams, router])

    return (
        <div className="flex items-center justify-center min-h-screen">
            <div className="flex items-center justify-center">
                <div className="w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
            </div>
        </div>
    )
}

export default function AuthSuccessPage() {
    return (
        <Suspense fallback={
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-6 h-6 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
            </div>}>
            <AuthSuccessContent />
        </Suspense>
    )
}