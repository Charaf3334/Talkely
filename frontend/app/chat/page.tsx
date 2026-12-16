'use client'

import { useState, useEffect, useRef } from "react"
import { BiSearch, BiPhone, BiDotsVerticalRounded, BiSend, BiMessageAltX, BiArrowBack, BiSad, BiSolidTrash, BiErrorAlt, BiImage, BiX, BiEdit, BiTrash } from "react-icons/bi"
import { motion } from "motion/react"
import { useRouter } from "next/navigation"
import { useSocket } from "@/hooks/useSocket"
import { toast } from "sonner"
import { Tooltip } from "@nextui-org/tooltip"
import { useCall } from "@/hooks/useCall"
import CallOverlay from "@/components/CallOverlay"

interface Message
{
	id: number
	content: string
	created_at: string
	username: string
	avatar_url: string | null
	sender_id: number
	is_deleted?: boolean
	message_type?: 'text' | 'image'
}

interface Conversation 
{
	id: number
	type: string
	title: string | null
	created_at: string
	last_message: string | null
	last_message_time: string | null
	last_message_sender_id?: number
	other_username?: string | null
	other_avatar?: string | null
	other_is_online?: boolean
	last_message_is_you?: boolean
	other_is_deleted?: boolean
}

interface SearchUser
{
	username: string,
	avatar_url: string | null
	is_online: boolean
	is_verified?: boolean
	is_deleted?: boolean
}

interface CurrentUser
{
	username: string,
	avatar_url: string | null,
	email: string,
	id: number
}

const ConversationSkeleton = () => (
	<div className="p-4 border-b border-[#f1f7ed]/10 animate-pulse">
		<div className="flex items-center gap-3">
			<div className="w-12 h-12 rounded-full bg-white/10 shrink-0" />
			<div className="flex-1 min-w-0 space-y-2">
				<div className="flex justify-between items-center">
					<div className="h-3.5 bg-white/10 rounded-full w-28" />
					<div className="h-2.5 bg-white/10 rounded-full w-10" />
				</div>
				<div className="h-3 bg-white/10 rounded-full w-40" />
			</div>
		</div>
	</div>
)

const MessagesSkeleton = () => {
	const rows = [
		{mine: false, widths: ['w-48', 'w-36']},
		{mine: true,  widths: ['w-56']},
		{mine: false, widths: ['w-32']},
		{mine: true,  widths: ['w-44', 'w-28']},
		{mine: false, widths: ['w-52', 'w-40', 'w-24']},
		{mine: true,  widths: ['w-36']},
	]
	return (
		<div className="flex-1 overflow-hidden p-4 space-y-4 animate-pulse">
			{rows.map((row, i) => (
				<div key={i} className={`flex ${row.mine ? 'justify-end' : 'justify-start'} relative`}>
					<div className={`flex flex-col gap-1.5 ${row.mine ? 'items-end mr-10' : 'items-start ml-10'}`}>
						{row.widths.map((w, j) => <div key={j} className={`h-8 ${w} bg-white/10 rounded-2xl`}/>)}
					</div>
					<div className="w-7 h-7 bg-white/10 rounded-full absolute bottom-0" style={{[row.mine ? 'right' : 'left']: 0}}/>
				</div>
			))}
		</div>
	)
}

const toUtc = (dateStr: string) => {
	if (!dateStr) 
		return dateStr
	if (dateStr.endsWith('Z')) 
		return dateStr
	if (dateStr.endsWith('+00:00')) 
		return dateStr.replace('+00:00', 'Z')
	return dateStr + 'Z'
}

