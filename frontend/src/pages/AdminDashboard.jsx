import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    revenue: 0,
    orderCount: 0,
    pendingCount: 0,
    productCount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [ordersRes, productsRes] = await Promise.all([
        api.get("/orders"),
        api.get("/products"),
      ]);

      const orders = ordersRes.data;
      // Revenue should only reflect money actually received:
      // - Khalti orders only count once the gateway confirms payment
      //   ("Completed") — a Pending/Cancelled Khalti order was never paid.
      // - COD orders only count once actually "Delivered" — cash on
      //   delivery isn't collected until the courier hands it over, so a
      //   COD order that's still Pending/Processing/Shipped hasn't earned
      //   any money yet.
      const revenue = orders.reduce((sum, o) => {
        if (o.paymentMethod === "Khalti") {
          return o.paymentResult?.status === "Completed" ? sum + o.totalPrice : sum;
        }
        if (o.paymentMethod === "COD") {
          return o.status === "Delivered" ? sum + o.totalPrice : sum;
        }
        return sum;
      }, 0);
      const pendingCount = orders.filter((o) => o.status === "Pending").length;

      setStats({
        revenue,
        orderCount: orders.length,
        pendingCount,
        productCount: productsRes.data.length,
      });
    } catch (err) {
      console.error("Error loading admin stats:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-dashboard">

      <div className="admin-header">
        <h1>🏋️ Admin Dashboard</h1>
        <p>Welcome Admin! Manage your gym store.</p>
      </div>

      <div className="admin-stats">
        <div className="stat-card">
          <div className="stat-label">Total Revenue</div>
          <div className="stat-value">
            {loading ? "..." : `Rs. ${stats.revenue.toFixed(2)}`}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{loading ? "..." : stats.orderCount}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Pending Orders</div>
          <div className="stat-value">{loading ? "..." : stats.pendingCount}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Products Listed</div>
          <div className="stat-value">{loading ? "..." : stats.productCount}</div>
        </div>
      </div>

      <div className="admin-cards">

        <Link to="/admin/add-product" className="admin-card">
          <h2>➕ Add Product</h2>
          <p>Add new gym products.</p>
        </Link>

        <Link to="/admin/manage-products" className="admin-card">
          <h2>📦 Manage Products</h2>
          <p>Edit or delete products.</p>
        </Link>

        <Link to="/admin/orders" className="admin-card">
          <h2>🛒 Orders</h2>
          <p>View customer orders.</p>
        </Link>

      </div>

    </div>
  );
};

export default AdminDashboard;