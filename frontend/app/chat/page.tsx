'use client'

import React, { useState } from 'react'
import { BiSearch, BiPhone, BiVideo, BiDotsVerticalRounded, BiPaperclip, BiSmile, BiSend, BiCog, BiMessageSquareEdit, BiMessageSquareDetail, BiGroup, BiUser, BiBell } from 'react-icons/bi'

const Page = () => {
  const [selectedChat, setSelectedChat] = useState('jane')
  const [messageInput, setMessageInput] = useState('')

  interface Contact 
  {
    id: string
    name: string
    status: string
    avatar: string
    lastMessage: string
    time: string
    unread: number
    online: boolean
  }

  interface Message 
  {
    id: number
    sender: 'me' | 'them'
    text: string
    time: string
  }

  interface SharedFile 
  {
    name: string
    size: string
    icon: string
  }

  const contacts: Contact[] = [
    {
      id: 'jane',
      name: 'Jane Smith',
      status: 'Online',
      avatar: '👩‍💼',
      lastMessage: 'Sounds good, see you then!',
      time: '10:42 AM',
      unread: 0,
      online: true
    },
    {
      id: 'team',
      name: 'Project Team',
      status: 'Group',
      avatar: '👥',
      lastMessage: 'John: Let\'s review the new mockups.',
      time: '9:30 AM',
      unread: 2,
      online: false
    },
    {
      id: 'emily',
      name: 'Emily Carter',
      status: 'Away',
      avatar: '👩',
      lastMessage: 'Can you send over the report?',
      time: 'Yesterday',
      unread: 0,
      online: false
    }
  ]

  const messages: Record<string, Message[]> = {
    jane: [
      { id: 1, sender: 'them', text: 'Hey. I\'ve just finished the first draft of the presentation. Can you take a look when you have a moment?', time: '10:40 AM' },
      { id: 2, sender: 'me', text: 'Of course! Send it over. I\'ll review it right away.', time: '10:41 AM' },
      { id: 3, sender: 'them', text: 'Sounds good, see you then!', time: '10:42 AM' }
    ]
  }

  const sharedFiles: SharedFile[] = [
    { name: 'presentation_v1.pptx', size: '1.2 MB', icon: '📄' },
    { name: 'project_brief.pdf', size: '256 KB', icon: '📕' }
  ]

  const currentContact = contacts.find(c => c.id === selectedChat)
  const currentMessages = messages[selectedChat] || []

  return (
    <div className="flex h-screen pt-16 text-[#f1f7ed] backdrop-blur-md">
      <div className="w-20 backdrop-blur-md border-r border-white/5 flex flex-col items-center py-6 space-y-6">
        <div className="w-12 h-12 bg-linear-to-r from-orange-500 to-pink-400 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
          <BiMessageSquareDetail size={24} />
        </div>
        <div className="w-12 h-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/10 hover:border-orange-500/50 transition-all duration-300">
          <BiMessageSquareDetail size={20} />
        </div>
        <div className="w-12 h-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/10 hover:border-orange-500/50 transition-all duration-300">
          <BiGroup size={20} />
        </div>
        <div className="w-12 h-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl flex items-center justify-center cursor-pointer hover:bg-white/10 hover:border-orange-500/50 transition-all duration-300">
          <BiCog size={20} />
        </div>
      </div>
      <div className="w-80 backdrop-blur-md border-r border-white/5 flex flex-col">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold">Chats</h1>
            <div className="w-10 h-10 bg-linear-to-r from-orange-500 to-pink-400 rounded-xl flex items-center justify-center cursor-pointer hover:opacity-90 transition-opacity duration-300 shadow-lg shadow-orange-500/20">
              <BiMessageSquareEdit size={18} />
            </div>
          </div>
          <div className="relative">
            <BiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search contacts or messages"
              className="w-full bg-white/5 backdrop-blur-sm border border-white/10 text-[#f1f7ed] placeholder:text-gray-500 rounded-xl pl-11 pr-4 py-3 text-sm focus:outline-none focus:border-orange-500 focus:shadow-lg focus:shadow-orange-500/20 transition-all duration-300"
            />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {contacts.map(contact => (
            <div
              key={contact.id}
              onClick={() => setSelectedChat(contact.id)}
              className={`flex items-center px-6 py-4 cursor-pointer transition-all duration-300 ${selectedChat === contact.id ? 'bg-white/10 border-l-2 border-orange-500' : 'hover:bg-white/5'}`}>
              <div className="relative mr-3">
                <div className="w-12 h-12 rounded-full bg-linear-to-br from-blue-400 to-purple-400 flex items-center justify-center text-2xl shadow-lg">
                  {contact.avatar}
                </div>
                {contact.online && (
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0e011a]"></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-semibold truncate">{contact.name}</h3>
                  <span className="text-xs text-gray-400">{contact.time}</span>
                </div>
                <p className="text-sm text-gray-400 truncate">{contact.lastMessage}</p>
              </div>
              {contact.unread > 0 && (
                <div className="ml-2 w-6 h-6 bg-linear-to-r from-orange-500 to-pink-400 rounded-full flex items-center justify-center text-xs font-bold shadow-lg">
                  {contact.unread}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        <div className="backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <div className="relative mr-3">
              <div className="w-10 h-10 rounded-full bg-linear-to-br from-blue-400 to-purple-400 flex items-center justify-center text-xl shadow-lg">
                {currentContact?.avatar}
              </div>
              {currentContact?.online && (<div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-[#0e011a]"></div>)}
            </div>
            <div>
              <h2 className="font-semibold">{currentContact?.name}</h2>
              <p className="text-sm text-green-400">{currentContact?.status}</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <BiPhone className="cursor-pointer hover:text-orange-500 transition-colors duration-300" size={20} />
            <BiVideo className="cursor-pointer hover:text-orange-500 transition-colors duration-300" size={20} />
            <BiDotsVerticalRounded className="cursor-pointer hover:text-orange-500 transition-colors duration-300" size={20} />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="flex justify-center">
            <span className="bg-white/5 backdrop-blur-sm border border-white/10 px-4 py-1 rounded-full text-sm text-gray-400">Today</span>
          </div>
          {currentMessages.map(msg => (
            <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex items-end space-x-2 max-w-md ${msg.sender === 'me' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                {msg.sender === 'them' && (
                  <div className="w-8 h-8 rounded-full bg-linear-to-br from-blue-400 to-purple-400 flex items-center justify-center text-sm shrink-0 shadow-lg">
                    {currentContact?.avatar}
                  </div>
                )}
                <div>
                  <div className={`px-4 py-3 rounded-2xl shadow-lg ${
                    msg.sender === 'me' 
                      ? 'bg-linear-to-r from-orange-500 to-pink-400 text-white rounded-br-sm' 
                      : 'bg-white/5 backdrop-blur-sm border border-white/10 text-[#f1f7ed] rounded-bl-sm'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-xs text-gray-500 mt-1 block">{msg.time}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="backdrop-blur-md border-t border-white/5 p-4">
          <div className="flex items-center space-x-3">
            <BiSmile className="text-gray-400 cursor-pointer hover:text-orange-500 transition-colors duration-300" size={22} />
            <BiPaperclip className="text-gray-400 cursor-pointer hover:text-orange-500 transition-colors duration-300" size={22} />
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-white/5 backdrop-blur-sm border border-white/10 text-[#f1f7ed] placeholder:text-gray-500 rounded-xl px-4 py-3 focus:outline-none focus:border-orange-500 focus:shadow-lg focus:shadow-orange-500/20 transition-all duration-300"/>
            <button className="bg-linear-to-r from-orange-500 to-pink-400 hover:opacity-90 p-3 rounded-xl transition-opacity duration-300 shadow-lg shadow-orange-500/20">
              <BiSend size={20} />
            </button>
          </div>
        </div>
      </div>
      <div className="w-80 backdrop-blur-md border-l border-white/5 overflow-y-auto">
        <div className="p-6">
          <div className="flex flex-col items-center mb-6">
            <div className="w-24 h-24 rounded-full bg-linear-to-br from-blue-400 to-purple-400 flex items-center justify-center text-4xl mb-3 shadow-lg">
              {currentContact?.avatar}
            </div>
            <h2 className="text-xl font-bold">{currentContact?.name}</h2>
            <p className="text-sm text-gray-400">Product Designer</p>
          </div>
          <div className="flex justify-center space-x-4 mb-8">
            <button className="flex flex-col items-center">
              <div className="w-12 h-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl flex items-center justify-center mb-1 hover:bg-white/10 hover:border-orange-500/50 transition-all duration-300">
                <BiUser size={20} />
              </div>
              <span className="text-xs">Profile</span>
            </button>
            <button className="flex flex-col items-center">
              <div className="w-12 h-12 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl flex items-center justify-center mb-1 hover:bg-white/10 hover:border-orange-500/50 transition-all duration-300">
                <BiBell size={20} />
              </div>
              <span className="text-xs">Mute</span>
            </button>
          </div>
          <div className="mb-6">
            <h3 className="font-semibold mb-3">Shared Files</h3>
            <div className="space-y-2">
              {sharedFiles.map((file, idx) => (
                <div key={idx} className="flex items-center p-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-white/10 hover:border-orange-500/50 cursor-pointer transition-all duration-300">
                  <div className="w-10 h-10 bg-linear-to-r from-orange-500 to-pink-400 bg-opacity-20 rounded-lg flex items-center justify-center text-xl mr-3">
                    {file.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate">{file.name}</p>
                    <p className="text-xs text-gray-400">{file.size}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-3">Shared Photos</h3>
            <div className="grid grid-cols-3 gap-2">
              <div className="aspect-square bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:border-orange-500/50 transition-all duration-300">
                <div className="w-full h-full bg-linear-to-br from-purple-400 to-pink-400"></div>
              </div>
              <div className="aspect-square bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:border-orange-500/50 transition-all duration-300">
                <div className="w-full h-full bg-linear-to-br from-blue-400 to-cyan-400"></div>
              </div>
              <div className="aspect-square bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg overflow-hidden hover:border-orange-500/50 transition-all duration-300">
                <div className="w-full h-full bg-linear-to-br from-orange-400 to-yellow-400"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;