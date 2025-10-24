const jwt = require("jsonwebtoken")

const verifyToken = (req, res, next) => {
  if (req.path.startsWith("/api/auth")) {
    return next()
  }

  const token = req.headers.authorization?.split(" ")[1]

  if (!token) {
    return res.status(401).json({ error: "No token provided" })
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded
    next()
  } catch (error) {
    res.status(401).json({ error: "Invalid token" })
  }
}

const rateLimitMiddleware = (redisClient) => {
  return async (req, res, next) => {
    const userId = req.user?.userId
    if (!userId) {
      return next()
    }

    const key = `rate-limit:${userId}`
    const limit = 100 // requests per minute
    const window = 60 // seconds

    try {
      const current = await redisClient.incr(key)

      if (current === 1) {
        await redisClient.expire(key, window)
      }

      if (current > limit) {
        return res.status(429).json({ error: "Rate limit exceeded" })
      }

      next()
    } catch (error) {
      console.error("Rate limiting error:", error)
      next()
    }
  }
}

module.exports = { verifyToken, rateLimitMiddleware }
