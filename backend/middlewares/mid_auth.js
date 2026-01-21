import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'

dotenv.config()

const jwtSecret = process.env.JWT_SECRET

export const verifyToken = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1]
    if (!token)
        return res.status(401).json({error: 'No token'})
    try
    {
        const decoded = jwt.verify(token, jwtSecret)
        req.user = decoded
        next()
    }
    catch (error)
    {
        console.log('invalid token')
        return res.status(401).json({error: 'Invalid token'})
    }
}