import React, { useEffect, useState } from "react";
import api, { getImageUrl, PLACEHOLDER_IMAGE } from "../utils/api";
import { useNavigate, useParams } from "react-router-dom";
import "./EditProduct.css";

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
    image: ""
  });

  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, []);

  const fetchProduct = async () => {
    try {
      const res = await api.get(`/products/${id}`);

      setProduct({
        name: res.data.name,
        description: res.data.description,
        category: res.data.category,
        price: res.data.price,
        stock: res.data.stock,
        image: ""
      });

      setPreview(getImageUrl(res.data.image));
    } catch (err) {
      console.log(err);
      alert("Unable to load product.");
    }
  };

  const handleChange = (e) => {
    setProduct({
      ...product,
      [e.target.name]:
        e.target.type === "file"
          ? e.target.files[0]
          : e.target.value,
    });

    if (e.target.type === "file") {
      setPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const updateProduct = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const formData = new FormData();

      formData.append("name", product.name);
      formData.append("description", product.description);
      formData.append("category", product.category);
      formData.append("price", product.price);
      formData.append("stock", product.stock);

      if (product.image) {
        formData.append("image", product.image);
      }

      await api.put(`/products/${id}`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      alert("Product Updated Successfully");

      navigate("/admin/manage-products");

    } catch (err) {
      console.log(err);
      alert("Failed to update product.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="edit-product">

      <div className="edit-card">

        <h1>Edit Product</h1>

        <form onSubmit={updateProduct}>

          <input
            type="text"
            name="name"
            placeholder="Product Name"
            value={product.name}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={product.description}
            onChange={handleChange}
            required
          />

          <input
            type="text"
            name="category"
            placeholder="Category"
            value={product.category}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="price"
            placeholder="Price"
            value={product.price}
            onChange={handleChange}
            required
          />

          <input
            type="number"
            name="stock"
            placeholder="Stock"
            value={product.stock}
            onChange={handleChange}
            required
          />

          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="preview-image"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = PLACEHOLDER_IMAGE;
              }}
            />
          )}

          <input
            type="file"
            accept="image/*"
            onChange={handleChange}
          />

          <button type="submit">
            {loading ? "Updating..." : "Update Product"}
          </button>

        </form>

      </div>

    </div>
  );
};

export default EditProduct;