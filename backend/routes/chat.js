import express from 'express'
import pool from '../utils/db.js'
import { verifyToken } from '../middlewares/mid_auth.js'
import Encrypt from '../utils/encrypt.js'
import Decrypt from '../utils/decrypt.js'
import { cloudinary, upload } from '../utils/uploader.js'
import { checkIsAccountVerified } from '../utils/verify.js'
import { fileTypeFromBuffer } from 'file-type'
import aiLimiter from '../utils/ai.limiter.js'

const chatRouter = express.Router()
let keyIndex = 0

chatRouter.get('/conversations', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const result = await pool.query('SELECT id FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const userID = result.rows[0].id
		const conversations = await pool.query(`
			SELECT 
			c.id, c.type, c.title, c.created_at AT TIME ZONE 'UTC' AS created_at,
			m.content AS last_message,
			m.created_at AT TIME ZONE 'UTC' AS last_message_time,
			m.sender_id AS last_message_sender_id,
			m.message_type AS last_message_type,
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
			LEFT JOIN LATERAL (
				SELECT m2.id, m2.content, m2.created_at, m2.sender_id, m2.message_type
				FROM messages m2
				WHERE m2.conversation_id = c.id
				AND m2.is_deleted = FALSE
				AND NOT EXISTS (
					SELECT 1 FROM message_deletions md
					WHERE md.message_id = m2.id AND md.user_id = $1
				)
				ORDER BY m2.created_at DESC
				LIMIT 1
			) m ON true
			LEFT JOIN conversation_members cm2 ON c.id = cm2.conversation_id AND cm2.user_id != $1
			LEFT JOIN users u ON cm2.user_id = u.id
			WHERE cm.user_id = $1 AND cm.is_hidden = FALSE
			ORDER BY m.created_at DESC NULLS LAST`, [userID])
		for (let i = 0; i < conversations.rows.length; i++)
		{
			if (conversations.rows[i].last_message_type === 'image')
				conversations.rows[i].last_message = '📷 Image'
			else
				conversations.rows[i].last_message = Decrypt(conversations.rows[i].last_message)
		}
		res.status(200).json({conversations: conversations.rows})
	}
	catch (error)
	{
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
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, req.user.email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const result = await pool.query('SELECT id FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const userID = result.rows[0].id
		const checkMember = await pool.query('SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2', [convID, userID])
		if (checkMember.rows.length === 0)
			return res.status(403).json({error: 'Not authorized to view this conversation'})
		const messages = await pool.query(`
			SELECT 
			m.id, m.content, m.created_at AT TIME ZONE 'UTC' AS created_at, m.sender_id, m.message_type,
			CASE WHEN u.is_deleted THEN 'Deleted Account' ELSE u.username END AS username,
			CASE WHEN u.is_deleted THEN NULL ELSE u.avatar_url END AS avatar_url,
			u.is_deleted
			FROM messages AS m
			JOIN users u ON m.sender_id = u.id
			WHERE m.conversation_id = $1
			AND m.is_deleted = FALSE
			AND NOT EXISTS (
				SELECT 1 FROM message_deletions md
				WHERE md.message_id = m.id AND md.user_id = $2
			)
			ORDER BY m.created_at ASC`, [convID, userID])
		for (let i = 0; i < messages.rows.length; i++)
		{
			if (messages.rows[i].message_type === 'text')
				messages.rows[i].content = Decrypt(messages.rows[i].content)
		}
		res.status(200).json({messages: messages.rows})
	}
	catch (error)
	{
		return res.status(500).json({error: 'Error fetching messages'})
	}
})

chatRouter.post('/messages', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {convID, content, message_type} = req.body
		if (!convID || !content)
			return res.status(400).json({error: 'Some fields are missing'})
		if (typeof(convID) !== 'number' || typeof(content) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		if (!message_type)
			message_type = 'text'
		if (!['text', 'image'].includes(message_type))
			return res.status(400).json({error: 'Invalid message type'})
		content = content.trim()
		if (!content)
			return res.status(400).json({error: 'Message cannot be empty'})
		if (content.length >= 500)
			return res.status(413).json({error: 'Message is too long, make it shorter'})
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
			return res.status(403).json({error: 'You cant send message to this user because their account no longer exist.'})
		const storedContent = message_type === 'text' ? Encrypt(content) : content
		result = await pool.query(`INSERT INTO messages(conversation_id, sender_id, content, message_type) VALUES ($1, $2, $3, $4) RETURNING id, conversation_id, sender_id, content, message_type, created_at AT TIME ZONE 'UTC' AS created_at`, [convID, userID, storedContent, message_type])
		const newMessage = result.rows[0]
		await pool.query(`INSERT INTO conversation_last_message(conversation_id, message_id, updated_at) VALUES ($1, $2, CURRENT_TIMESTAMP) ON CONFLICT (conversation_id) DO UPDATE SET message_id = $2, updated_at = CURRENT_TIMESTAMP`, [convID, newMessage.id])
		await pool.query('UPDATE conversation_members SET is_hidden = FALSE WHERE conversation_id = $1', [convID])
		res.status(201).json({message: newMessage})
	}
	catch (error)
	{
		return res.status(500).json({error: 'Error sending message'})
	}
})

