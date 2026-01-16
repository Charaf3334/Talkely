import express from 'express'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const port = process.env.PORT;

// here to add routes

app.listen(port, () => console.log(`Server is listening on 127.0.0.1:${port}`))