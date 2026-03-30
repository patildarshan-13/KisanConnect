import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '../config';
import './FormPage.css';

const YieldPrediction = () => {
  const [description, setDescription] = useState('');
  const [image, setImage] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleImageChange = (e) => {
    setImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) {
      setError("Please select an image");
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);

    const token = Cookies.get('token');
    const formData = new FormData();
    formData.append('description', description);
    formData.append('image', image);

    try {
      const response = await axios.post(`${API_BASE_URL}/yield/`, formData, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      setMessage("Image uploaded successfully! Our experts/AI will analyze it.");
    } catch (err) {
      setError(err.response?.data?.toString() || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="container">
        <h1>Yield Prediction & Disease Detection</h1>
        <p>Upload a photo of your crop to detect diseases or estimate yield.</p>
        
        <form onSubmit={handleSubmit} className="recommendation-form">
          <div className="form-group">
            <label>Description (Optional)</label>
            <textarea 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the crop condition..."
              rows="4"
            />
          </div>

          <div className="form-group">
            <label>Upload Image</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={handleImageChange} 
              required 
            />
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Uploading...' : 'Analyze Image'}
          </button>
        </form>

        {message && (
          <div className="result-card success">
            <div className="result-value">{message}</div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  );
};

export default YieldPrediction;
