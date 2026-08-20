import prisma from "../lib/prisma.js";

export const getProductReviews = async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (Number.isNaN(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const reviews = await prisma.review.findMany({
      where: {
        productId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(reviews);
  } catch (error) {
    console.error("Error fetching reviews:", error);

    res.status(500).json({
      message: "Failed to fetch reviews",
    });
  }
};
export const createProductReview = async (req, res) => {
  try {
    const productId = Number(req.params.id);

    if (Number.isNaN(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const {
      rating,
      comment,
    } = req.body;

    if (!rating || !comment?.trim()) {
      return res.status(400).json({
        message: "Rating and comment are required",
      });
    }

    const numericRating = Number(rating);
    const userId = req.user.userId;
    const purchasedProduct = await prisma.orderItem.findFirst({
  where: {
    productId,
    order: {
      userId,
    },
  },
});
const verifiedPurchase = Boolean(purchasedProduct);

    if (
      numericRating < 1 ||
      numericRating > 5 ||
      !Number.isInteger(numericRating)
    ) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5",
      });
    }

    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

 const review = await prisma.review.create({
  data: {
    rating: numericRating,
    comment: comment.trim(),
    verifiedPurchase,
    userId,
    productId,
  },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    res.status(201).json(review);
  } catch (error) {
    console.error("Error creating review:", error);

    res.status(500).json({
      message: "Failed to create review",
    });
  }
};