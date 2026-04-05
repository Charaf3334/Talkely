import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import authRouter from './routes/auth.js'
import chatRouter from './routes/chat.js'
import http from 'http'
import { Server } from 'socket.io'

dotenv.config()

const app = express()
const server = http.createServer(app)
const connectedUsers = new Map()
const typingTimers = new Map()
const PORT = process.env.PORT
const HOSTNAME = process.env.HOSTNAME
const socketServer = new Server(server, {
	cors: {
		origin: process.env.FRONTEND_URL,
		methods: ['GET', 'POST'],
		credentials: true
	}
})

app.use(cors({
	origin: process.env.FRONTEND_URL,
	credentials: true
}))
app.use(express.json())

socketServer.on('connection', (socket) => {
	console.log(`User connected: ${socket.id}`)
	socket.on('authenticate', (token) => {
		try 
		{
			const decoded = jwt.verify(token, process.env.JWT_SECRET)
			socket.userID = decoded.email
			connectedUsers.set(decoded.email, socket.id)
			socket.emit('authenticated', {success: true})
		} 
		catch (error) 
		{
			socket.emit('authenticated', {success: false, error: 'Invalid token'})
		}
	})
	socket.on('join_conversation', (conversationID) => {
		socket.join(`conversation_${conversationID}`)
	})
	socket.on('leave_conversation', (conversationID) => {
		socket.leave(`conversation_${conversationID}`)
	})
	socket.on('send_message', (data) => {
		socketServer.to(`conversation_${data.conversationId}`).emit('new_message', {
			id: data.id,
			conversationId: data.conversationId,
			content: data.content,
			sender: data.sender,
			sender_id: data.sender_id,
			avatar_url: data.avatar_url,
			createdAt: data.createdAt,
			message_type: data.message_type,
			senderSocketId: socket.id
		})
	})
	socket.on('delete_message', (data) => {
		socket.to(`conversation_${data.conversationId}`).emit('delete_message', {
			messageId: data.messageId,
			conversationId: data.conversationId,
			lastMessage: data.lastMessage,
			lastMessageTime: data.lastMessageTime,
			lastMessageSenderId: data.lastMessageSenderId
		})
	})
	socket.on('typing', (data) => {
		socket.to(`conversation_${data.conversationId}`).emit('typing', {
			conversationId: data.conversationId,
			username: data.username
		})
		const key = `${socket.id}_${data.conversationId}`
		if (typingTimers.has(key)) 
			clearTimeout(typingTimers.get(key))
		typingTimers.set(key, setTimeout(() => {
			socket.to(`conversation_${data.conversationId}`).emit('stop_typing', {
				conversationId: data.conversationId
			})
			typingTimers.delete(key)
		}, 3000))
	})
	socket.on('stop_typing', (data) => {
		const key = `${socket.id}_${data.conversationId}`
		if (typingTimers.has(key)) 
		{
			clearTimeout(typingTimers.get(key))
			typingTimers.delete(key)
		}
		socket.to(`conversation_${data.conversationId}`).emit('stop_typing', {
			conversationId: data.conversationId
		})
	})
	socket.on('disconnect', () => {
		for (const [key, timer] of typingTimers.entries())
		{
			if (key.startsWith(socket.id)) 
			{
				clearTimeout(timer)
				typingTimers.delete(key)
				const conversationId = key.split('_')[1]
				socket.to(`conversation_${conversationId}`).emit('stop_typing', {conversationId})
			}
		}
		if (socket.userID) 
		{
			connectedUsers.delete(socket.userID)
		}
	})
})	

app.use('/auth', authRouter)
app.use('/chat', chatRouter)

server.listen(PORT, () => {console.log(`Server is listening on ${HOSTNAME}:${PORT}`)})