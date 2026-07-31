const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const Order = require('../models/Order');
const { restockItems } = require('../utils/inventory');

// Khalti ePayment (KPG-2) — sandbox by default.
// Switch KHALTI_BASE_URL to https://khalti.com/api/v2 and use a live secret key to go live.
const KHALTI_BASE_URL = process.env.KHALTI_BASE_URL || 'https://dev.khalti.com/api/v2';
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Step 1: create a payment session with Khalti and get back a payment_url
// to redirect the user to.
router.post('/khalti/initiate', protect, async (req, res) => {
  try {
    if (!KHALTI_SECRET_KEY) {
      return res.status(500).json({ message: 'Khalti is not configured on the server (missing KHALTI_SECRET_KEY)' });
    }

    const { orderId } = req.body;
    const order = await Order.findById(orderId);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Khalti wants the amount in paisa (1 rupee = 100 paisa).
    const amountInPaisa = Math.round(order.totalPrice * 100);

    const payload = {
      return_url: `${FRONTEND_URL}/payment/callback`,
      website_url: FRONTEND_URL,
      amount: amountInPaisa,
      purchase_order_id: order._id.toString(),
      purchase_order_name: `Order ${order._id}`,
      customer_info: {
        name: order.shippingAddress?.fullName || 'Customer',
        email: order.shippingAddress?.email || undefined,
        phone: order.shippingAddress?.phone || undefined,
      },
    };

    const khaltiRes = await fetch(`${KHALTI_BASE_URL}/epayment/initiate/`, {
      method: 'POST',
      headers: {
        'Authorization': `key ${KHALTI_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await khaltiRes.json();

    if (!khaltiRes.ok) {
      return res.status(khaltiRes.status).json({ message: data?.detail || 'Failed to initiate Khalti payment', khalti: data });
    }

    order.pidx = data.pidx;
    await order.save();

    res.json({
      pidx: data.pidx,
      payment_url: data.payment_url,
      expires_at: data.expires_at,
      orderId: order._id,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Step 2: once Khalti redirects the user back to return_url, the frontend
// calls this to confirm (server-to-server) that the payment actually went through.
router.post('/khalti/verify', protect, async (req, res) => {
  try {
    if (!KHALTI_SECRET_KEY) {
      return res.status(500).json({ message: 'Khalti is not configured on the server (missing KHALTI_SECRET_KEY)' });
    }

    const { pidx, orderId } = req.body;
    const order = await Order.findById(orderId || undefined) || (pidx && await Order.findOne({ pidx }));
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (order.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const lookupRes = await fetch(`${KHALTI_BASE_URL}/epayment/lookup/`, {
      method: 'POST',
      headers: {
        'Authorization': `key ${KHALTI_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ pidx: pidx || order.pidx }),
    });

    const data = await lookupRes.json();

    if (!lookupRes.ok) {
      return res.status(lookupRes.status).json({ message: data?.detail || 'Failed to verify Khalti payment', khalti: data });
    }

    // Khalti's lookup status is one of:
    // Completed | Pending | Expired | User canceled | Refunded
    if (data.status === 'Completed') {
      order.status = 'Processing';
      order.paymentResult = {
        id: data.transaction_id || data.pidx,
        status: data.status,
        updateTime: new Date().toISOString(),
      };
      await order.save();
      return res.json({ success: true, message: 'Payment verified successfully', order, khaltiStatus: data.status });
    }

    if (data.status === 'Pending') {
      return res.json({ success: false, message: 'Payment is still pending', order, khaltiStatus: data.status });
    }

    // Expired / User canceled / Refunded — treat as a failed payment.
    const wasAlreadyCancelled = order.status === 'Cancelled';
    order.status = 'Cancelled';
    order.paymentResult = {
      id: data.transaction_id || data.pidx,
      status: data.status,
      updateTime: new Date().toISOString(),
    };
    await order.save();

    // Stock was reserved when the order was placed — give it back since
    // the payment never actually went through.
    if (!wasAlreadyCancelled) {
      await restockItems(order.items.map((i) => ({ productId: i.productId, quantity: i.quantity })));
    }

    res.json({ success: false, message: `Payment ${data.status}`, order, khaltiStatus: data.status });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;