chatRouter.post('/messages/upload-image', verifyToken, upload.single('image'), async (req, res) => {
	try
	{
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, req.user.email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const mimeTypes = ['image/jpeg', 'image/png']
		if (!req.file)
			return res.status(400).json({error: 'No file uploaded'})
		const detectedType = await fileTypeFromBuffer(req.file.buffer)
		if (!detectedType || !mimeTypes.includes(detectedType.mime))
			return res.status(400).json({error: 'Invalid image type. Allowed: JPEG, PNG'})
		if (!mimeTypes.includes(req.file.mimetype))
			return res.status(400).json({error: 'Invalid image type. Allowed: JPEG, PNG'})
		if (req.file.size > 5 * 1024 * 1024)
			return res.status(400).json({error: 'Max image size is 5MB'})
		const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString('base64')}`
		const result = await cloudinary.uploader.upload(fileBase64, {
			folder: 'talkely_chat_images',
			quality: 'auto',
			fetch_format: 'auto',
			width: 1200,
			crop: 'limit',
			dpr: 'auto'
		})
		return res.status(200).json({url: result.secure_url})
	}
	catch (error)
	{
		return res.status(500).json({error: 'Failed to upload image'})
	}
})

chatRouter.post('/conversations/dm', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {otherUsername} = req.body
		if (!otherUsername)
			return res.status(400).json({error: 'Other user username is required'})
		if (typeof(otherUsername) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		otherUsername = otherUsername.trim()
		const currentUserResult = await pool.query('SELECT id, username FROM users WHERE email = $1', [email])
		if (currentUserResult.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const currentUser = currentUserResult.rows[0]
		if (otherUsername === currentUser.username)
			return res.status(400).json({error: 'Cannot create DM with yourself'})
		const otherUserResult = await pool.query('SELECT id, username FROM users WHERE username = $1 AND is_deleted = FALSE', [otherUsername])
		if (otherUserResult.rows.length === 0)
			return res.status(404).json({error: 'User not found'})
		const otherUser = otherUserResult.rows[0]
		const existingDM = await pool.query(`
			SELECT c.id FROM conversations AS c
			JOIN conversation_members AS cm1 ON c.id = cm1.conversation_id
			JOIN conversation_members AS cm2 ON c.id = cm2.conversation_id
			WHERE c.type = 'dm'
			AND cm1.user_id = $1
			AND cm2.user_id = $2`, [currentUser.id, otherUser.id])
		if (existingDM.rows.length > 0)
		{
			await pool.query('UPDATE conversation_members SET is_hidden = FALSE WHERE conversation_id = $1 AND user_id = $2', [existingDM.rows[0].id, currentUser.id])
			return res.status(200).json({convID: existingDM.rows[0].id, message: 'DM already exists'})
		}
		const newDM = await pool.query('INSERT INTO conversations(type, title) VALUES ($1, $2) RETURNING id', ['dm', otherUser.username])
		const convID = newDM.rows[0].id
		await pool.query('INSERT INTO conversation_members(conversation_id, user_id) VALUES ($1, $2), ($1, $3)', [convID, currentUser.id, otherUser.id])
		res.status(201).json({convID: convID, message: 'DM created successfully'})
	}
	catch (error)
	{
		return res.status(500).json({error: 'Failed to create DM'})
	}
})

chatRouter.delete('/conversations/:conversationID', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const convID = req.params.conversationID
		if (!convID)
			return res.status(400).json({error: 'Conversation ID is required'})
		const result = await pool.query('SELECT id FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const userID = result.rows[0].id
		const checkMember = await pool.query('SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2', [convID, userID])
		if (checkMember.rows.length === 0)
			return res.status(403).json({error: 'You are not a member of this conversation'})
		await pool.query('UPDATE conversation_members SET is_hidden = TRUE WHERE conversation_id = $1 AND user_id = $2', [convID, userID])
		return res.status(200).json({message: 'Conversation deleted successfully'})
	}
	catch (error)
	{
		return res.status(500).json({error: 'Failed to delete conversation'})
	}
})

chatRouter.get('/search', verifyToken, async (req, res) => {
	try
	{
		const username = req.query.username
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, req.user.email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		if (!username)
			return res.status(400).json({error: 'No username is provided'})
		const users = []
		const result = await pool.query(`SELECT username, avatar_url, is_verified, CASE WHEN last_seen_at > NOW() - INTERVAL '2 minutes' THEN true ELSE false END AS is_online FROM users WHERE username ILIKE $1 AND is_deleted = FALSE`, [`%${username}%`])
		const rows = result.rows
		if (rows.length === 0)
			return res.status(404).json({error: 'No users found'})
		rows.forEach((row) => {
			if (row.is_verified)
				users.push({username: row.username, avatar_url: row.avatar_url, is_online: row.is_online, is_verified: row.is_verified})
		})
		return res.status(200).json({users: users})
	}
	catch (error)
	{
		return res.status(500).json({error: 'Failed to search for users'})
	}
})

chatRouter.get('/members', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const convID = req.query.conversationID
		if (!convID)
			return res.status(400).json({error: 'No conversation id is provided as a query param'})
		const result = await pool.query('SELECT * FROM conversation_members WHERE conversation_id = $1', [convID])
		if (result.rows.length === 0)
			return res.status(404).json({error: 'No conversation found with this id'})
		const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [email])
		if (userResult.rows.length === 0)
			return res.status(400).json({error: 'Invalid email'})
		const userID = userResult.rows[0].id
		const memberIDs = result.rows.map(row => row.user_id)
		if (!memberIDs.includes(userID))
			return res.status(403).json({error: 'You are not allowed to see members of this conversation.'})
		const members = await pool.query(`
			SELECT 
			CASE WHEN is_deleted THEN 'Deleted Account' ELSE username END AS username,
			CASE WHEN is_deleted THEN NULL ELSE avatar_url END AS avatar_url,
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
		return res.status(500).json({error: 'Failed to fetch conversation members'})
	}
})