const Page = () => {
	const [selectedChat, setSelectedChat] = useState<number | null>(null)
	const [message, setMessage] = useState<string>("")
	const [dropdown, setDropDown] = useState<boolean>(false)
	const [conversations, setConversations] = useState<Conversation[]>([])
	const [messages, setMessages] = useState<Message[]>([])
	const [search, setSearch] = useState<SearchUser[]>([])
	const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
	const [loading, setLoading] = useState<boolean>(true)
	const [messagesLoading, setMessagesLoading] = useState<boolean>(false)
	const [imageUploading, setImageUploading] = useState<boolean>(false)
	const router = useRouter()
	const [tokenChecked, setTokenChecked] = useState<boolean>(false)
	const socket = useSocket()
	const audioCall = useCall(socket)
	const messagesEndRef = useRef<HTMLDivElement>(null)
	const fileInputRef = useRef<HTMLInputElement>(null)
	const [inputSearch, setInputSearch] = useState<string>('')
	const [clickedInput, setClickedInput] = useState<boolean>(false)
	const [errorSearchAvatar, setErrorSearchAvatar] = useState<{[key: string]: boolean}>({})
	const [errorConvAvatars, setErrorConvAvatars] = useState<{[key: number]: boolean}>({})
	const [errorConvoAvatar, setErrorConvoAvatar] = useState<boolean>(false)
	const [convoTitle, setConvoTitle] = useState<string | null>('')
	const [convoAvatarUrl, setConvoAvatarUrl] = useState<string | null>(null)
	const [isOtherOnline, setIsOtherOnline] = useState<boolean>(false)
	const [isOtherDeleted, setIsOtherDeleted] = useState<boolean>(false)
	const [deleteConfirm, setDeleteConfirm] = useState<boolean>(false)
	const [showImageMessage, setShowImageMessage] = useState<string | null>(null)
	const [isSendingMessageText, setIsSendingMessageText] = useState<boolean>(false)
	const [clickedMessageOptions, setClickedMessageOptions] = useState<number | null>(null)
	const [isOtherTyping, setIsOtherTyping] = useState<boolean>(false)
	const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
	
	useEffect(() => {
		return () => {
			if (selectedChat && socket)
				socket.emit('stop_typing', {conversationId: selectedChat})
		}
	}, [socket, selectedChat])

	useEffect(() => {
		messagesEndRef.current?.scrollIntoView({behavior: 'smooth'})
	}, [messages, isOtherTyping])

	useEffect(() => {
		if (!socket)
			return
		const handleNewMessage = (data: any) => {
			const isMine = data.sender === currentUser?.username
			const isThisDevice = data.senderSocketId === socket?.id
			setConversations(prev => {
				const updated = prev.map(conv => conv.id === data.conversationId ? {
					...conv,
					last_message: data.message_type === 'image' ? '📷 Image' : data.content,
					last_message_time: toUtc(data.createdAt),
					last_message_is_you: isMine
				} : conv)
				return [...updated].sort((a, b) => new Date(b.last_message_time || 0).getTime() - new Date(a.last_message_time || 0).getTime())
			})
			setMessages(prev => {
				if (data.conversationId !== selectedChat || isThisDevice) 
					return prev
				return [...prev, {
					id: data.id,
					content: data.content,
					created_at: toUtc(data.createdAt),
					username: data.sender,
					avatar_url: data.avatar_url || null,
					sender_id: data.sender_id,
					message_type: data.message_type || 'text'
				}]
			})
		}
		const handleDeletedMessage = (data: any) => {
			setMessages(prev => prev.filter(m => m.id !== data.messageId))
			setConversations(prev => prev.map(conv => {
				if (conv.id !== data.conversationId) 
					return conv
				return {
					...conv,
					last_message: data.lastMessage,
					last_message_time: data.lastMessageTime,
					last_message_sender_id: data.lastMessageSenderId ?? undefined,
					last_message_is_you: data.lastMessageSenderId === currentUser?.id
				}
			}))
		}
		const handleTyping = (data: any) => {
			if (data.conversationId === selectedChat && data.username !== currentUser?.username)
				setIsOtherTyping(true)
		}
		const handleStopTyping = (data: any) => {
			if (data.conversationId === selectedChat && data.username !== currentUser?.username)
				setIsOtherTyping(false)
		}
		socket.on('new_message', handleNewMessage)
		socket.on('delete_message', handleDeletedMessage)
		socket.on('typing', handleTyping)
		socket.on('stop_typing', handleStopTyping)
		return () => {
			socket.off('new_message', handleNewMessage)
			socket.off('delete_message', handleDeletedMessage)
			socket.off('typing', handleTyping)
			socket.off('stop_typing', handleStopTyping)
		}
	}, [socket, currentUser, selectedChat])

	useEffect(() => {
		const checkToken = async () => {
			const token = localStorage.getItem('token')
			if (!token)
			{
				router.replace('/login')
				return
			}
			try
			{
				const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, {headers: {Authorization: `Bearer ${token}`}})
				if (res.status !== 200)
					throw new Error()
				const data = await res.json()
				const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/is-account-verified`, {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json',
						'Authorization': `Bearer ${token}`
					},
					body: JSON.stringify({email: data.user.email})
				})
				const verifyData = await result.json()
				if (result.status !== 200) 
					throw new Error()
				if (!verifyData.is_verified)
					throw new Error()
				setCurrentUser({
					id: data.user.id,
					username: data.user.username,
					email: data.user.email,
					avatar_url: data.user.avatar_url || null
				})
				setTokenChecked(true)
			}
			catch (error)
			{
				setTokenChecked(false)
				router.replace('/login')
			}
		}
		checkToken()
	}, [])

	useEffect(() => {
		if (!currentUser) 
			return
		loadConversations()
		const interval = setInterval(loadConversations, 400)
		return () => clearInterval(interval)
	}, [currentUser])

	const loadConversations = async () => {
		const token = localStorage.getItem('token')
		if (!token)
			return
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/conversations`, {headers: {Authorization: `Bearer ${token}`}})
			if (res.status === 200) 
			{
				const data = await res.json()
				setConversations(prev => {
					return data.conversations.map((newConv: Conversation) => {
						const lastMessageIsYou = newConv.last_message_sender_id === currentUser?.id
						return {...newConv, last_message_is_you: lastMessageIsYou}
					})
				})
			}
		}
		catch (error)
		{
			console.error('Failed to load conversations:', error)
		}
		finally
		{
			setLoading(false)
		}
	}

	useEffect(() => {
		if (!selectedChat || !currentUser) 
			return
		const conv = conversations.find(c => c.id === selectedChat)
		if (conv) 
		{
			setConvoTitle(conv.other_is_deleted ? 'Deleted Account' : conv.other_username || '')
			setConvoAvatarUrl(conv.other_is_deleted ? null : conv.other_avatar || null)
			setIsOtherOnline(conv.other_is_deleted ? false : !!conv.other_is_online)
			setIsOtherDeleted(!!conv.other_is_deleted)
			setErrorConvoAvatar(false)
		}
	}, [selectedChat, conversations])

	useEffect(() => {
		if (!selectedChat || conversations.length === 0)
			return
		const stillExists = conversations.find(c => c.id === selectedChat)
		if (!stillExists)
		{
			setSelectedChat(null)
			setMessages([])
			setIsOtherTyping(false)
		}
	}, [conversations, selectedChat])

	const loadConversationDetails = async (conversationId: number) => {
		if (!currentUser) 
			return
		const token = localStorage.getItem('token')
		if (!token)
			return
		const conv = conversations.find(c => c.id === conversationId)
		if (!conv) 
			return
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/members?conversationID=${conversationId}`, {headers: {Authorization: `Bearer ${token}`}})
			if (res.status === 200)
			{
				const data: {members: SearchUser[]} = await res.json()
				const otherUser = data.members.find(m => m.username !== currentUser.username)
				if (otherUser)
				{
					setConvoTitle(otherUser.is_deleted ? 'Deleted Account' : otherUser.username)
					setConvoAvatarUrl(otherUser.is_deleted ? null : otherUser.avatar_url)
					setIsOtherOnline(otherUser.is_deleted ? false : !!otherUser.is_online)
					setIsOtherDeleted(!!otherUser.is_deleted)
					setErrorConvoAvatar(false)
				}
			}
		}
		catch (error)
		{
			console.error('Failed to load conversation details:', error)
		}
	}

	const loadMessages = async (conversationId: number) => {
		const token = localStorage.getItem('token')
		if (!token)
			return
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/conversations/${conversationId}/messages`, {headers: {Authorization: `Bearer ${token}`}})
			if (res.status === 200)
			{
				const data = await res.json()
				setMessages(data.messages)
			}
		}
		catch (error)
		{
			console.error('Failed to load messages:', error)
		}
	}

	const sendMessage = async () => {
		if (!message.trim() || !selectedChat || isSendingMessageText) 
			return
		const token = localStorage.getItem('token')
		if (!token)
			return
		const messageContent = message.trim()
		if (messageContent.length >= 500)
		{
			toast.error('Your message is too long, make it shorter', {
				style: {
					background: 'red',
					color: 'white',
					border: 'none'
				}
			})
			return
		}
		setMessage('')
		setIsSendingMessageText(true)
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages`, {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({
					convID: selectedChat,
					content: messageContent,
					message_type: 'text'
				})
			})
			if (res.status === 201)
			{
				const data = await res.json()
				const newMessage: Message = {
					id: data.message.id,
					content: messageContent,
					created_at: toUtc(data.message.created_at),
					username: currentUser?.username || '',
					avatar_url: currentUser?.avatar_url || null,
					sender_id: currentUser?.id || 0,
					message_type: 'text'
				}
				setMessages(prev => [...prev, newMessage])
				setConversations(prev => prev.map(conv => (
					conv.id === selectedChat ? {...conv, last_message: messageContent, last_message_time: toUtc(data.message.created_at), last_message_is_you: true} : conv
				)))
				if (socket)
				{
					socket.emit('send_message', {
						id: data.message.id,
						conversationId: selectedChat,
						content: messageContent,
						message_type: 'text',
						sender: currentUser?.username,
						sender_id: currentUser?.id,
						avatar_url: currentUser?.avatar_url,
						createdAt: toUtc(data.message.created_at)
					})
				}
				else
					setMessage(messageContent)
			}
		}
		catch (error)
		{
			setMessage(messageContent)
		}
		finally
		{
			setIsSendingMessageText(false)
		}
	}

	const sendImage = async (file: File) => {
		if (!selectedChat)
			return
		const token = localStorage.getItem('token')
		if (!token)
			return
		if (fileInputRef.current)
			fileInputRef.current.value = ''
		setImageUploading(true)
		try
		{
			const formData = new FormData()
			formData.append('image', file)
			const uploadRes = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages/upload-image`,{
				method: 'POST',
				headers: {Authorization: `Bearer ${token}`},
				body: formData
			})
			if (!uploadRes.ok)
			{
				const message = await uploadRes.json()
				toast.error(message.error, {
					style: {
						background: 'red',
						color: 'white',
						border: 'none'
					}
				})
				return
			}
			const {url} = await uploadRes.json()
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages`,{
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({
					convID: selectedChat,
					content: url,
					message_type: 'image'
				})
			})
			if (res.status === 201)
			{
				const data = await res.json()
				const newMessage: Message = {
					id: data.message.id,
					content: url,
					created_at: toUtc(data.message.created_at),
					username: currentUser?.username || '',
					avatar_url: currentUser?.avatar_url || null,
					sender_id: currentUser?.id || 0,
					message_type: 'image'
				}
				setMessages(prev => [...prev, newMessage])
				setConversations(prev => prev.map(conv => conv.id === selectedChat ? {...conv, last_message: '📷 Image', last_message_time: toUtc(data.message.created_at), last_message_is_you: true} : conv))
				if (socket)
				{
					socket.emit('send_message', {
						id: data.message.id,
						conversationId: selectedChat,
						content: url,
						message_type: 'image',
						sender: currentUser?.username,
						sender_id: currentUser?.id,
						avatar_url: currentUser?.avatar_url,
						createdAt: toUtc(data.message.created_at)
					})
				}
				setTimeout(() => {
        			messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    			}, 50)
			}
		}
		catch (error)
		{
			console.error('Failed to send image:', error)
		}
		finally
		{
			setImageUploading(false)
		}
	}

	const handleCloseChat = () => {
		if (socket && selectedChat)
			socket.emit('leave_conversation', selectedChat)
		setSelectedChat(null)
		setMessages([])
		setDropDown(false)
		setDeleteConfirm(false)
		setConvoTitle('')
		setConvoAvatarUrl(null)
		setErrorConvoAvatar(false)
		setIsOtherDeleted(false)
	}

	const handleDeleteConversation = async () => {
		if (!selectedChat)
			return
		const token = localStorage.getItem('token')
		if (!token)
			return
		try
		{
			const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/conversations/${selectedChat}`, {
				method: 'DELETE',
				headers: {Authorization: `Bearer ${token}`}
			})
			if (res.status === 200)
			{
				setConversations(prev => prev.filter(conv => conv.id !== selectedChat))
				handleCloseChat()
			}
		}
		catch (error)
		{
			console.error('Failed to delete conversation:', error)
		}
	}

	const handleChangingConversation = async (conv_id: number) => {
		if (socket)
		{
			if (selectedChat)
			{
				socket.emit('leave_conversation', selectedChat)
				socket.emit('stop_typing', {conversationId: selectedChat})
			}
			socket.emit('join_conversation', conv_id)
		}
		setIsOtherTyping(false)
		setMessage('')
		setSelectedChat(conv_id)
		setDropDown(false)
		setDeleteConfirm(false)
		setIsOtherDeleted(false)
		setMessages([])
		setMessagesLoading(true)
		await Promise.all([loadMessages(conv_id), loadConversationDetails(conv_id)])
		setMessagesLoading(false)
		setTimeout(() => {
			messagesEndRef.current?.scrollIntoView({behavior: 'smooth'})
		}, 50)
	}

	const getAvatarText = (title?: string | null) => {
		if (title)
		{
			const arr = title.split(' ')
			return arr.length > 1 ? arr[0][0].toUpperCase() + arr[1][0].toUpperCase() : arr[0][0].toUpperCase()
		}
		return 'DM'
	}

	useEffect(() => {
		const id = setTimeout(async () => {
			const token = localStorage.getItem('token')
			if (!token)
				return
			if (!inputSearch.trim())
				return
			const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/search?username=${inputSearch}`, {headers: {Authorization: `Bearer ${token}`}})
			const data: {users: SearchUser[]} = await result.json()
			if (result.status === 200)
			{
				const users = data.users.filter(user => user.username !== currentUser?.username && !user.is_deleted)
				users.sort((a, b) => Number(b.is_online) - Number(a.is_online))
				setSearch(users)
				setErrorSearchAvatar({})
			}
			else if (result.status !== 500)
				setSearch([])
		}, 500)
		return () => clearTimeout(id)
	}, [inputSearch])

	const handleNewChat = async (type: string, username?: string) => {
		const token = localStorage.getItem('token')
		if (!token)
			return
		if (type === 'dm')
		{
			const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/conversations/dm`, {
				method: 'POST',
				headers: {
					Authorization: `Bearer ${token}`,
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({otherUsername: username})
			})
			const data = await result.json()
			if (result.status === 201)
			{
				setMessages([])
				await loadConversations()
				if (socket)
					socket.emit('join_conversation', data.convID)
				setSelectedChat(data.convID)
				setMessagesLoading(true)
				await loadMessages(data.convID)
				await loadConversationDetails(data.convID)
				setMessagesLoading(false)
				setInputSearch('')
				setClickedInput(false)
			}
			if (result.status === 200 && data.message === 'DM already exists')
			{
				setSelectedChat(data.convID)
				setMessagesLoading(true)
				await loadMessages(data.convID)
				await loadConversationDetails(data.convID)
				setMessagesLoading(false)
				setInputSearch('')
				setClickedInput(false)
			}
			setTimeout(() => {
				messagesEndRef.current?.scrollIntoView({behavior: 'smooth'})
			}, 50)
		}
	}

	const handleSearchAvatarError = (username: string) => {
		setErrorSearchAvatar(prev => ({...prev, [username]: true}))
	}

	const handleConvAvatarError = (convId: number) => {
		setErrorConvAvatars(prev => ({...prev, [convId]: true}))
	}

	const handleConvoAvatarError = () => {
		setErrorConvoAvatar(true)
	}

	const formatDate = (date: string) => {
		const formatedDate = new Date(date)
		const today = new Date()
		const isToday = formatedDate.getFullYear() === today.getFullYear() && formatedDate.getMonth() === today.getMonth() && formatedDate.getDate() === today.getDate()
		const yesterday = new Date()
		yesterday.setDate(today.getDate() - 1)
		const isYesterday = formatedDate.getFullYear() === yesterday.getFullYear() && formatedDate.getMonth() === yesterday.getMonth() && formatedDate.getDate() === yesterday.getDate()
		const timePart = formatedDate.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit', hour12: true})
		if (isToday)
			return timePart
		else if (isYesterday)
			return `Yesterday at ${timePart}`
		else
		{
			const d = date.split('T')[0]
			const datePart = d.replaceAll('-', '/')
			const [year, month, day] = datePart.split("/")
			return `${day}/${month}/${year.slice(2)} ${timePart}`
		}
	}
	
	const handleDeleteMessage = async (msg: Message) => {
		const token = localStorage.getItem('token')
		if (!token) 
			return
		setClickedMessageOptions(null)
		const isMyMessage = msg.sender_id === currentUser?.id
		try
		{
			const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/chat/messages/${msg.id}`, {
				method: 'DELETE',
				headers: {Authorization: `Bearer ${token}`}
			})
			if (response.status !== 200)
				return
			const updatedMessages = messages.filter(m => m.id !== msg.id)
			setMessages(updatedMessages)
			if (selectedChat)
			{
				const lastMsg = updatedMessages[updatedMessages.length - 1]
				setConversations(prev => prev.map(conv => {
					if (conv.id !== selectedChat)
						return conv
					return {
						...conv,
						last_message: lastMsg ? (lastMsg.message_type === 'image' ? '📷 Image' : lastMsg.content) : null,
						last_message_time: lastMsg ? lastMsg.created_at : null,
						last_message_sender_id: lastMsg ? lastMsg.sender_id : undefined,
						last_message_is_you: lastMsg ? lastMsg.sender_id === currentUser?.id : false
					}
				}))
				if (socket && isMyMessage)
				{
					socket.emit('delete_message', {
						messageId: msg.id,
						conversationId: selectedChat,
						lastMessage: lastMsg ? (lastMsg.message_type === 'image' ? '📷 Image' : lastMsg.content) : null,
						lastMessageTime: lastMsg ? lastMsg.created_at : null,
						lastMessageSenderId: lastMsg ? lastMsg.sender_id : null
					})
				}
			}
		}
		catch (error)
		{
			console.error('Failed to delete message:', error)
		}
	}

	const handleTypingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setMessage(e.target.value)
		if (!socket || !selectedChat) 
			return
		socket.emit('typing', {
			conversationId: selectedChat,
			username: currentUser?.username
    	})
		if (typingTimeoutRef.current)
			clearTimeout(typingTimeoutRef.current)
		typingTimeoutRef.current = setTimeout(() => {
			socket.emit('stop_typing', {conversationId: selectedChat})
		}, 1500)
	}
	
	return (
		<motion.div className='flex h-screen pt-16 overflow-hidden bg-transparent'>
		<CallOverlay {...audioCall}/>
		{!tokenChecked ? (
			<div className="flex flex-1 justify-center items-center">
				<div className="w-8 h-8 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
			</div>
		) : (
			<>
			<div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-[#f1f7ed]/20 backdrop-blur-md flex-col`}>
				<div className='p-4 border-b border-[#f1f7ed]/20'>
					<div className="flex items-center justify-between gap-2">
						<div className='flex-1 flex items-center bg-white/5 border border-gray-700 rounded-lg px-3 py-2 relative'>
							<input type="text" value={inputSearch} onChange={(e) => setInputSearch(e.target.value)} onFocus={() => setClickedInput(true)} onBlur={() => setClickedInput(false)}
								placeholder='Find people to chat...' className='w-full bg-transparent outline-none text-[#f1f7ed] placeholder:text-gray-500 px-1 md:text-base text-sm'/>
							<BiSearch size={20} className='text-gray-500'/>
							{(clickedInput && inputSearch) && (
								search.length > 0 ? (
									<div className="absolute top-full z-10 left-0 mt-2 w-full bg-[#030717] border border-gray-700 rounded-2xl shadow-lg text-white max-h-64 overflow-y-auto">
										<ul>
											{search.map((user, i) => (
												<div key={i} onMouseDown={() => handleNewChat('dm', user.username)} className="flex justify-center items-center hover:bg-white/10 px-2 py-3 gap-x-3 hover:rounded-2xl cursor-pointer">
													{!errorSearchAvatar[user.username] && user.avatar_url 
														? (
															<>
																<div className="relative">
																	<div className="ml-2 w-10 h-10 rounded-full overflow-hidden">
																		<img src={user.avatar_url} onError={() => handleSearchAvatarError(user.username)} className="w-full h-full object-cover rounded-full"/>
																	</div>
																	<div className={`w-3 h-3 ${user.is_online ? 'bg-green-500' : 'bg-gray-500'} border-2 border-[#030717] rounded-full absolute left-9 bottom-0`}></div>
																</div>
															</>
														) 
														: (
															<>
																<div className="relative">
																	<div className="ml-2 w-10 h-10 bg-linear-to-r from-orange-500 to-pink-400 rounded-full flex justify-center items-center">
																		<p className="text-center">{getAvatarText(user.username)}</p>
																	</div>
																	<div className={`w-3 h-3 ${user.is_online ? 'bg-green-500' : 'bg-gray-500'} border-2 border-[#030717] rounded-full absolute left-9 bottom-0`}></div>
																</div>
															</>
													)}
													<div className="w-full flex flex-col justify-center ml-2">
														<li className="md:text-base text-sm">{user.username}</li>
														<span className="text-[10px] md:text-[11px] font-light text-white/40">@{user.username}</span>
													</div>
												</div>
											))}
										</ul>
									</div>
								)
								: (
									<div className="absolute z-10 top-full left-0 mt-2 w-full bg-[#030717] border border-gray-700 rounded-2xl shadow-lg text-white">
										<div className="text-center flex items-center justify-center">
											<p className="p-2 md:text-base text-sm">No user found</p>
											<BiSad size={20} />
										</div>
									</div>
								)
							)}
						</div>
					</div>
				</div>
				<div className='flex-1 overflow-y-auto'>
				{loading ? (
					<>
						{Array.from({length: 7}).map((_, i) => <ConversationSkeleton key={i}/>)}
					</>
				) : conversations.length === 0 ? (
					<div className="text-center p-8 text-gray-400">
						<p className="text-sm md:text-lg">No conversations yet</p>
						<p className="text-xs md:text-sm mt-2">Start a new chat to begin messaging</p>
					</div>
				) : (
					conversations.map((conv) => (
						<div key={conv.id} onClick={() => handleChangingConversation(conv.id)}
							className={`p-4 cursor-pointer transition-all duration-300 border-b border-[#f1f7ed]/10 ${selectedChat === conv.id ? '' : 'hover:bg-white/5'} ${selectedChat === conv.id ? 'bg-white/10 border-l-4 border-l-orange-500' : ''}`}>
							<div className='flex items-center gap-3'>
								<div className='relative'>
									<div className='w-10 h-10 md:w-12 md:h-12 rounded-full bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center text-white font-bold text-lg shadow-lg'>
										{!errorConvAvatars[conv.id] && conv.other_avatar ? <img src={conv.other_avatar} onError={() => handleConvAvatarError(conv.id)} className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover"/> : getAvatarText(conv.other_username)}
									</div>
									<div className={`w-3 h-3 ${conv.other_is_online ? 'bg-green-500' : 'bg-gray-500'} border-2 rounded-full absolute md:top-9 md:right-0 right-0 top-8`}></div>
								</div>
								<div className='flex-1 min-w-0'>
									<div className='flex justify-between items-center mb-1'>
										<h3 className='text-[#f1f7ed] text-sm md:text-base font-semibold truncate'>
											{conv.other_is_deleted ? 'Deleted Account' : conv.other_username}
										</h3>
										<span className='md:text-xs text-[10px] text-gray-500'>
											{conv.last_message_time ? formatDate(conv.last_message_time) : ''}
										</span>
									</div>
									<p className='text-xs md:text-sm text-gray-400 truncate'>
										{conv.last_message ? (conv.last_message_is_you ? `You: ${conv.last_message}` : `${conv.other_is_deleted ? 'Deleted Account' : conv.other_username}: ${conv.last_message}`) : 'No messages yet'}
									</p>
								</div>
							</div>
						</div>
					))
				)}
				</div>
			</div>
			<div className={`${selectedChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col ${showImageMessage ? 'overflow-hidden' : ''}`}>
				{selectedChat 
				? (
				<>
					<div className='p-[17px] border-b border-[#f1f7ed]/20 backdrop-blur-md flex items-center justify-between relative z-10'>
						<div className='flex items-center gap-3'>
							<button onClick={handleCloseChat} className='md:hidden p-2 hover:bg-white/5 rounded-lg transition-colors duration-300'>
								<BiArrowBack size={20} className='text-gray-400 cursor-pointer' />
							</button>
							<div className='relative'>
								{!errorConvoAvatar && convoAvatarUrl  ? (
									<div className="w-9 h-9 md:w-10 md:h-10 rounded-full">
										<img src={convoAvatarUrl } onError={handleConvoAvatarError} alt="" className="w-full h-full object-cover rounded-full" />
									</div>
								) : (
									<div className='w-9 h-9 md:w-10 md:h-10 rounded-full bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center text-white font-bold shadow-lg'>
										{getAvatarText(convoTitle)}
									</div>
								)}
								<div className={`w-3 h-3 ${isOtherOnline ? 'bg-green-500' : 'bg-gray-500'} border-2 rounded-full absolute md:top-8 md:right-0.5 right-0.5 top-7`}></div>
							</div>
							<div>
								<h2 className='text-[#f1f7ed] font-semibold md:text-base text-sm'>
									{convoTitle}
								</h2>
								<p className='md:text-xs text-[10px] text-gray-400'>{isOtherTyping ? 'Typing...' : isOtherDeleted ? 'Account deleted' : isOtherOnline ? 'Online' : 'Offline'}</p>
							</div>
						</div>
						{!isOtherDeleted && (
							<button onClick={() => audioCall.startCall(selectedChat, convoTitle || '', convoAvatarUrl)} disabled={!!audioCall.call} aria-label="Start audio call" className="ml-auto p-2 cursor-pointer hover:bg-white/5 rounded-lg disabled:opacity-50">
								<BiPhone size={22} className="text-gray-400"/>
							</button>
						)}
						<div className="relative">
							<button className='p-2 cursor-pointer hover:bg-white/5 rounded-lg transition-colors duration-300' onClick={() => { setDropDown(!dropdown); setDeleteConfirm(false) }}>
								<BiDotsVerticalRounded size={24} className='text-gray-400' />
							</button>
							{dropdown && (
								<div className="absolute top-full p-2 right-0 mt-2 w-48 bg-neutral-900 backdrop-blur-md rounded-xl shadow-xl overflow-hidden z-50">
									<div onClick={handleCloseChat} className='cursor-pointer rounded-xl flex items-center justify-between text-[13px] md:text-sm text-neutral-200 hover:bg-white/10 hover:text-white transition-colors p-2'>
										<span>Close chat</span>
										<BiMessageAltX className="text-[18px] md:text-[20px]" />
									</div>
									{!deleteConfirm ? (
										<div onClick={() => setDeleteConfirm(true)} className='cursor-pointer rounded-xl flex items-center justify-between text-[13px] md:text-sm text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors p-2 mt-1'>
											<span>Delete chat</span>
											<BiSolidTrash className="text-[18px] md:text-[20px]" />
										</div>
									) : (
										<div className="mt-1 p-2 rounded-xl bg-red-500/10 border border-red-500/20">
											<p className="text-xs text-red-300 mb-2">Are you sure?</p>
											<div className="flex gap-2">
												<button onClick={handleDeleteConversation} className="flex-1 cursor-pointer text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg py-1 transition-colors">
													Delete
												</button>
												<button onClick={() => setDeleteConfirm(false)} className="flex-1 cursor-pointer text-xs bg-white/10 hover:bg-white/20 text-neutral-200 rounded-lg py-1 transition-colors">
													Cancel
												</button>
											</div>
										</div>
									)}
								</div>
							)}
						</div>
					</div>
					{messagesLoading ? (
						<MessagesSkeleton/>
					) : (
						<div className='flex-1 overflow-y-auto overflow-x-visible p-4 space-y-3 backdrop-blur-xl'>
							{messages.length === 0 
							? (
								<div className="flex items-center justify-center h-full">
									<div className="text-center text-gray-400">
										<p className="text-lg">No messages yet</p>
										<p className="text-sm mt-2">Send a message to start the conversation</p>
									</div>
								</div>
							) 
							: (
								<>
									{messages.map((msg) => {
										const isMine = currentUser && msg.username === currentUser.username
										const isImage = msg.message_type === 'image'
										return (
											<div key={msg.id} onMouseLeave={() => setClickedMessageOptions(null)} className={`flex items-end gap-1.5 ${isMine ? 'justify-end' : 'justify-start'} animate-fadeIn group`}>
												{!isMine && (
													<div className="w-7 h-7 shrink-0 bg-linear-to-r from-orange-500 to-pink-400 rounded-full overflow-hidden">
														{msg.avatar_url
															? 
															<img src={msg.avatar_url} alt="" className="rounded-full w-full h-full object-cover"/>
															: 
															<div className="text-[#f1f7ed] w-full h-full flex justify-center items-center">
																<span className="text-xs">{getAvatarText(msg.username)}</span>
															</div>
														}
													</div>
												)}
												{isMine && (
													<div onClick={() => setClickedMessageOptions(prev => prev === msg.id ? null : msg.id)} className="self-center relative text-white/50 md:opacity-0 md:group-hover:opacity-100 opacity-100 transition-opacity cursor-pointer shrink-0">
														<BiDotsVerticalRounded className="md:text-[20px] text-[15px]"/>
														{clickedMessageOptions === msg.id && (
															<div className="absolute bottom-full mb-1 left-0 md:right-0 md:left-auto min-w-[120px] max-w-[70vw] w-fit bg-neutral-900 backdrop-blur-md rounded-xl shadow-xl z-50 p-1">
																<div onClick={() => handleDeleteMessage(msg)} className="flex items-center gap-2 justify-between px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl cursor-pointer">
																	<span className="text-[10px] md:text-xs whitespace-nowrap">Delete for everyone</span>
																	<BiTrash className="md:text-[16px] text-[12px]"/>
																</div>
															</div>
														)}
													</div>
												)}
												{!isImage ? (
													<div className={`max-w-[200px] sm:max-w-xs md:max-w-md ${isMine ? 'bg-linear-to-r from-orange-500 to-pink-400' : 'bg-white/10 backdrop-blur-md border border-white/5'} rounded-t-2xl ${isMine ? 'rounded-bl-2xl' : 'rounded-br-2xl'} px-3 md:px-4 py-2 shadow-lg`}>
														{!isMine && (
															<p className='text-[10px] md:text-xs text-white/50 mb-1 font-medium'>
																{msg.is_deleted ? 'Deleted Account' : msg.username}
															</p>
														)}
														<p className='text-[#f1f7ed] wrap-break-word text-sm md:text-base'>{msg.content}</p>
														<p className='text-[10px] md:text-xs text-white/50 mt-1 text-right opacity-75'>{formatDate(msg.created_at)}</p>
													</div>
												) : (
													<div className="flex flex-col gap-1">
														<img src={msg.content} onLoad={() => messagesEndRef.current?.scrollIntoView({behavior: 'smooth'})} alt="" className="max-w-[160px] sm:max-w-[200px] md:max-w-sm rounded-xl cursor-pointer shadow-lg" onClick={() => setShowImageMessage(msg.content)}/>
														<p className={`text-[10px] md:text-xs text-white/50 opacity-75 ${isMine ? 'text-right' : 'text-left'}`}>
															{formatDate(msg.created_at)}
														</p>
													</div>
												)}
												{!isMine && (
													<div onClick={() => setClickedMessageOptions(prev => prev === msg.id ? null : msg.id)} className="self-center relative text-white/50 md:opacity-0 md:group-hover:opacity-100 opacity-100 transition-opacity cursor-pointer shrink-0">
														<BiDotsVerticalRounded className="md:text-[20px] text-[15px]"/>
														{clickedMessageOptions === msg.id && (
															<div className="absolute bottom-full mb-1 right-0 md:left-0 md:right-auto min-w-[120px] max-w-[70vw] bg-neutral-900 backdrop-blur-md rounded-xl shadow-xl overflow-hidden z-50 p-1">
																<div onClick={() => handleDeleteMessage(msg)} className="flex items-center gap-2 justify-between px-3 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl cursor-pointer">
																	<span className="text-[10px] md:text-xs whitespace-nowrap">Delete for me</span>
																	<BiTrash className="md:text-[16px] text-[12px]"/>
																</div>
															</div>
														)}
													</div>
												)}
												{isMine && (
													<div className="w-7 h-7 shrink-0 bg-linear-to-r from-orange-500 to-pink-400 rounded-full overflow-hidden">
														{msg.avatar_url
															? 
															<img src={msg.avatar_url} alt="" className="rounded-full w-full h-full object-cover"/>
															: 
															<div className="text-[#f1f7ed] w-full h-full flex justify-center items-center">
																<span className="text-xs">{getAvatarText(msg.username)}</span>
															</div>
														}
													</div>
												)}
											</div>
										)
									})}
								</>
							)}
							{isOtherTyping && (
								<div className="flex items-end gap-1.5 px-4 pb-1 ml-4">
									<div className="bg-white/10 backdrop-blur-md border border-white/5 rounded-t-2xl rounded-br-2xl px-3 py-2">
										<div className="flex gap-1 items-center h-4">
											<span className="w-1 h-1 md:w-2 md:h-2 bg-gray-400 rounded-full animate-[blink_1.4s_ease-in-out_infinite]" />
											<span className="w-1 h-1 md:w-2 md:h-2 bg-gray-400 rounded-full animate-[blink_1.4s_ease-in-out_infinite_0.2s]" />
											<span className="w-1 h-1 md:w-2 md:h-2 bg-gray-400 rounded-full animate-[blink_1.4s_ease-in-out_infinite_0.4s]" />
										</div>
									</div>
								</div>
							)}
							<div ref={messagesEndRef}/>
						</div>
					)}
					{showImageMessage && (
						<div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowImageMessage(null)}>
							<div className="relative flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
								<img src={showImageMessage} alt="" className="max-w-[90vw] max-h-[90vh] w-auto h-auto object-contain rounded-lg shadow-2xl"/>
								<button onClick={() => setShowImageMessage(null)} className="cursor-pointer absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors z-10">
									<BiX size={20}/>
								</button>
							</div>
						</div>
					)}
					<div className='p-3 md:p-4 border-t border-[#f1f7ed]/20 backdrop-blur-md'>
						{!isOtherDeleted ? (
							<div className='flex items-center gap-2 md:gap-3 bg-white/5 border border-gray-700 rounded-xl px-3 md:px-4 py-2 md:py-3 focus-within:border-orange-500/50 transition-colors'>
								<input ref={fileInputRef} type="file" accept="image/jpeg,image/png" className="hidden"
									onChange={(e) => {
										if (e.target.files?.[0])
											sendImage(e.target.files[0])
									}}/>
								<button onClick={() => fileInputRef.current?.click()} disabled={imageUploading} className={`p-1 rounded-lg transition-colors duration-300 ${imageUploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10 cursor-pointer'}`}>
									{imageUploading ? (
										<div className="w-5 h-5 border-2 border-gray-400 border-t-orange-500 rounded-full animate-spin"/>
									) : (
										<Tooltip content="Send a photo" placement="top" classNames={{base: "before:bg-zinc-800", content: "py-2 px-3 shadow-xl text-white bg-zinc-800 rounded-lg border border-zinc-700 text-xs font-medium"}}>
											<BiImage size={22} className='text-gray-400'/>
										</Tooltip>
									)}
								</button>
								<input type="text" value={message} onChange={handleTypingChange} placeholder='Type a message...' className='flex-1 bg-transparent outline-none text-[#f1f7ed] placeholder:text-gray-500 text-sm md:text-base'
									onKeyDown={(e) => {
										if (e.key === 'Enter' && !e.shiftKey)
										{
											e.preventDefault()
											sendMessage()
										}
								}}/>
								<button onClick={sendMessage} disabled={!message.trim() || imageUploading || isSendingMessageText} className={`cursor-pointer p-2 rounded-lg transition-all duration-300 ${message.trim() ? 'bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 shadow-lg hover:shadow-orange-500/50' : 'bg-gray-600 cursor-not-allowed opacity-50'}`}>
									{imageUploading ? <div className="w-5 h-5 border-2 border-gray-400 border-t-orange-500 rounded-full animate-spin"/> : <BiSend size={18} className='text-white md:w-5 md:h-5' />}
								</button>
							</div>
						) : (
							<div className="flex items-center justify-center text-[#f1f7ed] gap-2">
								<BiErrorAlt size={18}/>
								<p>You cannot send messages to this user.</p>
							</div>
						)}
					</div>
				</>
				) 
				: 
				(
					<div className='flex-1 flex items-center justify-center backdrop-blur-xl'>
						<div className='text-center'>
							<div className='w-24 h-24 mx-auto rounded-full bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center mb-6 shadow-2xl shadow-orange-500/30'>
								<BiSearch size={48} className='text-white' />
							</div>
							<h3 className='text-2xl text-[#f1f7ed] font-bold mb-2'>Select a conversation</h3>
							<p className='text-gray-400'>Choose a chat from the sidebar to start messaging!</p>
						</div>
					</div>
				)}
			</div>
			</>
		)}
		</motion.div>
	)
}

export default Page