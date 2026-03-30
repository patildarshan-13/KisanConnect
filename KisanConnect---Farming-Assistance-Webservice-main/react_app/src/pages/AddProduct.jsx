import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';
import './FormPage.css';

const AddProduct = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: '',
    quantity: '',
    price: '',
    location: '',
    description: ''
  });
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const token = Cookies.get('token');
    const data = new FormData();
    data.append('name', formData.name);
    data.append('quantity', formData.quantity);
    data.append('price', formData.price);
    data.append('location', formData.location);
    data.append('description', formData.description);
    if (image) {
      data.append('image', image);
    }

    try {
      await axios.post(`${API_BASE_URL}/marketplace/products/`, data, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      alert('Product listed successfully!');
      navigate('/account');
    } catch (err) {
      console.error(err);
      setError('Failed to list product. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="container">
        <h1>Sell Your Crop</h1>
        <p>List your produce on the marketplace for customers to buy.</p>
        
        <form onSubmit={handleSubmit} className="recommendation-form">
          <div className="form-group">
            <label>Crop Name</label>
            <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="e.g. Wheat, Rice, Tomatoes" />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label>Quantity (with unit)</label>
              <input type="text" name="quantity" value={formData.quantity} onChange={handleChange} required placeholder="e.g. 50 kg" />
            </div>
            <div className="form-group">
              <label>Price (per unit)</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} required placeholder="e.g. 2000" />
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} required placeholder="City, State" />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea name="description" value={formData.description} onChange={handleChange} rows="3" placeholder="Describe quality, harvest date, etc."></textarea>
          </div>

          <div className="form-group">
            <label>Product Image</label>
            <input type="file" accept="image/*" onChange={handleImageChange} />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Listing...' : 'List Product'}
          </button>
          
          {error && <div className="error-message">{error}</div>}
        </form>
      </div>
    </div>
  );
};

export default AddProduct;
