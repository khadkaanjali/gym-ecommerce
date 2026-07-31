import React from "react";
import { Link } from "react-router-dom";
import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">

        <div className="footer-section">
          <h2>FitZone</h2>
          <p>
            Your one-stop shop for premium gym equipment,
            supplements, accessories, and fitness essentials.
          </p>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/products">Products</Link></li>
            <li><Link to="/cart">Cart</Link></li>
            <li><Link to="/orders">Orders</Link></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Categories</h3>
          <ul>
            <li>Dumbbells</li>
            <li>Protein</li>
            <li>Accessories</li>
            <li>Gym Wear</li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Contact</h3>
          <p>📍 Kathmandu, Nepal</p>
          <p>📧 fitzone@gmail.com</p>
          <p>📞 +977-9800000000</p>
        </div>

      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} FitZone Gym Store. All Rights Reserved.
      </div>
    </footer>
  );
};

export default Footer;