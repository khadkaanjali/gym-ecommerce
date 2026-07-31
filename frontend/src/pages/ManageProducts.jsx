import React, { useEffect, useState } from "react";
import api, { getImageUrl, PLACEHOLDER_IMAGE } from "../utils/api";
import { Link } from "react-router-dom";
import "./ManageProducts.css";

const ManageProducts = () => {
  const [products, setProducts] = useState([]);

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

  const deleteProduct = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/products/${id}`);

      alert("Product deleted successfully.");

      fetchProducts();
    } catch (err) {
      alert("Unable to delete product.");
    }
  };

  return (
    <div className="manage-products">

      <div className="manage-header">
        <h1>Manage Products</h1>
        <Link to="/admin/add-product" className="add-product-btn">
          + Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="empty-products">
          <h2>No products yet</h2>
          <p>Add your first product to get started.</p>
        </div>
      ) : (
        <table className="product-table">

          <thead>

            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Action</th>
            </tr>

          </thead>

          <tbody>

            {products.map((item) => (

              <tr key={item._id}>

                <td>
                  <img
                    src={getImageUrl(item.image)}
                    alt={item.name}
                    className="table-product-image"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = PLACEHOLDER_IMAGE;
                    }}
                  />
                </td>

                <td>{item.name}</td>

                <td>{item.category}</td>

                <td>Rs. {item.price}</td>

                <td>{item.stock}</td>

                <td>

                  <Link
                    className="edit-btn"
                    to={`/admin/edit-product/${item._id}`}
                  >
                    Edit
                  </Link>

                  <button
                    className="delete-btn"
                    onClick={() => deleteProduct(item._id)}
                  >
                    Delete
                  </button>

                </td>

              </tr>

            ))}

          </tbody>

        </table>
      )}

    </div>
  );
};

export default ManageProducts;