import prisma from "../lib/prisma.js";

export const getCart = async (req, res) => {
  try {
    const userId = req.user.userId;

    const cartItems = await prisma.cartItem.findMany({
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

    const cart = cartItems.map((item) => ({
      ...item.product,
      quantity: item.quantity,
    }));

    res.json(cart);
  } catch (error) {
    console.error("Error fetching cart:", error);

    res.status(500).json({
      message: "Failed to fetch cart",
    });
  }
};

export const addToCart = async (req, res) => {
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
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const cartItem = await prisma.cartItem.upsert({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      update: {
        quantity: {
          increment: 1,
        },
      },
      create: {
        userId,
        productId,
        quantity: 1,
      },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });

    res.status(201).json({
      ...cartItem.product,
      quantity: cartItem.quantity,
    });
  } catch (error) {
    console.error("Error adding to cart:", error);

    res.status(500).json({
      message: "Failed to add product to cart",
    });
  }
};

export const updateCartQuantity = async (req, res) => {
  try {
    const userId = req.user.userId;
    const productId = Number(req.params.productId);
    const quantity = Number(req.body.quantity);

    if (Number.isNaN(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be at least 1",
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

    const cartItem = await prisma.cartItem.update({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
      data: {
        quantity,
      },
      include: {
        product: {
          include: {
            category: true,
          },
        },
      },
    });

    res.json({
      ...cartItem.product,
      quantity: cartItem.quantity,
    });
  } catch (error) {
    console.error("Error updating cart:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    res.status(500).json({
      message: "Failed to update cart",
    });
  }
};

export const removeFromCart = async (req, res) => {
  try {
    const userId = req.user.userId;
    const productId = Number(req.params.productId);

    if (Number.isNaN(productId)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    await prisma.cartItem.delete({
      where: {
        userId_productId: {
          userId,
          productId,
        },
      },
    });

    res.json({
      message: "Product removed from cart",
    });
  } catch (error) {
    console.error("Error removing cart item:", error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    res.status(500).json({
      message: "Failed to remove cart item",
    });
  }
};

export const clearCart = async (req, res) => {
  try {
    const userId = req.user.userId;

    await prisma.cartItem.deleteMany({
      where: {
        userId,
      },
    });

    res.json({
      message: "Cart cleared",
    });
  } catch (error) {
    console.error("Error clearing cart:", error);

    res.status(500).json({
      message: "Failed to clear cart",
    });
  }
};