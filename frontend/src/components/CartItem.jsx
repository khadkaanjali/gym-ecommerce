import React from 'react';
import '../index.css';
import { useCart } from '../context/CartContext';
import { getImageUrl, PLACEHOLDER_IMAGE } from '../utils/api';

const CartItem = ({ item }) => {
  const { updateCartItem, removeFromCart } = useCart();

  const handleQuantityChange = (e) => {
    const quantity = parseInt(e.target.value);
    if (quantity > 0) {
updateCartItem(item.product._id, quantity);    }
  };

  const handleRemove = () => {
removeFromCart(item.product._id);  };

  return (
    <div className="cart-item">
      <img
        src={getImageUrl(item.product.image)}
        alt={item.product.name}
        className="cart-item-image"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = PLACEHOLDER_IMAGE;
        }}
      />

      <div className="cart-item-info">
<h3 className="cart-item-name">{item.product.name}</h3>      
<p className="cart-item-price">
  Rs. {item.product.price}
</p>      </div>

      <div className="cart-item-controls">
        <div className="qty-control">
          <label className="qty-label">Qty:</label>
          <input
            type="number"
            min="1"
max={item.product.stock}
            value={item.quantity}
            onChange={handleQuantityChange}
            className="qty-input"
          />
        </div>
        <button
          onClick={handleRemove}
          className="remove-icon-btn"
        >
          <svg className="icon-sm" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default CartItem;