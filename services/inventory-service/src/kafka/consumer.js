const { Kafka } = require("kafkajs")


const kafka = new Kafka({
  clientId: 'inventory-service',
  brokers: [process.env.KAFKA_BROKERS || 'localhost:9092'],
  retry: {
    initialRetryTime: 300,
    retries: 10
  }
});

const consumer = kafka.consumer({ groupId: "inventory-service-group" })

const initKafkaConsumer = async () => {
  try {
    await consumer.connect()
    await consumer.subscribe({ topic: "order.created", fromBeginning: false })

    await consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        console.log(`Received message from ${topic}:`, message.value.toString())
      },
    })
  } catch (error) {
    console.error("Error initializing Kafka consumer:", error)
  }
}

module.exports = { initKafkaConsumer }
