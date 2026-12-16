import { useState, useEffect, useRef } from "react"
import type { Socket } from "socket.io-client"
import { toast } from "sonner"

export interface Call
{
	status: 'calling' | 'ringing' | 'connecting' | 'connected'
	callId: string | null
	username: string
	avatar_url: string | null
}

const getIceServers = async (): Promise<RTCIceServer[]> => {
	try
	{
		const token = localStorage.getItem('token')
		const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/ice-servers`, {headers: {Authorization: `Bearer ${token}`}})
		if (!res.ok)
			throw new Error()
		const data = await res.json()
		return data.iceServers.map((server: RTCIceServer) => ({...server, urls: [server.urls].flat().filter(url => !url.includes(':53'))}))
	}
	catch (error)
	{
		console.error('TURN unavailable, using STUN only')
		return [{urls: 'stun:stun.cloudflare.com:3478'}]
	}
}

export const useCall = (socket: Socket | null) => {
	const [call, setCall] = useState<Call | null>(null)
	const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null)
	const [muted, setMuted] = useState<boolean>(false)
	const callRef = useRef<Call | null>(null)
	const pcRef = useRef<RTCPeerConnection | null>(null)
	const streamRef = useRef<MediaStream | null>(null)
	const [micProblem, setMicProblem] = useState<boolean>(false)
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	const monitorRef = useRef<ReturnType<typeof setInterval> | null>(null)

	const stopTimeout = () => {
		if (timeoutRef.current)
			clearTimeout(timeoutRef.current)
		timeoutRef.current = null
	}

	const update = (next: Call | null) => {
		callRef.current = next
		setCall(next)
	}

	const cleanup = () => {
		stopTimeout()
		if (monitorRef.current)
			clearInterval(monitorRef.current)
		monitorRef.current = null
		setMicProblem(false)
		pcRef.current?.close()
		pcRef.current = null
		streamRef.current?.getTracks().forEach(track => track.stop())
		streamRef.current = null
		setRemoteStream(null)
		setMuted(false)
		update(null)
	}

	const hangUp = () => {
		const callId = callRef.current?.callId
		if (callId)
			socket?.emit('call_end', {callId})
		cleanup()
	}

	const drop = (message: string) => {
		toast.error(message)
		hangUp()
	}

	const startTimeout = (message: string) => {
		stopTimeout()
		timeoutRef.current = setTimeout(() => drop(message), 20000)
	}

	const watchMic = (pc: RTCPeerConnection, track: MediaStreamTrack) => {
		let checks = 0
		let heard = false
		monitorRef.current = setInterval(async () => {
			if (pc.connectionState !== 'connected' || !track.enabled)
				return
			const stats = await pc.getStats()
			if (pcRef.current !== pc)
				return
			stats.forEach(report => {
				if (report.type !== 'media-source' || report.kind !== 'audio' || report.totalAudioEnergy === undefined)
					return
				checks++
				if (report.totalAudioEnergy > 0.0001)
					heard = true
				setMicProblem(track.muted || track.readyState === 'ended' || (!heard && checks >= 4))
			})
		}, 2000)
	}

	const setup = async () => {
		const current = callRef.current
		if (!current)
			return null
		const stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}})
		const iceServers = await getIceServers()
		if (callRef.current?.callId !== current.callId)
		{
			stream.getTracks().forEach(track => track.stop())
			return null
		}
		streamRef.current = stream
		const pc = new RTCPeerConnection({iceServers})
		pcRef.current = pc
		stream.getTracks().forEach(track => pc.addTrack(track, stream))
		pc.ontrack = (e) => setRemoteStream(e.streams[0] || new MediaStream([e.track]))
		pc.onicecandidate = (e) => {
			if (e.candidate)
				socket?.emit('call_signal', {callId: current.callId, candidate: e.candidate})
		}
		pc.onconnectionstatechange = () => {
			if (pcRef.current !== pc || !callRef.current)
				return
			if (pc.connectionState === 'connected')
			{
				stopTimeout()
				update({...callRef.current, status: 'connected'})
			}
			if (pc.connectionState === 'disconnected')
			{
				update({...callRef.current, status: 'connecting'})
				startTimeout('Connection lost')
			}
			if (pc.connectionState === 'failed')
				drop('Could not connect the call')
		}
		watchMic(pc, stream.getAudioTracks()[0])
		startTimeout('Could not connect the call')
		return pc
	}

	const fail = (error: unknown) => {
		console.error('Call failed:', error)
		const name = error instanceof DOMException ? error.name : ''
		if (name === 'NotAllowedError')
			drop('Allow microphone access in your browser to make calls')
		else if (name === 'NotFoundError')
			drop('No microphone found')
		else if (name === 'NotReadableError')
			drop('Your microphone is being used by another app')
		else
			drop('The call failed, try again')
	}

	const startCall = (conversationId: number, username: string, avatar_url: string | null) => {
		if (!socket || callRef.current)
			return
		const pending: Call = {status: 'calling', callId: null, username, avatar_url}
		update(pending)
		socket.emit('call_user', {conversationId}, (res: {callId?: string, error?: string}) => {
			if (callRef.current !== pending)
			{
				if (res.callId)
					socket.emit('call_end', {callId: res.callId})
				return
			}
			if (!res.callId)
			{
				toast.error(res.error || 'Call failed')
				return cleanup()
			}
			update({...pending, callId: res.callId})
		})
	}

	const acceptCall = async () => {
		const current = callRef.current
		if (!current || current.status !== 'ringing')
			return
		update({...current, status: 'connecting'})
		try
		{
			if (await setup())
				socket?.emit('call_accept', {callId: current.callId})
		}
		catch (error)
		{
			fail(error)
		}
	}

	const toggleMute = () => {
		streamRef.current?.getAudioTracks().forEach(track => track.enabled = muted)
		setMuted(!muted)
	}

	useEffect(() => {
		if (!socket)
			return
		const onIncoming = (data: {callId: string, username: string, avatar_url: string | null}) => {
			if (callRef.current)
				return
			update({status: 'ringing', ...data})
		}
		const onAccepted = async ({callId}: {callId: string}) => {
			if (callRef.current?.callId !== callId)
				return
			update({...callRef.current, status: 'connecting'})
			try
			{
				const pc = await setup()
				if (!pc)
					return
				await pc.setLocalDescription(await pc.createOffer())
				socket.emit('call_signal', {callId, description: pc.localDescription})
			}
			catch (error)
			{
				fail(error)
			}
		}
		const onSignal = async ({callId, description, candidate}: any) => {
			const pc = pcRef.current
			if (!pc || callRef.current?.callId !== callId)
				return
			try
			{
				if (description)
				{
					await pc.setRemoteDescription(description)
					if (description.type === 'offer')
					{
						await pc.setLocalDescription(await pc.createAnswer())
						socket.emit('call_signal', {callId, description: pc.localDescription})
					}
				}
				else if (candidate)
					await pc.addIceCandidate(candidate)
			}
			catch (error)
			{
				console.error('Call signaling failed:', error)
			}
		}
		const onEnded = ({callId, reason}: {callId: string, reason?: string}) => {
			if (callRef.current?.callId !== callId)
				return
			if (reason)
				toast(reason)
			cleanup()
		}
		const onDisconnect = () => cleanup()
		socket.on('incoming_call', onIncoming)
		socket.on('call_accepted', onAccepted)
		socket.on('call_signal', onSignal)
		socket.on('call_ended', onEnded)
		socket.on('disconnect', onDisconnect)
		return () => {
			socket.off('incoming_call', onIncoming)
			socket.off('call_accepted', onAccepted)
			socket.off('call_signal', onSignal)
			socket.off('call_ended', onEnded)
			socket.off('disconnect', onDisconnect)
			if (callRef.current)
				hangUp()
		}
	}, [socket])

	return {call, remoteStream, muted, micProblem, startCall, acceptCall, hangUp, toggleMute}
}