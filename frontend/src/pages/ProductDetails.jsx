import React, { useEffect, useState } from "react";
import api, { getImageUrl, PLACEHOLDER_IMAGE } from "../utils/api";
import { useParams, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./ProductDetails.css";

const ProductDetails = () => {
  const { id } = useParams();
  const { addToCart: addItemToCart } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const productRes = await api.get(`/products/${id}`);

      setProduct(productRes.data);

      const allProducts = await api.get("/products");

      const related = allProducts.data.filter(
        (item) =>
          item.category === productRes.data.category &&
          item._id !== productRes.data._id
      );

      setRelatedProducts(related.slice(0, 4));

    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    const success = await addItemToCart(product._id, 1);
    if (!success) {
      alert("Please login first.");
    }
  };

  if (loading) {
    return <h2 className="loading">Loading...</h2>;
  }

  return (
    <div className="product-details">

      <div className="details-container">

        <div className="image-section">

          <img
            src={getImageUrl(product.image)}
            alt={product.name}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = PLACEHOLDER_IMAGE;
            }}
          />

        </div>

        <div className="info-section">

          <h1>{product.name}</h1>

          <p className="category">
            Category : {product.category}
          </p>

          <h2>Rs. {product.price}</h2>

          <p className="description">
            {product.description}
          </p>

          <p className="stock">
            {product.stock > 0
              ? "✅ In Stock"
              : "❌ Out of Stock"}
          </p>

          {user?.role === 'admin' ? (
            <Link to="/admin/manage-products" className="cart-btn cart-btn--admin">
              Manage in Admin
            </Link>
          ) : (
            <button
              className="cart-btn"
              onClick={addToCart}
              disabled={product.stock === 0}
            >
              Add To Cart
            </button>
          )}

        </div>

      </div>

      <div className="related-products">

        <h2>Related Products</h2>

        <div className="related-grid">

          {relatedProducts.map((item) => (

            <div
              className="related-card"
              key={item._id}
            >

              <img
                src={getImageUrl(item.image)}
                alt={item.name}
                loading="lazy"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = PLACEHOLDER_IMAGE;
                }}
              />

              <h3>{item.name}</h3>

              <p>Rs. {item.price}</p>

              <Link
                to={`/product/${item._id}`}
              >
                View Details
              </Link>

            </div>

          ))}

        </div>

      </div>

    </div>
  );
};

export default ProductDetails;