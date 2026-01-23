'use client'

import { useState, useEffect } from "react"
import { BiSearch, BiDotsVerticalRounded, BiSend, BiMessageAltX, BiPaperclip, BiArrowBack, BiFolderPlus, BiInfoCircle, BiBlock, BiMinusCircle, BiTrash, BiExit, BiUserPlus  } from "react-icons/bi"
import { motion } from "motion/react"
import Tooltip from "../Tooltip"
import { useRouter } from "next/navigation"

const Page = () => {
  const [selectedChat, setSelectedChat] = useState<number | null>(null)
  const [message, setMessage] = useState<string>("")
  const [dropdown, setDropDown] = useState<boolean>(false)
  const router = useRouter()
  const [tokenChecked, setTokenChecked] = useState<boolean>(false)

  useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem('token')
      if (!token)
          router.replace('/login')
      else
      {
        try
        {
          const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/me`, 
            {headers: {Authorization: `Bearer ${token}`}})
          if (res.status !== 200)
            throw new Error()
		  let data = await res.json()
		  const result = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/is-account-verified`, {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({email: data.user.email})
		  })
		  data = await result.json()
		  if (res.status !== 200)
			throw new Error()
		  if (!data.is_verified)
			throw new Error()
		  setTokenChecked(true)
        }
        catch (error)
        {
          setTokenChecked(false)
          router.replace('/login')
        }
      }
    }
    checkToken()
  }, [router])

  const conversations = [
    { id: 1, name: "Charafeddine", lastMsg: "See you tomorrow!", time: "2m ago", unread: 2, avatar: "C", online: true , isGroup: false},
    { id: 2, name: "Webserv", lastMsg: "l3z", time: "1h ago", unread: 0, avatar: "W", online: false, isGroup: true }
  ]

  const messages = [
    { id: 1, conversation_id: 1, sender: "Charafeddine", content: "Hey! How are you doing?", time: "10:30 AM", isMine: false },
    { id: 2, conversation_id: 1, sender: "You", content: "I'm good! Just working on a new project", time: "10:32 AM", isMine: true },
    { id: 3, conversation_id: 1, sender: "Charafeddine", content: "That sounds exciting! What kind of project?", time: "10:33 AM", isMine: false },
    { id: 4, conversation_id: 1, sender: "You", content: "Building a chat application with Next.js", time: "10:35 AM", isMine: true },
    { id: 5, conversation_id: 1, sender: "Charafeddine", content: "See you tomorrow!", time: "10:40 AM", isMine: false },
    { id: 6, conversation_id: 2, sender: "ZGuellouch", content: "Drari, fen wslat webserv", time: "9:23 AM", isMine: false },
    { id: 7, conversation_id: 2, sender: "You", content: "9rbna nsaliw server abro", time: "10:32 AM", isMine: true },
    { id: 8, conversation_id: 2, sender: "TIbariken", content: "ah, w 7ta post rah sf tsalat", time: "11:02 AM", isMine: false },
    { id: 9, conversation_id: 2, sender: "You", content: "nadi akhay taoufiq nta li kayn", time: "11:03 AM", isMine: true },
    { id: 10, conversation_id: 2, sender: "TIbariken", content: "l3z", time: "11:28 AM", isMine: false },
  ]

  const getAvatarText = (conv_id: number) => {
    const conv = conversations.find(convo => convo.id === conv_id)
    if (!conv)
      return null
    let name = conv.name
    const arr = name.split(' ')
    name = (arr.length > 1 ? arr[0][0] + arr[1][0] : arr[0][0])
    return name
  }

  const getName = (conv_id: number) => {
    const conv = conversations.find(convo => convo.id === conv_id)
    if (!conv)
      return null
    return conv.name
  }

  const getStatus = (conv_id: number) => {
    const conv = conversations.find(convo => convo.id === conv_id)
    if (!conv)
      return null
    if (!conv.isGroup)
      return conv.online ? "Online" : "Offline"
    const names: string[] = ["You"]
    messages.forEach(msg => {
      if (msg.conversation_id === conv_id && !names.includes(msg.sender))
        names.push(msg.sender)
    })
    let result = ''
    for (let i = 0; i < names.length; i++)
      result += (i == names.length - 1 ? "and " + names[i] : names[i] + ", ")
    return result
  }
  
  const getIsGroup = (conv_id: number) => {
    const conv = conversations.find(convo => convo.id === conv_id)
    if (!conv)
      return null
    return conv.isGroup
  }

  const getIsOnline = (conv_id: number) => {
    const conv = conversations.find(convo => convo.id === conv_id)
    if (!conv)
      return null
    return conv.online
  }

  const handleCloseChat = () => {
    setSelectedChat(null)
    setDropDown(false)
  }

  const handleChangingConversation = (conv_id: number) => {
    setSelectedChat(conv_id)
    setDropDown(false)
  }

  return (
    <motion.div className='flex h-screen pt-16 overflow-hidden'>
      {!tokenChecked 
      ? (
        <div className="flex flex-1 justify-center items-center">
          <div className="w-8 h-8 border-4 border-gray-300 border-t-orange-500 rounded-full animate-spin"></div>
        </div>
      )
      : <>
      <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-[#f1f7ed]/20 backdrop-blur-md flex-col`}>
        <div className='p-4 border-b border-[#f1f7ed]/20'>
          <div className="flex items-center justify-between">
            <div className='w-full flex items-center bg-white/5 border border-gray-700 rounded-lg px-3 py-2'>
              <BiSearch size={20} className='text-gray-500 mr-2'/>
              <input 
                type="text" 
                placeholder='Find people...'
                className='bg-transparent outline-none text-[#f1f7ed] placeholder:text-gray-500'/>
            </div>
            <Tooltip text="Create new group">
              <button className="cursor-pointer text-gray-400 hover:text-orange-500 transition-colors duration-300">
                <BiFolderPlus size={20} className="ml-2 mt-1" />
              </button>
            </Tooltip>
          </div>
        </div>
        <div className='flex-1 overflow-y-auto'>
          {conversations.map((conv) => (
            <div 
              key={conv.id}
              onClick={() => handleChangingConversation(conv.id)}
              className={`p-4 cursor-pointer transition-all duration-300 border-b border-[#f1f7ed]/10 hover:bg-white/5 ${selectedChat === conv.id ? 'bg-white/10 border-l-4 border-l-orange-500' : ''}`}>
              <div className='flex items-center gap-3'>
                <div className='relative'>
                  <div className='w-12 h-12 rounded-full bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center text-white font-bold'>
                    {conv.avatar}
                  </div>
                  {conv.online && <div className='absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-900 rounded-full'></div>}
                </div>
                <div className='flex-1 min-w-0'>
                  <div className='flex justify-between items-center mb-1'>
                    <h3 className='text-[#f1f7ed] font-semibold truncate'>{conv.name}</h3>
                    <span className='text-xs text-gray-500'>{conv.time}</span>
                  </div>
                  <p className='text-sm text-gray-400 truncate'>{conv.lastMsg}</p>
                </div>
                {conv.unread > 0 && (
                  <div className='w-6 h-6 rounded-full bg-orange-500 flex items-center justify-center text-white text-xs font-bold'>
                    {conv.unread}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className={`${selectedChat ? 'flex' : 'hidden md:flex'} flex-1 flex-col `}>
        {selectedChat 
        ? (
          <>
            {/* Chat Header */}
            <div className='p-[17px] border-b border-[#f1f7ed]/20 backdrop-blur-md flex items-center justify-between relative z-10'>
              <div className='flex items-center gap-3'>
                <button 
                  onClick={() => setSelectedChat(null)}
                  className='md:hidden p-2 hover:bg-white/5 rounded-lg transition-colors duration-300'>
                  <BiArrowBack size={24} className='text-gray-400'/>
                </button>
                <div className='relative'>
                  <div className='w-10 h-10 rounded-full bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center text-white font-bold'>
                    {getAvatarText(selectedChat)}
                  </div>
                  {(!getIsGroup(selectedChat) && getIsOnline(selectedChat)) && <div className='absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-900 rounded-full'></div>}
                </div>
                <div>
                  <h2 className='text-[#f1f7ed] font-semibold'>{getName(selectedChat)}</h2>
                  <p className='text-xs text-gray-400'>{getStatus(selectedChat)}</p>
                </div>
              </div>
              <div className="relative">
                <button className='p-2 cursor-pointer hover:bg-white/5 rounded-lg transition-colors duration-300' onClick={() => setDropDown(!dropdown)}>
                  <BiDotsVerticalRounded size={24} className='text-gray-400'/>
                </button>
                {dropdown && (
                  <div className="absolute top-full right-0 mt-2 w-40 bg-neutral-900 backdrop-blur-md rounded-xl shadow-lg p-2 z-50">
                    <div className='cursor-pointer flex items-center text-sm text-neutral-200 hover:bg-white/10 hover:text-white rounded-lg'>
                      <div className='w-full p-2'>{(getIsGroup(selectedChat) ? "Group info" : "Contact info")}</div>
                      <BiInfoCircle size={24} className='hover:text-white mr-2'/>
                    </div>
                    {/* should also check if its an admin not a member */}
                    {getIsGroup(selectedChat) && (
                      <div className='cursor-pointer flex items-center text-sm text-neutral-200 hover:bg-white/10 hover:text-white rounded-lg'>
                        <div className='w-full p-2'>Add people</div>
                        <BiUserPlus size={24} className='hover:text-white mr-2'/>
                      </div>
                    )}
                    <div onClick={handleCloseChat} className='cursor-pointer flex items-center text-sm text-neutral-200 hover:bg-white/10 hover:text-white rounded-lg'>
                      <div className='w-full p-2'>Close chat</div>
                      <BiMessageAltX size={24} className='hover:text-white mr-2'/>
                    </div>
                    <div className="flex-1 h-px bg-gray-700 mt-2 mb-2"></div>
                    {!getIsGroup(selectedChat) 
                    ? (
                      <div className='cursor-pointer flex items-center text-sm text-neutral-200 hover:bg-[#ff3333]/30 hover:text-white rounded-lg'>
                        <div className='w-full p-2'>Block</div>
                        <BiBlock size={24} className='hover:text-white mr-2'/>
                      </div>
                    )
                    :
                      <div className='cursor-pointer flex items-center text-sm text-neutral-200 hover:bg-[#ff3333]/30 hover:text-white rounded-lg'>
                        <div className='w-full p-2'>Exit group</div>
                        <BiExit size={24} className='hover:text-white mr-2'/>
                      </div>
                    }
                    <div className='cursor-pointer flex items-center text-sm text-neutral-200 hover:bg-[#ff3333]/30 hover:text-white rounded-lg'>
                      <div className='w-full p-2'>Clear chat</div>
                      <BiMinusCircle size={24} className='hover:text-white mr-2'/>
                    </div>
                    <div className='cursor-pointer flex items-center text-sm text-neutral-200 hover:bg-[#ff3333]/30 hover:text-white rounded-lg'>
                      <div className='w-full p-2'>Delete chat</div>
                      <BiTrash size={24} className='hover:text-white mr-2'/>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className='flex-1 overflow-y-auto p-4 space-y-4 backdrop-blur-xl'>
            {messages.map((msg) => {
              if (msg.conversation_id === selectedChat) {
                return (
                  <div key={msg.id} className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[85%] md:max-w-md ${msg.isMine ? 'bg-linear-to-r from-orange-500 to-pink-400' : 'bg-white/10 backdrop-blur-md'} rounded-2xl px-4 py-2 shadow-lg`}>
                      {!msg.isMine && <p className='text-xs text-gray-300 mb-1'>{msg.sender}</p>}
                      <p className='text-[#f1f7ed] wrap-break-word'>{msg.content}</p>
                      <p className='text-xs text-gray-300 mt-1 text-right'>{msg.time}</p>
                    </div>
                  </div>
                );
              }
              return null; // if the condition fails, render nothing
            })}
            </div>

            {/* Message Input */}
            <div className='p-3 md:p-4 border-t border-[#f1f7ed]/20 backdrop-blur-md'>
              <div className='flex items-center gap-2 md:gap-3 bg-white/5 border border-gray-700 rounded-lg px-3 md:px-4 py-2 md:py-3'>
                <Tooltip text="Attachments">
                  <button className='cursor-pointer text-gray-400 hover:text-orange-500 transition-colors duration-300'>
                    <BiPaperclip size={20} className='md:w-6 md:h-6'/>
                  </button>
                </Tooltip>
                <input 
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder='Type a message...'
                  className='flex-1 bg-transparent outline-none text-[#f1f7ed] placeholder:text-gray-500 text-sm md:text-base'/>
                <button className='cursor-pointer p-2 rounded-lg bg-linear-to-r from-orange-500 to-pink-400 hover:from-pink-400 hover:to-orange-500 transition-all duration-300'>
                  <BiSend size={18} className='text-white md:w-5 md:h-5'/>
                </button>
              </div>
            </div>
          </>
        ) 
        : (
          <div className='flex-1 flex items-center justify-center backdrop-blur-xl'>
            <div className='text-center'>
              <div className='w-24 h-24 mx-auto rounded-full bg-linear-to-r from-orange-500 to-pink-400 flex items-center justify-center mb-4'>
                <BiSearch size={48} className='text-white'/>
              </div>
              <h3 className='text-2xl text-[#f1f7ed] font-bold mb-2'>Select a conversation</h3>
              <p className='text-gray-400'>Choose a chat from the sidebar to start messaging</p>
            </div>
          </div>
        )}
      </div>
      </>}
    </motion.div>
  )
}

export default Page