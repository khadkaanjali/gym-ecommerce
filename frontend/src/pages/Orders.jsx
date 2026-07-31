import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import './Orders.css';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    fetchOrders();
  }, [isAdmin]);

  const fetchOrders = async () => {
    try {
      // Admins see every customer's order; regular users only see their own.
      const { data } = await api.get(isAdmin ? '/orders' : '/orders/myorders');
      setOrders(data);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status: data.status } : o)));
      toast.success('Order status updated');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClass = (status) => {
    const classes = {
      'Pending': 'status-pending',
      'Processing': 'status-processing',
      'Shipped': 'status-shipped',
      'Delivered': 'status-delivered',
      'Cancelled': 'status-cancelled'
    };
    return classes[status] || 'status-pending';
  };

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner"></div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="cart-empty">
        <h2 className="cart-empty-title">No Orders Yet</h2>
        <p className="cart-empty-text">
          {isAdmin ? 'No customer has placed an order yet.' : 'Start shopping to see your orders here.'}
        </p>
        {!isAdmin && (
          <button onClick={() => window.location.href = '/products'} className="btn-primary">
            Start Shopping
          </button>
        )}
      </div>
    );
  }

  return (
    <div>
      <h2 className="section-title orders-page-title">{isAdmin ? 'All Orders' : 'My Orders'}</h2>
      <div className="orders-list">
        {orders.map((order) => (
          <div key={order._id} className="order-card">
            <div className="order-card-header">
              <div className="order-meta-row">
                <div>
                  <div className="order-meta-label">Order ID</div>
                  <div className="order-id">{order._id}</div>
                </div>
                <div>
                  <div className="order-meta-label">Date</div>
                  <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                </div>
                <div>
                  <div className="order-meta-label">Total</div>
                  <div className="order-total">Rs. {order.totalPrice.toFixed(2)}</div>
                </div>
                <div>
                  <div className="order-meta-label">Status</div>
                  {isAdmin ? (
                    <select
                      className={`status-badge status-select ${getStatusClass(order.status)}`}
                      value={order.status}
                      disabled={updatingId === order._id}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  ) : (
                    <span className={`status-badge ${getStatusClass(order.status)}`}>
                      {order.status}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="order-card-body">
              {isAdmin && (
                <div className="order-address">
                  Customer: {order.userId?.firstName} {order.userId?.lastName} ({order.userId?.email})
                </div>
              )}
              <div>
                {order.items.map((item, index) => (
                  <div key={index} className="order-item-row">
                    <span>{item.name} × {item.quantity}</span>
                    <span>Rs. {(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="order-address">
                Deliver to: {order.shippingAddress?.fullName} · {order.shippingAddress?.phone} · {order.shippingAddress?.address}
              </div>
              <div className="order-address">
                Payment: {order.paymentMethod === 'COD' ? 'Cash on Delivery' : order.paymentMethod}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;