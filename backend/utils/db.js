import dotenv from 'dotenv'
import pkg from 'pg'
import fs from 'fs'

dotenv.config()

const { Pool } = pkg

const pool = new Pool({
	host: process.env.DB_HOST,
	port: process.env.DB_PORT,
	user: process.env.DB_USER,
	password: process.env.DB_PASSWORD,
	database: process.env.DB_DATABASE,
	ssl: {
		ca: fs.readFileSync('./utils/ca.pem').toString()
	}
})

export default pool