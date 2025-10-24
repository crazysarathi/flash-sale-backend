const mongoose = require("mongoose")

const outboxSchema = new mongoose.Schema({
  aggregateId: {
    type: String,
    required: true,
  },
  eventType: {
    type: String,
    required: true,
  },
  payload: {
    type: Object,
    required: true,
  },
  processed: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

module.exports = mongoose.model("Outbox", outboxSchema)