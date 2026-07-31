import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import './Products.css';

const Products = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  const category = searchParams.get('category') || '';

  useEffect(() => {
    if (category) {
      setSelectedCategory(category);
    }
    fetchProducts();
  }, [category]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let url = '/products';
      const params = new URLSearchParams();
      if (selectedCategory) params.append('category', selectedCategory);
      if (searchTerm) params.append('search', searchTerm);

      if (params.toString()) {
        url += `?${params.toString()}`;
      }

      const { data } = await api.get(url);
      setProducts(data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const clearFilters = () => {
    setSelectedCategory('');
    setSearchTerm('');
    fetchProducts();
  };

  if (loading) {
    return (
      <div className="spinner-wrap">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="products-header">
        <h1 className="products-title">Our Products</h1>

        <div className="products-controls">
          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field search-input"
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
          </form>

          {selectedCategory || searchTerm ? (
            <button
              onClick={clearFilters}
              className="btn-link-danger"
            >
              Clear Filters
            </button>
          ) : null}
        </div>
      </div>

      {selectedCategory && (
        <span className="filter-badge">
          Category: {selectedCategory}
        </span>
      )}

      {products.length === 0 ? (
        <div className="no-results">
          <p>No products found</p>
        </div>
      ) : (
        <div className="products-grid products-grid--wide">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;