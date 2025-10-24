const express = require("express")
const { v4: uuidv4 } = require("uuid")
const Order = require("../models/Order")
const Outbox = require("../models/Outbox")
const mongoose = require("mongoose") 

const router = express.Router()

router.post("/", async (req, res) => {
  try {
    const idempotencyKey = req.headers["idempotency-key"];

    if (!idempotencyKey) {
      return res.status(400).json({ error: "Idempotency-Key header required" });
    }

    const { userId, productId, quantity } = req.body;

    const existingOrder = await Order.findOne({ idempotencyKey });
    if (existingOrder) {
      return res.status(200).json({
        message: "Order already exists",
        order: existingOrder,
      });
    }

    const orderId = uuidv4();

    const isReplicaSet = mongoose.connection.readyState === 1 &&
      mongoose.connection.client &&
      mongoose.connection.client.topology &&
      mongoose.connection.client.topology.s &&
      mongoose.connection.client.topology.s.options &&
      mongoose.connection.client.topology.s.options.replicaSet;

    if (isReplicaSet) {
      const session = await mongoose.startSession();
      session.startTransaction();

      try {
        const order = new Order({
          orderId,
          userId,
          productId,
          quantity,
          idempotencyKey,
        });

        await order.save({ session });

        const outboxEvent = new Outbox({
          aggregateId: orderId,
          eventType: "order.created",
          payload: {
            orderId,
            userId,
            productId,
            quantity,
          },
        });

        await outboxEvent.save({ session });
        await session.commitTransaction();
        session.endSession();

        return res.status(201).json({
          message: "Order created",
          order,
        });
      } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
      }
    } else {
      const order = new Order({
        orderId,
        userId,
        productId,
        quantity,
        idempotencyKey,
      });

      await order.save();

      const outboxEvent = new Outbox({
        aggregateId: orderId,
        eventType: "order.created",
        payload: {
          orderId,
          userId,
          productId,
          quantity,
        },
      });

      await outboxEvent.save();

      return res.status(201).json({
        message: "Order created",
        order,
      });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/:orderId", async (req, res) => {
  try {
    const order = await Order.findOne({ orderId: req.params.orderId })
    if (!order) {
      return res.status(404).json({ error: "Order not found" })
    }
    res.json(order)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
