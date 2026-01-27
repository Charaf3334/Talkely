import { useEffect, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

export const useSocket = () => {
	const socketRef = useRef<Socket | null>(null)
	
	useEffect(() => {
		socketRef.current = io(process.env.NEXT_PUBLIC_BACKEND_URL)
		const token = localStorage.getItem('token')
		if (token && socketRef.current)
			socketRef.current.emit('authenticate', token)
		return () => {
			if (socketRef.current)
				socketRef.current.disconnect()
		}
	}, [])
	return socketRef.current
}