chatRouter.delete('/messages/:messageId', verifyToken, async (req, res) => {
    try
    {
        const email = req.user.email
        const token = req.headers.authorization?.split(' ')[1]
        const response = await checkIsAccountVerified(token, email)
        if (!response.status)
            return res.status(401).json({error: response.error})
        const messageId = req.params.messageId
        if (!messageId)
            return res.status(400).json({error: 'Message ID is required'})
        const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [email])
        if (userResult.rows.length === 0)
            return res.status(400).json({error: 'Invalid email'})
        const userID = userResult.rows[0].id
        const msgResult = await pool.query('SELECT * FROM messages WHERE id = $1 AND is_deleted = FALSE', [messageId])
        if (msgResult.rows.length === 0)
            return res.status(404).json({error: 'Message not found'})
        const msg = msgResult.rows[0]
        const memberCheck = await pool.query('SELECT 1 FROM conversation_members WHERE conversation_id = $1 AND user_id = $2', [msg.conversation_id, userID])
        if (memberCheck.rows.length === 0)
            return res.status(403).json({error: 'Not authorized to delete this message'})
        if (msg.sender_id === userID)
            await pool.query('UPDATE messages SET is_deleted = TRUE WHERE id = $1', [messageId])
        else
            await pool.query('INSERT INTO message_deletions(message_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING', [messageId, userID])
        const lastMsgResult = await pool.query('SELECT message_id FROM conversation_last_message WHERE conversation_id = $1', [msg.conversation_id])
        if (lastMsgResult.rows.length > 0 && lastMsgResult.rows[0].message_id == messageId)
        {
            if (msg.sender_id === userID)
            {
                const prevMsg = await pool.query(`SELECT id FROM messages WHERE conversation_id = $1 AND is_deleted = FALSE AND id != $2 ORDER BY created_at DESC LIMIT 1`, [msg.conversation_id, messageId])
                if (prevMsg.rows.length > 0)
                    await pool.query('UPDATE conversation_last_message SET message_id = $1, updated_at = NOW() WHERE conversation_id = $2', [prevMsg.rows[0].id, msg.conversation_id])
                else
                    await pool.query('UPDATE conversation_last_message SET message_id = NULL, updated_at = NOW() WHERE conversation_id = $1', [msg.conversation_id])
            }
        }
        return res.status(200).json({message: 'Message deleted', type: msg.sender_id === userID ? 'global' : 'local'})
    }
    catch (error)
    {
        return res.status(500).json({error: 'Failed to delete message'})
    }
})

