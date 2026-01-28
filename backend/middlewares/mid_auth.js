import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import pool from '../utils/db.js'

dotenv.config()

const jwtSecret = process.env.JWT_SECRET

export const verifyToken = async (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token)
        return res.status(401).json({error: 'No token'})
    try
    {
        const decoded = jwt.verify(token, jwtSecret)
        req.user = decoded
		await pool.query('UPDATE users SET last_seen_at = NOW() WHERE email = $1', [decoded.email])
        next()
    }
    catch (error)
    {
        return res.status(401).json({error: 'Invalid token'})
    }
}