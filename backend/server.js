import express from 'express'
import dotenv from 'dotenv'

dotenv.config()

const app = express()
const port = process.env.PORT;
const hostname = process.env.HOSTNAME

// here to add routes

app.listen(port, () => console.log(`Server is listening on ${hostname}:${port}`))