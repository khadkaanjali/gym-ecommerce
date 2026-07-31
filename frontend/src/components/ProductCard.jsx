// src/components/ProductCard.jsx
import { Link } from 'react-router-dom';
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { getImageUrl, PLACEHOLDER_IMAGE } from "../utils/api";
import './ProductCard.css';

const ProductCard = ({ product }) => {
const { addToCart } = useCart();
const { user } = useAuth();
  // Sample product data for demo
  const demoProducts = {
    name: product.name || 'Premium Dumbbell Set 2-20kg',
    description: product.description || 'High quality chrome plated dumbbell set perfect for home gym. Includes weight plates and handles.',
    price: product.price || 450.00,
    rating: product.rating || 4.8,
    reviews: product.reviews || 45,
    // NOTE: use ?? not || here — real stock of 0 is falsy, so `stock || 15`
    // would wrongly show a fake "15 in stock" for sold-out products.
    stock: product.stock ?? 15,
    category: product.category || 'Dumbbells'
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`} className="product-image-link">
        <div className="product-image">
          <img
            src={getImageUrl(product.image)}
            alt={demoProducts.name}
            loading="lazy"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = PLACEHOLDER_IMAGE;
            }}
          />
          {demoProducts.stock > 0 && demoProducts.stock < 10 && (
            <span className="stock-badge">Only {demoProducts.stock} left</span>
          )}
        </div>
      </Link>
      
      <div className="product-info">
        <Link to={`/product/${product._id}`} className="product-name">
          {demoProducts.name}
        </Link>
        
        <p className="product-description">
          {demoProducts.description}
        </p>
        
        <div className="product-meta">
          <span className="product-price">Rs. {demoProducts.price.toFixed(2)}</span>
          <div className="product-rating">
            <span className="stars">★</span>
            <span>{demoProducts.rating}</span>
            <span className="reviews">({demoProducts.reviews})</span>
          </div>
        </div>
        
        <div className="product-stock">
          {demoProducts.stock > 0 ? (
            <span className="in-stock">in Stock: {demoProducts.stock}</span>
          ) : (
            <span className="out-of-stock">Out of Stock</span>
          )}
        </div>
        
        {user?.role === 'admin' ? (
          <Link to="/admin/manage-products" className="add-to-cart-btn add-to-cart-btn--admin">
            Manage in Admin
          </Link>
        ) : (
          <button
            className="add-to-cart-btn"
            onClick={() => addToCart(product._id, 1)}
            disabled={demoProducts.stock === 0}
          >
            {demoProducts.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;