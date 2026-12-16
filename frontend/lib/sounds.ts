let ctx: AudioContext | null = null

const getContext = () => {
	if (!ctx)
		ctx = new AudioContext()
	if (ctx.state === 'suspended')
		ctx.resume()
	return ctx
}

export const unlockSounds = () => {
	getContext()
}

const beep = (frequency: number, start: number, length: number) => {
	const audio = getContext()
	if (audio.state !== 'running')
		return
	const osc = audio.createOscillator()
	const gain = audio.createGain()
	const time = audio.currentTime + start
	osc.frequency.value = frequency
	gain.gain.setValueAtTime(0, time)
	gain.gain.linearRampToValueAtTime(0.15, time + 0.02)
	gain.gain.linearRampToValueAtTime(0, time + length)
	osc.connect(gain).connect(audio.destination)
	osc.start(time)
	osc.stop(time + length)
}

const loop = (pattern: () => void, every: number) => {
	pattern()
	const interval = setInterval(pattern, every)
	return () => clearInterval(interval)
}

export const playCalling = () => loop(() => beep(425, 0, 1.2), 3500)

export const playRingtone = () => loop(() => {
	beep(660, 0, 0.18)
	beep(880, 0.22, 0.18)
	beep(660, 0.44, 0.18)
	beep(880, 0.66, 0.18)
}, 2200)

export const playEnd = () => {
	beep(480, 0, 0.18)
	beep(360, 0.2, 0.3)
}

export const playMute = () => beep(300, 0, 0.12)

export const playUnmute = () => beep(600, 0, 0.12)