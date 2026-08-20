import express from "express";

import {
  getProductReviews,
  createProductReview,
} from "../controllers/reviewController.js";

import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/:id/reviews", getProductReviews);

router.post(
  "/:id/reviews",
  authenticate,
  createProductReview
);

export default router;