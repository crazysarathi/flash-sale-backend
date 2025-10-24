const express = require("express")
const Product = require("../models/Product")
const { publishEvent } = require("../kafka/producer")

const router = express.Router()

router.get("/products", async (req, res) => {
  try {
    const products = await Product.find()
    res.json(products)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post("/addProducts", async (req, res) => {
  try {
    const { name, description, price, stock } = req.body

    const product = new Product({
      name,
      description,
      price,
      stock,
    })

    await product.save()
    res.status(201).json(product)
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

router.post("/reserve", async (req, res) => {
  try {
    const { productId, quantity, orderId } = req.body

    const product = await Product.findById(productId)
    if (!product) {
      return res.status(404).json({ error: "Product not found" })
    }

    const availableStock = product.stock - product.reserved

    if (availableStock < quantity) {
      // Publish failure event
      await publishEvent("inventory.result", {
        orderId,
        productId,
        success: false,
        reason: "Insufficient stock",
      })

      return res.status(400).json({ error: "Insufficient stock" })
    }

    const currentVersion = product.version
    const updated = await Product.findByIdAndUpdate(
      productId,
      {
        $inc: { reserved: quantity, version: 1 },
      },
      { new: true },
    )

    if (!updated || updated.version !== currentVersion + 1) {
      await publishEvent("inventory.result", {
        orderId,
        productId,
        success: false,
        reason: "Concurrent modification",
      })

      return res.status(409).json({ error: "Concurrent modification" })
    }

    await publishEvent("inventory.result", {
      orderId,
      productId,
      success: true,
      reservedQuantity: quantity,
    })

    res.json({ message: "Stock reserved", product: updated })
  } catch (error) {
    res.status(500).json({ error: error.message })
  }
})

module.exports = router
