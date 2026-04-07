import { useEffect, useState } from "react"
import { io, Socket } from "socket.io-client"

export const useSocket = () => {
	const [socket, setSocket] = useState<Socket | null>(null)
	useEffect(() => {
		const token = localStorage.getItem("token")
		if (!token)
			return
		const s: Socket = io(process.env.NEXT_PUBLIC_BACKEND_URL, {
			transports: ["websocket"],
			auth: {token}
		})
		s.on("connect", () => {
			console.log("Socket connected")
		})
		s.on("connect_error", () => {
			console.error("Socket connection error")
		})
		setSocket(s)
		return () => {
			s.disconnect()
		}
	}, [])
	return socket
}