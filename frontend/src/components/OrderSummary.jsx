import React from 'react';

const OrderSummary = ({ totalPrice }) => {
  const shipping = totalPrice > 5000 ? 0 : 200;
  const tax = totalPrice * 0.13;
  const grandTotal = totalPrice + shipping + tax;

  return (
    <div className="order-summary">
      <h2 className="order-summary-title">Order Summary</h2>
      <div>
        <div className="summary-row">
          <span>Subtotal</span>
          <span>Rs. {totalPrice.toFixed(2)}</span>
        </div>
        <div className="summary-row">
          <span>Shipping</span>
          <span>{shipping === 0 ? 'FREE' : `Rs. ${shipping.toFixed(2)}`}</span>
        </div>
        <div className="summary-row">
          <span>Tax (13%)</span>
          <span>Rs. {tax.toFixed(2)}</span>
        </div>
        <div className="summary-divider">
          <div className="summary-total">
            <span>Total</span>
            <span>Rs. {grandTotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;