'use client'

import { useState, useEffect, useRef } from "react"
import { BiPhone, BiPhoneOff, BiMicrophone, BiMicrophoneOff } from "react-icons/bi"
import type { useCall } from "@/hooks/useCall"
import { unlockSounds, playCalling, playRingtone, playEnd, playMute, playUnmute } from "@/lib/sounds"

const CallOverlay = ({call, remoteStream, muted, micProblem, acceptCall, hangUp, toggleMute}: ReturnType<typeof useCall>) => {
	const audioRef = useRef<HTMLAudioElement>(null)
	const [seconds, setSeconds] = useState<number>(0)
	const connected = call?.status === 'connected'
	const status = call?.status
	const wasInCall = useRef<boolean>(false)

	useEffect(() => {
		window.addEventListener('pointerdown', unlockSounds)
		window.addEventListener('keydown', unlockSounds)
		return () => {
			window.removeEventListener('pointerdown', unlockSounds)
			window.removeEventListener('keydown', unlockSounds)
		}
	}, [])

	useEffect(() => {
		if (!status && wasInCall.current)
			playEnd()
		wasInCall.current = !!status
		if (status === 'calling')
			return playCalling()
		if (status === 'ringing')
			return playRingtone()
	}, [status])

	const handleMute = () => {
		if (muted)
			playUnmute()
		else
			playMute()
		toggleMute()
	}

	const [blocked, setBlocked] = useState<boolean>(false)

	const play = () => {
		audioRef.current?.play()
			.then(() => setBlocked(false))
			.catch(error => setBlocked(error.name === 'NotAllowedError'))
	}

	useEffect(() => {
		setBlocked(false)
		if (!audioRef.current)
			return
		audioRef.current.srcObject = remoteStream
		if (remoteStream)
			play()
	}, [remoteStream])

	useEffect(() => {
		setSeconds(0)
		if (!connected)
			return
		const interval = setInterval(() => setSeconds(s => s + 1), 1000)
		return () => clearInterval(interval)
	}, [connected])

	const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
	const labels = {calling: 'Calling...', ringing: 'Incoming call', connecting: 'Connecting...', connected: time}

	return (
		<>
			<audio ref={audioRef} autoPlay playsInline/>
			{call && (
				<div role="dialog" aria-label={`Audio call with ${call.username}`} className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-[92vw] max-w-sm flex flex-wrap items-center gap-3 p-3 bg-neutral-900 border border-white/10 rounded-2xl shadow-2xl text-[#f1f7ed]">
					<div className="w-11 h-11 shrink-0 rounded-full overflow-hidden bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center font-bold">
						{call.avatar_url ? <img src={call.avatar_url} alt="" className="w-full h-full object-cover"/> : call.username[0].toUpperCase()}
					</div>
					<div className="flex-1 min-w-0">
						<p className="font-semibold truncate">{call.username}</p>
						<p className="text-xs text-gray-400">{labels[call.status]}</p>
					</div>
					{call.status === 'ringing' && (
						<button onClick={acceptCall} aria-label="Accept call" className="p-3 rounded-full bg-green-600 hover:bg-green-500 cursor-pointer">
							<BiPhone size={20}/>
						</button>
					)}
					{connected && (
						<button onClick={handleMute} aria-label={muted ? 'Unmute' : 'Mute'} className="p-3 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer">
							{muted ? <BiMicrophoneOff size={20}/> : <BiMicrophone size={20}/>}
						</button>
					)}
					<button onClick={hangUp} aria-label="End call" className="p-3 rounded-full bg-red-600 hover:bg-red-500 cursor-pointer">
						<BiPhoneOff size={20}/>
					</button>
					{blocked && (
						<button onClick={play} className="w-full py-2 rounded-xl bg-orange-500 text-sm cursor-pointer">
							Tap to hear {call.username}
						</button>
					)}
					{micProblem && !muted && (
						<p role="alert" className="w-full text-xs text-amber-300">Your microphone isn’t picking up sound. Check which mic your browser uses and that it isn’t muted.</p>
					)}
				</div>
			)}
		</>
	)
}

export default CallOverlay