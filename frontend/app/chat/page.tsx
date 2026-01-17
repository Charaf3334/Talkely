'use client'

import { useState } from "react"
import { BiSearch, BiDotsVerticalRounded, BiSend, BiSmile, BiPaperclip, BiArrowBack } from "react-icons/bi"
import { motion } from "motion/react"

const Page = () => {
  const [selectedChat, setSelectedChat] = useState<number | null>(null)
  const [message, setMessage] = useState<string>("")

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
    { id: 6, conversation_id: 2, sender: "Zakaria Guellouch", content: "Drari, fen wslat webserv", time: "9:23 AM", isMine: false },
    { id: 7, conversation_id: 2, sender: "You", content: "9rbna nsaliw server abro", time: "10:32 AM", isMine: true },
    { id: 8, conversation_id: 2, sender: "Taoufiq Ibariken", content: "ah, w 7ta post rah sf tsalat", time: "11:02 AM", isMine: false },
    { id: 9, conversation_id: 2, sender: "You", content: "nadi akhay taoufiq nta li kayn", time: "11:03 AM", isMine: true },
    { id: 10, conversation_id: 2, sender: "Taoufiq Ibariken", content: "l3z", time: "11:28 AM", isMine: false },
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

  return (
    <motion.div className='flex h-screen pt-16 overflow-hidden'>

      {/* Sidebar - Conversations List */}
      <div className={`${selectedChat ? 'hidden md:flex' : 'flex'} w-full md:w-80 border-r border-[#f1f7ed]/20 backdrop-blur-md flex-col`}>
        <div className='p-4 border-b border-[#f1f7ed]/20'>
          <div className='flex items-center bg-white/5 border border-gray-700 rounded-lg px-3 py-2'>
            <BiSearch size={20} className='text-gray-500 mr-2'/>
            <input 
              type="text" 
              placeholder='Search conversations...'
              className='w-full bg-transparent outline-none text-[#f1f7ed] placeholder:text-gray-500'/>
          </div>
        </div>
        <div className='flex-1 overflow-y-auto'>
          {conversations.map((conv) => (
            <div 
              key={conv.id}
              onClick={() => setSelectedChat(conv.id)}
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
            <div className='p-[17px] border-b border-[#f1f7ed]/20 backdrop-blur-md flex items-center justify-between'>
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
              <button className='p-2 cursor-pointer hover:bg-white/5 rounded-lg transition-colors duration-300'>
                <BiDotsVerticalRounded size={24} className='text-gray-400'/>
              </button>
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
                <button className='cursor-pointer text-gray-400 hover:text-orange-500 transition-colors duration-300'>
                  <BiPaperclip size={20} className='md:w-6 md:h-6'/>
                </button>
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
    </motion.div>
  )
}

export default Page