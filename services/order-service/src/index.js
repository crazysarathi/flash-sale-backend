const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
require("dotenv").config()

const orderRoutes = require("./routes/orders")
const { initKafkaConsumer } = require("./kafka/customer")
const { processOutbox } = require("./services/outbox")

const app = express()

app.use(cors())
app.use(express.json())

mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err))

mongoose.connection.on('connected', () => {
  initKafkaConsumer()

  processOutbox()
})

app.use("/api/orders", orderRoutes)

app.get("/health", (req, res) => {
  res.json({ status: "Order Service is running" })
})

const PORT = process.env.PORT || 3003
app.listen(PORT, () => {
  console.log(`Order Service running on port ${PORT}`)
})