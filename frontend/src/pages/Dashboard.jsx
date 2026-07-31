import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getImageUrl, PLACEHOLDER_IMAGE } from "../utils/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import "./Dashboard.css";

const Dashboard = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const { addToCart: addItemToCart } = useCart();
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await api.get("/products");
      setProducts(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const addToCart = async (productId) => {
    const success = await addItemToCart(productId, 1);
    if (!success) {
      alert("Please login first.");
    }
  };

  const filteredProducts = products.filter((item) =>
    item.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="dashboard">

      <div className="banner">

        <h1>Fitness Store</h1>

        <p>Find the best gym products at the best prices.</p>

      </div>

      <div className="search-box">

        <input
          type="text"
          placeholder="Search Products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      <div className="products">

        {filteredProducts.map((item) => (

          <div className="card" key={item._id}>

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

            <p>{item.description}</p>

            <h2>Rs. {item.price}</h2>

            {isAdmin ? (
              <Link to="/admin/manage-products" className="admin-manage-link">
                Manage in Admin
              </Link>
            ) : (
              <button onClick={() => addToCart(item._id)}>
                Add To Cart
              </button>
            )}

          </div>

        ))}

      </div>

    </div>
  );
};

export default Dashboard;