const express = require("express");

const router = express.Router();

const auth = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const {
  createOrder,
  getMyOrders,
  getOrder,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

// NOTE: specific routes must come before the "/:id" route
router.get("/myorders", auth, getMyOrders);
router.get("/", auth, adminOnly, getAllOrders);
router.post("/", auth, createOrder);
router.get("/:id", auth, getOrder);
router.put("/:id/status", auth, adminOnly, updateOrderStatus);

module.exports = router;