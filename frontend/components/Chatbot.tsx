'use client'

import { useState, useRef, useEffect } from "react"
import { BiSend } from "react-icons/bi"
import { motion, AnimatePresence } from "framer-motion"
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import { LuX } from "react-icons/lu"

interface Message 
{
	id: string
	role: "user" | "bot"
	content: string
}

interface Props 
{
	onClose: () => void
}

const markdownComponents = {
	p: ({ ...props }: any) => <p className="text-[#f1f7ed] wrap-break-words whitespace-pre-wrap text-sm mb-2 last:mb-0" {...props} />,
	strong: ({ ...props }: any) => <strong className="font-bold text-[#f1f7ed]" {...props} />,
	em: ({ ...props }: any) => <em className="italic text-[#f1f7ed]" {...props} />,
	a: ({ ...props }: any) => <a className="bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent underline decoration-orange-400/50 hover:from-pink-400 hover:to-orange-500 transition-colors duration-300 ease-in ml-1" target="_blank" rel="noopener noreferrer" {...props} />,
	ul: ({ ...props }: any) => <ul className="list-disc list-outside pl-5 text-[#f1f7ed] text-sm space-y-1 mb-2 last:mb-0" {...props} />,
	ol: ({ ...props }: any) => <ol className="list-decimal list-outside pl-5 text-[#f1f7ed] text-sm space-y-1 mb-2 last:mb-0" {...props} />,
	li: ({ ...props }: any) => <li className="wrap-break-words" {...props} />,
	code: ({ className, children, ...props }: any) => {
		const text = String(children).replace(/\n$/, '')
		const isBlock = text.includes('\n')
		return isBlock ? (
			<code className="block bg-black/30 bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent p-2 rounded-lg text-xs overflow-x-auto whitespace-pre my-2" {...props}>
				{text}
			</code>
		) : (
			<code className="bg-black/30 bg-linear-to-r from-orange-500 to-pink-400 bg-clip-text text-transparent px-1 py-0.5 rounded text-xs" {...props}>
				{text}
			</code>
		)
	},
	pre: ({ ...props }: any) => <pre className="contents" {...props} />,
	blockquote: ({ ...props }: any) => <blockquote className="border-l-2 border-orange-400/50 pl-3 text-[#f1f7ed]/70 italic my-2" {...props} />,
	h1: ({ ...props }: any) => <h1 className="text-[#f1f7ed] font-bold text-base mb-1" {...props} />,
	h2: ({ ...props }: any) => <h2 className="text-[#f1f7ed] font-bold text-sm mb-1" {...props} />,
	h3: ({ ...props }: any) => <h3 className="text-[#f1f7ed] font-bold text-sm mb-1" {...props} />,
}

