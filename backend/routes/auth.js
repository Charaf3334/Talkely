import express from 'express'
import pool from '../utils/db.js'
import bcrypt from 'bcrypt'
import { sendEmailToVerify } from '../utils/mailer.js'
import { OAuth2Client } from 'google-auth-library'
import jwt from 'jsonwebtoken'
import { verifyToken } from '../middlewares/mid_auth.js'

const authRouter = express.Router()
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, `${process.env.HOSTNAME}:${process.env.PORT}/auth/google/callback`)
const jwtSecret = process.env.JWT_SECRET

authRouter.get('/google', (req, res) => {
    const url = googleClient.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/userinfo.profile',
            'https://www.googleapis.com/auth/userinfo.email'
        ]
    })
    return res.json({url})
})

authRouter.get('/google/callback', async (req, res) => {
    try
    {
        const {code} = req.query
        const {tokens} = await googleClient.getToken(code)
        googleClient.setCredentials(tokens)
        const ticket = await googleClient.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID
        })
        const payload = ticket.getPayload()
        const user = {
            id: payload.sub,
            email: payload.email,
            username: payload.name,
            picture: payload.picture
        }
        const token = jwt.sign(user, jwtSecret, {expiresIn: '1d'})
        
		// here add user to db
        
        res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${token}`)
    }
    catch (error)
    {
        console.error('Auth error:', error)
        res.redirect(`${process.env.FRONTEND_URL}/auth/error`)
    }
})

authRouter.post('/signup', async (req, res) => {
	if (!req.body)
		return res.status(400).json({error: 'No body is provided'})
	let {username, email, password} = req.body
	if (!username || !email || !password)
		return res.status(400).json({error: 'Some fields are missing'})
	username = username.trim()
	email = email.trim()
	password = password.trim()
	if (!username || !email || !password)
		return res.status(400).json({error: 'Fields cannot be empty'})
	let result = await pool.query('SELECT username FROM users WHERE username = $1', [username])
	if (result.rows.length)
		return res.status(403).json({error: 'This username is already taken'})
	if (!/^[A-Za-z0-9_]+$/.test(username))
		return res.status(403).json({error: 'Only letters, numbers, and _ are allowed in the username'})
	if (!(username.length >= 8 && username.length <= 32))
	{
		if (username.length < 8)
			return res.status(403).json({error: 'Username must be at least 8 characters long'})
		else if (username.length > 32)
			return res.status(403).json({error: 'Username cannot exceed 32 characters'})
	}
	result = await pool.query('SELECT email FROM users WHERE email = $1', [email])
	if (result.rows.length)
		return res.status(403).json({error: 'Another user is using this email'})
	if (!/^\S+@\S+\.\S+$/.test(email))
		return res.status(403).json({error: 'Please enter a valid email address'})
	if (!(password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)))
		return res.status(403).json({error: 'The password is not strong'})
	const hashed = await bcrypt.hash(password, 10)
	const token = jwt.sign({username: username, email: email}, jwtSecret, {expiresIn: '1d'})
	await pool.query('INSERT INTO users(username, email, password) VALUES ($1, $2, $3)', [username, email, hashed])
	await sendEmailToVerify(email, username)
	
	res.status(201).json({result: "User created!", token: token})
})

authRouter.get('/me', verifyToken, (req, res) => {
    return res.status(200).json({user: req.user})
})

export default authRouter