import express from 'express'
import pool from '../utils/db.js'
import bcrypt from 'bcrypt'
import { sendEmailToVerify, sendForgotPasswordEmail, sendOldChangingEmail, sendNewChangingEmail } from '../utils/mailer.js'
import { OAuth2Client } from 'google-auth-library'
import jwt from 'jsonwebtoken'
import { verifyToken } from '../middlewares/mid_auth.js'
import crypto from 'crypto'
import { cloudinary, upload } from '../utils/uploader.js'
import { checkIsAccountVerified } from '../utils/verify.js'
import rateLimit from 'express-rate-limit'
import { fileTypeFromBuffer } from 'file-type'

const authRouter = express.Router()
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, `${process.env.BACKEND_URL}/auth/google/callback`)
const jwtSecret = process.env.JWT_SECRET
const pendingTokens = new Map()

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: { 
		error: 'Too many login attempts, please try again later.' 
	},
    standardHeaders: true,
    legacyHeaders: false,
})
const signupLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: { 
		error: 'Too many accounts created from this IP, please try again later.' 
	},
    standardHeaders: true,
    legacyHeaders: false,
})
const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: { 
		error: 'Too many OTP attempts, please try again later.' 
	},
    standardHeaders: true,
    legacyHeaders: false,
})
const forgotPasswordLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: { 
		error: 'Too many password reset requests, please try again later.' 
	},
    standardHeaders: true,
    legacyHeaders: false,
})

function createOneTimeCode(token)
{
	const code = crypto.randomBytes(32).toString('hex')
	pendingTokens.set(code, token)
	setTimeout(() => pendingTokens.delete(code), 60 * 1000)
	return code
}

authRouter.get('/google', (req, res) => {
	const action = req.query.action
    const url = googleClient.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/userinfo.profile',
            'https://www.googleapis.com/auth/userinfo.email'
        ],
		state: action
    })
    return res.json({url})
})

authRouter.get('/google/callback', async (req, res) => {
    try
    {
        const {code, state} = req.query
        const action = state
        if (action !== 'signup' && action !== 'login')
            throw new Error("Invalid action")
        const {tokens} = await googleClient.getToken(code)
        googleClient.setCredentials(tokens)
        const ticket = await googleClient.verifyIdToken({idToken: tokens.id_token, audience: process.env.GOOGLE_CLIENT_ID})
        const payload = ticket.getPayload()
        const user = {
            id: payload.sub,
            email: payload.email,
            username: payload.name,
            avatar_url: payload.picture?.replace(/=s\d+-c$/, '=s400-c') ?? payload.picture
        }
        const result = await pool.query('SELECT email, username, avatar_url, auth_provider FROM users WHERE email = $1', [user.email])
        if (action === 'signup')
        {
            if (result.rows.length)
            {
                if (result.rows[0].auth_provider === 'google')
                {
                    const token = jwt.sign({username: result.rows[0].username, email: result.rows[0].email, avatar_url: result.rows[0].avatar_url}, jwtSecret, {expiresIn: '1d'})
					await pool.query('UPDATE users SET status = $1 WHERE email = $2', ['online', result.rows[0].email])
                    const code = createOneTimeCode(token)
					return res.redirect(`${process.env.FRONTEND_URL}/auth/success?code=${code}`)
                }
                else
                    return res.redirect(`${process.env.FRONTEND_URL}/auth/error?message=account_exists`)
            }
            else
            {
                await pool.query('INSERT INTO users(username, email, google_id, is_verified, avatar_url, auth_provider, status) VALUES ($1, $2, $3, $4, $5, $6, $7)', [user.username, user.email, user.id, true, user.avatar_url, "google", "online"])
                const token = jwt.sign(user, jwtSecret, {expiresIn: '1d'})
                const code = createOneTimeCode(token)
				return res.redirect(`${process.env.FRONTEND_URL}/auth/success?code=${code}`)
            }
        }
        else
        {
            if (result.rows.length)
            {
                if (result.rows[0].auth_provider === 'google')
                {
                    const token = jwt.sign({username: result.rows[0].username, email: result.rows[0].email, avatar_url: result.rows[0].avatar_url}, jwtSecret, {expiresIn: '1d'})
					await pool.query('UPDATE users SET status = $1 WHERE email = $2', ['online', result.rows[0].email])
                    const code = createOneTimeCode(token)
					return res.redirect(`${process.env.FRONTEND_URL}/auth/success?code=${code}`)
                }
                else
                    return res.redirect(`${process.env.FRONTEND_URL}/auth/error?message=wrong_provider`)
            }
            else
                return res.redirect(`${process.env.FRONTEND_URL}/auth/error?message=no_account`)
        }
    }
    catch (error)
    {
        res.redirect(`${process.env.FRONTEND_URL}/auth/error`)
    }
})

