const express = require("express")
const http = require("http")
const socketIo = require("socket.io")
require("dotenv").config()

const { initKafkaConsumer } = require("./kafka/consumer")
const { authenticateSocket } = require("./middleware/auth")

console.log('Environment check:');
console.log('KAFKA_BROKERS:', process.env.KAFKA_BROKERS);
console.log('PORT:', process.env.PORT);
console.log('NODE_ENV:', process.env.NODE_ENV);

const app = express()
const server = http.createServer(app)
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
})

app.use(express.json())

const userConnections = new Map()

io.use(authenticateSocket)

io.on("connection", (socket) => {
  const userId = socket.userId
  console.log(`User ${userId} connected`)

  userConnections.set(userId, socket.id)

  socket.on("disconnect", () => {
    console.log(`User ${userId} disconnected`)
    userConnections.delete(userId)
  })
})

async function initializeService() {
  try {
    console.log('Initializing Kafka consumer...');
    await initKafkaConsumer(io, userConnections);
    console.log('Kafka consumer initialized successfully');

    const PORT = process.env.PORT || 3004;
    server.listen(PORT, () => {
      console.log(`Notifier Service running on port ${PORT}`);
    });

  } catch (error) {
    console.error('Failed to initialize service:', error);
    console.log('Tip: When running locally, use localhost:9092 instead of kafka:29092');
    process.exit(1);
  }
}

app.get("/health", (req, res) => {
  res.json({
    status: "Notifier Service is running",
    kafka_connected: false
  })
})

initializeService();