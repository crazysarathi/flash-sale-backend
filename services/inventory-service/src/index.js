const express = require("express")
const mongoose = require("mongoose")
const cors = require("cors")
require("dotenv").config()

const inventoryRoutes = require("./routes/inventory")
const { initKafkaConsumer } = require("./kafka/consumer")


console.log("Kafka brokersssssss:", process.env.KAFKA_BROKERS)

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

initKafkaConsumer().catch(console.error)

app.use("/api/inventory", inventoryRoutes)

app.get("/health", (req, res) => {
  res.json({ status: "Inventory Service is running" })
})

const PORT = process.env.PORT || 3002
app.listen(PORT, () => {
  console.log(`Inventory Service running on port ${PORT}`)
})
