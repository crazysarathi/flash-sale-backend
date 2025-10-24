const jwt = require("jsonwebtoken")

const authenticateSocket = (socket, next) => {
  const token = socket.handshake.auth.token

  if (!token) {
    return next(new Error("No token provided"))
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key-change-in-production")
    socket.userId = decoded.userId
    next()
  } catch (error) {
    next(new Error("Invalid token"))
  }
}

module.exports = { authenticateSocket }
