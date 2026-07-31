import React, { useEffect, useState } from "react";
import api, { getImageUrl, PLACEHOLDER_IMAGE } from "../utils/api";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Home.css";

const Home = () => {
  const [products, setProducts] = useState([]);
  const [addedId, setAddedId] = useState(null); // tracks which product just got added
  const { addToCart } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data.slice(0, 4)); // Show first 4 products
    } catch (err) {
      console.log(err);
    }
  };

  const handleAddToCart = async (product) => {
    const success = await addToCart(product._id, 1);

    if (success) {
      // Quick visual feedback on the button itself
      setAddedId(product._id);
      setTimeout(() => setAddedId(null), 1500);
    }
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Build Your Dream Body</h1>

          <p>
            Shop premium gym equipment, supplements, accessories and fitness
            essentials at affordable prices.
          </p>

          <Link to="/products">
            <button>Shop Now</button>
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured">
        <h2>Featured Products</h2>

        <div className="product-grid">
          {products.length === 0 && (
            <p className="no-products">Loading products...</p>
          )}

          {products.map((item) => (
            <div className="product-card" key={item._id}>
              <Link to={`/product/${item._id}`} className="product-image-link">
                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = PLACEHOLDER_IMAGE;
                  }}
                />
              </Link>

              <h3>{item.name}</h3>
              <p className="price">Rs. {item.price}</p>

              <div className="product-actions">
                {isAdmin ? (
                  <Link to="/admin/manage-products" className="view-btn">
                    Manage in Admin
                  </Link>
                ) : (
                  <button
                    className={`add-to-cart-btn ${
                      addedId === item._id ? "added" : ""
                    }`}
                    onClick={() => handleAddToCart(item)}
                  >
                    {addedId === item._id ? "✓ Added" : "Add to Cart"}
                  </button>
                )}

                <Link to={`/product/${item._id}`}>
                  <button className="view-btn">View Product</button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="why">
        <h2>Why Choose FitZone?</h2>

        <div className="why-grid">
          <div>
            🚚
            <h3>Fast Delivery</h3>
            <p>Delivery across Nepal.</p>
          </div>

          <div>
            💯
            <h3>Quality Products</h3>
            <p>Original gym accessories.</p>
          </div>

          <div>
            🔒
            <h3>Secure Payment</h3>
            <p>Safe online payment.</p>
          </div>

          <div>
            ⭐
            <h3>Best Support</h3>
            <p>24/7 customer support.</p>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="about">
        <h2>About FitZone</h2>
        <p>
          FitZone is an online fitness store providing premium gym equipment,
          supplements and accessories. Our mission is to make fitness affordable
          and accessible to everyone.
        </p>
      </section>
    </div>
  );
};

export default Home;