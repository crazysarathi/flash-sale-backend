const Outbox = require("../models/Outbox")
const { publishEvent } = require("../kafka/producer")

const processOutbox = async () => {
  try {
    const unprocessedEvents = await Outbox.find({ processed: false }).limit(10)
    
    for (const event of unprocessedEvents) {
      try {
        await publishEvent("order.created", event.payload)
        await Outbox.updateOne({ _id: event._id }, { processed: true })
        console.log(`Processed outbox event for order: ${event.payload.orderId}`)
      } catch (error) {
        console.error(`Error processing outbox event ${event._id}:`, error)
      }
    }
  } catch (error) {
    console.error("Error in outbox processor:", error)
  }
  
  setTimeout(processOutbox, 5000)
}

module.exports = { processOutbox }