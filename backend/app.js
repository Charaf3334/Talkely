import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { OAuth2Client } from 'google-auth-library'
import jwt from 'jsonwebtoken'

dotenv.config()

const app = express()
const port = process.env.PORT
const hostname = process.env.HOSTNAME
const jwtSecret = process.env.JWT_SECRET

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID, process.env.GOOGLE_CLIENT_SECRET, `${hostname}:${port}/auth/google/callback`)

app.use(cors())
app.use(express.json())

const verifyToken = (req, res, next) => {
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

app.get('/auth/google', (req, res) => {
    const url = googleClient.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/userinfo.profile',
            'https://www.googleapis.com/auth/userinfo.email'
        ]
    })
    return res.json({url})
})

app.get('/auth/google/callback', async (req, res) => {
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
            name: payload.name,
            picture: payload.picture
        }
        const token = jwt.sign(user, jwtSecret, {expiresIn: '2d'})
        // here add user to db
        
        res.redirect(`${process.env.FRONTEND_URL}/auth/success?token=${token}`)
    }
    catch (error)
    {
        console.error('Auth error:', error)
        res.redirect(`${process.env.FRONTEND_URL}/auth/error`)
    }
})


// protected route for test
app.get('/api/me', verifyToken, (req, res) => {
    return res.status(200).json({user: req.user})
})

app.listen(port, () => console.log(`Server is listening on ${hostname}:${port}`))