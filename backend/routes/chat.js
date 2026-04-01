import express from 'express'
import pool from '../utils/db.js'
import { verifyToken } from '../middlewares/mid_auth.js'
import Encrypt from '../utils/encrypt.js'
import Decrypt from '../utils/decrypt.js'

const chatRouter = express.Router()

chatRouter.get('/conversations', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		const result = await pool.query('SELECT id FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const userID = result.rows[0].id
		const conversations = await pool.query(`
			SELECT 
			c.id, c.type, c.title, c.created_at,
			m.content as last_message, m.created_at as last_message_time,
			m.sender_id as last_message_sender_id,
			CASE WHEN u.is_deleted THEN 'Deleted Account' ELSE u.username END AS other_username,
			CASE WHEN u.is_deleted THEN NULL ELSE u.avatar_url END AS other_avatar,
			u.is_deleted AS other_is_deleted,
			CASE 
				WHEN u.is_deleted THEN false
				WHEN u.last_seen_at > NOW() - INTERVAL '2 minutes' THEN true
				ELSE false
			END AS other_is_online
			FROM conversations c
			JOIN conversation_members cm ON c.id = cm.conversation_id
			LEFT JOIN conversation_last_message clm ON c.id = clm.conversation_id
			LEFT JOIN messages m ON clm.message_id = m.id
			LEFT JOIN conversation_members cm2 ON c.id = cm2.conversation_id AND cm2.user_id != $1
			LEFT JOIN users u ON cm2.user_id = u.id
			WHERE cm.user_id = $1
			ORDER BY m.created_at DESC NULLS LAST`, [userID])
		for (let i = 0; i < conversations.rows.length; i++)
			conversations.rows[i].last_message = Decrypt(conversations.rows[i].last_message)
		res.status(200).json({conversations: conversations.rows})
	}
	catch (error)
	{
		console.error("Error: fetching conversations")
		return res.status(500).json({error: 'Error fetching conversations'})
	}
})

chatRouter.get('/conversations/:conversationID/messages', verifyToken, async (req, res) => {
	try
	{
		const convID = req.params.conversationID
		const email = req.user.email
		if (!convID)
			return res.status(400).json({error: 'Conversation ID is required'})
		const result = await pool.query('SELECT id FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const userID = result.rows[0].id
		const checkMember = await pool.query('SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2', [convID, userID])
		if (checkMember.rows.length === 0)
			return res.status(403).json({error: 'Not authorized to view this conversation'})
		const messages = await pool.query(`
			SELECT 
			m.id, m.content, m.created_at, m.sender_id,
			CASE WHEN u.is_deleted THEN 'Deleted Account' ELSE u.username END AS username,
			CASE WHEN u.is_deleted THEN NULL ELSE u.avatar_url END AS avatar_url,
			u.is_deleted
			FROM messages m
			JOIN users u ON m.sender_id = u.id
			WHERE m.conversation_id = $1
			ORDER BY m.created_at ASC`, [convID])
		for (let i = 0; i < messages.rows.length; i++)
			messages.rows[i].content = Decrypt(messages.rows[i].content)
		res.status(200).json({messages: messages.rows})
	}
	catch (error)
	{
		console.error("Error: fetching messages")
		return res.status(500).json({error: 'Error fetching messages'})
	}
})

chatRouter.post('/messages', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {convID, content} = req.body
		if (!convID || !content)
			return res.status(400).json({error: 'Some fields are missing'})
		if (typeof(convID) !== 'number' || typeof(content) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		content = content.trim()
		if (!content)
			return res.status(400).json({error: 'Message cannot be empty'})
		let result = await pool.query('SELECT id FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const userID = result.rows[0].id
		const checkMember = await pool.query('SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2', [convID, userID])
		if (checkMember.rows.length === 0)
			return res.status(403).json({error: 'Not authorized to send messages in this conversation'})
		const otherUser = await pool.query('SELECT user_id FROM conversation_members WHERE conversation_id = $1 AND user_id != $2', [convID, userID])
		const otherUserId = otherUser.rows[0].user_id
		const is_deleted = await pool.query('SELECT is_deleted FROM users WHERE id = $1', [otherUserId])
		if (is_deleted.rows[0].is_deleted)
			return res.status(403).json({error: 'You cant send message to this user because his account no longer exist.'})
		content = Encrypt(content)
		result = await pool.query('INSERT INTO messages(conversation_id, sender_id, content) VALUES ($1, $2, $3) RETURNING *', [convID, userID, content])
		const newMessage = result.rows[0]
		await pool.query(`
			INSERT INTO conversation_last_message(conversation_id, message_id, updated_at)
			VALUES ($1, $2, CURRENT_TIMESTAMP)
			ON CONFLICT (conversation_id)
			DO UPDATE SET message_id = $2, updated_at = CURRENT_TIMESTAMP`, [convID, newMessage.id])
		res.status(201).json({message: newMessage})
	}
	catch (error)
	{
		console.error("Error: sending message")
		return res.status(500).json({error: 'Error sending message'})
	}
})

chatRouter.post('/conversations/dm', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {otherUserEmail} = req.body
		if (!otherUserEmail)
			return res.status(400).json({error: 'Other user email is required'})
		if (typeof(otherUserEmail) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		otherUserEmail = otherUserEmail.trim()
		if (otherUserEmail === email)
			return res.status(400).json({error: 'Cannot create DM with yourself'})
		const result = await pool.query('SELECT id, email, username FROM users WHERE email = $1 OR email = $2', [email, otherUserEmail])
		if (result.rows.length !== 2)
			return res.status(404).json({error: 'One or both users not found'})
		const currentUser = result.rows.find(user => user.email === email)
		const otherUser = result.rows.find(user => user.email === otherUserEmail)
		const existingDM = await pool.query(`
			SELECT c.id FROM conversations c
			JOIN conversation_members cm1 ON c.id = cm1.conversation_id
			JOIN conversation_members cm2 ON c.id = cm2.conversation_id
			WHERE c.type = 'dm'
			AND cm1.user_id = $1
			AND cm2.user_id = $2`, [currentUser.id, otherUser.id])
		if (existingDM.rows.length > 0)
			return res.status(200).json({convID: existingDM.rows[0].id, message: 'DM already exists'})
		const newDM = await pool.query('INSERT INTO conversations(type, title) VALUES ($1, $2) RETURNING id', ['dm', otherUser.username])
		const convID = newDM.rows[0].id
		await pool.query('INSERT INTO conversation_members(conversation_id, user_id) VALUES ($1, $2), ($1, $3)', [convID, currentUser.id, otherUser.id])
		res.status(201).json({convID: convID, message: 'DM created successfully'})
	}
	catch (error)
	{
		console.error("Error: creating DM")
		return res.status(500).json({error: 'Failed to create DM'})
	}
})

