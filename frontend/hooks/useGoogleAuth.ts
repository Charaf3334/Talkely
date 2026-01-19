import { useState } from 'react'

export const useGoogleAuth = () => {
    const [loading, setLoading] = useState<boolean>(false)
    const loginWithGoogle = async () => {
        try
        {
            setLoading(true)
            const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/google`)
            const {url} = await res.json()
            window.location.href = url
        }
        catch (error)
        {
            console.error('Login error:', error)
            setLoading(false)
        }
    }
    return {loginWithGoogle, loading}
}