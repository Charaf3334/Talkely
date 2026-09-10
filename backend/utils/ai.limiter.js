import { RateLimiterMemory } from 'rate-limiter-flexible'

const limiter = new RateLimiterMemory({
    points: 15,
    duration: 60,
    blockDuration: 5 * 60
})

function getClientIp(req) {
    const cfIp = req.headers['cf-connecting-ip']
    if (typeof(cfIp) === 'string')
        return cfIp
    return req.ip
}

const aiLimiter = async (req, res, next) => {
    const ip = getClientIp(req)
    try
    {
        await limiter.consume(ip)
        next()
    }
    catch (error)
    {
        return res.status(429).json({error: "You are spamming our Ai assistant, please try again after 5 minutes."})
    }
}

export default aiLimiter