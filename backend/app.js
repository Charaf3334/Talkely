import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import authRouter from './routes/auth.js'
import chatRouter from './routes/chat.js'
import http from 'http'
import { Server } from 'socket.io'
import { isConversationMember } from './utils/verify.js'
import pool from './utils/db.js'
import cron from 'node-cron'
import registerCallHandlers from './utils/calls.js'

dotenv.config()

const app = express()
const server = http.createServer(app)
const connectedUsers = new Map()
const typingTimers = new Map()
const PORT = process.env.PORT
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
app.set('trust proxy', 1)

socketServer.use((socket, next) => {
	try
	{
		const token = socket.handshake.auth?.token
		if (!token || typeof(token) !== 'string')
			return next(new Error('Authentication required'))
		const decoded = jwt.verify(token, process.env.JWT_SECRET)
		if (!decoded?.email)
			return next(new Error('Invalid token payload'))
		socket.userID = decoded.email
		next()
	}
	catch (error)
	{
		next(new Error('Invalid or expired token'))
	}
})

socketServer.on('connection', (socket) => {
	registerCallHandlers(socketServer, socket)
	connectedUsers.set(socket.userID, socket.id)
	console.log(`User connected: ${socket.id} (${socket.userID})`)
	socket.on('join_conversation', async (conversationID) => {
		const allowed = await isConversationMember(socket.userID, conversationID)
		if (!allowed)
			return socket.emit('error', {message: 'Not authorized to join this conversation'})
		socket.join(`conversation_${conversationID}`)
	})
	socket.on('leave_conversation', (conversationID) => {
		socket.leave(`conversation_${conversationID}`)
	})
	socket.on('send_message', async (data) => {
		const allowed = await isConversationMember(socket.userID, data?.conversationId)
		if (!allowed)
			return socket.emit('error', {message: 'Not authorized to send messages in this conversation'})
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
	socket.on('delete_message', async (data) => {
		const allowed = await isConversationMember(socket.userID, data?.conversationId)
		if (!allowed)
			return socket.emit('error', {message: 'Not authorized to delete messages in this conversation'})
		socket.to(`conversation_${data.conversationId}`).emit('delete_message', {
			messageId: data.messageId,
			conversationId: data.conversationId,
			lastMessage: data.lastMessage,
			lastMessageTime: data.lastMessageTime,
			lastMessageSenderId: data.lastMessageSenderId
		})
	})
	socket.on('typing', async (data) => {
		const allowed = await isConversationMember(socket.userID, data?.conversationId)
		if (!allowed) 
			return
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
		const key = `${socket.id}_${data?.conversationId}`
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
		connectedUsers.delete(socket.userID)
		console.log(`User disconnected: ${socket.id} (${socket.userID})`)
	})
})

cron.schedule('0 */6 * * *', async () => {
	try
	{
		await pool.query('SELECT 1')
		console.log(`[keep-alive] ping ok @ ${new Date().toISOString()}`)
	}
	catch (error)
	{
		console.error('[keep-alive] ping failed:', error.message)
	}
})

app.use('/auth', authRouter)
app.use('/chat', chatRouter)

server.listen(PORT, () => {console.log(`Server is listening on ${process.env.BACKEND_URL}`)})