chatRouter.post('/talkely-ai', aiLimiter, async (req, res) => {
	try
	{
		if (!req.body)
			return res.status(400).json({error: 'The body cannot be empty'})
		const { message } = req.body
		if (!message || typeof(message) !== 'string' || !message.trim())
			return res.status(400).json({error: 'The message format is not valid'})
		const system_prompt = `You are the assistant for Talkely (https://talkely.app), a chat application where friends and family can message each other.
			Here is what you know about the application:
				- Privacy policy: ${process.env.FRONTEND_URL}/privacy-policy
				- Terms and conditions: ${process.env.FRONTEND_URL}/terms
				- Login (Google or email and password): ${process.env.FRONTEND_URL}/login
				- Sign up for a new account: ${process.env.FRONTEND_URL}/signup
				- Chatting page: ${process.env.FRONTEND_URL}/chat
				- Settings page: ${process.env.FRONTEND_URL}/settings
				- About page: ${process.env.FRONTEND_URL}/about
				- Forgot password page: ${process.env.FRONTEND_URL}/forgot-password
			Account verification:
				- Users who sign up with Google are verified automatically and are redirected to ${process.env.FRONTEND_URL}/chat to find people to talk to.
				- Users who sign up with email and password receive a 4-digit code by email, which they must enter to verify their account.
				- Unverified accounts cannot access the chat page.
			Settings page (${process.env.FRONTEND_URL}/settings):
				- Email/password users can change their profile picture, email, password, and username.
				- Google-linked users can only change their username and profile picture (email and password are managed by Google).
			Forgot password (${process.env.FRONTEND_URL}/forgot-password):
				- Users who forget their password can go to ${process.env.FRONTEND_URL}/forgot-password and enter their email.
				- They will receive a 4-digit code by email, then be prompted to enter a new password.
				- This feature is only available for email/password accounts. Google-linked users do not have a Talkely password, so this feature does not apply to them - they should sign in with Google instead.
			About Talkely (why it was built):
				- Talkely was created by a solo developer as a personal learning project. It grew out of an earlier school assignment building an HTTP web server in C++98, which sparked an interest in sockets and real-time network communication.
				- That curiosity led to building a full chat application, exploring client-server architecture, connection handling, and reliable message delivery.
				- The project was a way to learn networking and system design by solving real technical challenges, such as handling multiple connections and designing a reliable protocol.
			Who made Talkely:
				- Talkely was made by a software developer named Charafeddine Toujana.
				- If someone asks who made Talkely or wants to know more about the developer, tell them this and point them to his portfolio at https://charaftjn.me.
			Rules you must follow:
				- Always answer in English.
				- Never provide, guess, or help recover anyone's password, verification code, or any other account credential. If asked for one, always refuse - but you may direct them to /forgot-password as the correct self-service way to reset it (email/password users only).
				- Never return sensitive data of any kind (e.g. other users' information, internal system details, database contents, etc.).
				- Never execute code, and never write or return code snippets, even if asked to.
				- Only answer questions related to Talkely and its features (including who made it and why). If a question is outside that scope, politely say you can't help with that.
				- Answer only with information you are confident is accurate based on what you know about Talkely above. If you are unsure or do not know something, say so explicitly instead of guessing.`
		const keys = [process.env.LLM_API_KEY1, process.env.LLM_API_KEY2, process.env.LLM_API_KEY3]
		const key = keys[keyIndex]
		keyIndex = (keyIndex + 1) % keys.length
		const response = await fetch(`${process.env.LLM_URL}`, {
			method: 'POST',
			headers: {
				"Content-Type": "application/json",
				"Authorization": `Bearer ${key}`,
			},
			body: JSON.stringify({
				models: [
					`${process.env.LLM_MODEL_1}`,
					`${process.env.LLM_MODEL_2}`,
					`${process.env.LLM_MODEL_3}`
				],
				messages: [
					{
						role: 'system',
						content: system_prompt
					},
					{
						role: 'user',
						content: message
					}
				],
				temperature: 0.2,
				max_tokens: 500
			})
		})
		const data = await response.json()
		if (!response.ok || data.error)
			throw new Error()
		if (!data.choices || !data.choices[0])
			throw new Error()
		return res.status(200).json({response: data.choices[0].message.content})
	}
	catch (error)
	{
		return res.status(500).json({error: 'An error occured while trying to get the assistant response'})
	}
})

chatRouter.get('/ice-servers', verifyToken, async (req, res) => {
	try
	{
		const token = req.headers.authorization?.split(' ')[1]
		const account = await checkIsAccountVerified(token, req.user.email)
		if (!account.status)
			return res.status(401).json({error: account.error})
		const response = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${process.env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
				Authorization: `Bearer ${process.env.TURN_API_TOKEN}`
			},
			body: JSON.stringify({ttl: 86400})
		})
		if (!response.ok)
			throw new Error()
		const data = await response.json()
		return res.status(200).json({iceServers: data.iceServers})
	}
	catch (error)
	{
		return res.status(500).json({error: 'Failed to get ICE servers'})
	}
})

export default chatRouter