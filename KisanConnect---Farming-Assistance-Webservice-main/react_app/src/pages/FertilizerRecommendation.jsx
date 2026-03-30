import React, { useState } from 'react';
import axios from 'axios';
import Cookies from 'js-cookie';
import { API_BASE_URL } from '../config';
import './FormPage.css';

const FertilizerRecommendation = () => {
  const [formData, setFormData] = useState({
    nitrogen: '',
    phosphorus: '',
    potassium: '',
    temperature: '',
    humidity: '',
    soil_moisture: '',
    soil_type: 'Sandy',
    crop_type: 'Maize'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const soilTypes = ['Sandy', 'Loamy', 'Black', 'Red', 'Clayey'];
  const cropTypes = ['Maize', 'Sugarcane', 'Cotton', 'Tobacco', 'Paddy', 'Barley', 'Wheat', 'Millets', 'Oil seeds', 'Pulses', 'Ground Nuts'];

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
      const response = await axios.post(`${API_BASE_URL}/fertilizer/`, formData, {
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
        <h1>Fertilizer Recommendation</h1>
        <p>Get the best fertilizer suggestion for your soil and crop.</p>
        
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
              <label>Soil Moisture</label>
              <input type="number" name="soil_moisture" value={formData.soil_moisture} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Soil Type</label>
              <select name="soil_type" value={formData.soil_type} onChange={handleChange}>
                {soilTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Crop Type</label>
              <select name="crop_type" value={formData.crop_type} onChange={handleChange}>
                {cropTypes.map(type => <option key={type} value={type}>{type}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Analyzing...' : 'Get Recommendation'}
          </button>
        </form>

        {result && (
          <div className="result-card">
            <h3>Recommended Fertilizer:</h3>
            <div className="result-value">{result}</div>
          </div>
        )}

        {error && <div className="error-message">{error}</div>}
      </div>
    </div>
  );
};

export default FertilizerRecommendation;
