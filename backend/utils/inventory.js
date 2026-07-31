const Product = require('../models/Product');

// Atomically decrements stock for each item, one at a time. The
// `stock: { $gte: quantity }` filter means the update only succeeds if
// there's actually enough stock left, so two people can't both buy the
// last unit of something.
// If any item runs out mid-way, everything already decremented in this
// call is rolled back so we never end up in a half-reserved state.
async function reserveStock(items) {
  const applied = [];

  for (const item of items) {
    const updated = await Product.findOneAndUpdate(
      { _id: item.productId, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true }
    );

    if (!updated) {
      await restockItems(applied);
      return { success: false, failedProductId: item.productId };
    }

    applied.push(item);
  }

  return { success: true };
}

// Adds stock back (e.g. an order was cancelled, or an order failed to
// create after stock was already reserved).
async function restockItems(items) {
  for (const item of items) {
    await Product.findByIdAndUpdate(item.productId, { $inc: { stock: item.quantity } });
  }
}

module.exports = { reserveStock, restockItems };