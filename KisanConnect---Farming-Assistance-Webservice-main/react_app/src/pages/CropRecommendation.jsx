import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '../config';
import './FormPage.css';

const CropRecommendation = () => {
  const [formData, setFormData] = useState({
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    temperature: '',
    humidity: '',
    ph: '',
    rainfall: ''
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const token = Cookies.get('token');

    try {
      const response = await axios.post(`${API_BASE_URL}/crop/`, formData, {
        headers: {
          'Authorization': `Token ${token}`,
          'Content-Type': 'application/json'
        }
      });
      setResult(response.data.result);
    } catch (err) {
      setError(err.response?.data?.toString() || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-page">
      <div className="container">
        <h1>Crop Recommendation</h1>
        <p>Enter soil and environmental details to get the best crop recommendation.</p>
        
        <form onSubmit={handleSubmit} className="recommendation-form">
          <div className="form-grid">
            <div className="form-group">
              <label>Nitrogen</label>
              <input type="number" name="nitrogen" value={formData.nitrogen} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Phosphorus</label>
              <input type="number" name="phosphorus" value={formData.phosphorus} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Potassium</label>
              <input type="number" name="potassium" value={formData.potassium} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Temperature (°C)</label>
              <input type="number" name="temperature" value={formData.temperature} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Humidity (%)</label>
              <input type="number" name="humidity" value={formData.humidity} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>pH Level</label>
              <input type="number" step="0.1" name="ph" value={formData.ph} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Rainfall (mm)</label>
              <input type="number" name="rainfall" value={formData.rainfall} onChange={handleChange} required />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Analyzing...' : 'Get Recommendation'}
          </button>
        </form>

        {result && (
          <div className="result-card">
            <h3>Recommended Crop:</h3>
            <div className="result-value">{result}</div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  );
};

export default CropRecommendation;
