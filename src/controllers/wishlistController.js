import prisma from "../lib/prisma.js";

export const getWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;

    const wishlistItems = await prisma.wishlist.findMany({
      where: {
        userId,
      },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
      orderBy: {
        id: "asc",
      },
    });

    const wishlist = wishlistItems.map((item) => ({
      ...item.product,
    }));

    res.json(wishlist);
  } catch (error) {
    console.error("Error fetching wishlist:", error);

    res.status(500).json({
      message: "Failed to fetch wishlist",
    });
  }
};

export const addToWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    const productId = Number(req.body.productId);

    if (Number.isNaN(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await prisma.product.findUnique({
      where: {
        id: productId,
      },
      include: {
        category: true,
      },
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const wishlistItem = await prisma.wishlist.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      update: {},
      create: {
        userId,
        productId,
      },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });

    res.status(201).json(wishlistItem.product);
  } catch (error) {
    console.error("Error adding to wishlist:", error);

    res.status(500).json({
      message: "Failed to add product to wishlist",
    });
  }
};

export const removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.userId;
    const productId = Number(req.params.productId);

    if (Number.isNaN(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    await prisma.wishlist.delete({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    res.json({
      message: "Product removed from wishlist",
    });
  } catch (error) {
    console.error("Error removing wishlist item:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Wishlist item not found",
      });
    }

    res.status(500).json({
      message: "Failed to remove product from wishlist",
    });
  }
};