chatRouter.get('/search', verifyToken, async (req, res) => {
	try
	{
		const username = req.query.username
		if (!username)
			return res.status(400).json({error: 'No username is provided'})
		const users = []
		const result = await pool.query(`SELECT username, avatar_url, email, is_verified, CASE WHEN last_seen_at > NOW() - INTERVAL '2 minutes' THEN true ELSE false END AS is_online FROM users WHERE username ILIKE $1 AND is_deleted = FALSE`, [`%${username}%`])
		const rows = result.rows
		if (rows.length === 0)
			return res.status(404).json({error: 'No users found'})
		rows.forEach((row) => {
			if (row.is_verified)
				users.push({username: row.username, avatar_url: row.avatar_url, email: row.email, is_online: row.is_online, is_verified: row.is_verified})
		})
		return res.status(200).json({users: users})
	}
	catch (error)
	{
		console.error("Error: searching users")
		return res.status(500).json({error: 'Failed to search for users'})
	}
})

chatRouter.get('/members', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		const convID = req.query.conversationID
		if (!convID)
			return res.status(400).json({error: 'No conversation id is provided'})
		const result = await pool.query('SELECT * FROM conversation_members WHERE conversation_id = $1', [convID])
		if (result.rows.length === 0)
			return res.status(404).json({error: 'No conversation found with this id'})
		let emails = []
		const checker = await pool.query('SELECT email FROM users WHERE id IN ($1, $2)', [result.rows[0].user_id, result.rows[1].user_id])
		checker.rows.forEach(row => emails.push(row.email))
		if (!emails.includes(email))
			return res.status(403).json({error: 'You are not allowed to see members of this conversation.'})
		const members = await pool.query(`
			SELECT 
			CASE WHEN is_deleted THEN 'Deleted Account' ELSE username END AS username,
			CASE WHEN is_deleted THEN NULL ELSE avatar_url END AS avatar_url,
			email,
			is_deleted,
			CASE 
				WHEN is_deleted THEN false
				WHEN last_seen_at > NOW() - INTERVAL '2 minutes' THEN true 
				ELSE false 
			END AS is_online 
			FROM users WHERE id = $1 OR id = $2`, [result.rows[0].user_id, result.rows[1].user_id])
		return res.status(200).json({members: members.rows})
	}
	catch (error)
	{
		console.error("Error: fetching conversation members")
		console.log(error)
		return res.status(500).json({error: 'Failed to fetch conversation members'})
	}
})

chatRouter.get('/decrypt', verifyToken, async (req, res) => {
	const message = req.query.message
	const decrypt = Decrypt(message)
	return res.status(200).json({message: decrypt})
})

export default chatRouter