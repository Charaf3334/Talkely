import express from 'express'
import pool from '../utils/db.js'
import bcrypt from 'bcrypt'
import { sendEmailToVerify } from '../utils/mailer.js'
import { OAuth2Client } from 'google-auth-library'
import jwt from 'jsonwebtoken'
import { verifyToken } from '../middlewares/mid_auth.js'
import crypto from 'crypto'
import Encrypt from '../utils/encrypt.js'
import Decrypt from '../utils/decrypt.js'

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
	if (!/^[A-Za-z0-9_]+$/.test(username))
		return res.status(403).json({error: 'Only letters, numbers, and _ are allowed in the username'})
	let result = await pool.query('SELECT username FROM users WHERE username = $1', [username])
	if (result.rows.length)
		return res.status(403).json({error: 'This username is already taken'})
	if (!(username.length >= 8 && username.length <= 32))
	{
		if (username.length < 8)
			return res.status(403).json({error: 'Username must be at least 8 characters long'})
		else if (username.length > 32)
			return res.status(403).json({error: 'Username cannot exceed 32 characters'})
	}
	if (!/^\S+@\S+\.\S+$/.test(email))
		return res.status(403).json({error: 'Please enter a valid email address'})
	result = await pool.query('SELECT email FROM users WHERE email = $1', [email])
	if (result.rows.length)
		return res.status(403).json({error: 'Another user is using this email'})
	if (!(password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)))
		return res.status(403).json({error: 'The password is not strong'})
	const hashed = await bcrypt.hash(password, 10)
	const token = jwt.sign({username: username, email: email}, jwtSecret, {expiresIn: '1d'})
	await pool.query('INSERT INTO users(username, email, password) VALUES ($1, $2, $3)', [username, email, hashed])
	const OTP = crypto.randomInt(1000, 10000).toString()
	const hashedOTP = await bcrypt.hash(OTP, 10) 
	const OTPExpires = new Date(Date.now() + 5 * 60 * 1000)
	await pool.query('UPDATE users SET otp = $1, otp_expires = $2 WHERE email = $3', [hashedOTP, OTPExpires, email])
	await sendEmailToVerify(email, username, OTP)
	res.status(201).json({result: "User created!", token: token})
})

authRouter.post('/verify-account', async (req, res) => {
	if (!req.body)
		return res.status(400).json({error: 'No body is provided'})
	let {email, otp} = req.body
	if (!email || !otp)
		return res.status(400).json({error: 'Some fields are missing'})
	email = email.trim()
	otp = otp.trim()
	if (!email || !otp)
		return res.status(400).json({error: 'Fields cannot be empty'})
	if (!/^\S+@\S+\.\S+$/.test(email))
		return res.status(403).json({error: 'Please enter a valid email address'})
	if (otp.length !== 4)
		return res.status(403).json({error: 'OTP code is invalid'})
	const result = await pool.query('SELECT otp, otp_expires FROM users WHERE email = $1', [email])
	if (result.rows.length === 0)
		return res.status(400).json({error: 'Invalid email or OTP'})
	if (new Date(result.rows[0].otp_expires) < new Date())
		return res.status(400).json({error: 'OTP expired'})
	const isValid = await bcrypt.compare(otp, result.rows[0].otp)
	if (!isValid)
		return res.status(400).json({error: 'Invalid email or OTP'})
	await pool.query('UPDATE users SET is_verified = true, otp = NULL, otp_expires = NULL WHERE email = $1', [email])
	res.status(200).json({result: 'Account verified successfully'})
})

authRouter.post('/is-account-verified', async (req, res) => {
	if (!req.body)
		return res.status(400).json({error: 'No body is provided'})
	let {email} = req.body
	if (!email)
		return res.status(400).json({error: 'No email is provided'})
	email = email.trim()
	if (!email)
		return res.status(400).json({error: 'email cannot be empty'})
	if (!/^\S+@\S+\.\S+$/.test(email))
		return res.status(403).json({error: 'Please enter a valid email address'})
	const result = await pool.query('SELECT is_verified FROM users WHERE email = $1', [email])
	if (result.rows.length === 0)
		return res.status(400).json({error: 'Invalid email'})
	res.status(200).json({is_verified: result.rows[0].is_verified})
})

authRouter.get('/me', verifyToken, (req, res) => {
    return res.status(200).json({user: req.user})
})

export default authRouter