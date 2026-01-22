import crypto from 'crypto'

const Encrypt = (text) => {
    try
    {
		const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex')
        const iv = crypto.randomBytes(12)
        const cipher = crypto.createCipheriv(process.env.ENCRYPTION_ALGORITHM, KEY, iv)
        let encrypted = cipher.update(text, 'utf-8', 'hex')
        encrypted += cipher.final('hex')
        const authTag = cipher.getAuthTag()
        return [iv.toString('hex'), authTag.toString('hex'), encrypted].join(':')
    }
    catch (error)
    {
        console.error("Error: Encryption error")
        return ''
    }
}

export default Encrypt