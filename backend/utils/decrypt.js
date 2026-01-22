import crypto from 'crypto'

const Decrypt = (text) => {
    try
    {
		const KEY = Buffer.from(process.env.ENCRYPTION_KEY, 'hex')
		const result = text.split(':')
		if (result.length !== 3)
			throw new Error("Not a valid decryption")
		const [ivHex, authTagHex, encrypted] = result
        const iv = Buffer.from(ivHex, 'hex')
        const authTag = Buffer.from(authTagHex, 'hex')
        const decipher = crypto.createDecipheriv(process.env.ENCRYPTION_ALGORITHM, KEY, iv)
        decipher.setAuthTag(authTag)
        let decrypted = decipher.update(encrypted, 'hex', 'utf8')
        decrypted += decipher.final('utf8')
        return decrypted
    }
    catch (error)
    {
        console.error("Error: Decryption error")
        return ''
    }
}

export default Decrypt