const Chatbot = ({ onClose }: Props) => {
	const greetings = [
		"Hey! How can I help you today?",
		"Hi there! What can I help you with today?",
		"Hello! Got any questions for me?",
		"Hey! What's on your mind?",
		"Welcome! How can I assist you right now?",
		"Hi! What can I do for you today?"
	]
	const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)]
	const [messages, setMessages] = useState<Message[]>([{id: crypto.randomUUID(), role: "bot", content: randomGreeting}])
	const [input, setInput] = useState<string>("")
	const messagesEndRef = useRef<HTMLDivElement>(null)
	const inputRef = useRef<HTMLInputElement>(null)
	const [isThinking, setIsThinking] = useState<boolean>(false)

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
	}, [messages, isThinking])

	useEffect(() => {
		if (!isThinking)
			inputRef.current?.focus()
	}, [isThinking])

	const sendMessage = async () => {
		if (!input.trim() || isThinking)
			return
		const id = crypto.randomUUID()
		setMessages(prev => [...prev, {id: id, role: "user", content: input.trim()}])
		setInput("")
		inputRef.current?.focus()
		try
		{
			setIsThinking(true)
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/talkely-ai`, {
				method: 'POST',
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({message: input})
			})
			const data = await res.json()
			if (res.status === 429)
			{
				toast.error(data.error, {
					style: {
						background: 'red',
						color: 'white',
						border: 'none'
					}
				})
				setMessages(prev => prev.filter(p => p.id !== id))
				return
			}
			if (!res.ok)
				throw new Error()
			setMessages(prev => [...prev, {id: crypto.randomUUID(), role: 'bot', content: data.response}])
		}
		catch (error)
		{
			toast.error('An error occured in our end, please try again later', {
				style: {
					background: 'red',
					color: 'white',
					border: 'none'
				}
			})
			setMessages(prev => prev.filter(p => p.id !== id))
		}
		finally
		{
			setIsThinking(false)
		}
	}

	return (
		<AnimatePresence>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-1000 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} transition={{ type: "spring", damping: 25, stiffness: 300 }} onClick={(e) => e.stopPropagation()}  className="w-full max-w-lg h-[800px] max-h-[85vh] bg-[#12172b] border border-white/10 shadow-2xl cursor-default flex flex-col overflow-hidden rounded-2xl">
					<div className="p-6 border-b border-white/10 flex items-start justify-between">
						<div>
							<h2 className="text-[#f1f7ed] text-xl font-bold">Talkely AI</h2>
							<p className="text-[#f1f7ed]/60 text-sm mt-1">
								Your artificial intelligence assistant.
							</p>
						</div>
						<button onClick={onClose} className="text-[#f1f7ed]/60 hover:text-[#f1f7ed] transition-colors cursor-pointer">
							<LuX size={20} />
						</button>
					</div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth">
                        {messages.map((msg) => {
                            const isMine = msg.role === "user"
                            return (
                                <motion.div key={msg.id} initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.2 }} className={`flex w-full min-w-0 ${isMine ? "justify-end" : "justify-start"}`}>
                                    <div className={`max-w-[75%] min-w-0 ${isMine ? "bg-linear-to-r from-orange-500 to-pink-400" : "bg-white/10 backdrop-blur-md border border-white/5"} rounded-t-2xl ${isMine ? "rounded-bl-2xl" : "rounded-br-2xl"} px-4 py-2 shadow-lg`}>
                                        {isMine ? (
                                            <p className="text-[#f1f7ed] wrap-break-words whitespace-pre-wrap text-sm">{msg.content}</p>
                                        ) : (
                                            <ReactMarkdown components={markdownComponents}>
                                                {msg.content}
                                            </ReactMarkdown>
                                        )}
                                    </div>
                                </motion.div>
                            )
                        })}
                        {isThinking && (
                            <motion.div initial={{ opacity: 0, y: 10, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.2 }} className="flex w-full min-w-0 justify-start">
                                <div className="bg-white/10 backdrop-blur-md border border-white/5 rounded-t-2xl rounded-br-2xl px-4 py-3 shadow-lg">
                                    <div className="flex gap-1 items-center h-4">
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-[blink_1.4s_ease-in-out_infinite]" />
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-[blink_1.4s_ease-in-out_infinite_0.2s]" />
                                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-[blink_1.4s_ease-in-out_infinite_0.4s]" />
                                    </div>
                                </div>
                            </motion.div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                    <div className="p-4 border-t border-white/10">
                        <div className="flex items-center gap-2 bg-white/5 border border-gray-700 rounded-xl px-3 py-2 focus-within:border-orange-500/50 transition-colors">
                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Ask our AI..."
                                disabled={isThinking}
                                className="flex-1 bg-transparent outline-none text-[#f1f7ed] placeholder:text-gray-500 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey) 
									{
                                        e.preventDefault()
                                        sendMessage()
                                    }
                                }}
                            />
                            <button onClick={sendMessage} disabled={!input.trim() || isThinking} className={`p-2 rounded-lg transition-all duration-300 ${input.trim() && !isThinking ? "bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 shadow-lg hover:shadow-orange-500/50 cursor-pointer" : "bg-gray-600 cursor-not-allowed opacity-50"}`}>
                                <BiSend size={18} className="text-white" />
                            </button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
	)
}

export default Chatbot