const { Kafka } = require("kafkajs")

const kafka = new Kafka({
  clientId: 'inventory-service',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const producer = kafka.producer()

const publishEvent = async (topic, message) => {
  try {
    await producer.connect()
    await producer.send({
      topic,
      messages: [
        {
          key: message.orderId || message.productId,
          value: JSON.stringify(message),
        },
      ],
    })
    await producer.disconnect()
  } catch (error) {
    console.error("Error publishing event:", error)
  }
}

module.exports = { publishEvent }
