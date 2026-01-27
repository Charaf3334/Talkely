import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import jwt from 'jsonwebtoken' // ✅ ADDED: Import jwt
import authRouter from './routes/auth.js'
import chatRouter from './routes/chat.js'
import http from 'http'
import { Server } from 'socket.io'

dotenv.config()

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
	cors: {
		origin: process.env.FRONTEND_URL,
		methods: ['GET', 'POST'],
		credentials: true
	}
})

const connectedUsers = new Map()

io.on('connection', (socket) => {
	console.log(`User connected: ${socket.id}`)
	
	socket.on('authenticate', (token) => {
		try {
			const decoded = jwt.verify(token, process.env.JWT_SECRET)
			socket.userID = decoded.email
			connectedUsers.set(decoded.email, socket.id)
			console.log(`User authenticated: ${decoded.email}`)
			socket.emit('authenticated', { success: true })
		} catch (error) {
			console.error('Authentication error:', error)
			socket.emit('authenticated', { success: false, error: 'Invalid token' })
		}
	})
	
	socket.on('join_conversation', (conversationID) => {
		socket.join(`conversation_${conversationID}`)
		console.log(`User ${socket.userID} joined conversation ${conversationID}`)
	})
	
	socket.on('leave_conversation', (conversationID) => {
		socket.leave(`conversation_${conversationID}`)
		console.log(`User ${socket.userID} left conversation ${conversationID}`)
	})
	
	socket.on('send_message', (data) => {
		console.log('Broadcasting message:', data)
		io.to(`conversation_${data.conversationId}`).emit('new_message', {
			id: data.id,
			conversationId: data.conversationId,
			content: data.content,
			sender: data.sender,
			senderEmail: data.senderEmail,
			sender_id: data.sender_id,
			avatar_url: data.avatar_url,
			createdAt: data.createdAt,
		})
	})
	
	socket.on('typing', (data) => {
		socket.to(`conversation_${data.conversationId}`).emit('user_typing', {
			conversationId: data.conversationId,
			username: data.username
		})
	})
	
	socket.on('stop_typing', (data) => {
		socket.to(`conversation_${data.conversationId}`).emit('user_stop_typing', {
			conversationId: data.conversationId,
			username: data.username
		})
	})
	
	socket.on('disconnect', () => {
		if (socket.userID) {
			connectedUsers.delete(socket.userID)
			console.log('User disconnected:', socket.userID)
		}
	})
})	

app.use(cors())
app.use(express.json())

app.use('/auth', authRouter)
app.use('/chat', chatRouter)

const PORT = process.env.PORT || 5000
const HOSTNAME = process.env.HOSTNAME || 'localhost'

server.listen(PORT, () => {
	console.log(`Server is listening on ${HOSTNAME}:${PORT}`)
})