const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
require("dotenv").config()

const authRoutes = require("./routes/auth")
const userModel = require("./models/User")

const app = express()
console.log("fghjk", process.env.MONGO_URI);

app.use(cors())
app.use(express.json())

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err))

app.use("/api/auth", authRoutes)

app.get("/health", (req, res) => {
  res.json({ status: "Auth Service is running" })
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`Auth Service running on port ${PORT}`)
})
