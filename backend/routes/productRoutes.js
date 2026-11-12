const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Product = require("../models/product");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const fallbackProducts = [
  {
    _id: "fallback-01",
    name: "Capsule 01: Le Minimalisme Noble",
    price: 750,
    image: "/logo.png",
    images: ["/logo.png"],
    description: "Une silhouette ivoire fluide et lumineuse, alliant un corsage délicatement plissé à des manches bouffantes d'une grâce intemporelle.",
    stock: 20,
    preorderDate: null,
    sizes: ["S", "M", "L"],
    unavailableSizes: ["L"],
  },
  {
    _id: "fallback-02",
    name: "Capsule 02: L'Élégance Discrète",
    price: 890,
    image: "/logo.png",
    images: ["/logo.png"],
    description: "Une pièce structurée, pensée pour la grâce et la lumière naturelle, conçue pour les occasions haut de gamme.",
    stock: 6,
    preorderDate: null,
    sizes: ["XS", "S", "M", "L", "XL"],
    unavailableSizes: [],
  },
  {
    _id: "fallback-03",
    name: "Capsule 03: La Femme Architecte",
    price: 980,
    image: "/logo.png",
    images: ["/logo.png"],
    description: "Un rendu sculptural et raffiné, à la fois confortable et affirmé, pensé pour des moments inoubliables.",
    stock: 0,
    preorderDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 14).toISOString(),
    sizes: ["S", "M", "L", "XL"],
    unavailableSizes: ["S", "M", "L", "XL"],
  },
];

function isDatabaseAvailable() {
  return mongoose.connection.readyState === 1;
}

function getFallbackOrNotFound(req, res) {
  const product = fallbackProducts.find((item) => item._id === req.params.id || item._id?.toString() === req.params.id);
  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }
  return res.json(product);
}

// Empty string from a form input means "clear it / unlimited" rather than "leave unset".
function parseStock(value) {
  if (value === undefined) return undefined;
  return value === "" || value === null ? null : Number(value);
}

function parseDate(value) {
  if (value === undefined) return undefined;
  return value === "" || value === null ? null : new Date(value);
}

router.get("/", async (req, res) => {
  try {
    if (!isDatabaseAvailable()) {
      return res.json(fallbackProducts);
    }

    const products = await Product.find();
    res.json(products);
  } catch (error) {
    console.warn("Product fetch failed, using fallback product catalog:", error.message);
    res.json(fallbackProducts);
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (!isDatabaseAvailable()) {
      return getFallbackOrNotFound(req, res);
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    console.warn("Single product fetch failed, using fallback product lookup:", error.message);
    return getFallbackOrNotFound(req, res);
  }
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    if (!isDatabaseAvailable()) {
      return res.status(503).json({ message: "Database unavailable. Connect MongoDB to create products." });
    }

    const { name, price, image, images, description, stock, preorderDate, sizes, unavailableSizes } = req.body;

    const product = await Product.create({
      name,
      price,
      image: image || (Array.isArray(images) ? images[0] : ""),
      images: Array.isArray(images) ? images : image ? [image] : [],
      description,
      stock: parseStock(stock) ?? null,
      preorderDate: parseDate(preorderDate) ?? null,
      sizes: Array.isArray(sizes) ? sizes : [],
      unavailableSizes: Array.isArray(unavailableSizes) ? unavailableSizes : [],
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { name, price, image, images, description, stock, preorderDate, sizes, unavailableSizes } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    product.name = name ?? product.name;
    product.price = price ?? product.price;
    if (image !== undefined) product.image = image;
    if (images !== undefined) product.images = Array.isArray(images) ? images : [];
    if (image !== undefined && images === undefined) {
      product.images = image ? [image] : [];
    }
    product.description = description ?? product.description;

    const parsedStock = parseStock(stock);
    if (parsedStock !== undefined) product.stock = parsedStock;

    const parsedPreorderDate = parseDate(preorderDate);
    if (parsedPreorderDate !== undefined) product.preorderDate = parsedPreorderDate;

    if (sizes !== undefined) {
      product.sizes = Array.isArray(sizes) ? sizes : [];
    }
    if (unavailableSizes !== undefined) {
      product.unavailableSizes = Array.isArray(unavailableSizes) ? unavailableSizes : [];
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    await product.deleteOne();
    res.json({ message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;