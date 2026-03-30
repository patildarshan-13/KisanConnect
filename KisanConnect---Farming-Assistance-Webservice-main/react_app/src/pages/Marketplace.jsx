import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '../config';
import './Marketplace.css';

const Marketplace = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLocation, setFilterLocation] = useState('');

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = Cookies.get('token');
      const response = await axios.get(`${API_BASE_URL}/marketplace/products/`, {
        headers: { 'Authorization': `Token ${token}` }
      });
      setProducts(response.data);
    } catch (error) {
      console.error("Error fetching products", error);
    } finally {
      setLoading(false);
    }
  };

  const handleBuy = async (product) => {
    if (!window.confirm(`Are you sure you want to buy ${product.name} for ₹${product.price}?`)) return;

    try {
      const token = Cookies.get('token');
      await axios.post(`${API_BASE_URL}/marketplace/orders/`, {
        product: product.id,
        quantity: 1 // Default to 1 for now, can be improved later
      }, {
        headers: { 'Authorization': `Token ${token}` }
      });
      alert(`Order placed successfully! The farmer (${product.farmer_name}) has been notified.`);
    } catch (error) {
      console.error("Order failed", error);
      alert("Failed to place order. Please try again.");
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    p.location.toLowerCase().includes(filterLocation.toLowerCase())
  );

  return (
    <div className="marketplace-page">
      <div className="container">
        <header className="marketplace-header">
          <h1>Direct Marketplace</h1>
          <p>Fresh crops directly from farmers to your doorstep.</p>
        </header>

        <div className="filters">
          <input 
            type="text" 
            placeholder="Search crops..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          <input 
            type="text" 
            placeholder="Filter by location..." 
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="search-input"
          />
        </div>

        {loading ? (
          <p>Loading fresh produce...</p>
        ) : (
          <div className="products-grid">
            {filteredProducts.length > 0 ? (
              filteredProducts.map(product => (
                <div key={product.id} className="product-card">
                  <div className="product-image">
                    {product.image ? (
                        <img src={product.image} alt={product.name} />
                    ) : (
                        <div className="no-image">No Image</div>
                    )}
                  </div>
                  <div className="product-details">
                    <h3>{product.name}</h3>
                    <p className="farmer-name">👨‍🌾 {product.farmer_name}</p>
                    <div className="product-meta">
                        <span className="price">₹{product.price}</span>
                        <span className="quantity"> / {product.quantity}</span>
                    </div>
                    <p className="location">📍 {product.location}</p>
                    {product.description && <p className="description">{product.description}</p>}
                    <button className="btn-buy" onClick={() => handleBuy(product)}>Buy Now</button>
                  </div>
                </div>
              ))
            ) : (
              <p className="no-results">No crops found matching your criteria.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Marketplace;
