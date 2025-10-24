const { Kafka } = require("kafkajs")
const Order = require("../models/Order")

const kafka = new Kafka({
  clientId: 'order-service',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const consumer = kafka.consumer({ groupId: "order-service-group" })

const initKafkaConsumer = async () => {
  try {
    await consumer.connect()
    await consumer.subscribe({ topic: "inventory.result", fromBeginning: false })

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const event = JSON.parse(message.value.toString())
        console.log("Received inventory result:", event)

        if (event.success) {
          await Order.updateOne({ orderId: event.orderId }, { status: "confirmed", updatedAt: new Date() })
        } else {
          await Order.updateOne({ orderId: event.orderId }, { status: "failed", updatedAt: new Date() })
        }
      },
    })
  } catch (error) {
    console.error("Error initializing Kafka consumer:", error)
  }
}

module.exports = { initKafkaConsumer }
