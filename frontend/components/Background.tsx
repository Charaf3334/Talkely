'use client'

import { usePathname } from 'next/navigation'

const Background = () => {
	const path = usePathname()

  	return (
		<div className="fixed inset-0 w-full h-full overflow-hidden bg-[#030717]">
			<div className="absolute inset-0 bg-linear-to-br" />
			<div className="absolute inset-0 bg-linear-to-tl" />
			{path === '/' && (
				<>
					<div className="absolute top-1/4 right-1/4 w-50 h-50 bg-violet-500/10 rounded-full blur-3xl" />
					<div className="absolute bottom-1/3 left-1/4 w-50 h-50 bg-violet-500/10 rounded-full blur-3xl" />
				</>
			)}
			<div className="absolute inset-0 opacity-10" style={{backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 50px, rgba(139, 92, 246, 0.3) 50px, rgba(139, 92, 246, 0.3) 51px)`}}/>
			<div className="absolute inset-0 opacity-40" style={{backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='3' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`, mixBlendMode: 'soft-light'}}/>
			<div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(10,14,39,0.6)_100%)]"/>
		</div>
  	)
}

export default Background