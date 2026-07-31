const express=require("express");

const router=express.Router();

const auth=require("../middleware/authMiddleware");

const {
  getCart,
  addToCart,
  updateCartItem,
  removeItem,
  clearCart,
} = require("../controllers/cartController");
router.get("/", auth, getCart);

router.post("/", auth, addToCart);

router.put("/update", auth, updateCartItem);

router.delete("/remove/:id", auth, removeItem);

router.delete("/clear", auth, clearCart);

module.exports=router;