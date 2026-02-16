'use client'

import Link from 'next/link'
import { motion } from "motion/react"
import type { Variants } from "motion/react"

const Page = () => {
	const container: Variants = {
		hidden: {opacity: 0},
		show: {
			opacity: 1,
			transition: {
				staggerChildren: 0.14,
				delayChildren: 0.15
			}
		}
	}
	const item: Variants = {
		hidden: {opacity: 0, y: 28, scale: 0.98},
		show: {
			opacity: 1,
			y: 0,
			scale: 1,
			transition: {
				duration: 0.65,
				ease: [0.22, 1, 0.36, 1]
			}
		}
	}
	
	return (
		<motion.div className="flex flex-col items-center justify-center text-center min-h-screen pt-16 px-4" initial='hidden' animate='show' variants={container}>
			<article className="w-full max-w-4xl flex flex-col items-center gap-6 mt-10 mb-10">
				<motion.div className='flex flex-col gap-4 w-full' variants={item}>
					<h1 className="text-gray-300 text-3xl md:text-4xl">About Talkely:</h1>
					<div className="backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden">
						<p className="text-[#f1f7ed] leading-7 md:leading-8 text-left text-base md:text-xl">
						• As part of my learning journey at school, we had an assignment about creating our own 
						{' '}<Link href={'https://github.com/Charaf3334/HTTP-Webserver'} target="_blank" className='bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent hover:from-pink-400 hover:to-orange-500 transition-colors duration-300 ease-in'>HTTP Webserver</Link> {' '}
						using pure C++98, which was my first experience with sockets and understanding how network communication works.
						That experience sparked my curiosity about real-time communication, and I wanted to take it further by building a chat application.
						<br/> Through experimenting with sockets and protocols, I began to understand how messages are sent and received between clients and servers.
						Since then, I have been fascinated by creating tools that connect people in real-time.
						</p>
					</div>
				</motion.div>
				<motion.div className='flex flex-col gap-4 w-full' variants={item}>
					<h1 className='text-gray-300 text-3xl md:text-4xl'>Why I Built a Chat App:</h1>
					<div className='backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden'>
						<p className="text-[#f1f7ed] leading-7 md:leading-8 text-left text-base md:text-xl">
						• After the webserver project, I wanted to create something interactive, something that would let people communicate in real-time.
						The idea of building a chat app naturally followed.
						<br/> I imagined a platform where messages could flow seamlessly between users, and I realized this would be a perfect opportunity to dive deeper into networking, client-server architecture, and practical problem-solving.
						</p>
					</div>
				</motion.div>
				<motion.div className='flex flex-col gap-4 w-full' variants={item}>
					<h1 className='text-gray-300 text-3xl md:text-4xl'>Technical Challenges:</h1>
					<div className='backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden'>
						<p className="text-[#f1f7ed] leading-7 md:leading-8 text-left text-base md:text-xl">
						• Building a chat app was not easy. Handling multiple connections, ensuring messages were delivered reliably, and managing the flow of data between clients and server were all new experiences.
						<br/> I learned how to design a protocol that could handle different scenarios, debug issues that weren&apos;t immediately obvious, and think critically about efficiency and stability in networked applications.
						</p>
					</div>
				</motion.div>
				<motion.div className='flex flex-col gap-4 w-full' variants={item}>
					<h1 className='text-gray-300 text-3xl md:text-4xl'>Lessons Learned:</h1>
					<div className='backdrop-blur-xl bg-white/5 w-full rounded-xl p-4 md:p-6 overflow-hidden'>
						<p className="text-[#f1f7ed] leading-7 md:leading-8 text-left text-base md:text-xl">
						• This journey taught me much more than coding. I learned to tackle complex problems by breaking them into manageable pieces and iterating until I found a solution that worked.
						<br/> I gained a deeper understanding of networking and system design, and realized the importance of thinking critically about how systems communicate.
						<br/> Most importantly, I discovered that pushing myself beyond my comfort zone is the fastest and most rewarding way to grow as a programmer :)
						</p>
					</div>
				</motion.div>
			</article>
		</motion.div>
	)
}

export default Page