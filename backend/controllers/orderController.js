const Order = require("../models/Order");
const Cart = require("../models/Cart");
const { reserveStock, restockItems } = require("../utils/inventory");

// Create Order (from the logged-in user's current cart)
exports.createOrder = async (req, res) => {
  try {
    const { shippingAddress, paymentMethod } = req.body;

    const cartItems = await Cart.find({ user: req.user.id }).populate("product");

    if (!cartItems.length) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    const items = cartItems.map((item) => ({
      productId: item.product._id,
      name: item.product.name,
      quantity: item.quantity,
      price: item.product.price,
    }));

    const totalPrice = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    // Reserve stock atomically before the order is created, so it's not
    // possible to buy more than what's actually available.
    const reservation = await reserveStock(
      items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
    );

    if (!reservation.success) {
      const outOfStockItem = cartItems.find(
        (ci) => ci.product._id.toString() === reservation.failedProductId.toString()
      );
      return res.status(400).json({
        message: `Sorry, "${outOfStockItem?.product?.name || "an item"}" doesn't have enough stock left. Please update your cart.`,
      });
    }

    let order;
    try {
      order = await Order.create({
        userId: req.user.id,
        items,
        shippingAddress,
        paymentMethod,
        totalPrice,
      });
    } catch (err) {
      // Order creation itself failed after stock was reserved — give it back.
      await restockItems(items.map((i) => ({ productId: i.productId, quantity: i.quantity })));
      throw err;
    }

    // Empty the cart now that the order has been placed
    await Cart.deleteMany({ user: req.user.id });

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get logged-in user's orders
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user.id }).sort({
      createdAt: -1,
    });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get single order (owner or admin only)
exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (
      order.userId.toString() !== req.user.id &&
      req.user.role !== "admin"
    ) {
      return res.status(403).json({ message: "Not authorized" });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all orders (admin only)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "firstName lastName email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update order status (admin only)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const existingOrder = await Order.findById(req.params.id);
    if (!existingOrder) {
      return res.status(404).json({ message: "Order not found" });
    }

    const wasAlreadyCancelled = existingOrder.status === "Cancelled";

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    // Give the stock back once, the moment an order becomes cancelled.
    if (status === "Cancelled" && !wasAlreadyCancelled) {
      await restockItems(
        order.items.map((i) => ({ productId: i.productId, quantity: i.quantity }))
      );
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};