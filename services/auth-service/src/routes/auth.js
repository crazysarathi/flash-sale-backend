const express = require("express")
const jwt = require("jsonwebtoken")
const User = require("../models/User")
const { verifyToken } = require("../middleware/auth")

const router = express.Router()

router.post("/register", async (req, res) => {
  try {
    const { email, password, username } = req.body

    if (!email || !password || !username) {
      return res.status(400).json({ error: "Missing required fields" })
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] })
    if (existingUser) {
      return res.status(409).json({ error: "User already exists" })
    }

    const user = new User({ email, password, username })
    await user.save()

    const accessToken = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" })

    const refreshToken = jwt.sign({ userId: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" })

    res.status(201).json({
      message: "User registered successfully",
      accessToken,
      refreshToken,
      user: { id: user._id, email: user.email, username: user.username },
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" })
    }

    const user = await User.findOne({ email })
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const isPasswordValid = await user.comparePassword(password)
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" })
    }

    const accessToken = jwt.sign({ userId: user._id, email: user.email }, process.env.JWT_SECRET, { expiresIn: "15m" })

    const refreshToken = jwt.sign({ userId: user._id }, process.env.JWT_REFRESH_SECRET, { expiresIn: "7d" })

    res.json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: { id: user._id, email: user.email, username: user.username },
    })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post("/refresh", (req, res) => {
  try {
    const { refreshToken } = req.body

    if (!refreshToken) {
      return res.status(400).json({ error: "Refresh token required" })
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET)

    const accessToken = jwt.sign({ userId: decoded.userId }, process.env.JWT_SECRET, { expiresIn: "15m" })

    res.json({ accessToken })
  } catch (error) {
    res.status(401).json({ error: "Invalid refresh token" })
  }
})

router.post("/logout", verifyToken, (req, res) => {
  res.json({ message: "Logout successful" })
})

module.exports = router
