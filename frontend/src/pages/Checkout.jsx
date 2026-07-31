import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';
import './Checkout.css';

const Checkout = () => {
  const { cart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('Khalti');
  const [address, setAddress] = useState({
    fullName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : '',
    email: user?.email || '',
    phone: '',
    address: ''
  });

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setAddress(prev => ({ ...prev, [name]: value }));
  };

  const handlePlaceOrder = async () => {
    if (!address.fullName || !address.email || !address.phone || !address.address) {
      toast.error('Please fill in all the details');
      return;
    }

    setLoading(true);
    try {
      const { data: orderData } = await api.post('/orders', {
        shippingAddress: address,
        paymentMethod
      });

      if (paymentMethod === 'COD') {
        toast.success('Order placed successfully! Pay with cash on delivery.');
        navigate('/orders');
        return;
      }

      const { data: paymentData } = await api.post('/payment/khalti/initiate', {
        orderId: orderData._id
      });

      if (paymentData.payment_url) {
        // Hand off to Khalti's hosted payment page. Khalti will redirect the
        // user back to /payment/callback once they finish (or cancel).
        window.location.href = paymentData.payment_url;
        return;
      }

      toast.error('Could not start the Khalti payment');
      setLoading(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order');
      setLoading(false);
    }
  };

  if (user?.role === 'admin') {
    return (
      <div className="cart-empty">
        <h2 className="cart-empty-title">Admins Don't Shop Here</h2>
        <p className="cart-empty-text">Manage your catalog from the admin dashboard instead.</p>
        <Link to="/admin/manage-products" className="btn-primary">
          Go to Admin
        </Link>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="cart-empty">
        <h2 className="cart-empty-title">Your Cart is Empty</h2>
        <p className="cart-empty-text">Start shopping for gym accessories!</p>
        <button onClick={() => navigate('/products')} className="btn-primary">
          Browse Products
        </button>
      </div>
    );
  }

  return (
    <div className="checkout-wrap">
      <h2 className="page-title">Checkout</h2>

      <div className="checkout-grid">
        <div>
          <div className="checkout-card">
            <h3 className="checkout-card-title">Delivery Details</h3>
            <div>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={address.fullName}
                  onChange={handleAddressChange}
                  className="input-field"
                  placeholder="Anjali Sharma"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input
                  type="email"
                  name="email"
                  value={address.email}
                  onChange={handleAddressChange}
                  className="input-field"
                  placeholder="you@example.com"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={address.phone}
                  onChange={handleAddressChange}
                  className="input-field"
                  placeholder="98XXXXXXXX"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Address</label>
                <input
                  type="text"
                  name="address"
                  value={address.address}
                  onChange={handleAddressChange}
                  className="input-field"
                  placeholder="Sanepa, Kathmandu, Nepal"
                />
              </div>
            </div>
          </div>

          <div className="checkout-card">
            <h3 className="checkout-card-title">Order Summary</h3>
            {cart.items.map((item) => (
              <div key={item.product._id} className="checkout-line-item">
                <span>
                  {item.product.name} × {item.quantity}
                </span>
                <span>Rs. {(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="checkout-total-row">
              <span>Total</span>
              <span>Rs. {cart.totalPrice.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div>
          <div className="checkout-card checkout-payment-card">
            <h3 className="checkout-card-title">Payment</h3>
            <p className="cart-empty-text">
              Choose how you'd like to pay
            </p>

            <div
              className={`payment-option payment-option--selectable ${paymentMethod === 'Khalti' ? 'payment-option--selected' : ''}`}
              onClick={() => setPaymentMethod('Khalti')}
            >
              <div className="payment-icon">
                K
              </div>
              <div>
                <p className="payment-option-name">Khalti</p>
                <p className="payment-option-desc">Pay with digital wallet</p>
              </div>
            </div>

            <div
              className={`payment-option payment-option--selectable ${paymentMethod === 'COD' ? 'payment-option--selected' : ''}`}
              onClick={() => setPaymentMethod('COD')}
            >
              <div className="payment-icon payment-icon--cod">
                ₨
              </div>
              <div>
                <p className="payment-option-name">Cash on Delivery</p>
                <p className="payment-option-desc">Pay when your order arrives</p>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading}
              className="btn-primary btn-primary--block btn-primary--lg"
            >
              {loading
                ? 'Processing...'
                : paymentMethod === 'COD'
                  ? `Place Order · Rs. ${cart.totalPrice.toFixed(2)}`
                  : `Pay Rs. ${cart.totalPrice.toFixed(2)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;