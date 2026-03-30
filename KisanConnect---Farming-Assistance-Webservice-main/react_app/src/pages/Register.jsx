import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthCard from '../components/AuthCard';
import './Auth.css';
import { API_BASE_URL } from '../config';

const Register = () => {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  // 🔍 DEBUG (remove later)
  console.log("API_BASE_URL =", API_BASE_URL);

  const validate = () => {
    const newErrors = {};

    if (!email) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email))
      newErrors.email = 'Email must be valid';

    if (!fullName) newErrors.fullName = 'Full Name is required';
    else if (fullName.length > 30)
      newErrors.fullName = 'Full Name must be less than 30 characters';

    if (!password) newErrors.password = 'Password is required';
    else if (password.length < 8)
      newErrors.password = 'Password must be at least 8 characters';

    if (!role) newErrors.role = 'Role is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await axios.post(
        `${API_BASE_URL}/user/`,
        {
          email,
          name: fullName,
          password,
          role: role.toLowerCase(),
        },
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      console.log("✅ Registration success:", response.data);
      alert("Registration successful!");
      // Registration creates the account as KYC-inactive; redirect to KYC upload step.
      localStorage.setItem('kycUserId', response.data?.id);
      navigate('/kyc');

    } catch (error) {
      console.error("❌ Registration error:", error);

      if (error.response) {
        alert(
          typeof error.response.data === "string"
            ? error.response.data
            : JSON.stringify(error.response.data)
        );
      } else {
        alert(
          "Backend not reachable. Make sure Django is running on http://127.0.0.1:8000"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="hero-banner">
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1 className="hero-title">Register</h1>
          <p className="hero-subtitle">
            Welcome! Make your life easier with us!
          </p>
        </div>
      </div>

      <AuthCard title="Join us" subtitle="Enter your details">
        <form onSubmit={handleSubmit} className="auth-form">

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={errors.email ? 'error' : ''}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              maxLength={30}
              className={errors.fullName ? 'error' : ''}
            />
            {errors.fullName && <span className="error-text">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label>Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className={errors.role ? 'error' : ''}
            >
              <option value="">Select Role</option>
              <option value="Farmer">Farmer</option>
              <option value="Customer">Customer</option>
            </select>
            {errors.role && <span className="error-text">{errors.role}</span>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="password-input">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={errors.password ? 'error' : ''}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="password-toggle"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Registering...' : 'Register'}
          </button>

        </form>
      </AuthCard>
    </div>
  );
};

export default Register;
