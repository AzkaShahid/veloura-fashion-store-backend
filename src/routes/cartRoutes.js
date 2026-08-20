import express from "express";

import {
  getCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";

import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authenticate, getCart);

router.post("/", authenticate, addToCart);

router.put("/:productId", authenticate, updateCartQuantity);

router.delete("/:productId", authenticate, removeFromCart);

router.delete("/", authenticate, clearCart);

export default router;