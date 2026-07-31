import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import CartItem from '../components/CartItem';
import OrderSummary from '../components/OrderSummary';
import './Cart.css';

const Cart = () => {
  const { cart, loading } = useCart();
  const { user } = useAuth();

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="auth-required">
        <h2 className="cart-empty-title">Your Cart</h2>
        <p className="cart-empty-text">Please login to view your cart</p>
        <Link to="/login" className="btn-primary">
          Login
        </Link>
      </div>
    );
  }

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
        <Link to="/products" className="btn-primary">
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <div className="cart-items-list">
        <h2 className="section-title">Your Cart</h2>
        <div className="cart-items-card">
          {cart.items.map((item) => (
<CartItem key={item.product._id} item={item} />          ))}
        </div>
      </div>

      <div>
        <OrderSummary totalPrice={cart.totalPrice} />
        <div className="cart-summary-actions">
          <Link
            to="/checkout"
            className="btn-primary btn-primary--block"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;