authRouter.post('/exchange-code', (req, res) => {
	const {code} = req.body
	if (!code || typeof(code) !== 'string')
		return res.status(400).json({error: 'No code provided'})
	const token = pendingTokens.get(code)
	if (!token)
		return res.status(401).json({error: 'Invalid or expired code'})
	pendingTokens.delete(code)
	return res.status(200).json({token})
})

authRouter.post('/signup', signupLimiter, async (req, res) => {
	try
	{
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {username, email, password} = req.body
		if (!username || !email || !password)
			return res.status(400).json({error: 'Some fields are missing'})
		if (typeof(username) !== 'string' || typeof(email) !== 'string' || typeof(password) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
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
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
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
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to signup'})
	}
})
 
authRouter.post('/verify-account', verifyToken, otpLimiter, async (req, res) => {
	try
	{
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {email, otp} = req.body
		if (!email || !otp)
			return res.status(400).json({error: 'Some fields are missing'})
		if (typeof(email) !== 'string' || typeof(otp) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		email = email.trim()
		otp = otp.trim()
		if (!email || !otp)
			return res.status(400).json({error: 'Fields cannot be empty'})
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
			return res.status(403).json({error: 'Please enter a valid email address'})
		if (otp.length !== 4 || !/^\d*$/.test(otp))
			return res.status(403).json({error: 'OTP code is invalid'})
		const result = await pool.query('SELECT otp, otp_expires FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(403).json({error: 'Invalid email or OTP'})
		if (email !== req.user.email)
			return res.status(413).json({error: 'You are not allowed to verify accounts of other users.'})
		if (new Date(result.rows[0].otp_expires) < new Date())
			return res.status(403).json({error: 'OTP expired'})
		const isValid = await bcrypt.compare(otp, result.rows[0].otp)
		if (!isValid)
			return res.status(403).json({error: 'Invalid OTP'})
		await pool.query('UPDATE users SET is_verified = true, otp = NULL, otp_expires = NULL WHERE email = $1', [email])
		res.status(200).json({result: 'Account verified successfully'})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to verify account'})
	}
})

authRouter.post('/is-account-verified', verifyToken, async (req, res) => {
	try
	{
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {email} = req.body
		if (!email)
			return res.status(400).json({error: 'No email is provided'})
		if (typeof(email) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		email = email.trim()
		if (!email)
			return res.status(400).json({error: 'Email cannot be empty'})
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
			return res.status(403).json({error: 'Please enter a valid email address'})
		if (email !== req.user.email)
			return res.status(403).json({error: 'You are not allowed to see other users'})
		const result = await pool.query('SELECT is_verified FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(403).json({error: 'Invalid email'})
		res.status(200).json({is_verified: result.rows[0].is_verified})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to check if account is verified'})
	}
})

authRouter.post('/resend-verification-email', otpLimiter, verifyToken, async (req, res) => {
	try
	{
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {email} = req.body
		if (!email)
			return res.status(400).json({error: 'Email is missing'})
		if (typeof(email) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		email = email.trim()
		if (!email)
			return res.status(400).json({error: 'Email cannot be empty'})
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
			return res.status(403).json({error: 'Please enter a valid email address'})
		if (email !== req.user.email)
			return res.status(403).json({error: 'You are not allowed to resend verification email to other users accounts'})
		const result = await pool.query('SELECT email, auth_provider, username, is_verified FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(403).json({error: 'There is no account linked to this email'})
		if (result.rows[0].auth_provider === 'google')
			return res.status(403).json({error: 'There is no account linked to this email'})
		if (result.rows[0].is_verified)
			return res.status(403).json({error: 'This account is already verified'})
		const OTP = crypto.randomInt(1000, 10000).toString()
		const hashedOTP = await bcrypt.hash(OTP, 10)
		const OTPExpires = new Date(Date.now() + 5 * 60 * 1000)
		await pool.query('UPDATE users SET otp = $1, otp_expires = $2 WHERE email = $3', [hashedOTP, OTPExpires, email])
		await sendEmailToVerify(email, result.rows[0].username, OTP)
		return res.status(200).json({result: 'Email sent successfully'})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to resend verification email'})
	}
})

authRouter.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
	try
	{
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {email, otp, password, confirmedPassword, step} = req.body
		if (!step)
			return res.status(400).json({error: 'No step is provided'})
		if (typeof(step) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		if (!/^\d*$/.test(step))
			return res.status(400).json({error: 'Invalid step'})
		step = parseInt(step)
		if (step < 1 || step > 3)
			return res.status(400).json({error: 'Invalid step'})
		if (step === 1)
		{
			if (!email)
				return res.status(400).json({error: 'No email is provided'})
			if (typeof(email) !== 'string')
				return res.status(400).json({error: 'Invalid data type'})
			email = email.trim()
			if (!email)
				return res.status(400).json({error: 'Email cannot be empty'})
			if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
				return res.status(403).json({error: 'Please enter a valid email address'})
			const result = await pool.query('SELECT email, auth_provider, username FROM users WHERE email = $1', [email])
			if (result.rows.length === 0)
				return res.status(403).json({error: "There is no account linked to this email"})
			if (result.rows[0].auth_provider === 'google')
				return res.status(403).json({error: "Password reset is not available for this account"})
			const OTP = crypto.randomInt(1000, 10000).toString()
			const hashedOTP = await bcrypt.hash(OTP, 10)
			const OTPExpires = new Date(Date.now() + 5 * 60 * 1000)
			await pool.query('UPDATE users SET otp = $1, otp_expires = $2, has_requested = $3 WHERE email = $4', [hashedOTP, OTPExpires, true, email])
			await sendForgotPasswordEmail(email, result.rows[0].username, OTP)
			return res.status(200).json({result: 'Email sent successfully'})
		}
		else if (step === 2)
		{
			if (!otp || !email)
				return res.status(400).json({error: 'Some fields are missing'})
			if (typeof(otp) !== 'string' || typeof(email) !== 'string')
				return res.status(400).json({error: 'Invalid data type'})
			otp = otp.trim()
			email = email.trim()
			if (!otp || !email)
				return res.status(400).json({error: 'Some fields are empty'}) 
			if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
				return res.status(403).json({error: 'Please enter a valid email address'})
			if (otp.length !== 4 || !/^\d*$/.test(otp))
				return res.status(403).json({error: 'OTP code is invalid'})
			const result = await pool.query('SELECT email, otp, otp_expires, has_requested FROM users WHERE email = $1', [email])
			if (result.rows.length === 0)
				return res.status(403).json({error: 'Invalid email'})
			if (!result.rows[0].has_requested)
				return res.status(403).json({error: 'You are not allowed to change your password'})
			const isValid = await bcrypt.compare(otp, result.rows[0].otp)
			if (new Date(result.rows[0].otp_expires) < new Date())
				return res.status(403).json({error: 'OTP Expired'})
			if (!isValid)
				return res.status(403).json({error: 'Invalid OTP'})
			await pool.query('UPDATE users SET otp = NULL, otp_expires = NULL, otp_password_status = $1 WHERE email = $2', [true, email])
			return res.status(200).json({result: 'OTP is valid'})
		}
		else if (step === 3)
		{
			if (!email || !password || !confirmedPassword)
				return res.status(400).json({error: 'Some fields are missing'})
			if (typeof(email) !== 'string' || typeof(password) !== 'string' || typeof(confirmedPassword) !== 'string')
				return res.status(400).json({error: 'Invalid data type'})
			email = email.trim()
			password = password.trim()
			confirmedPassword = confirmedPassword.trim()
			if (!email || !password || !confirmedPassword)
				return res.status(400).json({error: 'Some fields are empty'})
			const result = await pool.query('SELECT email, has_requested, otp_password_status FROM users WHERE email = $1', [email])
			if (result.rows.length === 0)
				return res.status(403).json({error: 'Invalid email'})
			if (!result.rows[0].has_requested)
				return res.status(403).json({error: 'You are not allowed to change your password'})
			if (!result.rows[0].otp_password_status)
				return res.status(403).json({error: 'You are not allowed to change your password'})
			if (!(password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)))
				return res.status(403).json({error: 'Your password is not strong'})
			if (password !== confirmedPassword)
				return res.status(403).json({error: "The two passwords don't match"})
			const hashed = await bcrypt.hash(password, 10)
			await pool.query('UPDATE users SET password = $1, has_requested = $2, otp_password_status = $3 WHERE email = $4', [hashed, false, false, email])
			return res.status(200).json({result: 'Password updated successfully'})
		}
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to reset password'})
	}
})

authRouter.post('/login', loginLimiter, async (req, res) => {
	try
	{
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {email, password} = req.body
		if (!email || !password)
			return res.status(400).json({error: 'Some fields are empty'})
		if (typeof(email) !== 'string' || typeof(password) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		email = email.trim()
		password = password.trim()
		if (!email || !password)
			return res.status(400).json({error: 'Fields cannot be empty'})
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
			return res.status(403).json({error: 'Please enter a valid email address'})
		const result = await pool.query('SELECT username, email, password FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(403).json({error: 'Invalid email or password'})
		if (result.rows[0].password === null) // case where auth provider is google
			return res.status(403).json({error: 'Invalid email or password'})
		const isValid = await bcrypt.compare(password, result.rows[0].password)
		if (!isValid)
			return res.status(403).json({error: 'Invalid email or password'})
		const token = jwt.sign({username: result.rows[0].username, email: email}, jwtSecret, {expiresIn: '1d'})
		res.status(200).json({result: 'User logged in!', token: token})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to login'})
	}
})

authRouter.get('/me', verifyToken, async (req, res) => {
	try
	{
		const user = {
			id: '',
			username: '',
			email: '',
			avatar_url: ''
		}
		const result = await pool.query('SELECT username, email, avatar_url, id FROM users WHERE email = $1', [req.user.email])
		user.username = result.rows[0].username
		user.email = result.rows[0].email
		user.avatar_url = result.rows[0].avatar_url
		user.id = result.rows[0].id
		return res.status(200).json({user: user})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to check user data'})
	}
})

authRouter.post('/upload', verifyToken, upload.single('image'), async (req, res) => {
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
		if (req.file.size > (5 * 1024 * 1024))
			return res.status(400).json({error: 'Image size is way too big, max allowed size is 5mb'})
		const fileBase64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`
		const result = await cloudinary.uploader.upload(fileBase64, {folder: 'talkely_uploads'})
		await pool.query('UPDATE users SET avatar_url = $1 WHERE email = $2', [result.secure_url, req.user.email])
		return res.status(201).json({result: 'Upload done successfuly'})
	}
	catch (error)
	{
		return res.status(500).json({error: "Failed to upload image, try again later"})
	}
})

authRouter.get('/auth-provider', verifyToken, async (req, res) => {
	try
	{
		const email = req.user.email
		if (!email)
			return res.status(400).json({error: 'No email is provided'})
		const result = await pool.query('SELECT auth_provider FROM users WHERE email = $1', [email])
		if (result.rows.length === 0)
			return res.status(404).json({error: 'No user is using this email'})
		return res.status(200).json({auth_provider: result.rows[0].auth_provider})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to check auth provider'})
	}
})

authRouter.post('/change-password', verifyToken, async (req, res) => {
	try
	{
		const token = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(token, req.user.email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const user = req.user
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {password, confirmedPassword} = req.body
		if (!password || !confirmedPassword)
			return res.status(400).json({error: 'Some fields are missing'})
		if (typeof(password) !== 'string' || typeof(confirmedPassword) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		password = password.trim()
		confirmedPassword = confirmedPassword.trim()
		if (!password || !confirmedPassword)
			return res.status(400).json({error: 'Empty password'})
		if (!(password.length >= 8 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /[0-9]/.test(password) && /[^a-zA-Z0-9]/.test(password)))
			return res.status(400).json({error: 'Your password is not strong'})
		if (password !== confirmedPassword)
			return res.status(400).json({error: "The two passwords don't match"})
		const userResult = await pool.query('SELECT auth_provider FROM users WHERE email = $1', [user.email])
		if (userResult.rows[0].auth_provider === 'google')
			return res.status(403).json({error: 'Users logged in with Google cannot change their password'})
		const hashed = await bcrypt.hash(password, 10)
		await pool.query('UPDATE users SET password = $1 WHERE email = $2', [hashed, user.email])
		return res.status(200).json({result: 'Password changed successfully'})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to change password'})
	}
})

authRouter.post('/change-email', verifyToken, async (req, res) => {
	try
	{
		const jwttoken = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(jwttoken, req.user.email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const user = req.user
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {email} = req.body
		if (!email)
			return res.status(400).json({error: 'Missing email'})
		if (typeof(email) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		email = email.trim()
		if (!email)
			return res.status(400).json({error: 'Empty email'})
		if (!/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(email))
			return res.status(400).json({error: 'Please enter a valid email'})
		const result = await pool.query('SELECT email FROM users WHERE email = $1', [email])
		if (result.rows.length)
		{
			if (result.rows[0].email === user.email)
				return res.status(403).json({error: 'You need to choose a new email address, not your current one'})
			return res.status(403).json({error: 'Another user is using this email'})
		}
		const userResult = await pool.query('SELECT auth_provider FROM users WHERE email = $1', [user.email])
		if (userResult.rows[0].auth_provider === 'google')
			return res.status(403).json({error: 'Users logged in with Google cannot change their email'})
		await sendOldChangingEmail(user.email, email, user.username)
		await sendNewChangingEmail(user.email, email, user.username)
		const token = jwt.sign({username: user.username, email: email}, jwtSecret, {expiresIn: '1d'})
		await pool.query('UPDATE users SET email = $1 WHERE email = $2', [email, user.email])
		return res.status(200).json({result: 'Email changed successfully', token: token})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to change email'})
	}
})

authRouter.post('/change-username', verifyToken, async (req, res) => {
	try
	{
		const jwttoken = req.headers.authorization?.split(' ')[1]
		const response = await checkIsAccountVerified(jwttoken, req.user.email)
		if (!response.status)
			return res.status(401).json({error: response.error})
		const user = req.user
		if (!req.body)
			return res.status(400).json({error: 'No body is provided'})
		let {username} = req.body
		if (!username)
			return res.status(400).json({error: 'Missing username'})
		if (typeof(username) !== 'string')
			return res.status(400).json({error: 'Invalid data type'})
		username = username.trim()
		if (!username)
			return res.status(400).json({error: 'Empty username'})
		if (!/^[A-Za-z0-9_]+$/.test(username))
			return res.status(403).json({error: 'Only letters, numbers, and _ are allowed in the username'})
		if (!(username.length >= 8 && username.length <= 32))
		{
			if (username.length < 8)
				return res.status(403).json({error: 'Username must be at least 8 characters long'})
			else if (username.length > 32)
				return res.status(403).json({error: 'Username cannot exceed 32 characters'})
		}
		const result = await pool.query('SELECT username FROM users WHERE username = $1', [username])
		if (result.rows.length)
		{
			if (result.rows[0].username === user.username)
				return res.status(403).json({error: 'You need to choose a new username, not your current one'})
			return res.status(403).json({error: 'Another user is using this username'})
		}
		const token = jwt.sign({username: username, email: user.email}, jwtSecret, {expiresIn: '1d'})
		await pool.query('UPDATE users SET username = $1 WHERE email = $2', [username, user.email])
		return res.status(200).json({result: 'Username changed successfully', token: token})
	}
	catch (error)
	{
		res.status(500).json({error: 'Failed to change username'})
	}
})

authRouter.delete('/delete-account', verifyToken, async (req, res) => {
	const token = req.headers.authorization?.split(' ')[1]
	const response = await checkIsAccountVerified(token, req.user.email)
	if (!response.status)
		return res.status(401).json({error: response.error})
	const user = req.user
	const client = await pool.connect()
	try
	{
		await client.query('BEGIN')
		const userResult = await client.query('SELECT id FROM users WHERE email = $1 AND is_deleted = FALSE', [user.email])
		if (userResult.rows.length === 0)
			return res.status(404).json({error: 'User not found'})
		const userID = userResult.rows[0].id
		await client.query('DELETE FROM messages WHERE sender_id = $1', [userID])
		const convResult = await client.query(`SELECT c.id, c.type FROM conversations AS c INNER JOIN conversation_members AS cm ON cm.conversation_id = c.id WHERE cm.user_id = $1`, [userID])
		for (const conv of convResult.rows)
		{
			if (conv.type === 'dm')
				await client.query('DELETE FROM conversations WHERE id = $1', [conv.id])
			else
			{
				// group to be handled later ..
			}
		}
		await client.query(`UPDATE users SET is_deleted = TRUE, username = 'deleted_user_' || id, email = 'deleted_' || id || '@deleted.invalid', password = NULL, avatar_url = NULL, google_id = NULL, otp = NULL, otp_expires = NULL, status = 'offline' WHERE id = $1`, [userID])
		await client.query('COMMIT')
		if (req.app.get('io'))
			req.app.get('io').emit('refresh_conversations')
		res.status(200).json({message: 'Account deleted successfully'})
	}
	catch (error)
	{
		await client.query('ROLLBACK')
		res.status(500).json({error: 'Failed to delete account'})
	}
	finally
	{
		client.release()
	}
})

authRouter.get('/is-awake', async (req, res) => {
	try
	{
		await pool.query(`INSERT INTO heartbeat (id, last_ping) VALUES (1, NOW()) ON CONFLICT (id) DO UPDATE SET last_ping = NOW()`)
		return res.status(200).json({message: 'server is awake', db: 'ok'})
	}
	catch (error)
	{
		return res.status(500).json({message: 'server is awake', db: 'down'})
	}
})

export default authRouter
