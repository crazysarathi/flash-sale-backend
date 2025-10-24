const { Kafka } = require("kafkajs")

const kafka = new Kafka({
  clientId: 'notifier-service',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
  retry: {
    initialRetryTime: 1000,
    retries: 10,
    maxRetryTime: 30000
  },
  connectionTimeout: 30000,
  requestTimeout: 30000
});




const consumer = kafka.consumer({ groupId: "notifier-service-group" })

const initKafkaConsumer = async (io, userConnections) => {
  try {
    await consumer.connect()
    await consumer.subscribe({ topic: "order.status", fromBeginning: false })

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const event = JSON.parse(message.value.toString())
        console.log("Received order status event:", event)

        const socketId = userConnections.get(event.userId)
        if (socketId) {
          io.to(socketId).emit("order.update", event)
        }
      },
    })
  } catch (error) {
    console.error("Error initializing Kafka consumer:", error)
  }
}

module.exports = { initKafkaConsumer }
