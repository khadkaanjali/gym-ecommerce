const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    quantity: Number,
    price: Number
  }],
  shippingAddress: {
    fullName: String, email: String, phone: String, address: String
  },
  paymentMethod: { type: String, required: true },
  totalPrice: { type: Number, required: true },
  paymentResult: {
    id: String,
    status: String,
    updateTime: String,
  },
  pidx: { type: String },
  status: { 
    type: String, 
    enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
    default: 'Pending' 
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Order', OrderSchema);