const express = require("express");

const router = express.Router();

const upload = require("../middleware/upload");
const auth = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const {
  getProducts,
  getProduct,
  addProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

router.get("/", getProducts);

router.get("/:id", getProduct);

router.post(
  "/",
  auth,
  adminOnly,
  upload.single("image"),
  addProduct
);

router.put(
  "/:id",
  auth,
  adminOnly,
  upload.single("image"),
  updateProduct
);

router.delete("/:id", auth, adminOnly, deleteProduct);

module.exports = router;