import prisma from "../lib/prisma.js";

export const createOrder = async (req, res) => {
  try {
    const userId = req.user.userId;

    const {
      paymentMethod,
      items,
      shipping,
      customer,
    } = req.body;

    // Validate basic order data
    if (
      !paymentMethod ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Payment method and order items are required",
      });
    }

    // Validate customer information
    if (
      !customer?.firstName ||
      !customer?.lastName ||
      !customer?.email ||
      !customer?.address ||
      !customer?.city ||
      !customer?.postalCode
    ) {
      return res.status(400).json({
        message: "Complete customer information is required",
      });
    }

    // Get product IDs from request
    const productIds = items.map(
      (item) => Number(item.productId)
    );

    // Validate product IDs
    if (
      productIds.some((id) => Number.isNaN(id))
    ) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    // Get real products from database
    const products = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
    });

    // Make sure every requested product exists
    if (products.length !== productIds.length) {
      return res.status(400).json({
        message: "One or more products do not exist",
      });
    }

    // Build order items using database prices
    const orderItems = items.map((item) => {
      const product = products.find(
        (product) =>
          product.id === Number(item.productId)
      );

      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        throw new Error(
          "Invalid product quantity"
        );
      }

      return {
        productId: product.id,
        quantity,
        price: product.price,
      };
    });

    // Calculate subtotal using database prices
    const subtotal = orderItems.reduce(
      (total, item) =>
        total + item.price * item.quantity,
      0
    );

    // Calculate shipping
    const shippingCost =
      shipping !== undefined
        ? Number(shipping)
        : subtotal > 100
          ? 0
          : 10;

    // Calculate final total
    const total = subtotal + shippingCost;

    // Create order + order items
    const order = await prisma.order.create({
      data: {
        userId,
        paymentMethod,

        firstName: customer.firstName.trim(),
        lastName: customer.lastName.trim(),
        email: customer.email.trim().toLowerCase(),
        address: customer.address.trim(),
        city: customer.city.trim(),
        postalCode: customer.postalCode.trim(),

        subtotal,
        shipping: shippingCost,
        total,

        items: {
          create: orderItems,
        },
      },

      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);

    res.status(500).json({
      message:
        error.message || "Failed to create order",
    });
  }
};


export const getOrders = async (req, res) => {
  try {
    const userId = req.user.userId;

    const orders = await prisma.order.findMany({
      where: {
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    res.json(orders);
  } catch (error) {
    console.error("Error fetching orders:", error);

    res.status(500).json({
      message: "Failed to fetch orders",
    });
  }
};


export const getOrderById = async (req, res) => {
  try {
    const userId = req.user.userId;
    const orderId = Number(req.params.id);

    if (Number.isNaN(orderId)) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId,
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json(order);
  } catch (error) {
    console.error("Error fetching order:", error);

    res.status(500).json({
      message: "Failed to fetch order",
    });
  }
};