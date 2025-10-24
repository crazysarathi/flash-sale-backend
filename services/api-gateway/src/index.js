const express = require("express")
const httpProxy = require("http-proxy")
const redis = require("redis")
const cors = require("cors")
require("dotenv").config()

const { verifyToken, rateLimitMiddleware } = require("./middleware/auth")

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

const redisClient = redis.createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
})

redisClient.connect().catch(console.error)

const authProxy = httpProxy.createProxyServer({})
const inventoryProxy = httpProxy.createProxyServer({})
const orderProxy = httpProxy.createProxyServer({})
const notifierProxy = httpProxy.createProxyServer({})

app.post("/api/auth/register", (req, res) => {
  authProxy.web(req, res, {
    target: process.env.AUTH_SERVICE_URL,
  })
})

app.post("/api/auth/login", (req, res) => {
  authProxy.web(req, res, {
    target: process.env.AUTH_SERVICE_URL,
  })
})

app.post("/api/auth/refresh", (req, res) => {
  authProxy.web(req, res, {
    target: process.env.AUTH_SERVICE_URL,
  })
})

app.use(verifyToken)
app.use(rateLimitMiddleware(redisClient))

app.get("/api/inventory/products", (req, res) => {
  inventoryProxy.web(req, res, {
    target: process.env.INVENTORY_SERVICE_URL,
  })
})

app.post("/api/inventory/products", (req, res) => {
  inventoryProxy.web(req, res, {
    target: process.env.INVENTORY_SERVICE_URL,
  })
})

app.post("/api/inventory/reserve", (req, res) => {
  inventoryProxy.web(req, res, {
    target: process.env.INVENTORY_SERVICE_URL,
  })
})

// Order routes
// app.post("/api/orderss", (req, res) => {
//   orderProxy.web(req, res, {
//     target: process.env.ORDER_SERVICE_URL,
//   })
// })

app.get("/api/orders/:orderId", (req, res) => {
  orderProxy.web(req, res, {
    target: process.env.ORDER_SERVICE_URL,
  })
})

app.get("/health", (req, res) => {
  res.json({ status: "API Gateway is running" })
})

authProxy.on("error", (err, req, res) => {
  res.status(500).json({ error: "Auth service error" })
})

inventoryProxy.on("error", (err, req, res) => {
  res.status(500).json({ error: "Inventory service error" })
})

orderProxy.on("error", (err, req, res) => {
  res.status(500).json({ error: "Order service error" })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`)
})
